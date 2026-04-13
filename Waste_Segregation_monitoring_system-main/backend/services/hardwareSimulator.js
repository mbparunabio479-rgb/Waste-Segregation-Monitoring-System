/**
 * Hardware Simulator Service
 * Simulates conveyor belt-based segregation system with YOLO + Multi-sensor fusion
 */

const WASTE_TYPES = {
    WET: 'wet',
    DRY: 'dry',
    PLASTIC: 'plastic',
};

const SENSOR_TYPES = {
    YOLO: 'yolo',
    NIR: 'nir',
    MOISTURE: 'moisture',
    WEIGHT: 'weight',
};

class HardwareSimulator {
    /**
     * Simulate YOLOv8 camera detection for a single batch
     * Returns waste classification with confidence score
     */
    static simulateYOLODetection() {
        const wasteTypes = Object.values(WASTE_TYPES);
        const detectedType = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
        const confidence = Math.round((0.7 + Math.random() * 0.29) * 100) / 100; // 0.70-0.99

        return {
            detectedType,
            confidence,
            sensor: SENSOR_TYPES.YOLO,
            timestamp: new Date(),
        };
    }

    /**
     * Simulate NIR Sensor - detects plastic signature
     * Returns plastic probability (0-100%)
     */
    static simulateNIRSensor() {
        // NIR has 85% accuracy in detecting plastic
        const detectedPlastic = Math.random() < 0.85;
        const confidence = 0.8 + Math.random() * 0.19; // 0.80-0.99

        return {
            detectedPlastic,
            confidence,
            sensor: SENSOR_TYPES.NIR,
            wavelength: '1550nm',
            timestamp: new Date(),
        };
    }

    /**
     * Simulate Moisture Sensor - detects wet waste
     * Returns moisture level (0-100%)
     */
    static simulateMoistureSensor() {
        const moistureLevel = Math.round(Math.random() * 100);
        // Classify as wet if moisture > 40%
        const isWet = moistureLevel > 40;
        const confidence = 0.82 + Math.random() * 0.17; // 0.82-0.99

        return {
            isWet,
            moistureLevel,
            confidence,
            sensor: SENSOR_TYPES.MOISTURE,
            unit: 'percent',
            timestamp: new Date(),
        };
    }

    /**
     * Simulate Weight Sensor - detects batch weight
     * Returns weight per batch
     */
    static simulateWeightSensor() {
        const weight = Math.round((0.1 + Math.random() * 1.4) * 100) / 100; // 0.1-1.5 kg
        const confidence = 0.95 + Math.random() * 0.04; // 0.95-0.99 (very accurate)

        return {
            weight,
            confidence,
            sensor: SENSOR_TYPES.WEIGHT,
            unit: 'kg',
            timestamp: new Date(),
        };
    }

    /**
     * Sensor Fusion Logic - combine YOLO + Sensor data
     * Returns final classification and correctness flag
     */
    static sensorFusion(yoloDetection, nirSensor, moistureSensor, weightSensor) {
        let finalClassification = yoloDetection.detectedType;
        let isCorrect = true;
        const conflictCount = 0;

        // Confidence-weighted decision
        const yoloWeight = yoloDetection.confidence;
        const nirWeight = nirSensor.confidence;
        const moistureWeight = moistureSensor.confidence;

        // Plastic detection logic
        if (nirSensor.detectedPlastic) {
            if (yoloDetection.detectedType !== WASTE_TYPES.PLASTIC) {
                isCorrect = false; // YOLO missed plastic
            }
            finalClassification = WASTE_TYPES.PLASTIC;
        }

        // Wet detection logic
        if (moistureSensor.isWet) {
            if (yoloDetection.detectedType !== WASTE_TYPES.WET) {
                isCorrect = false; // YOLO missed wet
            }
            finalClassification = WASTE_TYPES.WET;
        }

        // If NIR detected plastic AND moisture detected wet → misclassification (simultaneous)
        if (nirSensor.detectedPlastic && moistureSensor.isWet) {
            isCorrect = false;
            finalClassification = WASTE_TYPES.DRY; // Conflicting signals, assume dry
        }

        // Dry by elimination (if no NIR plastic and moisture < 40%)
        if (!nirSensor.detectedPlastic && !moistureSensor.isWet) {
            if (yoloDetection.detectedType !== WASTE_TYPES.DRY) {
                isCorrect = false;
            }
            finalClassification = WASTE_TYPES.DRY;
        }

        return {
            finalClassification,
            isCorrect,
            confidenceScore: Math.round(
                (yoloWeight * 0.4 + nirWeight * 0.3 + moistureWeight * 0.3) * 100
            ) / 100,
            sensorInputs: {
                yolo: yoloDetection.detectedType,
                nir: nirSensor.detectedPlastic ? 'plastic' : 'non-plastic',
                moisture: moistureSensor.isWet ? 'wet' : 'dry',
            },
            timestamp: new Date(),
        };
    }

    /**
     * Simulate single batch processing through conveyor belt
     * Returns: { classification, weight, isCorrect }
     */
    static processSingleBatch() {
        const yolo = this.simulateYOLODetection();
        const nir = this.simulateNIRSensor();
        const moisture = this.simulateMoistureSensor();
        const weight = this.simulateWeightSensor();

        const fusion = this.sensorFusion(yolo, nir, moisture, weight);

        return {
            batchID: `BATCH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            yoloDetection: yolo,
            nirSensor: nir,
            moistureSensor: moisture,
            weightSensor: weight.weight,
            finalClassification: fusion.finalClassification,
            isCorrect: fusion.isCorrect,
            confidenceScore: fusion.confidenceScore,
            timestamp: new Date(),
        };
    }

    /**
     * Simulate full conveyor belt run with multiple batches
     * Returns: batches array with aggregated data
     */
    static simulateConveyorBelt(numberOfBatches = 7) {
        const batches = [];

        for (let i = 0; i < numberOfBatches; i++) {
            const batch = this.processSingleBatch();
            batches.push(batch);
        }

        return {
            sessionID: `SESSION-${Date.now()}`,
            batchCount: batches.length,
            batches,
            timestamp: new Date(),
        };
    }

    /**
     * Calculate segregation metrics from batch results
     */
    static calculateSegregationMetrics(batches) {
        let correctCount = 0;
        let totalWeight = 0;
        const binWeights = {
            wet: 0,
            dry: 0,
            plastic: 0,
        };

        batches.forEach((batch) => {
            const weight = batch.weightSensor;
            totalWeight += weight;

            // Accumulate by final classification
            binWeights[batch.finalClassification] += weight;

            // Count correct segregations
            if (batch.isCorrect) {
                correctCount += weight; // Weight-based correctness
            }
        });

        const segregationPercentage =
            totalWeight > 0 ? Math.round((correctCount / totalWeight) * 100 * 100) / 100 : 0;

        return {
            correctCount,
            totalWeight: Math.round(totalWeight * 100) / 100,
            correctPercentage: segregationPercentage,
            binWeights: {
                wet: Math.round(binWeights.wet * 100) / 100,
                dry: Math.round(binWeights.dry * 100) / 100,
                plastic: Math.round(binWeights.plastic * 100) / 100,
            },
            batchCount: batches.length,
        };
    }
}

module.exports = HardwareSimulator;
