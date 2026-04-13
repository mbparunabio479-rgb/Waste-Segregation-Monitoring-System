import { useState, useEffect } from 'react';
import {
    Row, Col, Card, Statistic, Progress, Typography, Divider,
    Empty, Spin, Button, InputNumber, Space
} from 'antd';
import {
    ClearOutlined, ArrowUpOutlined, ArrowDownOutlined, ThunderboltOutlined
} from '@ant-design/icons';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

/**
 * Ward Bin Dashboard Component
 * Shows real-time bin levels, segregation accuracy, and trends
 */
export default function WardBinDashboard({ wardNumber, citizenID, simulationData }) {
    const [binLevels, setBinLevels] = useState({
        wet: 0,
        plastic: 0,
        dry: 0,
    });

    const [history, setHistory] = useState([]);
    const [segregationTrend, setSegregationTrend] = useState([]);
    const [manualWet, setManualWet] = useState(0);
    const [manualPlastic, setManualPlastic] = useState(0);
    const [manualDry, setManualDry] = useState(0);

    // Update bin levels when simulation completes
    useEffect(() => {
        if (simulationData && simulationData.binWeightBreakdown) {
            const breakdown = simulationData.binWeightBreakdown;
            
            // Get final weights from simulation
            const newBinData = {
                wet: breakdown.wetFinal || 0,
                plastic: breakdown.plasticFinal || 0,
                dry: breakdown.dryFinal || 0,
            };

            // Accumulate bin levels
            setBinLevels((prev) => ({
                wet: parseFloat((prev.wet + newBinData.wet).toFixed(2)),
                plastic: parseFloat((prev.plastic + newBinData.plastic).toFixed(2)),
                dry: parseFloat((prev.dry + newBinData.dry).toFixed(2)),
            }));

            // Add to history for trends (Track each simulation entry)
            setHistory((prev) => [
                ...prev,
                {
                    timestamp: new Date().toLocaleTimeString(),
                    wet: newBinData.wet,
                    plastic: newBinData.plastic,
                    dry: newBinData.dry,
                    citizenID,
                },
            ].slice(-10)); // Keep last 10

            // Add segregation accuracy to trend
            const accuracy = simulationData.segregationPercentage || 
                           (breakdown.properlySeparatedWeight ? 
                            ((breakdown.properlySeparatedWeight / (breakdown.properlySeparatedWeight + breakdown.improperlySegregatedWeight)) * 100) : 0);
            
            setSegregationTrend((prev) => [
                ...prev,
                {
                    time: new Date().toLocaleTimeString(),
                    accuracy: Math.round(accuracy),
                    citizen: citizenID,
                },
            ].slice(-10));

            console.log('✓ Bin Dashboard Updated:', {
                wet: newBinData.wet,
                plastic: newBinData.plastic,
                dry: newBinData.dry,
                accuracy: accuracy,
            });
        }
    }, [simulationData, citizenID]);

    const totalWeight = binLevels.wet + binLevels.plastic + binLevels.dry;
    const maxCapacity = 100; // kg per bin

    // Gauge colors
    const getGaugeColor = (value, max) => {
        const percent = (value / max) * 100;
        if (percent > 80) return '#ff4d4f';
        if (percent > 60) return '#faad14';
        return '#52c41a';
    };

    // Pie chart data for composition
    const compositionData = [
        { name: 'Wet', value: binLevels.wet, fill: '#1890ff' },
        { name: 'Plastic', value: binLevels.plastic, fill: '#ff4d4f' },
        { name: 'Dry', value: binLevels.dry, fill: '#faad14' },
    ];

    const handleEmptyBins = () => {
        setBinLevels({ wet: 0, plastic: 0, dry: 0 });
        setHistory([]);
    };

    // ═══════════════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════════════

    return (
        <div style={{ padding: '20px' }}>
            {/* Header */}
            <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }} bordered={false}>
                <Row gutter={16}>
                    <Col xs={24} sm={12}>
                        <Typography.Title level={3} style={{ color: 'white', margin: 0 }}>
                            🏘️ Ward {wardNumber} - Bin Dashboard
                        </Typography.Title>
                    </Col>
                    <Col xs={24} sm={12} style={{ textAlign: 'right' }}>
                        <Button
                            danger
                            icon={<ClearOutlined />}
                            onClick={handleEmptyBins}
                            style={{ backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }}
                        >
                            Empty Bins
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* 🎯 BIN LEVELS - REAL TIME */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} lg={8}>
                    <Card
                        title={
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>💧 Wet Bin</span>
                            </div>
                        }
                        style={{ borderRadius: 12, border: `2px solid #1890ff` }}
                    >
                        <div style={{ textAlign: 'center', marginBottom: 16 }}>
                            <Progress
                                type="circle"
                                percent={Math.min((binLevels.wet / maxCapacity) * 100, 100)}
                                width={140}
                                strokeColor={{
                                    '0%': '#52c41a',
                                    '50%': '#faad14',
                                    '100%': '#ff4d4f',
                                }}
                                format={(percent) => (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                                            {binLevels.wet.toFixed(1)} kg
                                        </div>
                                        <div style={{ fontSize: 12, color: '#999' }}>
                                            {percent.toFixed(0)}%
                                        </div>
                                    </div>
                                )}
                            />
                        </div>
                        <InputNumber
                            min={0}
                            max={maxCapacity}
                            value={manualWet}
                            onChange={setManualWet}
                            style={{ width: '100%', marginTop: 12 }}
                            placeholder="Manual input (kg)"
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={8}>
                    <Card
                        title={
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>🔴 Plastic Bin</span>
                            </div>
                        }
                        style={{ borderRadius: 12, border: `2px solid #ff4d4f` }}
                    >
                        <div style={{ textAlign: 'center', marginBottom: 16 }}>
                            <Progress
                                type="circle"
                                percent={Math.min((binLevels.plastic / maxCapacity) * 100, 100)}
                                width={140}
                                strokeColor={{
                                    '0%': '#52c41a',
                                    '50%': '#faad14',
                                    '100%': '#ff4d4f',
                                }}
                                format={(percent) => (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                                            {binLevels.plastic.toFixed(1)} kg
                                        </div>
                                        <div style={{ fontSize: 12, color: '#999' }}>
                                            {percent.toFixed(0)}%
                                        </div>
                                    </div>
                                )}
                            />
                        </div>
                        <InputNumber
                            min={0}
                            max={maxCapacity}
                            value={manualPlastic}
                            onChange={setManualPlastic}
                            style={{ width: '100%', marginTop: 12 }}
                            placeholder="Manual input (kg)"
                        />
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={8}>
                    <Card
                        title={
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>📦 Dry Bin</span>
                            </div>
                        }
                        style={{ borderRadius: 12, border: `2px solid #faad14` }}
                    >
                        <div style={{ textAlign: 'center', marginBottom: 16 }}>
                            <Progress
                                type="circle"
                                percent={Math.min((binLevels.dry / maxCapacity) * 100, 100)}
                                width={140}
                                strokeColor={{
                                    '0%': '#52c41a',
                                    '50%': '#faad14',
                                    '100%': '#ff4d4f',
                                }}
                                format={(percent) => (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                                            {binLevels.dry.toFixed(1)} kg
                                        </div>
                                        <div style={{ fontSize: 12, color: '#999' }}>
                                            {percent.toFixed(0)}%
                                        </div>
                                    </div>
                                )}
                            />
                        </div>
                        <InputNumber
                            min={0}
                            max={maxCapacity}
                            value={manualDry}
                            onChange={setManualDry}
                            style={{ width: '100%', marginTop: 12 }}
                            placeholder="Manual input (kg)"
                        />
                    </Card>
                </Col>
            </Row>

            {/* 📊 COMPOSITION & TRENDS */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                {/* Composition Pie Chart */}
                <Col xs={24} lg={12}>
                    <Card title="📊 Bin Composition" style={{ borderRadius: 12 }} bordered={false}>
                        {totalWeight > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={compositionData.filter((d) => d.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, value }) =>
                                            `${name}: ${value.toFixed(1)} kg`
                                        }
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        <Tooltip formatter={(value) => `${value.toFixed(1)} kg`} />
                                        {compositionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <Empty description="No data yet" style={{ marginTop: 40 }} />
                        )}
                        <Divider />
                        <Row gutter={16}>
                            <Col xs={8}>
                                <Statistic
                                    value={binLevels.wet.toFixed(1)}
                                    suffix=" kg"
                                    title="Wet"
                                    valueStyle={{ color: '#1890ff', fontSize: 18 }}
                                />
                            </Col>
                            <Col xs={8}>
                                <Statistic
                                    value={binLevels.plastic.toFixed(1)}
                                    suffix=" kg"
                                    title="Plastic"
                                    valueStyle={{ color: '#ff4d4f', fontSize: 18 }}
                                />
                            </Col>
                            <Col xs={8}>
                                <Statistic
                                    value={binLevels.dry.toFixed(1)}
                                    suffix=" kg"
                                    title="Dry"
                                    valueStyle={{ color: '#faad14', fontSize: 18 }}
                                />
                            </Col>
                        </Row>
                    </Card>
                </Col>

                {/* Segregation Accuracy Trend */}
                <Col xs={24} lg={12}>
                    <Card title="📈 Segregation Accuracy Trend" style={{ borderRadius: 12 }} bordered={false}>
                        {segregationTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={segregationTrend}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="time" />
                                    <YAxis domain={[0, 100]} />
                                    <Tooltip
                                        formatter={(value) => `${value.toFixed(1)}%`}
                                        labelFormatter={(label) => `Time: ${label}`}
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="accuracy"
                                        stroke="#1890ff"
                                        dot={{ fill: '#1890ff', r: 4 }}
                                        activeDot={{ r: 6 }}
                                        strokeWidth={2}
                                        name="Accuracy %"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <Empty description="No segregation data yet" style={{ marginTop: 40 }} />
                        )}
                    </Card>
                </Col>
            </Row>

            {/* 📋 RECENT COLLECTIONS */}
            {history.length > 0 && (
                <Card title="📋 Recent Collection History" style={{ borderRadius: 12 }} bordered={false}>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={history}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="timestamp" />
                            <YAxis />
                            <Tooltip formatter={(value) => `${value.toFixed(1)} kg`} />
                            <Legend />
                            <Bar dataKey="wet" stackId="a" fill="#1890ff" name="Wet" />
                            <Bar dataKey="plastic" stackId="a" fill="#ff4d4f" name="Plastic" />
                            <Bar dataKey="dry" stackId="a" fill="#faad14" name="Dry" />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            )}

            {/* Total Stats */}
            <Card style={{ marginTop: 24, background: '#f0f5ff', border: 'none', borderRadius: 12 }} bordered={false}>
                <Row gutter={32}>
                    <Col xs={12} sm={6}>
                        <Statistic
                            title="Total Weight"
                            value={totalWeight.toFixed(1)}
                            suffix=" kg"
                            prefix={<ThunderboltOutlined />}
                        />
                    </Col>
                    <Col xs={12} sm={6}>
                        <Statistic
                            title="Bin Capacity Used"
                            value={Math.min(((totalWeight / (maxCapacity * 3)) * 100), 100).toFixed(0)}
                            suffix="%"
                        />
                    </Col>
                    <Col xs={12} sm={6}>
                        <Statistic
                            title="Collections Recorded"
                            value={history.length}
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Col>
                    <Col xs={12} sm={6}>
                        <Statistic
                            title="Avg Segregation"
                            value={
                                segregationTrend.length > 0
                                    ? (segregationTrend.reduce((a, b) => a + b.accuracy, 0) / segregationTrend.length).toFixed(1)
                                    : '—'
                            }
                            suffix="%"
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Col>
                </Row>
            </Card>
        </div>
    );
}
