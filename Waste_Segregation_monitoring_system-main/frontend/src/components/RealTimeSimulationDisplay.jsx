import { Card, Row, Col, Statistic, Progress, Typography, Space, Divider, Alert } from 'antd';
import { TrophyOutlined, ThunderboltOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, Legend } from 'recharts';

const { Title, Text } = Typography;

/**
 * Real-Time Simulation Display Component
 * Shows live weight calculations and segregation progress
 */
export default function RealTimeSimulationDisplay({ 
    simulationData, 
    scannedCitizen, 
    isProcessing,
    mode = 'manual'
}) {
    if (!simulationData && !isProcessing) return null;

    // Extract data
    const wasteInput = simulationData?.wasteInput || {};
    const segregationResult = simulationData?.segregationResult || {};
    const mlMetrics = simulationData?.mlModelMetrics || {};
    const rewardInfo = simulationData?.rewardInfo || {};
    const yoloData = simulationData?.yoloClassification || {};

    // Bin data for chart
    const binData = [
        { name: 'Wet', initial: wasteInput.wetInitial || 0, final: segregationResult.wetFinal || 0, fill: '#1890ff' },
        { name: 'Plastic', initial: wasteInput.plasticInitial || 0, final: segregationResult.plasticFinal || 0, fill: '#ff4d4f' },
        { name: 'Dry', initial: wasteInput.dryInitial || 0, final: segregationResult.dryFinal || 0, fill: '#faad14' },
    ];

    // Reword tier color
    const getRewardColor = (tier) => {
        switch (tier) {
            case 'Excellent':
                return '#52c41a';
            case 'Good':
                return '#1890ff';
            case 'Fair':
                return '#faad14';
            case 'Poor':
                return '#ff4d4f';
            default:
                return '#999';
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            {/* Header with Citizen Info */}
            {scannedCitizen && (
                <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }} bordered={false}>
                    <Row gutter={24}>
                        <Col xs={24} sm={12}>
                            <Title level={3} style={{ color: 'white', margin: 0 }}>
                                👤 {scannedCitizen.name || scannedCitizen.citizenID}
                            </Title>
                            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                                Citizen ID: {scannedCitizen.citizenID}
                            </Text>
                        </Col>
                        <Col xs={24} sm={12} style={{ textAlign: 'right' }}>
                            <Title level={4} style={{ color: 'white', margin: 0 }}>
                                🏘️ Ward {scannedCitizen.wardNumber}
                            </Title>
                            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                                House {scannedCitizen.houseNumber}
                            </Text>
                        </Col>
                    </Row>
                </Card>
            )}

            {/* Processing State */}
            {isProcessing && !simulationData && (
                <Card style={{ textAlign: 'center', marginBottom: 24, borderRadius: 12 }} bordered={false}>
                    <div style={{ padding: '40px 20px' }}>
                        <div style={{
                            fontSize: 48,
                            marginBottom: 16,
                            animation: 'spin 2s linear infinite'
                        }}>
                            ⚙️
                        </div>
                        <Title level={4}>Processing Waste Simulation...</Title>
                        <Text type="secondary">
                            Running segregation model and calculating rewards
                        </Text>
                    </div>
                </Card>
            )}

            {simulationData && (
                <>
                    {/* 🎯 KEY METRICS */}
                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                        {/* Segregation Accuracy */}
                        <Col xs={24} md={12} lg={6}>
                            <Card style={{ borderRadius: 12, textAlign: 'center' }} bordered={false}>
                                <Statistic
                                    title="🎯 Segregation %"
                                    value={segregationResult.segregationPercentage || 0}
                                    suffix="%"
                                    valueStyle={{
                                        color: segregationResult.segregationPercentage >= 85 ? '#52c41a' : 
                                               segregationResult.segregationPercentage >= 70 ? '#faad14' : '#ff4d4f'
                                    }}
                                />
                                <Progress
                                    type="circle"
                                    percent={segregationResult.segregationPercentage || 0}
                                    width={120}
                                    strokeColor={{
                                        '0%': '#ff4d4f',
                                        '50%': '#faad14',
                                        '100%': '#52c41a',
                                    }}
                                    format={(percent) => `${percent.toFixed(0)}%`}
                                />
                            </Card>
                        </Col>

                        {/* Confidence Score */}
                        <Col xs={24} md={12} lg={6}>
                            <Card style={{ borderRadius: 12, textAlign: 'center' }} bordered={false}>
                                <Statistic
                                    title="🤖 ML Confidence"
                                    value={mlMetrics.confidence * 100 || 0}
                                    suffix="%"
                                    valueStyle={{ color: '#1890ff' }}
                                />
                                <Progress
                                    type="circle"
                                    percent={mlMetrics.confidence * 100 || 0}
                                    width={120}
                                    strokeColor="#1890ff"
                                    format={(percent) => `${percent.toFixed(0)}%`}
                                />
                            </Card>
                        </Col>

                        {/* Reward Points */}
                        <Col xs={24} md={12} lg={6}>
                            <Card style={{ borderRadius: 12, textAlign: 'center', background: '#fffbe6', borderColor: '#faad14' }} bordered={false}>
                                <Statistic
                                    title="🏆 Reward Points"
                                    value={rewardInfo.points || 0}
                                    prefix={<TrophyOutlined />}
                                    valueStyle={{ color: '#faad14', fontSize: 24 }}
                                />
                                <Text strong style={{ fontSize: 14, color: getRewardColor(rewardInfo.tier) }}>
                                    {rewardInfo.tier || 'Pending'}
                                </Text>
                            </Card>
                        </Col>

                        {/* Total Weight */}
                        <Col xs={24} md={12} lg={6}>
                            <Card style={{ borderRadius: 12, textAlign: 'center', background: '#f0f5ff', borderColor: '#1890ff' }} bordered={false}>
                                <Statistic
                                    title="⚖️ Total Processed"
                                    value={segregationResult.totalProcessed || 0}
                                    suffix=" kg"
                                    prefix={<ThunderboltOutlined />}
                                    valueStyle={{ color: '#1890ff' }}
                                />
                            </Card>
                        </Col>
                    </Row>

                    {/* Violation Alert */}
                    {simulationData.violationFlag && (
                        <Alert
                            message="⚠️ Violation Recorded"
                            description="Segregation accuracy below 70%. Compliance score may be affected."
                            type="error"
                            showIcon
                            style={{ marginBottom: 24, borderRadius: 8 }}
                            icon={<WarningOutlined />}
                        />
                    )}

                    {/* 📊 BIN WEIGHTS COMPARISON */}
                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                        <Col xs={24} lg={12}>
                            <Card title="📊 Bin Weight Breakdown (Before → After)" style={{ borderRadius: 12 }} bordered={false}>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={binData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip formatter={(value) => `${value.toFixed(2)} kg`} />
                                        <Legend />
                                        <Bar dataKey="initial" fill="#d9d9d9" name="Input" radius={[8, 8, 0, 0]} />
                                        <Bar dataKey="final" name="Output" radius={[8, 8, 0, 0]}>
                                            {binData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.fill} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </Card>
                        </Col>

                        {/* Segregation Accuracy Breakdown */}
                        <Col xs={24} lg={12}>
                            <Card title="✅ Segregation Accuracy" style={{ borderRadius: 12 }} bordered={false}>
                                <Row gutter={[16, 16]}>
                                    <Col xs={24} sm={12}>
                                        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f6ffed', borderRadius: 8 }}>
                                            <div style={{ fontSize: 32, color: '#52c41a', fontWeight: 'bold', marginBottom: 8 }}>✓</div>
                                            <p style={{ margin: 0, fontSize: 12, color: '#666' }}>Properly Segregated</p>
                                            <p style={{ 
                                                margin: '8px 0 0 0', 
                                                fontSize: 20, 
                                                fontWeight: 'bold', 
                                                color: '#52c41a' 
                                            }}>
                                                {(simulationData.binWeightBreakdown?.properlySeparatedWeight || 0).toFixed(2)}kg
                                            </p>
                                            <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#666' }}>
                                                ({simulationData.segregationPercentage}%)
                                            </p>
                                        </div>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#fff1f0', borderRadius: 8 }}>
                                            <div style={{ fontSize: 32, color: '#ff4d4f', fontWeight: 'bold', marginBottom: 8 }}>✗</div>
                                            <p style={{ margin: 0, fontSize: 12, color: '#666' }}>Improperly Segregated</p>
                                            <p style={{ 
                                                margin: '8px 0 0 0', 
                                                fontSize: 20, 
                                                fontWeight: 'bold', 
                                                color: '#ff4d4f' 
                                            }}>
                                                {(simulationData.binWeightBreakdown?.improperlySegregatedWeight || 0).toFixed(2)}kg
                                            </p>
                                            <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#666' }}>
                                                ({(100 - simulationData.segregationPercentage).toFixed(1)}%)
                                            </p>
                                        </div>
                                    </Col>
                                </Row>
                            </Card>
                        </Col>
                    </Row>



                    {/* Bin Transitions */}
                    <Card title="🗑️ Bin Status" style={{ marginTop: 24, borderRadius: 12 }} bordered={false}>
                        <Row gutter={16}>
                            <Col xs={8}>
                                <Space direction="vertical">
                                    <Text strong type="secondary">Wet</Text>
                                    <Text>📥 {wasteInput.wetInitial?.toFixed(2) || 0} kg</Text>
                                    <Text strong style={{ color: '#1890ff' }}>
                                        📤 {segregationResult.wetFinal?.toFixed(2) || 0} kg
                                    </Text>
                                </Space>
                            </Col>
                            <Col xs={8}>
                                <Space direction="vertical">
                                    <Text strong type="secondary">Plastic</Text>
                                    <Text>📥 {wasteInput.plasticInitial?.toFixed(2) || 0} kg</Text>
                                    <Text strong style={{ color: '#ff4d4f' }}>
                                        📤 {segregationResult.plasticFinal?.toFixed(2) || 0} kg
                                    </Text>
                                </Space>
                            </Col>
                            <Col xs={8}>
                                <Space direction="vertical">
                                    <Text strong type="secondary">Dry</Text>
                                    <Text>📥 {wasteInput.dryInitial?.toFixed(2) || 0} kg</Text>
                                    <Text strong style={{ color: '#faad14' }}>
                                        📤 {segregationResult.dryFinal?.toFixed(2) || 0} kg
                                    </Text>
                                </Space>
                            </Col>
                        </Row>
                    </Card>

                    {/* YOLO Classification (if image-based) */}
                    {mode === 'image' && yoloData.classifiedItems && (
                        <Card title="🔍 YOLO Classification Results" style={{ marginTop: 24, borderRadius: 12 }} bordered={false}>
                            <Row gutter={[16, 16]}>
                                <Col xs={24}>
                                    <Row gutter={16}>
                                        <Col xs={12}>
                                            <Statistic
                                                title="YOLO Accuracy"
                                                value={yoloData.yoloAccuracy || 0}
                                                suffix="%"
                                                valueStyle={{ color: '#1890ff' }}
                                            />
                                        </Col>
                                        <Col xs={12}>
                                            <Statistic
                                                title="Waste Type"
                                                value={yoloData.primaryWasteType || '—'}
                                                valueStyle={{ color: '#52c41a' }}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col xs={24}>
                                    <Divider />
                                    <Text strong>Classified Items:</Text>
                                    <ul style={{ marginTop: 12 }}>
                                        {yoloData.classifiedItems?.slice(0, 5).map((item, idx) => (
                                            <li key={idx}>
                                                <strong>{item.type}</strong> - {(item.confidence * 100).toFixed(1)}% confidence,{' '}
                                                {item.quantity} items (~{item.weight_kg} kg)
                                            </li>
                                        ))}
                                    </ul>
                                </Col>
                            </Row>
                        </Card>
                    )}

                    {/* 📈 ML MODEL DETAILS */}
                    <Card title="🤖 ML Model Analysis" style={{ borderRadius: 12 }} bordered={false}>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={6}>
                                <Statistic
                                    title="Quality Score"
                                    value={(mlMetrics.qualityScore * 100)?.toFixed(1) || 0}
                                    suffix="%"
                                    valueStyle={{ color: '#1890ff' }}
                                />
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Statistic
                                    title="Bin Accuracy"
                                    value="—"
                                    suffix=""
                                />
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Statistic
                                    title="Violations"
                                    value={mlMetrics.violations?.length || 0}
                                    valueStyle={{ color: mlMetrics.violations?.length > 0 ? '#ff4d4f' : '#52c41a' }}
                                />
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Statistic
                                    title="Status"
                                    value="✓ Complete"
                                    valueStyle={{ color: '#52c41a' }}
                                />
                            </Col>
                        </Row>

                        {mlMetrics.recommendations && mlMetrics.recommendations.length > 0 && (
                            <>
                                <Divider />
                                <Text strong>💡 Recommendations:</Text>
                                <ul style={{ marginTop: 12 }}>
                                    {mlMetrics.recommendations.map((rec, idx) => (
                                        <li key={idx}>{rec}</li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </Card>
                </>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
