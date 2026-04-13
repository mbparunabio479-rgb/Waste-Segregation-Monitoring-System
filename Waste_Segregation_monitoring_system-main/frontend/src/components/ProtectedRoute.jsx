import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spin } from 'antd';

export default function ProtectedRoute({ children, role }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <Spin size="large" tip="Loading..." />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (role && user.role !== role) {
        // Redirect to appropriate dashboard based on user's actual role
        const roleRoutes = {
            citizen: '/citizen/dashboard',
            worker: '/worker/dashboard',
            admin: '/admin/dashboard',
        };
        return <Navigate to={roleRoutes[user.role] || '/'} replace />;
    }

    return children;
}
