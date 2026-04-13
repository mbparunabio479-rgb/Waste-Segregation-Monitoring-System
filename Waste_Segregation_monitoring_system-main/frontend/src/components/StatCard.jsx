import { Card, Typography } from 'antd';

const { Title, Text } = Typography;

const colorMap = {
    blue: { bg: 'linear-gradient(135deg, #e3f2fd, #bbdefb)', accent: '#0d47a1', cls: 'stat-card-blue' },
    teal: { bg: 'linear-gradient(135deg, #e0f2f1, #b2dfdb)', accent: '#00695c', cls: 'stat-card-teal' },
    green: { bg: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)', accent: '#2e7d32', cls: 'stat-card-green' },
    orange: { bg: 'linear-gradient(135deg, #fff3e0, #ffe0b2)', accent: '#e65100', cls: 'stat-card-orange' },
};

export default function StatCard({ title, value, icon, color = 'blue', suffix, delay = 0 }) {
    const scheme = colorMap[color] || colorMap.blue;

    return (
        <Card
            className={`stat-card ${scheme.cls} animate-in animate-in-delay-${delay}`}
            style={{ background: scheme.bg, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}
            bordered={false}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <Text style={{ fontSize: 13, color: '#546e7a', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                        {title}
                    </Text>
                    <Title level={2} style={{ margin: '8px 0 0 0', color: scheme.accent }}>
                        {value}{suffix && <span style={{ fontSize: 16, fontWeight: 400, marginLeft: 4 }}>{suffix}</span>}
                    </Title>
                </div>
                {icon && (
                    <div style={{
                        background: `linear-gradient(135deg, ${scheme.accent}, ${scheme.accent}cc)`,
                        borderRadius: 14,
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 4px 14px ${scheme.accent}33`,
                    }}>
                        <span style={{ fontSize: 24, color: '#ffffff' }}>{icon}</span>
                    </div>
                )}
            </div>
        </Card>
    );
}
