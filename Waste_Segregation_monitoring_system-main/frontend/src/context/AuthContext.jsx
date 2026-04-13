import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize from localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        setLoading(true);
        try {
            const response = await authService.login(email, password);
            const { token, user: userData, profile } = response.data;

            localStorage.setItem('token', token);
            const userWithProfile = { ...userData, profile };
            localStorage.setItem('user', JSON.stringify(userWithProfile));
            setUser(userWithProfile);

            return response.data;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const registerCitizen = useCallback(async (data) => {
        setLoading(true);
        try {
            const response = await authService.registerCitizen(data);
            const { token, user: userData, citizen } = response.data;

            localStorage.setItem('token', token);
            const userWithProfile = { ...userData, profile: citizen };
            localStorage.setItem('user', JSON.stringify(userWithProfile));
            setUser(userWithProfile);

            return response.data;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const registerWorker = useCallback(async (data) => {
        setLoading(true);
        try {
            const response = await authService.registerWorker(data);
            const { token, user: userData, worker } = response.data;

            localStorage.setItem('token', token);
            const userWithProfile = { ...userData, profile: worker };
            localStorage.setItem('user', JSON.stringify(userWithProfile));
            setUser(userWithProfile);

            return response.data;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const registerAdmin = useCallback(async (data) => {
        setLoading(true);
        try {
            const response = await authService.registerAdmin(data);
            const { token, user: userData, admin } = response.data;

            localStorage.setItem('token', token);
            const userWithProfile = { ...userData, profile: admin };
            localStorage.setItem('user', JSON.stringify(userWithProfile));
            setUser(userWithProfile);

            return response.data;
        } catch (error) {
            console.error('Admin registration failed:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    }, []);

    const value = {
        user,
        loading,
        login,
        registerCitizen,
        registerWorker,
        registerAdmin,
        logout,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
