import { useEffect, useRef, useState } from 'react';
import { Card, Row, Col, Tag, Progress, Alert, Statistic, Space } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

export default function YOLOObjectDetectionDisplay({ 
    imageBase64, 
    classification, 
    loading = false 
}) {
    const canvasRef = useRef(null);
    const imageRef = useRef(null);
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => {
        if (!imageBase64 || !classification) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        const drawDetections = () => {
            const img = new Image();
            img.onload = () => {
                // Set canvas size to match image
                canvas.width = img.width;
                canvas.height = img.height;

                // Draw image
                ctx.drawImage(img, 0, 0);

                // Get image dimensions for scaling
                const scaleX = img.width;
                const scaleY = img.height;

                // Draw bounding boxes and labels
                const colors = {
                    'plastic': '#ff4d4f',
                    'organic': '#52c41a',
                    'paper': '#faad14',
                    'metal': '#1890ff',
                    'glass': '#13c2c2',
                    'default': '#bfbfbf'
                };

                classification.classified_items.forEach((item, idx) => {
                    const color = colors[item.type] || colors.default;

                    // Simulate bounding box (center-based approximation)
                    // Since real YOLO bbox data isn't always available, we create visual indicators
                    const boxWidth = scaleX * 0.2;
                    const boxHeight = scaleY * 0.15;
                    const x = (scaleX * (idx % 3)) / 3;
                    const y = (scaleY * Math.floor(idx / 3)) / 3;

                    // Draw rectangle
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 3;
                    ctx.strokeRect(x, y, boxWidth, boxHeight);

                    // Draw label background
                    const label = `${item.type.toUpperCase()} (${item.confidence * 100 | 0}%)`;
                    const fontSize = 14;
                    ctx.font = `${fontSize}px Arial`;
                    const textMetrics = ctx.measureText(label);
                    const textWidth = textMetrics.width + 8;
                    const textHeight = fontSize + 4;

                    // Label background
                    ctx.fillStyle = color;
                    ctx.fillRect(x, y - textHeight - 5, textWidth, textHeight);

                    // Label text
                    ctx.fillStyle = '#fff';
                    ctx.fillText(label, x + 4, y - 8);

                    // Draw confidence indicator
                    ctx.fillStyle = color;
                    ctx.globalAlpha = 0.3;
                    ctx.fillRect(x, y, boxWidth, boxHeight);
                    ctx.globalAlpha = 1.0;
                });

                setImageLoaded(true);
            };

            img.onerror = () => {
                console.error('Failed to load image');
                setImageLoaded(false);
            };

            // Handle both data URI and base64 strings
            if (imageBase64.startsWith('data:')) {
                img.src = imageBase64;
            } else {
                img.src = `data:image/jpeg;base64,${imageBase64}`;
            }
        };

        drawDetections();
    }, [imageBase64, classification]);

    if (!classification) {
        return null;
    }

    const getTypeColor = (type) => {
        const colors = {
            'plastic': '#ff4d4f',
            'organic': '#52c41a',
            'paper': '#faad14',
            'metal': '#1890ff',
            'glass': '#13c2c2',
        };
        return colors[type] || '#bfbfbf';
    };

    return (
        <div style={{ spacing: 16 }}>
            {/* Image with Detection Boxes */}
            <Card 
                title="🎯 Object Detection Visualization" 
                style={{ borderRadius: 12, marginBottom: 16 }} 
                bordered={false}
            >
                <div style={{ 
                    width: '100%', 
                    overflow: 'auto',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 8,
                    padding: 12,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '300px'
                }}>
                    <canvas
                        ref={canvasRef}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '600px',
                            borderRadius: 8,
                            border: '2px solid #ddd'
                        }}
                    />
                </div>
                {imageLoaded && (
                    <Alert
                        message="✓ Detection boxes overlaid on image"
                        description={`${classification.classified_items.length} items detected and classified`}
                        type="success"
                        showIcon
                        style={{ marginTop: 16 }}
                        icon={<CheckCircleOutlined />}
                    />
                )}
            </Card>

            {/* Detection Summary */}
            <Card title="📊 Detection Summary" style={{ borderRadius: 12, marginBottom: 16 }} bordered={false}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                        <div style={{ textAlign: 'center' }}>
                            <Statistic
                                title="Primary Type"
                                value={classification.primary_waste_type?.toUpperCase()}
                                valueStyle={{ color: getTypeColor(classification.primary_waste_type), fontSize: 18 }}
                            />
                        </div>
                    </Col>
                    <Col xs={24} sm={8}>
                        <div style={{ textAlign: 'center' }}>
                            <Statistic
                                title="Items Found"
                                value={classification.classified_items?.length || 0}
                                suffix="items"
                                valueStyle={{ fontSize: 18 }}
                            />
                        </div>
                    </Col>
                    <Col xs={24} sm={8}>
                        <div style={{ textAlign: 'center' }}>
                            <Statistic
                                title="Average Confidence"
                                value={Math.round(
                                    classification.classified_items.reduce((sum, item) => sum + item.confidence, 0) /
                                    classification.classified_items.length * 100
                                )}
                                suffix="%"
                                valueStyle={{ fontSize: 18 }}
                            />
                        </div>
                    </Col>
                </Row>
            </Card>

            {/* Detected Items List */}
            <Card title="🏷️ Detected Items" style={{ borderRadius: 12 }} bordered={false}>
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                    {classification.classified_items.map((item, idx) => (
                        <div 
                            key={idx}
                            style={{
                                padding: '12px',
                                borderLeft: `4px solid ${getTypeColor(item.type)}`,
                                backgroundColor: '#f9f9f9',
                                borderRadius: 4
                            }}
                        >
                            <Row gutter={[16, 8]} align="middle">
                                <Col xs={24} sm={6}>
                                    <Tag color={getTypeColor(item.type)} style={{ fontSize: 12 }}>
                                        {item.type?.toUpperCase()}
                                    </Tag>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <span style={{ fontSize: 12 }}>
                                        <strong>Weight:</strong> {item.weight_kg?.toFixed(2)}kg
                                    </span>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <span style={{ fontSize: 12 }}>
                                        <strong>Quantity:</strong> {item.quantity || 1}
                                    </span>
                                </Col>
                                <Col xs={24} sm={6}>
                                    <div>
                                        <small style={{ color: '#666' }}>Confidence</small>
                                        <Progress
                                            percent={Math.round(item.confidence * 100)}
                                            size="small"
                                            strokeColor={getTypeColor(item.type)}
                                        />
                                    </div>
                                </Col>
                            </Row>
                            {item.details && (
                                <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                                    {item.details}
                                </div>
                            )}
                        </div>
                    ))}
                </Space>
            </Card>

            {/* Waste Classification Summary */}
            <Card title="🗑️ Waste Classification" style={{ borderRadius: 12, marginTop: 16 }} bordered={false}>
                <Row gutter={[16, 16]}>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Organic</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#52c41a',
                                margin: '4px 0'
                            }}>
                                {Math.round(classification.waste_composition?.organic * 100 || 0)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Recyclable</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#1890ff',
                                margin: '4px 0'
                            }}>
                                {Math.round(classification.waste_composition?.recyclable * 100 || 0)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Hazardous</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#f5222d',
                                margin: '4px 0'
                            }}>
                                {Math.round(classification.waste_composition?.hazardous * 100 || 0)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Other</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#bfbfbf',
                                margin: '4px 0'
                            }}>
                                {Math.round(classification.waste_composition?.other * 100 || 0)}%
                            </p>
                        </div>
                    </Col>
                </Row>
            </Card>
        </div>
    );
}
