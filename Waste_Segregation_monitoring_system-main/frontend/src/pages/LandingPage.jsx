import { Typography, Space, Button } from 'antd';
import {
    UserOutlined,
    ToolOutlined,
    SafetyCertificateOutlined,
    ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const roles = [
    {
        key: 'citizen',
        icon: <UserOutlined />,
        title: 'Citizen',
        desc: 'View your waste stats, QR code & rewards',
        gradient: 'linear-gradient(135deg, #1565c0, #0d47a1)',
    },
    {
        key: 'worker',
        icon: <ToolOutlined />,
        title: 'Worker',
        desc: 'Scan QR, log collections & verify waste',
        gradient: 'linear-gradient(135deg, #00897b, #00695c)',
    },
    {
        key: 'admin',
        icon: <SafetyCertificateOutlined />,
        title: 'Admin',
        desc: 'Analytics, reports & system management',
        gradient: 'linear-gradient(135deg, #2e7d32, #1b5e20)',
    },
];

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="landing-container">
            <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 900, padding: '0 24px' }}>
                <div className="animate-in" style={{ textAlign: 'center', marginBottom: 56 }}>
                    <div style={{ marginBottom: 16 }}>
                        <span style={{ fontSize: 56, display: 'inline-block' }}>♻️</span>
                    </div>
                    <Title className="landing-title" style={{ margin: 0 }}>
                        Smart Waste Management
                    </Title>
                    <Text style={{ fontSize: 16, color: 'rgba(0,0,0,0.65)' }}>
                        Connected Municipal Waste Monitoring System
                    </Text>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24, marginBottom: 48 }}>
                    {roles.map((role, idx) => (
                        <div
                            key={role.key}
                            className="animate-in role-card"
                            style={{
                                animationDelay: `${(idx + 1) * 100}ms`,
                                background: 'white',
                                borderRadius: 12,
                                overflow: 'hidden',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-8px)';
                                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
                            }}
                        >
                            <div style={{
                                background: role.gradient,
                                padding: 32,
                                textAlign: 'center',
                                color: 'white',
                                minHeight: 120,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}>
                                <div style={{ fontSize: 48, marginBottom: 12 }}>
                                    {role.icon}
                                </div>
                                <Title level={3} style={{ margin: 0, color: 'white' }}>
                                    {role.title}
                                </Title>
                            </div>
                            <div style={{ padding: 24 }}>
                                <Text style={{ display: 'block', marginBottom: 16, minHeight: 40 }}>
                                    {role.desc}
                                </Text>
                                <Button
                                    type="primary"
                                    block
                                    onClick={() => navigate('/auth')}
                                    icon={<ArrowRightOutlined />}
                                >
                                    Get Started
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ textAlign: 'center', color: 'rgba(0,0,0,0.45)' }}>
                    <Text>Backend API connected • Real-time waste tracking • Community rewards</Text>
                </div>
            </div>
        </div>
    );
}
