/**
 * Image-Based Waste Simulation Service
 * Orchestrates YOLO classification + Segregation prediction + Reward calculation
 * Complete workflow: Image → YOLO Classification → Weight Estimation → Segregation Model → Rewards
 */

const yoloClassifier = require('./yoloClassifierService');
const mlModelService = require('./mlModelService');

class ImageSimulationService {
    /**
     * Complete image-based waste simulation workflow
     */
    static async runImageSimulation(citizenData, workerData, imageBase64OrBuffer, description = null) {
        try {
            console.log('\n========== IMAGE-BASED WASTE SIMULATION START ==========');
            console.log(`Citizen: ${citizenData.name} (${citizenData.citizenID})`);
            console.log(`Worker: ${workerData.name} (${workerData.workerID})`);
            console.log('================================================\n');

            // Step 1: YOLO Classification
            console.log('🤖 Running YOLO waste classification...\n');
            const yoloResult = await yoloClassifier.classifyWaste(imageBase64OrBuffer, description);

            console.log('📦 YOLO Classification Results:');
            console.log(`   Primary Waste Type: ${yoloResult.primary_waste_type}`);
            console.log(`   Items Identified: ${yoloResult.classified_items.length}`);
            yoloResult.classified_items.forEach((item, idx) => {
                console.log(`   ${idx + 1}. ${item.type}: ${item.weight_kg}kg (Confidence: ${item.confidence})`);
            });
            console.log(`   Estimated Total Weight: ${yoloResult.estimated_total_weight}kg`);
            console.log(`   Quality Assessment: ${yoloResult.quality_assessment}\n`);

            // Step 2: Convert YOLO classification to waste input for segregation model
            const wasteInput = this._convertYOLOToWasteInput(yoloResult);

            console.log('⚖️  Waste Input Extracted:');
            console.log(`   Wet (Organic): ${wasteInput.wetWeight}kg`);
            console.log(`   Dry (Paper/Cardboard): ${wasteInput.dryWeight}kg`);
            console.log(`   Plastic (Recyclable): ${wasteInput.plasticWeight}kg`);
            console.log(`   Total: ${wasteInput.wetWeight + wasteInput.dryWeight + wasteInput.plasticWeight}kg\n`);

            // Step 3: Run segregation model prediction
            console.log('🧠 Running segregation model prediction...\n');
            const segregationModels = require('./segregationEngine');
            
            const segregationResult = await segregationModels.submitCollection(
                citizenData,
                workerData,
                wasteInput
            );

            console.log('✨ Segregation Prediction Complete\n');

            // Step 4: Build comprehensive simulation record
            const simulationRecord = {
                sessionID: `IMG_SESSION_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                type: 'image_based',
                citizenID: citizenData.citizenID,
                workerID: workerData.workerID,
                wardNumber: citizenData.wardNumber,
                houseNumber: citizenData.houseNumber,
                
                // YOLO Classification Data
                yoloClassification: {
                    classifiedItems: yoloResult.classified_items,
                    primaryWasteType: yoloResult.primary_waste_type,
                    wasteComposition: yoloResult.waste_composition,
                    estimatedTotalWeight: yoloResult.estimated_total_weight,
                    qualityAssessment: yoloResult.quality_assessment,
                    yoloAccuracy: yoloResult.accuracy,
                    recommendations: yoloResult.recommendations,
                },

                // Converted Waste Input
                wasteInput: {
                    wetInitial: wasteInput.wetWeight,
                    dryInitial: wasteInput.dryWeight,
                    plasticInitial: wasteInput.plasticWeight,
                },

                // Segregation Output
                segregationResult: {
                    wetFinal: segregationResult.segregationResult.wetFinal,
                    dryFinal: segregationResult.segregationResult.dryFinal,
                    plasticFinal: segregationResult.segregationResult.plasticFinal,
                    totalProcessed: segregationResult.segregationResult.totalProcessed,
                    segregationPercentage: segregationResult.segregationResult.segregationPercentage,
                    properlySeparatedWeight: segregationResult.segregationResult.properlySeparatedWeight || 0,
                    improperlySegregatedWeight: segregationResult.segregationResult.improperlySegregatedWeight || 0,
                },

                // ML Metrics
                mlModelMetrics: segregationResult.mlModelMetrics || {},

                // Reward Information
                rewardInfo: {
                    points: segregationResult.rewardInfo.points,
                    tier: segregationResult.rewardInfo.tier,
                    reason: this._generateRewardReason(
                        segregationResult.segregationResult.segregationPercentage,
                        yoloResult.accuracy
                    )
                },

                // Violation Flag
                violationFlag: segregationResult.violationFlag,

                // Metadata
                timestamp: new Date(),
                imageAnalyzed: !!imageBase64OrBuffer,
                processingTime: 'varies',
            };

            console.log(`🏆 Reward Tier: ${segregationResult.rewardInfo.tier}`);
            console.log(`   Points Earned: +${segregationResult.rewardInfo.points}\n`);

            if (segregationResult.violationFlag) {
                console.log('⚠️  VIOLATION RECORDED: Low segregation accuracy\n');
            }

            console.log('✅ Image simulation completed successfully\n');

            return simulationRecord;

        } catch (error) {
            console.error('❌ Image Simulation Error:', error.message);
            throw error;
        }
    }

    /**
     * Convert YOLO classification to waste bin input
     */
    static _convertYOLOToWasteInput(yoloResult) {
        let wetWeight = 0;      // Organic waste
        let dryWeight = 0;      // Paper, cardboard
        let plasticWeight = 0;  // Plastic, metal, glass

        // Map classified items to bins
        yoloResult.classified_items.forEach(item => {
            const weight = item.weight_kg;
            
            switch(item.type) {
                case 'organic':
                    wetWeight += weight;
                    break;
                case 'paper':
                    dryWeight += weight;
                    break;
                case 'plastic':
                case 'metal':
                case 'glass':
                    plasticWeight += weight;
                    break;
                default:
                    plasticWeight += weight;
            }
        });

        return {
            wetWeight: Math.round(wetWeight * 100) / 100,
            dryWeight: Math.round(dryWeight * 100) / 100,
            plasticWeight: Math.round(plasticWeight * 100) / 100,
        };
    }

    /**
     * Generate reason for reward tier
     */
    static _generateRewardReason(segregationPercentage, yoloAccuracy) {
        if (segregationPercentage >= 95 && yoloAccuracy >= 0.9) {
            return 'Excellent segregation with high classification accuracy';
        } else if (segregationPercentage >= 85) {
            return 'Good segregation performance';
        } else if (segregationPercentage >= 70) {
            return 'Fair segregation - room for improvement';
        } else {
            return 'Low segregation accuracy - needs attention';
        }
    }
}

module.exports = ImageSimulationService;
