import { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Progress, Tag, List, Button, Spin, Alert } from 'antd';
import {
    CheckCircleOutlined,
    TrophyOutlined,
    ReconciliationOutlined,
    StarOutlined,
    LogoutOutlined,
    CarOutlined,
} from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import PublicTransportRedeemModal from '../components/PublicTransportRedeemModal';
import { citizenService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

export default function CitizenDashboard() {
    const [profile, setProfile] = useState(null);
    const [history, setHistory] = useState([]);
    const [qrData, setQrData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showRedeemModal, setShowRedeemModal] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchCitizenData();
    }, []);

    const fetchCitizenData = async () => {
        setLoading(true);
        try {
            const [profileRes, historyRes, qrRes] = await Promise.all([
                citizenService.getMyProfile(),
                citizenService.getCollectionHistory(),
                citizenService.getQRData(),
            ]);
            
            setProfile(profileRes.data);
            setHistory(historyRes.data.collectionHistory || []);
            setQrData(qrRes.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load data');
            console.error('Error fetching citizen data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const renderQRCode = () => {
        if (!qrData) return null;
        const qrValue = JSON.stringify({
            citizenID: qrData.citizenID,
            wardNumber: qrData.wardNumber,
            houseNumber: qrData.houseNumber,
        });
        return (
            <div style={{ textAlign: 'center', padding: '20px', background: '#f5f5f5', borderRadius: 8 }}>
                <QRCodeSVG value={qrValue} size={200} level="H" includeMargin={true} />
                <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
                    {qrData.citizenID}
                </Text>
            </div>
        );
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
            </div>
        );
    }

    return (
        <>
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

            <Row gutter={[20, 20]}>
                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Compliance Score"
                        value={Math.round(profile?.complianceScore || 0)}
                        suffix="%"
                        icon={<CheckCircleOutlined />}
                        color="blue"
                        delay={1}
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Total Points"
                        value={profile?.totalPoints || 0}
                        suffix="pts"
                        icon={<TrophyOutlined />}
                        color="teal"
                        delay={2}
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Collections"
                        value={profile?.totalCollections || 0}
                        icon={<ReconciliationOutlined />}
                        color="green"
                        delay={3}
                    />
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <StatCard
                        title="Violations"
                        value={profile?.violationCount || 0}
                        icon={<StarOutlined />}
                        color="red"
                        delay={4}
                    />
                </Col>
            </Row>

            <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                <Col xs={24} lg={10}>
                    <Card
                        title="📍 My QR Code"
                        extra={<Button type="text" danger icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>}
                        style={{ borderRadius: 12 }}
                        bordered={false}
                    >
                        {qrData ? renderQRCode() : <Spin />}
                        {qrData && (
                            <div style={{ marginTop: 16 }}>
                                <Text strong>Address:</Text>
                                <Text block>{profile?.address}</Text>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    Ward {qrData.wardNumber}, House {qrData.houseNumber}
                                </Text>
                            </div>
                        )}
                    </Card>
                </Col>

                <Col xs={24} lg={14}>
                    <Card
                        title="🏆 Rewards & Redemption"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                    >
                        <Row gutter={16} style={{ marginBottom: 24 }}>
                            <Col xs={12}>
                                <div style={{ textAlign: 'center', padding: '16px', background: '#f6ffed', borderRadius: 8 }}>
                                    <Text type="secondary" block style={{ fontSize: 12, marginBottom: 8 }}>Total Points</Text>
                                    <Title level={3} type="success" style={{ margin: 0 }}>
                                        {profile?.totalPoints || 0}
                                    </Title>
                                </div>
                            </Col>
                            <Col xs={12}>
                                <div style={{ textAlign: 'center', padding: '16px', background: '#e6f7ff', borderRadius: 8 }}>
                                    <Text type="secondary" block style={{ fontSize: 12, marginBottom: 8 }}>Equivalent (₹)</Text>
                                    <Title level={3} style={{ color: '#1890ff', margin: 0 }}>
                                        ₹{profile?.totalPoints || 0}
                                    </Title>
                                </div>
                            </Col>
                        </Row>

                        <Button
                            type="primary"
                            size="large"
                            block
                            icon={<CarOutlined />}
                            onClick={() => setShowRedeemModal(true)}
                            style={{ marginBottom: 16 }}
                        >
                            🚌 Redeem for Public Transport
                        </Button>

                        <Alert
                            message="Redeem your points for public transport rides (Bus, Metro, Auto, Cab) using UPI!"
                            type="success"
                            showIcon
                            style={{ marginTop: 12 }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                <Col xs={24}>
                    <Card
                        title="🏆 Recent Collections"
                        style={{ borderRadius: 12 }}
                        bordered={false}
                    >
                        {history && history.length > 0 ? (
                            <List
                                dataSource={history.slice(0, 10)}
                                renderItem={(item, idx) => (
                                    <List.Item key={idx}>
                                        <List.Item.Meta
                                            title={`Collection #${idx + 1}`}
                                            description={
                                                <div style={{ fontSize: 12 }}>
                                                    <Text type="secondary">
                                                        {new Date(item.date).toLocaleDateString()}
                                                    </Text>
                                                </div>
                                            }
                                        />
                                        <div style={{ textAlign: 'right' }}>
                                            <div>
                                                <Tag color="blue">{item.segregationPct}% Segregation</Tag>
                                            </div>
                                            <Text strong style={{ color: '#2e7d32' }}>
                                                +{item.pointsEarned} pts
                                            </Text>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <Text type="secondary">No collections yet</Text>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Redemption Modal */}
            <PublicTransportRedeemModal
                visible={showRedeemModal}
                onCancel={() => setShowRedeemModal(false)}
                totalPoints={profile?.totalPoints || 0}
                onSuccess={() => {
                    fetchCitizenData(); // Refresh profile after redemption
                }}
            />
        </>
    );
}
