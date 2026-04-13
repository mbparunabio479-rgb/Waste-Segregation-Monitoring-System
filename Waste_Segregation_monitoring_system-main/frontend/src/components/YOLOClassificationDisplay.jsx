import { Card, Row, Col, Tag, Progress, Space, List, Rate, Badge, Statistic, Tooltip } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

export default function YOLOClassificationDisplay({ classification, loading = false }) {
    if (!classification || loading) {
        return null;
    }

    const { classified_items, primary_waste_type, waste_composition, estimated_total_weight, quality_assessment, accuracy, recommendations } = classification;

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

    const getQualityColor = (quality) => {
        const colors = {
            'Excellent': '#52c41a',
            'Good': '#1890ff',
            'Fair': '#faad14',
            'Poor': '#f5222d',
        };
        return colors[quality] || '#bfbfbf';
    };

    return (
        <div style={{ spacing: 16 }}>
            {/* Primary Waste Type */}
            <Card style={{ borderRadius: 12, marginBottom: 16 }} bordered={false}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                        <Statistic
                            title="Primary Waste Type"
                            value={primary_waste_type?.toUpperCase()}
                            prefix="📦"
                            valueStyle={{ color: getTypeColor(primary_waste_type) }}
                        />
                    </Col>
                    <Col xs={24} sm={12}>
                        <Statistic
                            title="Estimated Total Weight"
                            value={estimated_total_weight}
                            suffix="kg"
                            prefix="⚖️"
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Col>
                </Row>
            </Card>

            {/* Quality Assessment and Accuracy */}
            <Card title="Quality Assessment" style={{ borderRadius: 12, marginBottom: 16 }} bordered={false}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: '0 0 8px 0' }}>Assessment</p>
                            <Tag color={getQualityColor(quality_assessment)} style={{ fontSize: 14, padding: '4px 12px' }}>
                                {quality_assessment}
                            </Tag>
                        </div>
                    </Col>
                    <Col xs={24} sm={12}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 12, color: '#666', margin: '0 0 8px 0' }}>YOLO Accuracy</p>
                            <Progress
                                type="circle"
                                percent={Math.round(accuracy * 100)}
                                size={100}
                                strokeColor="#1890ff"
                                format={(p) => `${p}%`}
                            />
                        </div>
                    </Col>
                </Row>
            </Card>

            {/* Classified Items */}
            <Card title="Classified Items" style={{ borderRadius: 12, marginBottom: 16 }} bordered={false}>
                <List
                    dataSource={classified_items}
                    renderItem={(item, idx) => (
                        <List.Item key={idx}>
                            <List.Item.Meta
                                avatar={
                                    <Badge
                                        color={getTypeColor(item.type)}
                                        text={<span style={{ fontSize: 14, fontWeight: 600 }}>{item.type.toUpperCase()}</span>}
                                    />
                                }
                                title={
                                    <div>
                                        <span style={{ marginRight: 8 }}>{item.details}</span>
                                        <Tag color="blue" style={{ marginRight: 8 }}>Qty: {item.quantity}</Tag>
                                    </div>
                                }
                                description={
                                    <Row gutter={[16, 0]}>
                                        <Col>
                                            <span style={{ fontSize: 12 }}>
                                                Weight: <strong>{item.weight_kg}kg</strong>
                                            </span>
                                        </Col>
                                        <Col>
                                            <Tooltip title={`Detection confidence: ${(item.confidence * 100).toFixed(1)}%`}>
                                                <span style={{ fontSize: 12 }}>
                                                    Confidence: <strong>{(item.confidence * 100).toFixed(0)}%</strong>
                                                </span>
                                            </Tooltip>
                                        </Col>
                                    </Row>
                                }
                            />
                        </List.Item>
                    )}
                />
            </Card>

            {/* Waste Composition */}
            <Card title="Waste Composition" style={{ borderRadius: 12, marginBottom: 16 }} bordered={false}>
                <Row gutter={[16, 16]}>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 10, color: '#666', margin: 0 }}>Organic</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#52c41a',
                                margin: '4px 0'
                            }}>
                                {Math.round(waste_composition.organic * 100)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 10, color: '#666', margin: 0 }}>Recyclable</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#1890ff',
                                margin: '4px 0'
                            }}>
                                {Math.round(waste_composition.recyclable * 100)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 10, color: '#666', margin: 0 }}>Hazardous</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#f5222d',
                                margin: '4px 0'
                            }}>
                                {Math.round(waste_composition.hazardous * 100)}%
                            </p>
                        </div>
                    </Col>
                    <Col xs={12} sm={6}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 10, color: '#666', margin: 0 }}>Other</p>
                            <p style={{
                                fontSize: 20,
                                fontWeight: 'bold',
                                color: '#bfbfbf',
                                margin: '4px 0'
                            }}>
                                {Math.round(waste_composition.other * 100)}%
                            </p>
                        </div>
                    </Col>
                </Row>
            </Card>

            {/* Recommendations */}
            {recommendations && recommendations.length > 0 && (
                <Card title="🎯 Recommendations" style={{ borderRadius: 12 }} bordered={false}>
                    <List
                        dataSource={recommendations}
                        renderItem={(rec, idx) => (
                            <List.Item key={idx} style={{ padding: '4px 0' }}>
                                <List.Item.Meta
                                    avatar={
                                        <CheckCircleOutlined style={{ color: '#52c41a', marginTop: 4 }} />
                                    }
                                    title={rec}
                                    description=""
                                />
                            </List.Item>
                        )}
                    />
                </Card>
            )}
        </div>
    );
}
