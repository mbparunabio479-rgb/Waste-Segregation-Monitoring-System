import { useState } from 'react';
import { Layout, Menu, Typography, Avatar, Button } from 'antd';
import {
    DashboardOutlined,
    QrcodeOutlined,
    GiftOutlined,
    ScanOutlined,
    FileTextOutlined,
    BarChartOutlined,
    TeamOutlined,
    LogoutOutlined,
    EnvironmentOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const menuConfig = {
    citizen: [
        { key: '/citizen', icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/citizen/qr', icon: <QrcodeOutlined />, label: 'My QR Code' },
        { key: '/citizen/rewards', icon: <GiftOutlined />, label: 'Rewards' },
    ],
    worker: [
        { key: '/worker', icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/worker/scan', icon: <ScanOutlined />, label: 'QR Scanner' },
        { key: '/worker/log', icon: <FileTextOutlined />, label: 'Collection Log' },
    ],
    admin: [
        { key: '/admin', icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/admin/analytics', icon: <BarChartOutlined />, label: 'Analytics' },
        { key: '/admin/users', icon: <TeamOutlined />, label: 'Users' },
    ],
};

const roleLabels = {
    citizen: 'Citizen Portal',
    worker: 'Worker Portal',
    admin: 'Admin Portal',
};

export default function DashboardLayout({ children, role = 'citizen' }) {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const items = menuConfig[role] || [];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                width={240}
                className="app-sidebar"
                breakpoint="lg"
            >
                <div style={{ padding: collapsed ? '20px 8px' : '20px 20px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <EnvironmentOutlined style={{ fontSize: 28, color: '#4fc3f7', marginBottom: 4 }} />
                    {!collapsed && (
                        <>
                            <Title level={5} style={{ color: '#ffffff', margin: '4px 0 0 0', fontSize: 14, letterSpacing: 0.5 }}>
                                Smart Waste
                            </Title>
                            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
                                Municipal System
                            </Text>
                        </>
                    )}
                </div>

                <Menu
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={items}
                    onClick={({ key }) => navigate(key)}
                    style={{ marginTop: 8 }}
                />

                <div style={{ position: 'absolute', bottom: 60, width: '100%', padding: '0 12px' }}>
                    <Menu
                        mode="inline"
                        selectable={false}
                        items={[{ key: 'logout', icon: <LogoutOutlined />, label: 'Logout' }]}
                        onClick={handleLogout}
                    />
                </div>
            </Sider>

            <Layout>
                <Header className="app-header">
                    <Title level={4} style={{ margin: 0, color: '#0d47a1' }}>
                        {roleLabels[role]}
                    </Title>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Text type="secondary" style={{ fontSize: 13 }}>Welcome back, {user?.name || 'User'}</Text>
                        <Avatar style={{ background: 'linear-gradient(135deg, #0d47a1, #00897b)' }}>
                            {role[0].toUpperCase()}
                        </Avatar>
                    </div>
                </Header>

                <Content style={{ padding: 24, background: 'rgba(240, 242, 245, 0.5)' }}>
                    {children}
                </Content>
            </Layout>
        </Layout>
    );
}
