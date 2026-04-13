import { useState } from 'react';
import { Upload, Card, Button, Alert, Spin, Space, Row, Col, Image, message } from 'antd';
import { CloudUploadOutlined, PlusOutlined } from '@ant-design/icons';

export default function WasteImageUpload({ onClassificationComplete, loading = false }) {
    const [previewImage, setPreviewImage] = useState(null);
    const [classifying, setClassifying] = useState(false);
    const [error, setError] = useState(null);
    const [uploadedFile, setUploadedFile] = useState(null);

    const handleImageSelect = async (file) => {
        if (!file.type.startsWith('image/')) {
            message.error('Please upload an image file');
            return false;
        }

        if (file.size > 10 * 1024 * 1024) {
            message.error('Image too large. Maximum 10MB allowed.');
            return false;
        }

        // Read image for preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreviewImage(e.target.result);
            setUploadedFile(file);
            setError(null);
            
            // Call parent handler with the file
            if (onClassificationComplete) {
                onClassificationComplete(file);
            }
        };
        reader.readAsDataURL(file);
        return false; // Prevent auto-upload
    };

    return (
        <Card title="📸 Upload Waste Image" style={{ borderRadius: 12 }} bordered={false}>
            <Spin spinning={classifying || loading} tip="Processing image...">
                {error && (
                    <Alert
                        message="Error"
                        description={error}
                        type="error"
                        showIcon
                        closable
                        onClose={() => setError(null)}
                        style={{ marginBottom: 16 }}
                    />
                )}

                <Space direction="vertical" style={{ width: '100%' }} size="large">
                    {previewImage ? (
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <div style={{
                                    border: '2px solid #1890ff',
                                    borderRadius: 8,
                                    padding: 16,
                                    textAlign: 'center',
                                    background: '#f5f5f5'
                                }}>
                                    <Image
                                        src={previewImage}
                                        width={200}
                                        preview={{ width: 400 }}
                                        style={{ borderRadius: 8 }}
                                    />
                                    <p style={{ fontSize: 12, color: '#666', margin: '12px 0 0 0' }}>Image selected ✓</p>
                                </div>
                            </Col>
                            <Col xs={24} sm={12}>
                                <div style={{ padding: '8px 0', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <p style={{ fontSize: 12, color: '#666', margin: '0 0 16px 0' }}>
                                        ✓ Image ready for classification
                                    </p>
                                    <Button
                                        type="primary"
                                        size="large"
                                        block
                                        onClick={() => {
                                            setPreviewImage(null);
                                            setUploadedFile(null);
                                        }}
                                    >
                                        Choose Different Image
                                    </Button>
                                </div>
                            </Col>
                        </Row>
                    ) : (
                        <Upload
                            maxCount={1}
                            accept="image/*"
                            beforeUpload={handleImageSelect}
                            listType="picture-card"
                            style={{ width: '100%' }}
                        >
                            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                <CloudUploadOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                                <p style={{ fontSize: 16, fontWeight: 'bold' }}>Drag waste image here</p>
                                <p style={{ fontSize: 12, color: '#999' }}>or click to select (JPG, PNG - Max 10MB)</p>
                            </div>
                        </Upload>
                    )}

                    <Alert
                        message="💡 Tip"
                        description="Upload clear images of your waste to get accurate segregation classification"
                        type="info"
                        showIcon
                    />
                </Space>
            </Spin>
        </Card>
    );
}
