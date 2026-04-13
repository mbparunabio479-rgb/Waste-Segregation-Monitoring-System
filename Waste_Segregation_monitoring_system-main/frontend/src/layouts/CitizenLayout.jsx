import { useState } from 'react';
import { Layout, Menu, Typography, Button, Avatar, Dropdown } from 'antd';
import {
    DashboardOutlined,
    QrcodeOutlined,
    GiftOutlined,
    LogoutOutlined,
    EnvironmentOutlined,
    HistoryOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const menuItems = [
    { key: '/citizen/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/citizen/qr', icon: <QrcodeOutlined />, label: 'My QR Code' },
    { key: '/citizen/history', icon: <HistoryOutlined />, label: 'Collection History' },
    { key: '/citizen/rewards', icon: <GiftOutlined />, label: 'Rewards & Redeem' },
];

export default function CitizenLayout({ children }) {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const userMenu = {
        items: [
            {
                key: 'profile',
                label: user?.name || 'User',
                disabled: true,
            },
            { type: 'divider' },
            {
                key: 'logout',
                label: 'Logout',
                icon: <LogoutOutlined />,
                onClick: handleLogout,
            },
        ],
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            {/* Sidebar */}
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                width={240}
                breakpoint="lg"
                style={{ background: '#001529' }}
            >
                <div
                    style={{
                        padding: collapsed ? '20px 8px' : '20px 20px',
                        textAlign: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    <EnvironmentOutlined style={{ fontSize: 28, color: '#4fc3f7', marginBottom: 4 }} />
                    {!collapsed && (
                        <>
                            <Title level={5} style={{ color: '#ffffff', margin: '4px 0 0 0', fontSize: 14 }}>
                                Smart Waste
                            </Title>
                            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
                                Citizen Portal
                            </Text>
                        </>
                    )}
                </div>

                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onSelect={({ key }) => navigate(key)}
                    style={{ borderRight: 0 }}
                />
            </Sider>

            {/* Layout */}
            <Layout>
                {/* Header */}
                <Header
                    style={{
                        background: '#ffffff',
                        padding: '0 24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Title level={3} style={{ margin: 0, color: '#001529' }}>
                        Citizen Dashboard
                    </Title>
                    <Dropdown menu={userMenu}>
                        <Button type="text" icon={<Avatar style={{ backgroundColor: '#4fc3f7' }}>{user?.name?.[0].toUpperCase()}</Avatar>} />
                    </Dropdown>
                </Header>

                {/* Content */}
                <Content style={{ margin: '24px 16px', padding: 24, background: '#f5f5f5', borderRadius: 8 }}>
                    {children}
                </Content>
            </Layout>
        </Layout>
    );
}
