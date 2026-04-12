import { get, post, del } from './api';

export const sendMessage = (message, sessionId, userId = null) => {
    return post('/chatbot/chat', {
        message,
        sessionId,
        userId,
    });
};

export const getChatHistory = () => get('/chatbot/history');

export const clearHistory = () => del('/chatbot/history');

export default {
    sendMessage,
    getChatHistory,
    clearHistory,
};
