import { Modal, Form, Input, Select, InputNumber, Alert, Row, Col, Card, Typography, Button, message, Spin } from 'antd';
import { QrcodeOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Text, Title } = Typography;

/**
 * Public Transport Redemption Modal
 * Allows citizens to redeem reward points for public transport via UPI
 */
export default function PublicTransportRedeemModal({ 
    visible, 
    onCancel, 
    totalPoints,
    onSuccess 
}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [selectedTransport, setSelectedTransport] = useState(null);

    // Public Transport Options with UPI IDs
    const transportOptions = [
        {
            id: 'townbus',
            name: '🚌 Town Bus Network',
            description: 'City-wide bus transport service',
            upiId: 'townbus@upi',
            pointsPerRide: 10,
            costPerRide: 10, // ₹10 per ride
        },
        {
            id: 'metro',
            name: '🚇 Metro Transit',
            description: 'Underground metro railway',
            upiId: 'metrotransit@upi',
            pointsPerRide: 15,
            costPerRide: 15, // ₹15 per ride
        },
        {
            id: 'autorickshaw',
            name: '🛺 Auto Rickshaw Network',
            description: 'Shared auto-rickshaw pooling',
            upiId: 'autopool@upi',
            pointsPerRide: 5,
            costPerRide: 5, // ₹5 per ride
        },
        {
            id: 'shared_cab',
            name: '🚗 Shared Cab Service',
            description: 'Carpooling service',
            upiId: 'sharedcab@upi',
            pointsPerRide: 20,
            costPerRide: 20, // ₹20 per ride
        },
    ];

    const handleTransportSelect = (value) => {
        const transport = transportOptions.find(t => t.id === value);
        setSelectedTransport(transport);
        form.setFieldValue('publicTransportUPI', transport.upiId);
    };

    const handleSubmit = async (values) => {
        if (!selectedTransport) {
            message.error('Please select a transport option');
            return;
        }

        const totalRedeemPoints = values.numberOfRides * selectedTransport.pointsPerRide;

        if (totalRedeemPoints > totalPoints) {
            message.error(`Insufficient points! You need ${totalRedeemPoints} points but only have ${totalPoints}`);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('http://localhost:3001/api/redemptions/redeem-transport', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    transportType: selectedTransport.id,
                    transportName: selectedTransport.name,
                    numberOfRides: values.numberOfRides,
                    pointsRedeemed: totalRedeemPoints,
                    rupeeAmount: values.numberOfRides * selectedTransport.costPerRide,
                    publicTransportUPI: selectedTransport.upiId,
                    passengerName: values.passengerName,
                    phone: values.phone,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Redemption failed');
            }

            message.success(`✓ Redeemed ${totalRedeemPoints} points for ${values.numberOfRides} rides!`);
            form.resetFields();
            setSelectedTransport(null);
            onCancel();
            onSuccess?.(data);
        } catch (error) {
            message.error(error.message);
            console.error('Redemption error:', error);
        } finally {
            setLoading(false);
        }
    };

    const selectedTransportData = selectedTransport;
    const maxRides = selectedTransport ? Math.floor(totalPoints / selectedTransport.pointsPerRide) : 0;

    return (
        <Modal
            title="🚌 Redeem Points for Public Transport"
            open={visible}
            onCancel={onCancel}
            width={700}
            footer={null}
            bodyStyle={{ maxHeight: '80vh', overflowY: 'auto' }}
        >
            <Spin spinning={loading}>
                {/* Info Card */}
                <Card style={{ marginBottom: 20, background: '#f6f8fb', border: 'none' }}>
                    <Row gutter={16}>
                        <Col xs={12}>
                            <Text strong>Available Points:</Text>
                            <Title level={3} style={{ margin: '8px 0 0 0', color: '#1890ff' }}>
                                {totalPoints} pts
                            </Title>
                        </Col>
                        <Col xs={12} style={{ textAlign: 'right' }}>
                            <Text strong>Equivalent:</Text>
                            <Title level={3} style={{ margin: '8px 0 0 0', color: '#52c41a' }}>
                                ₹{totalPoints}
                            </Title>
                        </Col>
                    </Row>
                </Card>

                {/* Transport Selection Grid */}
                <Text strong block style={{ marginBottom: 12 }}>Select Public Transport:</Text>
                <Row gutter={[12, 12]} style={{ marginBottom: 24 }}>
                    {transportOptions.map((transport) => (
                        <Col xs={24} sm={12} key={transport.id}>
                            <Card
                                hoverable
                                onClick={() => {
                                    handleTransportSelect(transport.id);
                                }}
                                style={{
                                    cursor: 'pointer',
                                    borderColor: selectedTransport?.id === transport.id ? '#1890ff' : '#d9d9d9',
                                    borderWidth: selectedTransport?.id === transport.id ? 2 : 1,
                                    background: selectedTransport?.id === transport.id ? '#f0f5ff' : 'white',
                                }}
                                bordered
                            >
                                <Title level={5} style={{ margin: 0, marginBottom: 8 }}>
                                    {transport.name}
                                </Title>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
                                    {transport.description}
                                </Text>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <Text strong style={{ color: '#faad14' }}>
                                        {transport.pointsPerRide} pts/ride
                                    </Text>
                                    <Text style={{ color: '#999' }}>
                                        ₹{transport.costPerRide}
                                    </Text>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>

                {/* Form */}
                {selectedTransportData && (
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                        initialValues={{
                            numberOfRides: 1,
                            passengerName: '',
                            phone: '',
                        }}
                    >
                        <Alert
                            message={`Selected: ${selectedTransportData.name}`}
                            description={`UPI: ${selectedTransportData.upiId}`}
                            type="info"
                            showIcon
                            icon={<QrcodeOutlined />}
                            style={{ marginBottom: 16 }}
                        />

                        <Form.Item
                            label="Number of Rides"
                            name="numberOfRides"
                            rules={[
                                { required: true, message: 'Please enter number of rides' },
                                {
                                    type: 'number',
                                    min: 1,
                                    max: maxRides,
                                    message: `Maximum ${maxRides} rides available`,
                                },
                            ]}
                        >
                            <InputNumber
                                style={{ width: '100%' }}
                                min={1}
                                max={maxRides}
                                placeholder={`Max: ${maxRides} rides`}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Passenger Name"
                            name="passengerName"
                            rules={[{ required: true, message: 'Please enter your name' }]}
                        >
                            <Input placeholder="Your full name" />
                        </Form.Item>

                        <Form.Item
                            label="Phone Number"
                            name="phone"
                            rules={[
                                { required: true, message: 'Please enter phone number' },
                                {
                                    pattern: /^[0-9]{10}$/,
                                    message: 'Please enter valid 10-digit phone number',
                                },
                            ]}
                        >
                            <Input placeholder="10-digit mobile number" />
                        </Form.Item>

                        {/* Summary Card */}
                        <Card style={{ marginBottom: 16, background: '#f6ffed', border: '1px solid #52c41a' }}>
                            <Row gutter={16}>
                                <Col xs={12}>
                                    <Text type="secondary">Points to Redeem:</Text>
                                    <Title
                                        level={4}
                                        type="success"
                                        style={{ margin: '4px 0' }}
                                    >
                                        -{form.getFieldValue('numberOfRides') * selectedTransportData.pointsPerRide || 0} pts
                                    </Title>
                                </Col>
                                <Col xs={12} style={{ textAlign: 'right' }}>
                                    <Text type="secondary">Amount:</Text>
                                    <Title
                                        level={4}
                                        type="success"
                                        style={{ margin: '4px 0' }}
                                    >
                                        ₹{(form.getFieldValue('numberOfRides') * selectedTransportData.costPerRide) || 0}
                                    </Title>
                                </Col>
                            </Row>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                Remaining: {totalPoints - ((form.getFieldValue('numberOfRides') || 0) * selectedTransportData.pointsPerRide)} pts
                            </Text>
                        </Card>

                        <Form.Item
                            name="publicTransportUPI"
                            initialValue={selectedTransportData.upiId}
                            hidden
                        >
                            <Input />
                        </Form.Item>

                        <Button type="primary" htmlType="submit" size="large" block loading={loading}>
                            🎫 Confirm Redemption
                        </Button>
                    </Form>
                )}

                {!selectedTransportData && (
                    <Alert
                        message="Select a transport option to proceed"
                        type="warning"
                        showIcon
                        style={{ marginTop: 16 }}
                    />
                )}
            </Spin>
        </Modal>
    );
}
