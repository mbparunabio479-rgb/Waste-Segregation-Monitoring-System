import { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Spin, Alert, Table, Empty, Button, Space, Statistic } from 'antd';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import {
    ReloadOutlined,
    LogoutOutlined,
    CheckCircleOutlined,
    AlertOutlined,
    TeamOutlined,
    ClearOutlined,
} from '@ant-design/icons';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { adminService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

export default function AdminDashboard() {
    const [summary, setSummary] = useState(null);
    const [wardData, setWardData] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [topCitizens, setTopCitizens] = useState([]);
    const [violations, setViolations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [autoRefresh, setAutoRefresh] = useState(true);
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchAnalytics();

        const interval = autoRefresh
            ? setInterval(fetchAnalytics, 30000)
            : null;

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [autoRefresh]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const [summaryRes, wardRes, trendRes, topRes, violationRes] = await Promise.all([
                adminService.getDashboardSummary(),
                adminService.getWardSegregation(),
                adminService.getWeeklyTrend(),
                adminService.getTopCitizens(),
                adminService.getViolationReports(),
            ]);

            setSummary(summaryRes.data);
            setWardData(wardRes.data);
            setTrendData(trendRes.data);
            setTopCitizens(topRes.data);
            setViolations(violationRes.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load analytics');
            console.error('Analytics error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const topCitizensColumns = [
        {
            title: 'Rank',
            key: 'rank',
            render: (_, __, idx) => idx + 1,
            width: 60,
        },
        {
            title: 'Citizen Name',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Citizen ID',
            dataIndex: 'citizenID',
            key: 'citizenID',
        },
        {
            title: 'Collections',
            dataIndex: 'totalCollections',
            key: 'totalCollections',
            sorter: (a, b) => a.totalCollections - b.totalCollections,
        },
        {
            title: 'Points',
            dataIndex: 'totalPoints',
            key: 'totalPoints',
            render: (points) => <strong style={{ color: '#2e7d32' }}>+{points}</strong>,
            sorter: (a, b) => a.totalPoints - b.totalPoints,
        },
        {
            title: 'Compliance Score',
            dataIndex: 'complianceScore',
            key: 'complianceScore',
            render: (score) => `${Math.round(score)}%`,
        },
    ];

    const violationsColumns = [
        {
            title: 'Violation Date',
            dataIndex: 'date',
            key: 'date',
            render: (date) => new Date(date).toLocaleDateString(),
        },
        {
            title: 'Citizen ID',
            dataIndex: 'citizenID',
            key: 'citizenID',
        },
        {
            title: 'Citizen Name',
            dataIndex: 'citizenName',
            key: 'citizenName',
        },
        {
            title: 'Ward No',
            dataIndex: 'wardNumber',
            key: 'wardNumber',
        },
        {
            title: 'Segregation %',
            dataIndex: 'segregationPercentage',
            key: 'segregationPercentage',
            render: (pct) => `${pct.toFixed(1)}%`,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <span style={{ color: status === 'Critical' ? '#ff4d4f' : '#faad14' }}>
                    {status}
                </span>
            ),
        },
    ];

    if (loading && !summary) {
        return (
            <DashboardLayout role="admin">
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin size="large" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="admin">
            {error && (
                <Alert
                    message="Error"
                    description={error}
                    type="error"
                    showIcon
                    closable
                    onClose={() => setError('')}
                    style={{ marginBottom: 20 }}
                />
            )}

            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={2}>📊 Analytics Dashboard</Title>
                </Col>
                <Col>
                    <Space>
                        <Button
                            type="primary"
                            icon={<ReloadOutlined />}
                            onClick={fetchAnalytics}
                            loading={loading}
                        >
                            Refresh
                        </Button>
                        <Button
                            type={autoRefresh ? 'primary' : 'default'}
                            onClick={() => setAutoRefresh(!autoRefresh)}
                        >
                            {autoRefresh ? 'Auto-Refresh: ON' : 'Auto-Refresh: OFF'}
                        </Button>
                        <Button
                            type="text"
                            danger
                            icon={<LogoutOutlined />}
                            onClick={handleLogout}
                        >
                            Logout
                        </Button>
                    </Space>
                </Col>
            </Row>

            {/* Key Metrics */}
            {summary && (
                <Row gutter={[20, 20]}>
                    <Col xs={24} sm={12} lg={6}>
                        <StatCard
                            title="Total Collections"
                            value={summary.totalCollections}
                            icon={<ClearOutlined />}
                            color="teal"
                            delay={1}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <StatCard
                            title="Active Citizens"
                            value={summary.activeCitizens}
                            icon={<TeamOutlined />}
                            color="blue"
                            delay={2}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <StatCard
                            title="Avg Segregation"
                            value={Math.round(summary.avgSegregation)}
                            suffix="%"
                            icon={<CheckCircleOutlined />}
                            color="green"
                            delay={3}
                        />
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                        <StatCard
                            title="Violations"
                            value={summary.violationCount}
                            icon={<AlertOutlined />}
                            color="red"
                            delay={4}
                        />
                    </Col>
                </Row>
            )}

            {/* Charts */}
            <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                <Col xs={24} lg={12}>
                    <Card
                        title="Ward-wise Segregation Performance"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                        loading={loading}
                    >
                        {wardData && wardData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={wardData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="wardNumber" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="avgSegregation" fill="#2e7d32" name="Avg Segregation %" />
                                    <Bar dataKey="totalCollections" fill="#1890ff" name="Collections" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <Empty description="No data available" />
                        )}
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card
                        title="7-Day Collection Trend"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                        loading={loading}
                    >
                        {trendData && trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={trendData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="collections"
                                        stroke="#1890ff"
                                        name="Collections"
                                        strokeWidth={2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="avgSegregation"
                                        stroke="#2e7d32"
                                        name="Avg Segregation %"
                                        strokeWidth={2}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <Empty description="No data available" />
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Tables */}
            <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                <Col xs={24}>
                    <Card
                        title="🏆 Top Citizens by Rewards"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                        loading={loading}
                    >
                        <Table
                            columns={topCitizensColumns}
                            dataSource={topCitizens}
                            pagination={{ pageSize: 10 }}
                            rowKey="citizenID"
                            size="middle"
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                <Col xs={24}>
                    <Card
                        title="⚠️ Recent Violations"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                        loading={loading}
                    >
                        <Table
                            columns={violationsColumns}
                            dataSource={violations}
                            pagination={{ pageSize: 10 }}
                            rowKey={(_, idx) => idx}
                            size="middle"
                        />
                    </Card>
                </Col>
            </Row>

            <div style={{ textAlign: 'center', marginTop: 32, marginBottom: 20 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                    {autoRefresh
                        ? 'Data auto-refreshes every 30 seconds'
                        : 'Auto-refresh is disabled. Click Refresh to update data.'}
                </Text>
            </div>
        </DashboardLayout>
    );
}
