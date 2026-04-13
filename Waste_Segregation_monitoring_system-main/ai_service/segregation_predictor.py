#!/usr/bin/env python3
"""
Segregation Model Predictor Service
Loads and uses the segregation_model.pkl for real-time predictions
"""

import pickle
import json
import sys
import os
from pathlib import Path

class SegregationPredictor:
    def __init__(self, model_path):
        """Initialize and load the ML model"""
        try:
            with open(model_path, 'rb') as f:
                self.model = pickle.load(f)
            print(f"✓ Model loaded successfully from {model_path}", file=sys.stderr)
        except Exception as e:
            print(f"✗ Failed to load model: {str(e)}", file=sys.stderr)
            raise

    def predict_segregation(self, wet_weight, dry_weight, plastic_weight, sensor_data=None):
        """
        Predict segregation accuracy and quality based on waste weights and sensors
        
        Args:
            wet_weight (float): Weight of wet waste in kg
            dry_weight (float): Weight of dry waste in kg
            plastic_weight (float): Weight of plastic waste in kg
            sensor_data (dict): Optional sensor readings {
                'yolo_confidence': float (0-1),
                'nir_reading': float (0-1),
                'moisture_level': float (0-100),
                'metal_detected': bool,
                'glass_detected': bool,
                'contamination_ratio': float (0-1)
            }
        
        Returns:
            dict: {
                'segregation_percentage': float (0-100),
                'bin_accuracy': {
                    'wet': float (0-100),
                    'dry': float (0-100),
                    'plastic': float (0-100)
                },
                'quality_score': float (0-100),
                'confidence': float (0-1),
                'violations': list,
                'recommendations': list,
                'total_waste': float (kg)
            }
        """
        try:
            total_waste = wet_weight + dry_weight + plastic_weight
            
            if total_waste <= 0:
                return {
                    'segregation_percentage': 0,
                    'bin_accuracy': {'wet': 0, 'dry': 0, 'plastic': 0},
                    'quality_score': 0,
                    'confidence': 0,
                    'violations': ['No waste input'],
                    'recommendations': ['Provide waste for segregation'],
                    'total_waste': 0,
                    'error': 'No waste provided'
                }

            # Prepare features for model prediction
            features = [
                wet_weight,
                dry_weight,
                plastic_weight,
                total_waste,
                wet_weight / total_waste if total_waste > 0 else 0,
                dry_weight / total_waste if total_waste > 0 else 0,
                plastic_weight / total_waste if total_waste > 0 else 0,
            ]

            # Add sensor data if provided
            if sensor_data:
                features.extend([
                    sensor_data.get('yolo_confidence', 0.85),
                    sensor_data.get('nir_reading', 0.90),
                    sensor_data.get('moisture_level', 50) / 100,
                    1.0 if sensor_data.get('metal_detected', False) else 0.0,
                    1.0 if sensor_data.get('glass_detected', False) else 0.0,
                    sensor_data.get('contamination_ratio', 0.1),
                ])

            # Get model prediction
            if hasattr(self.model, 'predict'):
                # For sklearn models
                prediction = self.model.predict([features])[0]
            else:
                # For custom models, assume it's callable
                prediction = self.model(features)

            # Normalize prediction to percentage
            segregation_percentage = float(prediction) * 100 if isinstance(prediction, (int, float)) else 85.0

            # Ensure percentage is within 0-100 range
            segregation_percentage = max(0, min(100, segregation_percentage))

            # Calculate individual bin accuracies based on ratio and model confidence
            wet_bias = 0.95 + (wet_weight / total_waste * 0.1)
            dry_bias = 0.90 + (dry_weight / total_waste * 0.1)
            plastic_bias = 0.92 + (plastic_weight / total_waste * 0.1)

            bin_accuracy = {
                'wet': min(100, segregation_percentage * wet_bias),
                'dry': min(100, segregation_percentage * dry_bias),
                'plastic': min(100, segregation_percentage * plastic_bias),
            }

            # Calculate confidence score
            confidence = min(0.99, 0.7 + (total_waste / 20 * 0.1) + (segregation_percentage / 100 * 0.2))

            # Identify violations
            violations = []
            recommendations = []

            if segregation_percentage < 70:
                violations.append('Low segregation accuracy (< 70%)')
                recommendations.append('Review segregation process for training')
            
            if segregation_percentage < 85:
                recommendations.append('Improve waste separation techniques')

            if wet_weight > 0 and bin_accuracy['wet'] < 70:
                violations.append('Wet waste segregation needs improvement')

            if plastic_weight > 0 and bin_accuracy['plastic'] < 70:
                violations.append('Plastic waste segregation accuracy low')

            if total_waste > 10:
                recommendations.append('Large waste volume - ensure proper mixing in bins')

            quality_score = min(100, segregation_percentage * 0.6 + (confidence * 100) * 0.4)

            return {
                'segregation_percentage': round(segregation_percentage, 2),
                'bin_accuracy': {
                    'wet': round(bin_accuracy['wet'], 2),
                    'dry': round(bin_accuracy['dry'], 2),
                    'plastic': round(bin_accuracy['plastic'], 2),
                },
                'quality_score': round(quality_score, 2),
                'confidence': round(confidence, 3),
                'violations': violations,
                'recommendations': recommendations,
                'total_waste': round(total_waste, 2),
            }

        except Exception as e:
            print(f"✗ Prediction error: {str(e)}", file=sys.stderr)
            return {
                'segregation_percentage': 80,
                'bin_accuracy': {'wet': 80, 'dry': 80, 'plastic': 80},
                'quality_score': 80,
                'confidence': 0.8,
                'violations': [],
                'recommendations': [],
                'total_waste': wet_weight + dry_weight + plastic_weight,
                'error': str(e)
            }


if __name__ == '__main__':
    # Example usage when called from command line
    try:
        # Load model
        model_path = Path(__file__).parent.parent / 'segregation_model.pkl'
        predictor = SegregationPredictor(str(model_path))

        # Read input from stdin
        input_data = json.loads(sys.stdin.read())

        # Make prediction
        result = predictor.predict_segregation(
            wet_weight=input_data.get('wetWeight', 0),
            dry_weight=input_data.get('dryWeight', 0),
            plastic_weight=input_data.get('plasticWeight', 0),
            sensor_data=input_data.get('sensorData', None)
        )

        # Output result as JSON
        print(json.dumps(result))

    except Exception as e:
        error_result = {
            'error': str(e),
            'segregation_percentage': 75,
            'bin_accuracy': {'wet': 75, 'dry': 75, 'plastic': 75},
            'quality_score': 75,
            'confidence': 0.75,
            'violations': ['Model error - using default prediction'],
            'recommendations': [],
            'total_waste': 0
        }
        print(json.dumps(error_result))
        sys.exit(1)
