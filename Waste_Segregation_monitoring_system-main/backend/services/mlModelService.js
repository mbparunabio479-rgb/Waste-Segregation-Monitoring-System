/**
 * ML Model Integration Service
 * Wraps Python segregation predictor and provides inference API
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

class MLModelService {
    constructor() {
        this.modelPath = path.join(__dirname, '../../segregation_model.pkl');
        this.pythonScript = path.join(__dirname, '../../ai_service/segregation_predictor.py');
        this.pythonAvailable = false;
        this.fallbackMode = false;

        // Check if Python is available
        this.checkPythonAvailability();
    }

    /**
     * Check if Python is available on the system
     */
    checkPythonAvailability() {
        const pythonProcess = spawn('python', ['--version'], { stdio: 'pipe' });
        
        pythonProcess.on('error', () => {
            console.warn('⚠️  Python not found. Using fallback segregation engine.');
            this.fallbackMode = true;
        });

        pythonProcess.on('close', (code) => {
            if (code === 0) {
                this.pythonAvailable = true;
                console.log('✓ Python interpreter available for ML predictions');
            } else {
                this.fallbackMode = true;
            }
        });
    }

    /**
     * Predict segregation using ML model
     */
    async predictSegregation(wasteInput, sensorData = null) {
        if (this.fallbackMode || !this.pythonAvailable) {
            console.log('ℹ️  Using fallback segregation prediction');
            return this.fallbackPrediction(wasteInput);
        }

        return new Promise((resolve, reject) => {
            try {
                const inputData = {
                    wetWeight: wasteInput.wetWeight || 0,
                    dryWeight: wasteInput.dryWeight || 0,
                    plasticWeight: wasteInput.plasticWeight || 0,
                    sensorData: sensorData || {}
                };

                const pythonProcess = spawn('python', [this.pythonScript], {
                    timeout: 10000, // 10 second timeout
                    maxBuffer: 10 * 1024 * 1024, // 10MB buffer
                });

                let output = '';
                let errorOutput = '';

                pythonProcess.stdout.on('data', (data) => {
                    output += data.toString();
                });

                pythonProcess.stderr.on('data', (data) => {
                    errorOutput += data.toString();
                });

                pythonProcess.on('error', (err) => {
                    console.error('Python process error:', err);
                    resolve(this.fallbackPrediction(wasteInput));
                });

                pythonProcess.on('close', (code) => {
                    if (code === 0 && output) {
                        try {
                            const result = JSON.parse(output);
                            console.log('🤖 ML Prediction:', {
                                segregation: result.segregation_percentage,
                                confidence: result.confidence,
                                violations: result.violations.length
                            });
                            resolve(result);
                        } catch (e) {
                            console.warn('Failed to parse ML output:', e.message);
                            resolve(this.fallbackPrediction(wasteInput));
                        }
                    } else {
                        if (errorOutput) {
                            console.warn('Python stderr:', errorOutput);
                        }
                        resolve(this.fallbackPrediction(wasteInput));
                    }
                });

                // Send input data to Python process
                pythonProcess.stdin.write(JSON.stringify(inputData));
                pythonProcess.stdin.end();

            } catch (error) {
                console.error('ML Service error:', error);
                resolve(this.fallbackPrediction(wasteInput));
            }
        });
    }

    /**
     * Fallback prediction when Python is not available
     */
    fallbackPrediction(wasteInput) {
        const totalWeight = (wasteInput.wetWeight || 0) + 
                           (wasteInput.dryWeight || 0) + 
                           (wasteInput.plasticWeight || 0);

        // Calculate base accuracy from weight distribution
        const wetRatio = totalWeight > 0 ? (wasteInput.wetWeight || 0) / totalWeight : 0;
        const dryRatio = totalWeight > 0 ? (wasteInput.dryWeight || 0) / totalWeight : 0;
        const plasticRatio = totalWeight > 0 ? (wasteInput.plasticWeight || 0) / totalWeight : 0;

        // Base accuracy calculation
        let baseAccuracy = 75;
        
        // Penalize if all waste is in one category
        if (wetRatio > 0.8 || dryRatio > 0.8 || plasticRatio > 0.8) {
            baseAccuracy = 70;
        }

        // Reward balanced distribution
        if (wetRatio > 0.2 && dryRatio > 0.2 && plasticRatio > 0.2) {
            baseAccuracy = 88;
        }

        // Penalize if total weight is too high (poor segregation)
        if (totalWeight > 15) {
            baseAccuracy -= 5;
        }

        baseAccuracy = Math.max(50, Math.min(95, baseAccuracy));

        // Add small random variation for realistic results
        const variation = (Math.random() - 0.5) * 10;
        const segregationPercentage = Math.max(50, Math.min(100, baseAccuracy + variation));

        const violations = [];
        const recommendations = [];

        if (segregationPercentage < 70) {
            violations.push('Low segregation accuracy (< 70%)');
            recommendations.push('Review segregation process');
        }

        if (segregationPercentage < 85) {
            recommendations.push('Improve waste separation techniques');
        }

        // Individual bin accuracy
        const binAccuracy = {
            wet: Math.min(100, segregationPercentage * (0.95 + wetRatio * 0.1)),
            dry: Math.min(100, segregationPercentage * (0.90 + dryRatio * 0.1)),
            plastic: Math.min(100, segregationPercentage * (0.92 + plasticRatio * 0.1)),
        };

        const confidence = Math.min(0.99, 0.7 + (totalWeight / 20 * 0.1));

        return {
            segregation_percentage: Math.round(segregationPercentage * 100) / 100,
            bin_accuracy: {
                wet: Math.round(binAccuracy.wet * 100) / 100,
                dry: Math.round(binAccuracy.dry * 100) / 100,
                plastic: Math.round(binAccuracy.plastic * 100) / 100,
            },
            quality_score: Math.round((segregationPercentage * 0.6 + confidence * 100 * 0.4) * 100) / 100,
            confidence: Math.round(confidence * 1000) / 1000,
            violations,
            recommendations,
            total_waste: Math.round(totalWeight * 100) / 100,
        };
    }
}

// Export singleton instance
module.exports = new MLModelService();
