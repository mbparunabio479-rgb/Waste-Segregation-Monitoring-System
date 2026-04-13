import { Card, Progress, Space, Tag, Row, Col, Alert, Tooltip, List } from 'antd';
import { TrophyOutlined, WarningOutlined, SmileOutlined, RobotOutlined } from '@ant-design/icons';

const tierColors = {
    'Excellent': '#52c41a',
    'Good': '#1890ff',
    'Fair': '#faad14',
    'Poor': '#f5222d',
};

const tierIcons = {
    'Excellent': '🥇',
    'Good': '🥈',
    'Fair': '🥉',
    'Poor': '⚠️',
};

export default function RewardSummary({ result }) {
    const segregationPercentage = result.segregationPercentage || 0;
    const rewardPoints = result.rewardPoints || 0;
    const tier = result.performanceTier || 'Unknown';
    const violationFlag = result.violationFlag || false;
    const mlMetrics = result.mlMetrics || {};

    return (
        <div style={{ spacing: 16 }}>
            {violationFlag && (
                <Alert
                    message="Violation Recorded"
                    description="Segregation accuracy is below 70%. Improvement needed."
                    type="error"
                    showIcon
                    icon={<WarningOutlined />}
                    style={{ marginBottom: 16 }}
                />
            )}

            <Row gutter={[16, 16]}>
                {/* Segregation Percentage */}
                <Col xs={24} sm={12}>
                    <Card style={{ borderRadius: 12 }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="large">
                            <h3 style={{ margin: 0 }}>Segregation Accuracy</h3>
                            <Progress
                                type="circle"
                                percent={segregationPercentage}
                                format={(percent) => `${percent}%`}
                                strokeColor={tierColors[tier] || '#1890ff'}
                                size={120}
                            />
                            <div style={{ textAlign: 'center' }}>
                                <Tag color={tierColors[tier]} style={{ fontSize: 14, padding: '4px 12px' }}>
                                    {tierIcons[tier]} {tier} Performance
                                </Tag>
                            </div>
                        </Space>
                    </Card>
                </Col>

                {/* Rewards Earned */}
                <Col xs={24} sm={12}>
                    <Card style={{ borderRadius: 12, background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)' }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="large">
                            <h3 style={{ margin: 0, color: '#8B6914' }}>
                                <TrophyOutlined /> Rewards Earned
                            </h3>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: 12, color: '#8B6914', margin: 0 }}>Points</p>
                                <p style={{
                                    fontSize: 48,
                                    fontWeight: 'bold',
                                    color: '#8B6914',
                                    margin: '8px 0',
                                }}>
                                    +{rewardPoints}
                                </p>
                                <p style={{ fontSize: 12, color: '#8B6914', margin: 0 }}>Total: {result.updatedTotalPoints} pts</p>
                            </div>
                        </Space>
                    </Card>
                </Col>
            </Row>

            {/* Compliance Score */}
            <Card style={{ marginTop: 16, borderRadius: 12 }}>
                <h4>Updated Compliance Score</h4>
                <Progress
                    percent={Math.min(result.updatedComplianceScore, 100)}
                    format={(percent) => `${percent.toFixed(1)}/100`}
                    strokeColor="#1890ff"
                    size="large"
                />
            </Card>

            {/* ML Model Metrics */}
            {mlMetrics && (mlMetrics.confidence || mlMetrics.qualityScore) && (
                <Card style={{ marginTop: 16, borderRadius: 12, background: '#f0f5ff' }}>
                    <Space direction="vertical" style={{ width: '100%' }} size="large">
                        <h4 style={{ margin: 0 }}>
                            <RobotOutlined /> ML Model Analysis
                        </h4>
                        
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <Tooltip title={`Model prediction confidence: ${(mlMetrics.confidence * 100).toFixed(1)}%`}>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ fontSize: 12, margin: '0 0 8px 0' }}>Model Confidence</p>
                                        <Progress
                                            type="circle"
                                            percent={Math.round(mlMetrics.confidence * 100)}
                                            size={80}
                                            strokeColor="#1890ff"
                                            format={(p) => `${p}%`}
                                        />
                                    </div>
                                </Tooltip>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Tooltip title={`Overall quality score: ${mlMetrics.qualityScore || 80}/100`}>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ fontSize: 12, margin: '0 0 8px 0' }}>Quality Score</p>
                                        <Progress
                                            type="circle"
                                            percent={Math.round(mlMetrics.qualityScore || 80)}
                                            size={80}
                                            strokeColor={mlMetrics.qualityScore >= 80 ? '#52c41a' : '#faad14'}
                                            format={(p) => `${p}`}
                                        />
                                    </div>
                                </Tooltip>
                            </Col>
                            <Col xs={24} sm={8}>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ fontSize: 12, margin: '0 0 8px 0' }}>Model Prediction</p>
                                    <p style={{ fontSize: 20, fontWeight: 'bold', color: '#1890ff', margin: 0 }}>
                                        🤖
                                    </p>
                                    <p style={{ fontSize: 11, color: '#666', margin: '8px 0 0 0' }}>
                                        ML-powered accuracy
                                    </p>
                                </div>
                            </Col>
                        </Row>

                        {/* Recommendations */}
                        {mlMetrics.recommendations && mlMetrics.recommendations.length > 0 && (
                            <div>
                                <h4 style={{ margin: '8px 0' }}>Recommendations</h4>
                                <List
                                    dataSource={mlMetrics.recommendations}
                                    renderItem={(rec) => (
                                        <List.Item style={{ padding: '4px 0' }}>
                                            <p style={{ margin: 0, fontSize: 12 }}>💡 {rec}</p>
                                        </List.Item>
                                    )}
                                />
                            </div>
                        )}
                    </Space>
                </Card>
            )}
        </div>
    );
}
