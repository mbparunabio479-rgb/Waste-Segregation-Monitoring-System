import { Progress, Statistic, Card, Space } from 'antd';
import { ArrowUpOutlined } from '@ant-design/icons';

export default function BinWeightProgress({ binName, initial, final, increase, color }) {
    const percentage = initial > 0 ? (final / initial) * 100 : 0;

    return (
        <Card
            style={{
                textAlign: 'center',
                borderRadius: 12,
                background: '#f9f9f9',
                border: `2px solid ${color}`,
            }}
        >
            <h3 style={{ color, marginBottom: 16 }}>{binName} Bin</h3>

            <Space direction="vertical" style={{ width: '100%' }} size="large">
                <div>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Initial</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '4px 0' }}>{initial.toFixed(2)} kg</p>
                </div>

                <Progress
                    type="circle"
                    percent={Math.min(percentage, 100)}
                    format={(percent) => `${percent.toFixed(0)}%`}
                    strokeColor={color}
                    size={80}
                />

                <div>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Final</p>
                    <p style={{ fontSize: 20, fontWeight: 'bold', margin: '4px 0' }}>{final.toFixed(2)} kg</p>
                </div>

                <div style={{ background: '#e8f5e9', padding: '8px 12px', borderRadius: 8 }}>
                    <p style={{ fontSize: 12, color: '#2e7d32', margin: 0 }}>Weight Increase</p>
                    <p style={{ fontSize: 18, fontWeight: 'bold', color: '#2e7d32', margin: '4px 0' }}>
                        <ArrowUpOutlined /> {increase.toFixed(2)} kg
                    </p>
                </div>
            </Space>
        </Card>
    );
}
