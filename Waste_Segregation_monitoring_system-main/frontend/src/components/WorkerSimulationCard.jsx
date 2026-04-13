import { useState } from 'react';
import { Card, Row, Col, InputNumber, Button, Alert, Spin, Space } from 'antd';
import { PlayCircleOutlined } from '@ant-design/icons';
import BinWeightProgress from './BinWeightProgress';
import RewardSummary from './RewardSummary';

export default function WorkerSimulationCard({ sessionID, citizen, onSimulationComplete, onError }) {
    const [wetWeight, setWetWeight] = useState(null);
    const [dryWeight, setDryWeight] = useState(null);
    const [plasticWeight, setPlasticWeight] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleStartSimulation = async () => {
        if (sessionID == null || wetWeight == null || dryWeight == null || plasticWeight == null) {
            setError('Please enter weight values for all bins.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch('http://localhost:3001/api/collections/simulate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    sessionID,
                    wetInitialWeight: wetWeight,
                    dryInitialWeight: dryWeight,
                    plasticInitialWeight: plasticWeight,
                }),
            });

            if (!response.ok) {
                throw new Error('Simulation failed');
            }

            const data = await response.json();
            setResult(data);
            if (onSimulationComplete) {
                onSimulationComplete(data);
            }
        } catch (err) {
            setError(err.message || 'Simulation error');
            if (onError) {
                onError(err);
            }
        } finally {
            setLoading(false);
        }
    };

    if (result) {
        return (
            <div style={{ spacing: 24 }}>
                <RewardSummary result={result} />
                <Card
                    title="Bin Weight Breakdown"
                    style={{ marginTop: 24 }}
                    bodyStyle={{ padding: '24px' }}
                >
                    <Row gutter={[16, 24]}>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Wet"
                                initial={result.binWeightBreakdown.wetInitial}
                                final={result.binWeightBreakdown.wetFinal}
                                increase={result.binWeightBreakdown.wetIncrease}
                                color="#8B4513"
                            />
                        </Col>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Dry"
                                initial={result.binWeightBreakdown.dryInitial}
                                final={result.binWeightBreakdown.dryFinal}
                                increase={result.binWeightBreakdown.dryIncrease}
                                color="#D3D3D3"
                            />
                        </Col>
                        <Col xs={24} sm={8}>
                            <BinWeightProgress
                                binName="Plastic"
                                initial={result.binWeightBreakdown.plasticInitial}
                                final={result.binWeightBreakdown.plasticFinal}
                                increase={result.binWeightBreakdown.plasticIncrease}
                                color="#FF6B9D"
                            />
                        </Col>
                    </Row>
                </Card>
            </div>
        );
    }

    return (
        <Card title="Enter Initial Weights" loading={loading}>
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

            <Row gutter={[16, 24]}>
                <Col xs={24} sm={8}>
                    <div>
                        <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Wet Weight (kg)</label>
                        <InputNumber
                            min={0}
                            value={wetWeight}
                            onChange={setWetWeight}
                            placeholder="Enter weight"
                            disabled={loading}
                            style={{ width: '100%' }}
                        />
                    </div>
                </Col>
                <Col xs={24} sm={8}>
                    <div>
                        <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Dry Weight (kg)</label>
                        <InputNumber
                            min={0}
                            value={dryWeight}
                            onChange={setDryWeight}
                            placeholder="Enter weight"
                            disabled={loading}
                            style={{ width: '100%' }}
                        />
                    </div>
                </Col>
                <Col xs={24} sm={8}>
                    <div>
                        <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Plastic Weight (kg)</label>
                        <InputNumber
                            min={0}
                            value={plasticWeight}
                            onChange={setPlasticWeight}
                            placeholder="Enter weight"
                            disabled={loading}
                            style={{ width: '100%' }}
                        />
                    </div>
                </Col>
            </Row>

            <Card title="Citizen Info" style={{ marginTop: 24 }}>
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                        <p><strong>Name:</strong> {citizen?.name}</p>
                        <p><strong>Citizen ID:</strong> {citizen?.citizenID}</p>
                    </Col>
                    <Col xs={24} sm={12}>
                        <p><strong>Ward:</strong> {citizen?.wardNumber}</p>
                        <p><strong>House:</strong> {citizen?.houseNumber}</p>
                    </Col>
                </Row>
            </Card>

            <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleStartSimulation}
                disabled={wetWeight == null || dryWeight == null || plasticWeight == null}
                loading={loading}
                style={{ marginTop: 24, width: '100%' }}
            >
                {loading ? 'Running Segregation...' : 'Start Segregation'}
            </Button>
        </Card>
    );
}
