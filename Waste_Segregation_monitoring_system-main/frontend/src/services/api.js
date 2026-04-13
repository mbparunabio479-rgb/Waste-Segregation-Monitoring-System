import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        console.error('API Error:', error?.response?.data || error.message);
        return Promise.reject(error);
    }
);

// ────────────────────────────────────────
// AUTH ENDPOINTS
// ────────────────────────────────────────

export const authService = {
    registerCitizen: (data) =>
        api.post('/auth/register/citizen', data),
    registerWorker: (data) =>
        api.post('/auth/register/worker', data),
    registerAdmin: (data) =>
        api.post('/auth/register/admin', data),
    login: (email, password) =>
        api.post('/auth/login', { email, password }),
    getMe: () =>
        api.get('/auth/me'),
};

// ────────────────────────────────────────
// CITIZEN ENDPOINTS
// ────────────────────────────────────────

export const citizenService = {
    getMyProfile: () =>
        api.get('/citizens/me'),
    getCitizenByID: (citizenID) =>
        api.get(`/citizens/${citizenID}`),
    getCollectionHistory: () =>
        api.get('/citizens/me/history'),
    getQRData: () =>
        api.get('/citizens/me/qr'),
};

// ────────────────────────────────────────
// WORKER ENDPOINTS
// ────────────────────────────────────────

export const workerService = {
    getMyProfile: () =>
        api.get('/workers/me'),
    checkIn: (wardAssigned) =>
        api.post('/workers/checkin', { wardAssigned }),
    checkOut: () =>
        api.post('/workers/checkout'),
    getCheckInHistory: () =>
        api.get('/workers/checkins'),
};

// ────────────────────────────────────────
// COLLECTION ENDPOINTS
// ────────────────────────────────────────

export const collectionService = {
    // New session-based workflow
    startCollection: (citizenID, workerID) =>
        api.post('/collections/start', { citizenID, workerID }),
    simulateCollection: (sessionID, wetInitialWeight, dryInitialWeight, plasticInitialWeight) =>
        api.post('/collections/simulate', { sessionID, wetInitialWeight, dryInitialWeight, plasticInitialWeight }),
    
    // Alias for manual weight submission
    submitWeights: (sessionID, weights) =>
        api.post('/collections/simulate', { 
            sessionID, 
            wetInitialWeight: weights.wetWeight, 
            dryInitialWeight: weights.dryWeight, 
            plasticInitialWeight: weights.plasticWeight 
        }),
    
    // Legacy endpoints
    scanQR: (citizenID, wardNumber, houseNumber) =>
        api.post('/collections/scan', { citizenID, wardNumber, houseNumber }),
    submitCollection: (data) =>
        api.post('/collections/submit', data),
    getCollection: (id) =>
        api.get(`/collections/${id}`),
};

// ────────────────────────────────────────
// IMAGE SIMULATION ENDPOINTS
// ────────────────────────────────────────

export const imageSimulationService = {
    // Start image-based simulation session
    startSession: (citizenQRData) =>
        api.post('/image-simulation/start-session', { citizenQRData }),
    
    // Process waste image through YOLO + segregation
    processImage: (sessionID, imageBase64, description = null) =>
        api.post('/image-simulation/process', { sessionID, image: imageBase64, description }),
    
    // Classify image only (YOLO)
    classifyImage: (imageFile) => {
        const formData = new FormData();
        formData.append('image', imageFile);
        return api.post('/image-simulation/classify', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    
    // Get simulation history
    getHistory: (citizenID) =>
        api.get(`/image-simulation/history/${citizenID}`),
};

// ────────────────────────────────────────
// ADMIN ENDPOINTS
// ────────────────────────────────────────

export const adminService = {
    getDashboardSummary: () =>
        api.get('/admin/summary'),
    getWardSegregation: () =>
        api.get('/admin/wards'),
    getWeeklyTrend: () =>
        api.get('/admin/trend'),
    getTopCitizens: () =>
        api.get('/admin/top-citizens'),
    getViolationReports: () =>
        api.get('/admin/violations'),
};

export default api;
