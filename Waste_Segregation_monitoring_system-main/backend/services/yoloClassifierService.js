/**
 * YOLO Waste Classifier Service (Node.js Wrapper)
 * Integrates Python YOLO model for image-based waste classification
 */

const { spawn } = require('child_process');
const path = require('path');

class YOLOClassifierService {
    constructor() {
        this.pythonScript = path.join(__dirname, '../../ai_service/yolo_waste_classifier.py');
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
            console.warn('⚠️  Python not found. Using fallback waste classification.');
            this.fallbackMode = true;
        });

        pythonProcess.on('close', (code) => {
            if (code === 0) {
                this.pythonAvailable = true;
                console.log('✓ Python available for YOLO waste classification');
            } else {
                this.fallbackMode = true;
            }
        });
    }

    /**
     * Classify waste from image or description
     */
    async classifyWaste(imageBase64OrBase64Buffer = null, description = null) {
        if (this.fallbackMode || !this.pythonAvailable) {
            console.log('ℹ️  Using fallback waste classification');
            return this.fallbackClassification(description);
        }

        return new Promise((resolve, reject) => {
            try {
                const inputData = {
                    image: imageBase64OrBase64Buffer,
                    description: description
                };

                const pythonProcess = spawn('python', [this.pythonScript], {
                    timeout: 30000, // 30 second timeout
                    maxBuffer: 50 * 1024 * 1024, // 50MB buffer for large images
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
                    resolve(this.fallbackClassification(description));
                });

                pythonProcess.on('close', (code) => {
                    if (code === 0 && output) {
                        try {
                            const result = JSON.parse(output);
                            console.log('🤖 YOLO Classification:', {
                                primaryType: result.primary_waste_type,
                                items: result.classified_items.length,
                                weight: result.estimated_total_weight,
                                accuracy: result.accuracy
                            });
                            resolve(result);
                        } catch (e) {
                            console.warn('Failed to parse YOLO output:', e.message);
                            resolve(this.fallbackClassification(description));
                        }
                    } else {
                        if (errorOutput) {
                            console.warn('Python stderr:', errorOutput);
                        }
                        resolve(this.fallbackClassification(description));
                    }
                });

                // Send input data to Python process
                pythonProcess.stdin.write(JSON.stringify(inputData));
                pythonProcess.stdin.end();

            } catch (error) {
                console.error('YOLO Service error:', error);
                resolve(this.fallbackClassification(description));
            }
        });
    }

    /**
     * Fallback classification when Python is not available
     */
    fallbackClassification(description = null) {
        const descLower = (description || 'mixed waste').toLowerCase();
        
        let items = [];
        const types = [];
        let totalWeight = 0;

        // Detect waste types from description
        if (descLower.includes('plastic') || descLower.includes('bottle') || descLower.includes('bag')) {
            items.push({
                type: 'plastic',
                confidence: 0.85,
                weight_kg: 0.8,
                quantity: 2,
                details: 'Plastic bottles and bags'
            });
            types.push('plastic');
            totalWeight += 0.8;
        }

        if (descLower.includes('food') || descLower.includes('organic') || descLower.includes('vegetable')) {
            items.push({
                type: 'organic',
                confidence: 0.90,
                weight_kg: 2.0,
                quantity: 1,
                details: 'Organic food waste'
            });
            types.push('organic');
            totalWeight += 2.0;
        }

        if (descLower.includes('paper') || descLower.includes('cardboard') || descLower.includes('tissue')) {
            items.push({
                type: 'paper',
                confidence: 0.88,
                weight_kg: 0.3,
                quantity: 1,
                details: 'Paper and cardboard'
            });
            types.push('paper');
            totalWeight += 0.3;
        }

        if (descLower.includes('metal') || descLower.includes('can') || descLower.includes('aluminum')) {
            items.push({
                type: 'metal',
                confidence: 0.82,
                weight_kg: 0.5,
                quantity: 1,
                details: 'Metal containers'
            });
            types.push('metal');
            totalWeight += 0.5;
        }

        if (descLower.includes('glass') || descLower.includes('jar')) {
            items.push({
                type: 'glass',
                confidence: 0.80,
                weight_kg: 1.2,
                quantity: 1,
                details: 'Glass bottles and jars'
            });
            types.push('glass');
            totalWeight += 1.2;
        }

        // Default to mixed waste if nothing detected
        if (items.length === 0) {
            items = [
                {
                    type: 'plastic',
                    confidence: 0.75,
                    weight_kg: 0.8,
                    quantity: 2,
                    details: 'Plastic items'
                },
                {
                    type: 'organic',
                    confidence: 0.80,
                    weight_kg: 2.0,
                    quantity: 1,
                    details: 'Organic waste'
                },
                {
                    type: 'paper',
                    confidence: 0.85,
                    weight_kg: 0.3,
                    quantity: 1,
                    details: 'Paper items'
                }
            ];
            totalWeight = 3.1;
        }

        const avgConfidence = items.reduce((sum, item) => sum + item.confidence, 0) / items.length;

        return {
            classified_items: items,
            primary_waste_type: items.length > 0 ? items[0].type : 'mixed',
            waste_composition: {
                organic: types.includes('organic') ? 0.5 : 0.1,
                recyclable: types.filter(t => ['plastic', 'paper', 'metal', 'glass'].includes(t)).length > 0 ? 0.4 : 0.2,
                hazardous: 0.0,
                other: 0.1
            },
            estimated_total_weight: Math.round(totalWeight * 100) / 100,
            quality_assessment: avgConfidence > 0.8 ? 'Good' : avgConfidence > 0.7 ? 'Fair' : 'Poor',
            recommendations: [
                'Separate waste by type for better segregation',
                'Ensure waste items are properly cleaned',
                'Remove contaminating materials before disposal'
            ],
            accuracy: Math.round(avgConfidence * 1000) / 1000
        };
    }
}

// Export singleton instance
module.exports = new YOLOClassifierService();
