import { useEffect, useRef, useState } from 'react';
import { Modal, Button, Upload, message, Spin, Row, Col, Card } from 'antd';
import { CameraOutlined, CloudUploadOutlined, StopOutlined } from '@ant-design/icons';
import { Html5QrcodeScanner } from 'html5-qrcode';
import jsQR from 'jsqr';

/**
 * QR Scanner Modal Component
 * Supports: Camera scanning + Image file upload
 * Returns: Decoded QR data or custom citizen data
 */
export default function QRScannerModal({ visible, onQRScanned, onCancel }) {
    const [scanMode, setScanMode] = useState(null); // 'camera' | 'upload'
    const [loading, setLoading] = useState(false);
    const scannerRef = useRef(null);
    const scannerInstanceRef = useRef(null);

    // ═══════════════════════════════════════════════════════
    // CAMERA SCANNING
    // ═══════════════════════════════════════════════════════

    useEffect(() => {
        if (visible && scanMode === 'camera' && scannerRef.current && !scannerInstanceRef.current) {
            startCameraScanning();
        }
        return () => {
            if (scannerInstanceRef.current) {
                try {
                    scannerInstanceRef.current.clear();
                } catch (e) {
                    console.warn('Scanner cleanup:', e);
                }
                scannerInstanceRef.current = null;
            }
        };
    }, [visible, scanMode]);

    const startCameraScanning = () => {
        try {
            scannerInstanceRef.current = new Html5QrcodeScanner(
                'qr-scanner-modal',
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    rememberLastUsedCamera: true,
                },
                false
            );

            scannerInstanceRef.current.render(
                (decodedText) => {
                    handleQRDecode(decodedText);
                },
                (error) => {
                    // Silently continue scanning on error
                }
            );
        } catch (error) {
            message.error('Camera access failed. Try uploading an image instead.');
            setScanMode('upload');
        }
    };

    const handleQRDecode = (decodedText) => {
        try {
            const qrData = JSON.parse(decodedText);
            
            // Stop scanner immediately
            if (scannerInstanceRef.current) {
                scannerInstanceRef.current.clear();
                scannerInstanceRef.current = null;
            }
            
            message.success('✓ QR Code scanned successfully!');
            onQRScanned(qrData);
        } catch (e) {
            message.error('Invalid QR format. Scanning...');
        }
    };

    const handleStopScanning = () => {
        if (scannerInstanceRef.current) {
            try {
                scannerInstanceRef.current.clear();
            } catch (e) {
                console.warn('Stop error:', e);
            }
            scannerInstanceRef.current = null;
        }
        setScanMode(null);
    };

    // ═══════════════════════════════════════════════════════
    // IMAGE UPLOAD WITH QR DECODING
    // ═══════════════════════════════════════════════════════

    const handleFileUploaded = (file) => {
        if (!file) return false;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            message.error('Please upload an image file (PNG, JPG, etc.)');
            return false;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            message.error('Image too large. Maximum 5MB allowed.');
            return false;
        }

        setLoading(true);
        const reader = new FileReader();

        reader.onload = () => {
            decodeQRFromImage(reader.result);
        };

        reader.onerror = () => {
            message.error('Failed to read image file.');
            setLoading(false);
        };

        reader.readAsDataURL(file);
        return false;
    };

    const decodeQRFromImage = (imageData) => {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();

            img.onload = () => {
                try {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                    // Decode QR code
                    const code = jsQR(imageData.data, imageData.width, imageData.height);

                    if (code) {
                        try {
                            const qrData = JSON.parse(code.data);
                            message.success('✓ QR Code decoded successfully!');
                            setLoading(false);
                            onQRScanned(qrData);
                        } catch (e) {
                            message.error('Invalid QR format. Try another image.');
                            setLoading(false);
                        }
                    } else {
                        message.error('No QR code found. Try a clearer image.');
                        setLoading(false);
                    }
                } catch (error) {
                    message.error('Decoding error: ' + error.message);
                    setLoading(false);
                }
            };

            img.onerror = () => {
                message.error('Failed to load image.');
                setLoading(false);
            };

            img.src = imageData;
        } catch (error) {
            message.error('Error: ' + error.message);
            setLoading(false);
        }
    };

    // ═══════════════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════════════

    return (
        <Modal
            title="📱 Scan Citizen QR Code"
            open={visible}
            onCancel={onCancel}
            width={700}
            footer={null}
            centered
        >
            <Spin spinning={loading} tip="Processing image...">
                {!scanMode ? (
                    // Mode selector
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={12}>
                            <Card
                                hoverable
                                style={{
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    borderRadius: 12,
                                }}
                                onClick={() => setScanMode('camera')}
                            >
                                <CameraOutlined style={{ fontSize: 32, color: '#1890ff' }} />
                                <p style={{ marginTop: 12, fontWeight: 'bold' }}>Camera Scan</p>
                                <p style={{ fontSize: 12, color: '#999' }}>
                                    Use your laptop camera
                                </p>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Card
                                hoverable
                                style={{
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    borderRadius: 12,
                                }}
                                onClick={() => setScanMode('upload')}
                            >
                                <CloudUploadOutlined style={{ fontSize: 32, color: '#52c41a' }} />
                                <p style={{ marginTop: 12, fontWeight: 'bold' }}>Upload Image</p>
                                <p style={{ fontSize: 12, color: '#999' }}>
                                    Upload PNG/JPG QR file
                                </p>
                            </Card>
                        </Col>
                    </Row>
                ) : scanMode === 'camera' ? (
                    // Camera scanner
                    <div>
                        <div id="qr-scanner-modal" ref={scannerRef} style={{ width: '100%' }} />
                        <Row gutter={16} style={{ marginTop: 16 }}>
                            <Col xs={24}>
                                <Button
                                    danger
                                    block
                                    icon={<StopOutlined />}
                                    onClick={handleStopScanning}
                                >
                                    Stop Scanning
                                </Button>
                            </Col>
                            <Col xs={24}>
                                <Button block onClick={() => setScanMode(null)}>
                                    Switch to Upload Mode
                                </Button>
                            </Col>
                        </Row>
                    </div>
                ) : (
                    // Image upload
                    <div>
                        <Upload.Dragger
                            accept="image/*"
                            maxCount={1}
                            beforeUpload={handleFileUploaded}
                            style={{ marginBottom: 16 }}
                        >
                            <CloudUploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                            <p style={{ fontSize: 16, fontWeight: 'bold' }}>
                                Drag PNG/JPG file here
                            </p>
                            <p style={{ color: '#999' }}>or click to select</p>
                        </Upload.Dragger>
                        <Row gutter={16}>
                            <Col xs={24}>
                                <Button block onClick={() => setScanMode(null)}>
                                    Switch to Camera
                                </Button>
                            </Col>
                        </Row>
                    </div>
                )}
            </Spin>
        </Modal>
    );
}
