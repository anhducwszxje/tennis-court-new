import React, { useEffect, useRef, useState } from 'react';
import { Button, Input, Spin, Typography } from 'antd';
import { MessageOutlined, CloseOutlined, SendOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import chatbotService from '../../services/chatbotService';
import './ChatbotWidget.css';

const { Text } = Typography;

const CHATBOT_SESSION_KEY = 'chatbot_session_id';

const ChatbotWidget = () => {
    const { user } = useApp();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'bot',
            content: 'Xin chào! Mình có thể hỗ trợ bạn về đặt sân, giá sân và lịch trống.',
        },
    ]);
    const [typing, setTyping] = useState(false);
    const bottomRef = useRef(null);

    const [sessionId, setSessionId] = useState(() => {
        const existing = localStorage.getItem(CHATBOT_SESSION_KEY);
        if (existing) return existing;
        const generated = `session_${Date.now()}`;
        localStorage.setItem(CHATBOT_SESSION_KEY, generated);
        return generated;
    });

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typing, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || typing) return;

        const userMessage = {
            id: `user_${Date.now()}`,
            role: 'user',
            content: input.trim(),
        };

        setMessages((prev) => [...prev, userMessage]);
        const outgoingMessage = input.trim();
        setInput('');
        setTyping(true);

        try {
            const response = await chatbotService.sendMessage(outgoingMessage, sessionId, user?.userID || null);
            const data = response?.result || {};

            const botMessage = {
                id: `bot_${Date.now()}`,
                role: 'bot',
                content: data.reply || 'Mình chưa nhận được phản hồi phù hợp. Bạn thử lại giúp mình nhé.',
            };

            setMessages((prev) => [...prev, botMessage]);

            if (data.sessionId && data.sessionId !== sessionId) {
                localStorage.setItem(CHATBOT_SESSION_KEY, data.sessionId);
                setSessionId(data.sessionId);
            }
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    id: `bot_error_${Date.now()}`,
                    role: 'bot',
                    content: 'Hệ thống chatbot đang bận, bạn vui lòng thử lại sau.',
                },
            ]);
        } finally {
            setTyping(false);
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="chatbot-widget">
            {!isOpen && (
                <Button
                    type="primary"
                    shape="circle"
                    className="chatbot-toggle"
                    icon={<MessageOutlined />}
                    onClick={() => setIsOpen(true)}
                />
            )}

            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-title-wrap">
                            <RobotOutlined className="chatbot-robot-icon" />
                            <div>
                                <div className="chatbot-title">Trợ lý TennisCourt</div>
                                <Text type="secondary" className="chatbot-subtitle">Hỗ trợ 24/7</Text>
                            </div>
                        </div>
                        <Button
                            type="text"
                            className="chatbot-close-btn"
                            icon={<CloseOutlined />}
                            onClick={() => setIsOpen(false)}
                        />
                    </div>

                    <div className="chatbot-body">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`chatbot-message ${message.role === 'user' ? 'chatbot-message-user' : 'chatbot-message-bot'}`}
                            >
                                <div className="chatbot-message-icon">
                                    {message.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
                                </div>
                                <div className="chatbot-message-content">{message.content}</div>
                            </div>
                        ))}

                        {typing && (
                            <div className="chatbot-typing">
                                <Spin size="small" />
                                <span>Đang trả lời...</span>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    <div className="chatbot-footer">
                        <Input.TextArea
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Nhập câu hỏi của bạn..."
                            autoSize={{ minRows: 1, maxRows: 3 }}
                            className="chatbot-input"
                        />
                        <Button
                            type="primary"
                            icon={<SendOutlined />}
                            onClick={handleSend}
                            disabled={!input.trim() || typing}
                        >
                            Gửi
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatbotWidget;
