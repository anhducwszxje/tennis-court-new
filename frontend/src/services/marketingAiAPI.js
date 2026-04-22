import api from './api';

const BASE = '/marketing-ai';

const marketingAiAPI = {
    createSession: () => api.post(`${BASE}/sessions`),
    getSessions: () => api.get(`${BASE}/sessions`),
    getSession: (sessionId) => api.get(`${BASE}/sessions/${sessionId}`),
    sendMessage: (sessionId, message) => api.post(`${BASE}/sessions/${sessionId}/chat`, { message, sessionId }),
    finalizeSession: (sessionId) => api.post(`${BASE}/sessions/${sessionId}/finalize`),
    exportPdf: (sessionId) => api.get(`${BASE}/sessions/${sessionId}/export-pdf`, { responseType: 'blob' }),
};

export default marketingAiAPI;
