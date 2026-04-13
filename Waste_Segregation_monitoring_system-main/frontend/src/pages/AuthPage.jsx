import { useState } from 'react';
import { Form, Input, Button, Card, Tabs, Typography, Space, Alert, Spin, Select } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

export default function AuthPage() {
    const [activeTab, setActiveTab] = useState('login');
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { login, registerCitizen, registerWorker, registerAdmin, loading } = useAuth();
    const [error, setError] = useState('');
    const [role, setRole] = useState('citizen');

    const handleLogin = async (values) => {
        setError('');
        try {
            const result = await login(values.email, values.password);
            const userRole = result.user.role || result.user.role;
            if (userRole === 'citizen') {
                navigate('/citizen/dashboard');
            } else if (userRole === 'worker') {
                navigate('/worker/dashboard');
            } else if (userRole === 'admin') {
                navigate('/admin/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        }
    };

    const handleRegisterCitizen = async (values) => {
        setError('');
        try {
            await registerCitizen(values);
            navigate('/citizen/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        }
    };

    const handleRegisterWorker = async (values) => {
        setError('');
        try {
            await registerWorker(values);
            navigate('/worker/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        }
    };

    const handleRegisterAdmin = async (values) => {
        setError('');
        try {
            await registerAdmin(values);
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
        }}>
            <Card style={{ width: '100%', maxWidth: 450, borderRadius: 12 }} loading={loading}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>♻️</div>
                    <Title level={2} style={{ margin: 0 }}>
                        Smart Waste System
                    </Title>
                    <Text type="secondary">Connection to Backend</Text>
                </div>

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

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={[
                        {
                            key: 'login',
                            label: 'Login',
                            children: (
                                <Form
                                    form={form}
                                    layout="vertical"
                                    onFinish={handleLogin}
                                    disabled={loading}
                                >
                                    <Form.Item
                                        name="email"
                                        rules={[
                                            { required: true, message: 'Email is required' },
                                            { type: 'email', message: 'Invalid email' },
                                        ]}
                                    >
                                        <Input
                                            placeholder="Email"
                                            prefix={<MailOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="password"
                                        rules={[
                                            { required: true, message: 'Password is required' },
                                            { min: 6, message: 'Password must be at least 6 characters' },
                                        ]}
                                    >
                                        <Input.Password
                                            placeholder="Password"
                                            prefix={<LockOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            block
                                            size="large"
                                            loading={loading}
                                        >
                                            Login
                                        </Button>
                                    </Form.Item>
                                </Form>
                            ),
                        },
                        {
                            key: 'register',
                            label: 'Register',
                            children: (
                                <Form
                                    form={form}
                                    layout="vertical"
                                    onFinish={role === 'citizen' ? handleRegisterCitizen : role === 'worker' ? handleRegisterWorker : handleRegisterAdmin}
                                    disabled={loading}
                                >
                                    <Form.Item
                                        label="Register as"
                                        name="userRole"
                                        initialValue="citizen"
                                    >
                                        <Select
                                            onChange={setRole}
                                            options={[
                                                { value: 'citizen', label: 'Citizen' },
                                                { value: 'worker', label: 'Worker' },
                                                { value: 'admin', label: 'Admin' },
                                            ]}
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="name"
                                        rules={[
                                            { required: true, message: 'Name is required' },
                                        ]}
                                    >
                                        <Input
                                            placeholder="Full Name"
                                            prefix={<UserOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="email"
                                        rules={[
                                            { required: true, message: 'Email is required' },
                                            { type: 'email', message: 'Invalid email' },
                                        ]}
                                    >
                                        <Input
                                            placeholder="Email"
                                            prefix={<MailOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="password"
                                        rules={[
                                            { required: true, message: 'Password is required' },
                                            { min: 6, message: 'Password must be at least 6 characters' },
                                        ]}
                                    >
                                        <Input.Password
                                            placeholder="Password"
                                            prefix={<LockOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="phone"
                                        rules={[
                                            { required: true, message: 'Phone is required' },
                                        ]}
                                    >
                                        <Input
                                            placeholder="Phone Number"
                                            prefix={<PhoneOutlined />}
                                            size="large"
                                        />
                                    </Form.Item>

                                    {role === 'citizen' && (
                                        <>
                                            <Form.Item
                                                name="address"
                                                rules={[
                                                    { required: true, message: 'Address is required' },
                                                ]}
                                            >
                                                <Input.TextArea
                                                    placeholder="Address"
                                                    rows={2}
                                                />
                                            </Form.Item>

                                            <Form.Item
                                                name="city"
                                                rules={[
                                                    { required: true, message: 'City is required' },
                                                ]}
                                            >
                                                <Input
                                                    placeholder="City"
                                                    prefix={<EnvironmentOutlined />}
                                                    size="large"
                                                />
                                            </Form.Item>

                                            <Form.Item
                                                name="wardNumber"
                                                rules={[
                                                    { required: true, message: 'Ward Number is required' },
                                                ]}
                                            >
                                                <Input
                                                    placeholder="Ward Number"
                                                    size="large"
                                                />
                                            </Form.Item>

                                            <Form.Item
                                                name="houseNumber"
                                                rules={[
                                                    { required: true, message: 'House Number is required' },
                                                ]}
                                            >
                                                <Input
                                                    placeholder="House Number"
                                                    size="large"
                                                />
                                            </Form.Item>
                                        </>
                                    )}

                                    {role === 'worker' && (
                                        <Form.Item
                                            name="assignedWards"
                                            help="Comma-separated ward numbers"
                                        >
                                            <Input
                                                placeholder="Assigned Wards (e.g., W001,W002,W003)"
                                                size="large"
                                            />
                                        </Form.Item>
                                    )}

                                    {role === 'admin' && (
                                        <>
                                            <Form.Item
                                                name="department"
                                                label="Department"
                                            >
                                                <Input
                                                    placeholder="Department (e.g., Waste Management)"
                                                    size="large"
                                                />
                                            </Form.Item>

                                            <Form.Item
                                                name="designation"
                                                label="Designation"
                                            >
                                                <Input
                                                    placeholder="Designation (e.g., Manager)"
                                                    size="large"
                                                />
                                            </Form.Item>

                                            <Form.Item
                                                name="accessLevel"
                                                label="Access Level"
                                            >
                                                <Select
                                                    placeholder="Select Access Level"
                                                    options={[
                                                        { value: 'super_admin', label: 'Super Admin' },
                                                        { value: 'admin', label: 'Admin' },
                                                        { value: 'supervisor', label: 'Supervisor' },
                                                    ]}
                                                    size="large"
                                                />
                                            </Form.Item>
                                        </>
                                    )}

                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            block
                                            size="large"
                                            loading={loading}
                                        >
                                            Register
                                        </Button>
                                    </Form.Item>
                                </Form>
                            ),
                        },
                    ]}
                />

                <div style={{ marginTop: 20, textAlign: 'center', fontSize: 12, color: '#888' }}>
                    <Text type="secondary">Backend API: http://localhost:5000/api</Text>
                </div>
            </Card>
        </div>
    );
}
