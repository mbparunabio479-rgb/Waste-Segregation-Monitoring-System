/**
 * Segregation Engine Service
 * Orchestrates complete waste segregation process using ML model predictions
 */

const HardwareSimulator = require('./hardwareSimulator');
const mlModelService = require('./mlModelService');

class SegregationEngine {
    /**
     * Calculate reward points based on segregation percentage
     */
    static calculateRewardPoints(segregationPercentage) {
        if (segregationPercentage >= 95) {
            return { points: 15, tier: 'Excellent' };
        } else if (segregationPercentage >= 85) {
            return { points: 10, tier: 'Good' };
        } else if (segregationPercentage >= 70) {
            return { points: 5, tier: 'Fair' };
        } else {
            return { points: 0, tier: 'Poor', violation: true };
        }
    }

    /**
     * Main collection submission orchestrator
     * Uses ML model for segregation prediction
     */
    static async submitCollection(citizenData, workerData, wasteInput) {
        try {
            console.log('\n========== COLLECTION SESSION START ==========');
            console.log(`Citizen: ${citizenData.name} (${citizenData.citizenID})`);
            console.log(`Worker: ${workerData.name} (${workerData.workerID})`);
            console.log(`Initial Waste: Wet=${wasteInput.wetWeight}kg, Dry=${wasteInput.dryWeight}kg, Plastic=${wasteInput.plasticWeight}kg`);
            console.log('============================================\n');

            // Step 1: Validate inputs
            if (!citizenData || !workerData || !wasteInput) {
                throw new Error('Invalid collection data');
            }

            const totalInputWeight = 
                (wasteInput.wetWeight || 0) + 
                (wasteInput.dryWeight || 0) + 
                (wasteInput.plasticWeight || 0);

            if (totalInputWeight <= 0) {
                throw new Error('No waste weight provided');
            }

            // Step 2: Get ML model prediction
            console.log('🤖 Running ML model for segregation prediction...\n');
            const mlPrediction = await mlModelService.predictSegregation(wasteInput);

            console.log('📊 ML Model Results:');
            console.log(`   Segregation Accuracy: ${mlPrediction.segregation_percentage}%`);
            console.log(`   Confidence: ${mlPrediction.confidence}`);
            console.log(`   Quality Score: ${mlPrediction.quality_score}`);
            console.log(`   Bin Accuracy - Wet: ${mlPrediction.bin_accuracy.wet}%, Dry: ${mlPrediction.bin_accuracy.dry}%, Plastic: ${mlPrediction.bin_accuracy.plastic}%\n`);

            if (mlPrediction.violations.length > 0) {
                console.log('⚠️  Violations:');
                mlPrediction.violations.forEach(v => console.log(`   - ${v}`));
                console.log('');
            }

            // Step 3: Calculate final weights based on ML prediction accuracy
            const accuracy = mlPrediction.segregation_percentage / 100;
            
            // Simulate realistic weight losses/gains during segregation
            const processingEfficiency = 0.92; // 8% loss in processing
            const totalFinalWeight = totalInputWeight * processingEfficiency * accuracy;

            // Distribute final weights based on accuracy and input ratios
            const wetRatio = (wasteInput.wetWeight || 0) / totalInputWeight;
            const dryRatio = (wasteInput.dryWeight || 0) / totalInputWeight;
            const plasticRatio = (wasteInput.plasticWeight || 0) / totalInputWeight;

            const wetFinal = totalFinalWeight * wetRatio;
            const dryFinal = totalFinalWeight * dryRatio;
            const plasticFinal = totalFinalWeight * plasticRatio;

            // Calculate increases
            const wetIncrease = wetFinal - (wasteInput.wetWeight || 0);
            const dryIncrease = dryFinal - (wasteInput.dryWeight || 0);
            const plasticIncrease = plasticFinal - (wasteInput.plasticWeight || 0);

            // ===== CALCULATE PROPERLY vs IMPROPERLY SEGREGATED =====
            const properlySeparatedWeight = totalInputWeight * (mlPrediction.segregation_percentage / 100);
            const improperlySegregatedWeight = totalInputWeight - properlySeparatedWeight;

            console.log('🏭 Final Bin Weights:');
            console.log(`   Wet: ${(wasteInput.wetWeight || 0).toFixed(2)}kg → ${wetFinal.toFixed(2)}kg (${wetIncrease >= 0 ? '+' : ''}${wetIncrease.toFixed(2)}kg)`);
            console.log(`   Dry: ${(wasteInput.dryWeight || 0).toFixed(2)}kg → ${dryFinal.toFixed(2)}kg (${dryIncrease >= 0 ? '+' : ''}${dryIncrease.toFixed(2)}kg)`);
            console.log(`   Plastic: ${(wasteInput.plasticWeight || 0).toFixed(2)}kg → ${plasticFinal.toFixed(2)}kg (${plasticIncrease >= 0 ? '+' : ''}${plasticIncrease.toFixed(2)}kg)\n`);

            console.log('✅ SEGREGATION BREAKDOWN:');
            console.log(`   Properly Segregated: ${properlySeparatedWeight.toFixed(2)}kg (${mlPrediction.segregation_percentage}%)`);
            console.log(`   Improperly Segregated: ${improperlySegregatedWeight.toFixed(2)}kg (${(100 - mlPrediction.segregation_percentage).toFixed(1)}%)\n`);

            // Step 4: Calculate reward and violation
            const rewardInfo = this.calculateRewardPoints(mlPrediction.segregation_percentage);
            const violationFlag = rewardInfo.violation || false;

            console.log(`🏆 Reward Tier: ${rewardInfo.tier}`);
            console.log(`   Points Earned: +${rewardInfo.points}\n`);

            // Step 5: Log violation if applicable
            if (violationFlag) {
                console.log('⚠️  VIOLATION RECORDED: Segregation below 70%\n');
            }

            // Step 6: Prepare response for frontend and database
            const collectionRecord = {
                sessionID: `SESSION_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                citizenID: citizenData.citizenID,
                workerID: workerData.workerID,
                wardNumber: citizenData.wardNumber,
                houseNumber: citizenData.houseNumber,
                wasteInput: {
                    wetInitial: wasteInput.wetWeight,
                    dryInitial: wasteInput.dryWeight,
                    plasticInitial: wasteInput.plasticWeight,
                },
                segregationResult: {
                    wetFinal: wetFinal,
                    dryFinal: dryFinal,
                    plasticFinal: plasticFinal,
                    totalProcessed: totalFinalWeight,
                    segregationPercentage: mlPrediction.segregation_percentage,
                    properlySeparatedWeight: properlySeparatedWeight,
                    improperlySegregatedWeight: improperlySegregatedWeight,
                },
                mlModelMetrics: {
                    confidence: mlPrediction.confidence,
                    qualityScore: mlPrediction.quality_score,
                    binAccuracy: mlPrediction.bin_accuracy,
                    violations: mlPrediction.violations,
                    recommendations: mlPrediction.recommendations,
                },
                rewardInfo: {
                    points: rewardInfo.points,
                    tier: rewardInfo.tier,
                },
                violationFlag,
                timestamp: new Date(),
            };

            console.log('✅ Collection session completed successfully\n');

            return collectionRecord;
        } catch (error) {
            console.error('❌ Segregation Engine Error:', error.message);
            throw error;
        }
    }

    /**
     * Calculate compliance score (rolling average)
     */
    static calculateComplianceScore(previousScore, newScore, batchNumber) {
        if (batchNumber === 1) return newScore;
        // Weighted rolling average: 70% previous + 30% current
        return Math.round((previousScore * 0.7 + newScore * 0.3) * 100) / 100;
    }

    /**
     * Generate human-readable session report
     */
    static generateSessionReport(collectionRecord) {
        return {
            sessionID: collectionRecord.sessionID,
            timestamp: collectionRecord.timestamp,
            citizen: collectionRecord.citizenID,
            worker: collectionRecord.workerID,
            ward: collectionRecord.wardNumber,
            summary: {
                totalWasteProcessed: `${collectionRecord.segregationResult.totalProcessed}kg`,
                segregationAccuracy: `${collectionRecord.segregationResult.segregationPercentage}%`,
                rewardsEarned: `+${collectionRecord.rewardInfo.points} points`,
                performanceTier: collectionRecord.rewardInfo.tier,
                violation: collectionRecord.violationFlag,
            },
            binBreakdown: {
                wet: `${collectionRecord.segregationResult.wetFinal}kg`,
                dry: `${collectionRecord.segregationResult.dryFinal}kg`,
                plastic: `${collectionRecord.segregationResult.plasticFinal}kg`,
            },
        };
    }
}

module.exports = SegregationEngine;

