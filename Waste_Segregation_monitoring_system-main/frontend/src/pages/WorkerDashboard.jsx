// Simplified Worker Dashboard - No Check-In Lock
import { useState, useRef, useEffect } from 'react';
import {
    Row, Col, Card, Typography, Button, Form, Spin, Alert, Empty, Divider,
    Statistic, message, InputNumber, Space, Drawer, Tooltip
} from 'antd';
import {
    CameraOutlined, CheckCircleOutlined, LogoutOutlined,
    PlayCircleOutlined, LayoutOutlined
} from '@ant-design/icons';
import WorkerLayout from '../layouts/WorkerLayout';
import WorkerSimulationCard from '../components/WorkerSimulationCard';
import ImageSimulationCard from '../components/ImageSimulationCard';
import QRScannerModal from '../components/QRScannerModal';
import WardBinDashboard from '../components/WardBinDashboard';
import RealTimeSimulationDisplay from '../components/RealTimeSimulationDisplay';
import { collectionService, workerService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

/**
 * Worker Dashboard - Enhanced with QR Scanning, Real-time Simulation, & Bin Dashboard
 * Features:
 * - Improved QR scanning (camera + file upload)
 * - Real-time simulation display with graphs
 * - Ward-based bin level tracking
 * - Segregation accuracy trends
 * - Manual weight input alternative
 */
export default function WorkerDashboard() {
    // ═════ QR SCANNER STATE ═════
    const [showScanner, setShowScanner] = useState(false);
    const [scannerLoading, setScannerLoading] = useState(false);

    // ═════ SESSION STATE ═════
    const [sessionID, setSessionID] = useState(null);
    const [imageSessionID, setImageSessionID] = useState(null);
    const [scannedCitizen, setScannedCitizen] = useState(null);
    const [sessionActive, setSessionActive] = useState(false);
    const [simulationMode, setSimulationMode] = useState('manual'); // 'manual' | 'image'

    // ═════ SIMULATION STATE ═════
    const [simulationRunning, setSimulationRunning] = useState(false);
    const [simulationResults, setSimulationResults] = useState(null);
    const [showResults, setShowResults] = useState(false);

    // ═════ MANUAL MODE WEIGHTS ═════
    const [manualWeights, setManualWeights] = useState({
        wetWeight: 0,
        dryWeight: 0,
        plasticWeight: 0,
    });

    // ═════ UI STATE ═════
    const [messageApi, contextHolder] = message.useMessage();
    const [showBinDashboard, setShowBinDashboard] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // ═════ CLEANUP ON UNMOUNT ═════
    useEffect(() => {
        return () => {
            // Cleanup any active sessions
        };
    }, []);

    // ═══════════════════════════════════════════════════════
    // QR SCANNING HANDLERS
    // ═══════════════════════════════════════════════════════

    const handleQRScanned = async (qrData) => {
        if (!qrData.citizenID) {
            messageApi.error('QR missing citizen ID.');
            return;
        }

        setScannerLoading(true);

        try {
            const workerID = user?.profile?.workerID || user?.profile?.id;

            // For manual mode - use existing collection session
            if (simulationMode === 'manual') {
                const response = await collectionService.startCollection(qrData.citizenID, workerID);

                setSessionID(response.data.sessionID);
                setScannedCitizen(response.data.citizen);
                setSessionActive(true);
                messageApi.success('✓ Citizen verified! Ready for manual segregation.');
                setShowScanner(false);
            }
            // For image mode - create image simulation session
            else if (simulationMode === 'image') {
                const response = await fetch('http://localhost:3001/api/image-simulation/start-session', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                    body: JSON.stringify({ citizenQRData: qrData }),
                });

                if (!response.ok) {
                    throw new Error('Failed to start image session');
                }

                const data = await response.json();
                setImageSessionID(data.sessionID);
                setScannedCitizen(data.citizen);
                setSessionActive(true);
                messageApi.success('✓ Citizen verified! Ready for image-based segregation.');
                setShowScanner(false);
            }
        } catch (error) {
            messageApi.error(error.message || 'Failed to verify citizen.');
        } finally {
            setScannerLoading(false);
        }
    };

    // ═══════════════════════════════════════════════════════
    // MANUAL MODE - WEIGHT SUBMISSION
    // ═══════════════════════════════════════════════════════

    const handleManualSimulation = async () => {
        if (!sessionID) {
            messageApi.error('Session not found. Scan QR again.');
            return;
        }

        if (manualWeights.wetWeight + manualWeights.dryWeight + manualWeights.plasticWeight === 0) {
            messageApi.error('Please enter at least one weight.');
            return;
        }

        setSimulationRunning(true);

        try {
            const response = await collectionService.submitWeights(sessionID, manualWeights);
            const data = response.data;
            // Transform flat API response into nested format for RealTimeSimulationDisplay
            const transformed = {
                ...data,
                wasteInput: {
                    wetInitial: data.binWeightBreakdown?.wetInitial || 0,
                    dryInitial: data.binWeightBreakdown?.dryInitial || 0,
                    plasticInitial: data.binWeightBreakdown?.plasticInitial || 0,
                },
                segregationResult: {
                    wetFinal: data.binWeightBreakdown?.wetFinal || 0,
                    dryFinal: data.binWeightBreakdown?.dryFinal || 0,
                    plasticFinal: data.binWeightBreakdown?.plasticFinal || 0,
                    totalProcessed: data.binWeightBreakdown?.totalProcessed || 0,
                    segregationPercentage: data.segregationPercentage || 0,
                    properlySeparatedWeight: data.binWeightBreakdown?.properlySeparatedWeight || 0,
                    improperlySegregatedWeight: data.binWeightBreakdown?.improperlySegregatedWeight || 0,
                },
                mlModelMetrics: {
                    confidence: data.mlMetrics?.confidence || 0,
                    qualityScore: data.mlMetrics?.qualityScore || 0,
                    recommendations: data.mlMetrics?.recommendations || [],
                    violations: data.simulationLog || [],
                },
                rewardInfo: {
                    points: data.rewardPoints || 0,
                    tier: data.performanceTier || 'Pending',
                },
            };
            setSimulationResults(transformed);
            setShowResults(true);
            messageApi.success('✓ Simulation completed!');
        } catch (error) {
            messageApi.error(error.message || 'Simulation failed');
        } finally {
            setSimulationRunning(false);
        }
    };

    // ═══════════════════════════════════════════════════════
    // HELPER FUNCTIONS
    // ═══════════════════════════════════════════════════════

    const handleImageModeStart = async () => {
        // For image mode, skip QR scanning and go directly to upload
        setScannerLoading(true);

        try {
            const workerID = user?.profile?.workerID || user?.profile?.id;

            // Create image simulation session without citizen
            const response = await fetch('http://localhost:3001/api/image-simulation/start-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    citizenQRData: { citizenID: 'GUEST_' + Date.now() },
                    description: 'Direct image upload for YOLO classification'
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to create image session');
            }

            const data = await response.json();
            setImageSessionID(data.sessionID);
            setSessionActive(true);
            messageApi.success('✓ Ready for waste image upload!');
        } catch (err) {
            messageApi.error(err.message || 'Failed to start image session');
        } finally {
            setScannerLoading(false);
        }
    };

    const handleReset = () => {
        setSessionID(null);
        setImageSessionID(null);
        setScannedCitizen(null);
        setSessionActive(false);
        setSimulationResults(null);
        setShowResults(false);
        setSimulationRunning(false);
        setSimulationMode('manual');
        setManualWeights({
            wetWeight: 0,
            dryWeight: 0,
            plasticWeight: 0,
        });
    };

    const handleSimulationComplete = (result) => {
        messageApi.success('✓ Collection completed & saved!');
        setSimulationResults(result);
        setShowResults(true);
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // ═══════════════════════════════════════════════════════
    // RENDER: IDLE STATE - WAITING FOR QR SCAN
    // ═══════════════════════════════════════════════════════

    if (!sessionActive) {
        return (
            <>
                {contextHolder}
                <QRScannerModal
                    visible={showScanner}
                    onQRScanned={handleQRScanned}
                    onCancel={() => setShowScanner(false)}
                />

                <Row gutter={[20, 20]}>
                    {/* Left: QR Scanner Launch */}
                    <Col xs={24} lg={14}>
                        <Card
                            title={
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span>📱 Scan Citizen QR & Collect Waste</span>
                                    <Button
                                        type="text"
                                        danger
                                        icon={<LogoutOutlined />}
                                        onClick={handleLogout}
                                        size="small"
                                    >
                                        Logout
                                    </Button>
                                </div>
                            }
                            style={{ borderRadius: 12 }}
                            bordered={false}
                        >
                            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                                <div style={{ fontSize: 64, marginBottom: 20 }}>📸</div>
                                <Title level={4}>Ready to Scan</Title>
                                <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
                                    Select mode and point camera at citizen QR code, or upload image for analysis
                                </Text>

                                {/* Mode Selection */}
                                <Space direction="vertical" style={{ width: '100%', marginBottom: 24 }}>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <Text strong>Select Collection Mode:</Text>
                                    </div>
                                    <Row gutter={16}>
                                        <Col xs={12}>
                                            <Button
                                                type={simulationMode === 'manual' ? 'primary' : 'dashed'}
                                                block
                                                size="large"
                                                onClick={() => setSimulationMode('manual')}
                                                style={{
                                                    borderRadius: 8,
                                                    padding: '20px 0',
                                                    fontSize: 16,
                                                }}
                                            >
                                                ⚖️<br />Manual Weights
                                            </Button>
                                        </Col>
                                        <Col xs={12}>
                                            <Button
                                                type={simulationMode === 'image' ? 'primary' : 'dashed'}
                                                block
                                                size="large"
                                                onClick={() => setSimulationMode('image')}
                                                style={{
                                                    borderRadius: 8,
                                                    padding: '20px 0',
                                                    fontSize: 16,
                                                }}
                                            >
                                                🖼️<br />Image YOLO
                                            </Button>
                                        </Col>
                                    </Row>
                                </Space>

                                <Divider />

                                <Button
                                    type="primary"
                                    size="large"
                                    icon={<CameraOutlined />}
                                    onClick={() => {
                                        if (simulationMode === 'image') {
                                            handleImageModeStart();
                                        } else {
                                            setShowScanner(true);
                                        }
                                    }}
                                    loading={scannerLoading}
                                    block
                                    style={{ height: 50, fontSize: 16 }}
                                >
                                    {simulationMode === 'manual' ? '📱 Scan Citizen QR Code' : '📤 Upload Waste Image'}
                                </Button>

                                <Alert
                                    message={
                                        simulationMode === 'manual'
                                            ? 'Point your camera at the citizen QR code or click to upload a QR image'
                                            : 'Upload a photo of the waste for automatic YOLO classification'
                                    }
                                    type="info"
                                    style={{ marginTop: 20 }}
                                    showIcon
                                />
                            </div>
                        </Card>
                    </Col>

                    {/* Right: Ward Info & Stats */}
                    <Col xs={24} lg={10}>
                        <Card
                            title="👤 Your Information"
                            style={{ borderRadius: 12, marginBottom: 20 }}
                            bordered={false}
                        >
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <div>
                                    <Text type="secondary">Worker ID</Text>
                                    <Title level={4} style={{ margin: '5px 0' }}>
                                        {user?.profile?.workerID || 'N/A'}
                                    </Title>
                                </div>
                                <Divider style={{ margin: '10px 0' }} />
                                <div>
                                    <Text type="secondary">Assigned Ward</Text>
                                    <Title level={4} style={{ margin: '5px 0', color: '#1890ff' }}>
                                        Ward {user?.profile?.wardNumber || '1'}
                                    </Title>
                                </div>
                                <Divider style={{ margin: '10px 0' }} />
                                <Statistic
                                    title="Collections Today"
                                    value={user?.profile?.totalCollectionsToday || 0}
                                    suffix=" completed"
                                />
                            </Space>
                        </Card>

                        <Card
                            title="📋 Quick Tips"
                            style={{ borderRadius: 12 }}
                            bordered={false}
                            size="small"
                        >
                            <Space direction="vertical" style={{ width: '100%', fontSize: 12 }}>
                                <div>✓ Hold QR code steady for 2-3 seconds</div>
                                <div>✓ Ensure good lighting for camera</div>
                                <div>✓ Enter accurate waste weights</div>
                                <div>✓ High accuracy = More rewards</div>
                                <div>✓ Review results before submitting</div>
                            </Space>
                        </Card>
                    </Col>
                </Row>

                {/* Workflow Steps */}
                <Row gutter={[20, 20]} style={{ marginTop: 24 }}>
                    <Col xs={24}>
                        <Card
                            style={{ borderRadius: 12 }}
                            bordered={false}
                        >
                            <Title level={5}>🔄 Collection Workflow</Title>
                            <Row gutter={[8, 8]}>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#e6f7ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>1️⃣</div>
                                        <Text style={{ fontSize: 11 }}>Scan QR</Text>
                                    </div>
                                </Col>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#f0f5ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>2️⃣</div>
                                        <Text style={{ fontSize: 11 }}>Verify</Text>
                                    </div>
                                </Col>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#f0f5ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>3️⃣</div>
                                        <Text style={{ fontSize: 11 }}>Input Data</Text>
                                    </div>
                                </Col>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#f0f5ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>4️⃣</div>
                                        <Text style={{ fontSize: 11 }}>Simulate</Text>
                                    </div>
                                </Col>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#f0f5ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>5️⃣</div>
                                        <Text style={{ fontSize: 11 }}>Results</Text>
                                    </div>
                                </Col>
                                <Col xs={8} sm={4}>
                                    <div
                                        style={{
                                            background: '#f0f5ff',
                                            padding: 12,
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 12,
                                        }}
                                    >
                                        <div style={{ fontSize: 20, marginBottom: 4 }}>🔄</div>
                                        <Text style={{ fontSize: 11 }}>Repeat</Text>
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                </Row>
            </>
        );
    }


    // ═══════════════════════════════════════════════════════
    // RENDER: SESSION ACTIVE - MANUAL MODE
    // ═══════════════════════════════════════════════════════

    if (sessionActive && simulationMode === 'manual' && sessionID) {
        return (
            <>
                {contextHolder}

                {/* Top: Citizen Info */}
                <Card
                    style={{
                        marginBottom: 24,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                    }}
                    bordered={false}
                >
                    <Row gutter={24}>
                        <Col xs={24} sm={12}>
                            <Title level={3} style={{ color: 'white', margin: 0 }}>
                                👤 {scannedCitizen.name || scannedCitizen.citizenID}
                            </Title>
                            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                                Ward {scannedCitizen.wardNumber} | House {scannedCitizen.houseNumber}
                            </Text>
                        </Col>
                        <Col xs={24} sm={12} style={{ textAlign: 'right' }}>
                            <Statistic
                                title="Current Points"
                                value={scannedCitizen.totalPoints || 0}
                                suffix=" pts"
                                valueStyle={{ color: 'white' }}
                            />
                        </Col>
                    </Row>
                </Card>

                {/* Two-Column Layout */}
                <Row gutter={[24, 24]}>
                    {/* Left: Weight Input */}
                    <Col xs={24} lg={10}>
                        <Card
                            title="⚖️ Enter Waste Weights"
                            style={{ borderRadius: 12 }}
                            bordered={false}
                        >
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <div>
                                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                        💧 Wet Waste (kg)
                                    </Text>
                                    <InputNumber
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={manualWeights.wetWeight}
                                        onChange={(value) =>
                                            setManualWeights({ ...manualWeights, wetWeight: value || 0 })
                                        }
                                        style={{ width: '100%' }}
                                        placeholder="Enter weight"
                                    />
                                </div>

                                <Divider />

                                <div>
                                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                        📦 Dry Waste (kg)
                                    </Text>
                                    <InputNumber
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={manualWeights.dryWeight}
                                        onChange={(value) =>
                                            setManualWeights({ ...manualWeights, dryWeight: value || 0 })
                                        }
                                        style={{ width: '100%' }}
                                        placeholder="Enter weight"
                                    />
                                </div>

                                <Divider />

                                <div>
                                    <Text strong style={{ display: 'block', marginBottom: 8 }}>
                                        🔴 Plastic/Recyclables (kg)
                                    </Text>
                                    <InputNumber
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={manualWeights.plasticWeight}
                                        onChange={(value) =>
                                            setManualWeights({ ...manualWeights, plasticWeight: value || 0 })
                                        }
                                        style={{ width: '100%' }}
                                        placeholder="Enter weight"
                                    />
                                </div>

                                <Divider />

                                <Statistic
                                    title="Total Weight"
                                    value={(
                                        manualWeights.wetWeight +
                                        manualWeights.dryWeight +
                                        manualWeights.plasticWeight
                                    ).toFixed(1)}
                                    suffix=" kg"
                                    valueStyle={{ color: '#1890ff', fontSize: 18 }}
                                />

                                <Button
                                    type="primary"
                                    size="large"
                                    icon={<PlayCircleOutlined />}
                                    onClick={handleManualSimulation}
                                    loading={simulationRunning}
                                    block
                                >
                                    Run Simulation
                                </Button>

                                <Button
                                    danger
                                    block
                                    onClick={handleReset}
                                >
                                    Cancel
                                </Button>
                            </Space>
                        </Card>
                    </Col>

                    {/* Right: Simulation Card or Results */}
                    <Col xs={24} lg={14}>
                        {!showResults ? (
                            <WorkerSimulationCard
                                sessionID={sessionID}
                                citizen={scannedCitizen}
                                onSimulationComplete={handleSimulationComplete}
                                onError={(err) => {
                                    messageApi.error(err.message || 'Simulation failed');
                                }}
                            />
                        ) : (
                            <>
                                <RealTimeSimulationDisplay
                                    simulationData={simulationResults}
                                    scannedCitizen={scannedCitizen}
                                    isProcessing={false}
                                    mode="manual"
                                />

                                <Row gutter={16} style={{ marginTop: 24 }}>
                                    <Col xs={24} sm={12}>
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<CheckCircleOutlined />}
                                            onClick={handleReset}
                                            block
                                        >
                                            Scan Next Citizen
                                        </Button>
                                    </Col>
                                    <Col xs={24} sm={12}>
                                        <Button
                                            size="large"
                                            onClick={() => setShowBinDashboard(true)}
                                            block
                                        >
                                            View Bin Dashboard
                                        </Button>
                                    </Col>
                                </Row>
                            </>
                        )}
                    </Col>
                </Row>

                {/* Bin Dashboard Drawer */}
                <Drawer
                    title="🏘️ Ward Bin Dashboard"
                    placement="right"
                    onClose={() => setShowBinDashboard(false)}
                    open={showBinDashboard}
                    width="100%"
                    bodyStyle={{ padding: 0 }}
                >
                    <WardBinDashboard
                        wardNumber={scannedCitizen?.wardNumber || '—'}
                        citizenID={scannedCitizen?.citizenID || '—'}
                        simulationData={simulationResults}
                    />
                </Drawer>
            </>
        );
    }

    // ═══════════════════════════════════════════════════════
    // RENDER: SESSION ACTIVE - IMAGE MODE
    // ═══════════════════════════════════════════════════════

    if (sessionActive && simulationMode === 'image' && imageSessionID) {
        return (
            <>
                {contextHolder}

                <Row gutter={[20, 20]}>
                    <Col xs={24}>
                        <ImageSimulationCard
                            sessionID={imageSessionID}
                            citizen={scannedCitizen}
                            onSimulationComplete={handleSimulationComplete}
                            onError={(err) => {
                                messageApi.error(err.message || 'Simulation failed');
                            }}
                        />
                    </Col>
                    <Col xs={24}>
                        {showResults && simulationResults && (
                            <RealTimeSimulationDisplay
                                simulationData={simulationResults}
                                scannedCitizen={scannedCitizen}
                                isProcessing={false}
                                mode="image"
                            />
                        )}
                    </Col>
                    <Col xs={24}>
                        <Row gutter={16}>
                            <Col xs={24} sm={12}>
                                <Button
                                    type="primary"
                                    size="large"
                                    icon={<CheckCircleOutlined />}
                                    onClick={handleReset}
                                    block
                                >
                                    Scan Next Citizen
                                </Button>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Button
                                    size="large"
                                    onClick={() => setShowBinDashboard(true)}
                                    block
                                >
                                    View Bin Dashboard
                                </Button>
                            </Col>
                        </Row>
                    </Col>
                </Row>

                {/* Bin Dashboard Drawer */}
                <Drawer
                    title="🏘️ Ward Bin Dashboard"
                    placement="right"
                    onClose={() => setShowBinDashboard(false)}
                    open={showBinDashboard}
                    width="100%"
                    bodyStyle={{ padding: 0 }}
                >
                    <WardBinDashboard
                        wardNumber={scannedCitizen?.wardNumber || '—'}
                        citizenID={scannedCitizen?.citizenID || '—'}
                        simulationData={simulationResults}
                    />
                </Drawer>
            </>
        );
    }
}
