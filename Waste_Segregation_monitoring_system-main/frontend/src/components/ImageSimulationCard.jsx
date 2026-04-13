import { useState } from 'react';
import { Card, Row, Col, Button, Alert, Spin, Space, Steps, message } from 'antd';
import { PlayCircleOutlined, CheckCircleOutlined, UploadOutlined } from '@ant-design/icons';
import WasteImageUpload from './WasteImageUpload';
import YOLOObjectDetectionDisplay from './YOLOObjectDetectionDisplay';
import RewardSummary from './RewardSummary';
import BinWeightProgress from './BinWeightProgress';

export default function ImageSimulationCard({ sessionID, citizen, onSimulationComplete, onError }) {
    const [stage, setStage] = useState('upload'); // upload | classify | process | results
    const [classification, setClassification] = useState(null);
    const [imageBase64, setImageBase64] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleImageUpload = async (file) => {
        if (!file.type.startsWith('image/')) {
            message.error('Please upload an image file');
            return false;
        }

        // Read image
        const reader = new FileReader();
        reader.onload = async (e) => {
            const imageBase64Data = e.target.result;
            setImageBase64(imageBase64Data);
            
            // Classify the image
            await classifyImage(file, imageBase64Data);
        };
        reader.readAsDataURL(file);
        return false;
    };

    const classifyImage = async (file, imageBase64Data) => {
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('image', file);

            const response = await fetch('http://localhost:3001/api/image-simulation/classify', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Classification failed');
            }

            const data = await response.json();
            setClassification(data.classification);
            setStage('classify');
            message.success('✓ Waste classified successfully!');
        } catch (err) {
            setError(err.message || 'Classification error');
            message.error(err.message || 'Failed to classify image');
        } finally {
            setLoading(false);
        }
    };

    const handleStartSimulation = async () => {
        if (!sessionID || !imageBase64) {
            setError('Session or image data missing');
            message.error('Missing session or image data');
            return;
        }

        setLoading(true);
        setError(null);
        setStage('process');

        try {
            // Extract base64 part if it includes data URI prefix
            let imageData = imageBase64;
            if (imageBase64.includes('base64,')) {
                imageData = imageBase64.split('base64,')[1];
            }

            const response = await fetch('http://localhost:3001/api/image-simulation/process', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    sessionID,
                    image: imageData,
                    description: classification?.primary_waste_type || 'waste'
                }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Simulation failed');
            }

            const data = await response.json();
            setResult(data);
            setStage('results');

            if (onSimulationComplete) {
                onSimulationComplete(data);
            }

            message.success('✓ Simulation completed successfully!');
        } catch (err) {
            setError(err.message || 'Simulation error');
            setStage('classify');
            if (onError) {
                onError(err);
            }
            message.error(err.message || 'Failed to process simulation');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setStage('upload');
        setClassification(null);
        setImageBase64(null);
        setResult(null);
        setError(null);
    };

    // Stage: Results Display
    if (stage === 'results' && result) {
        return (
            <div style={{ spacing: 24 }}>
                {/* Success Alert */}
                <Alert
                    message="✓ Simulation Completed Successfully!"
                    description="Your waste has been classified, processed, and rewards calculated."
                    type="success"
                    showIcon
                    style={{ marginBottom: 24 }}
                />

                {/* Detection Image Overlay */}
                <YOLOObjectDetectionDisplay
                    imageBase64={imageBase64}
                    classification={classification}
                    loading={false}
                />

                {/* YOLO Classification Summary */}
                <Card title="📦 YOLO Classification Results" style={{ marginBottom: 24, marginTop: 24, borderRadius: 12 }} bordered={false}>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={8}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Primary Type</p>
                                <p style={{ fontSize: 18, fontWeight: 'bold', color: '#1890ff', margin: '8px 0' }}>
                                    {result.yoloClassification?.primaryWasteType?.toUpperCase()}
                                </p>
                            </div>
                        </Col>
                        <Col xs={24} sm={8}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Items Found</p>
                                <p style={{ fontSize: 18, fontWeight: 'bold', color: '#52c41a', margin: '8px 0' }}>
                                    {result.yoloClassification?.classifiedItems?.length || 0}
                                </p>
                            </div>
                        </Col>
                        <Col xs={24} sm={8}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Weight</p>
                                <p style={{ fontSize: 18, fontWeight: 'bold', color: '#faad14', margin: '8px 0' }}>
                                    {result.yoloClassification?.estimatedWeight?.toFixed(2)}kg
                                </p>
                            </div>
                        </Col>
                    </Row>
                </Card>

                {/* Reward Summary */}
                <RewardSummary result={result} />

                {/* Bin Weight Breakdown */}
                <Card title="Bin Weight Breakdown" style={{ marginTop: 24, borderRadius: 12 }} bordered={false}>
                    <Row gutter={[16, 24]}>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Wet"
                                initial={result.binWeightBreakdown.wetInitial}
                                final={result.binWeightBreakdown.wetFinal}
                                increase={result.binWeightBreakdown.wetIncrease}
                                color="#8B4513"
                            />
                        </Col>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Dry"
                                initial={result.binWeightBreakdown.dryInitial}
                                final={result.binWeightBreakdown.dryFinal}
                                increase={result.binWeightBreakdown.dryIncrease}
                                color="#D3D3D3"
                            />
                        </Col>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Plastic"
                                initial={result.binWeightBreakdown.plasticInitial}
                                final={result.binWeightBreakdown.plasticFinal}
                                increase={result.binWeightBreakdown.plasticIncrease}
                                color="#FF6B9D"
                            />
                        </Col>
                    </Row>
                </Card>

                {/* Reset Button */}
                <Button
                    type="primary"
                    size="large"
                    icon={<CheckCircleOutlined />}
                    onClick={handleReset}
                    style={{ marginTop: 24, width: '100%' }}
                >
                    ✅ Process Another Batch
                </Button>
            </div>
        );
    }

    return (
        <Spin spinning={loading} tip={stage === 'process' ? 'Processing waste simulation...' : ''}>
            <Card
                title="🖼️ Image-Based Waste Simulation"
                style={{ borderRadius: 12 }}
                bordered={false}
            >
                {error && (
                    <Alert
                        message="Error"
                        description={error}
                        type="error"
                        showIcon
                        closable
                        onClose={() => setError(null)}
                        style={{ marginBottom: 16 }}
                    />
                )}

                {/* Steps */}
                <Steps
                    current={stage === 'upload' ? 0 : stage === 'classify' ? 1 : stage === 'process' ? 2 : 3}
                    items={[
                        { title: 'Upload Image', description: 'Select waste image' },
                        { title: 'Classify', description: 'YOLO analysis' },
                        { title: 'Process', description: 'Segregation simulation' },
                        { title: 'Results', description: 'View rewards' },
                    ]}
                    style={{ marginBottom: 24 }}
                />

                <Space direction="vertical" style={{ width: '100%' }} size="large">
                    {/* Stage 1: Upload */}
                    {stage === 'upload' && (
                        <WasteImageUpload
                            onClassificationComplete={handleImageUpload}
                            loading={loading}
                        />
                    )}

                    {/* Stage 2: Classification Results */}
                    {stage === 'classify' && classification && (
                        <>
                            <YOLOObjectDetectionDisplay
                                imageBase64={imageBase64}
                                classification={classification}
                                loading={false}
                            />

                            {/* Action Buttons */}
                            <Row gutter={[16, 16]}>
                                <Col xs={12}>
                                    <Button
                                        block
                                        onClick={() => setStage('upload')}
                                    >
                                        Change Image
                                    </Button>
                                </Col>
                                <Col xs={12}>
                                    <Button
                                        type="primary"
                                        block
                                        icon={<PlayCircleOutlined />}
                                        onClick={handleStartSimulation}
                                        loading={loading}
                                    >
                                        Start Simulation
                                    </Button>
                                </Col>
                            </Row>
                        </>
                    )}

                    {/* Stage 3: Processing */}
                    {stage === 'process' && (
                        <Alert
                            message="Processing..."
                            description="Your waste is being classified, segregated, and rewards calculated. Please wait."
                            type="info"
                            showIcon
                        />
                    )}
                </Space>
            </Card>
        </Spin>
    );
}
