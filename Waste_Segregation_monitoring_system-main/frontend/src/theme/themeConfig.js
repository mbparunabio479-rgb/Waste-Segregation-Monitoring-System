const themeConfig = {
    token: {
        colorPrimary: '#0d47a1',
        colorSuccess: '#00897b',
        colorWarning: '#ff8f00',
        colorError: '#e53935',
        colorInfo: '#0288d1',
        borderRadius: 12,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontSize: 14,
        colorBgContainer: '#ffffff',
        colorBgLayout: '#f0f4f8',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    },
    components: {
        Card: {
            borderRadiusLG: 16,
            boxShadowTertiary: '0 4px 20px rgba(0,0,0,0.06)',
        },
        Menu: {
            itemBorderRadius: 8,
            itemMarginInline: 8,
        },
        Button: {
            borderRadius: 8,
            controlHeight: 40,
        },
    },
};

export default themeConfig;
