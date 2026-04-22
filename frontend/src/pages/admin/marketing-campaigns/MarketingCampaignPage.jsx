import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Empty, Input, Spin, Tag, Tooltip, message } from 'antd';
import {
    CheckCircleOutlined,
    FilePdfOutlined,
    HistoryOutlined,
    LoadingOutlined,
    PlusOutlined,
    RocketOutlined,
    SendOutlined,
    ThunderboltOutlined,
    UserOutlined,
} from '@ant-design/icons';
import marketingAiAPI from '../../../services/marketingAiAPI';
import './MarketingCampaignPage.css';

const QUICK_PROMPTS = [
    'Tạo chiến dịch tăng booking khung giờ tối với voucher phù hợp.',
    'Đề xuất một chiến dịch cho nhóm khách hàng mới trong 7 ngày tới.',
    'Tạo kế hoạch marketing dựa trên review tích cực và voucher hiện có.',
    'Gợi ý chiến dịch đẩy sân trống cuối tuần và tối ưu doanh thu.',
];

const STATUS_LABELS = {
    DRAFT: 'Bản nháp',
    FINALIZED: 'Đã chốt',
    EXPORTED: 'Đã xuất PDF',
};

const STATUS_CLASSES = {
    DRAFT: 'is-draft',
    FINALIZED: 'is-finalized',
    EXPORTED: 'is-exported',
};

const AiAvatar = ({ type = 'ai' }) => (
    <div className="marketing-ai-avatar">
        {type === 'user' ? <UserOutlined /> : <ThunderboltOutlined />}
    </div>
);

const buildSafePdfFilename = () => {
    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    return `chien-dich-marketing-${timestamp}.pdf`;
};

const MarketingCampaignPage = () => {
    const [sessions, setSessions] = useState([]);
    const [activeSession, setActiveSession] = useState(null);
    const [input, setInput] = useState('');
    const [loadingSessions, setLoadingSessions] = useState(true);
    const [creatingSession, setCreatingSession] = useState(false);
    const [sending, setSending] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [highlights, setHighlights] = useState([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        loadSessions();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeSession, highlights]);

    const loadSessions = async () => {
        setLoadingSessions(true);
        try {
            const response = await marketingAiAPI.getSessions();
            const result = response?.result || [];
            setSessions(result);

            if (result.length > 0) {
                const firstSession = result[0];
                await openSession(firstSession.sessionId, false);
            }
        } catch (error) {
            console.error('Failed to load marketing sessions', error);
        } finally {
            setLoadingSessions(false);
        }
    };

    const createSession = async () => {
        setCreatingSession(true);
        try {
            const response = await marketingAiAPI.createSession();
            const session = response?.result;
            if (!session) {
                throw new Error('Session creation failed');
            }
            setSessions((prev) => [session, ...prev.filter((item) => item.sessionId !== session.sessionId)]);
            setActiveSession(session);
            setHighlights([]);
            message.success('Đã tạo phiên chiến dịch mới');
            return session;
        } catch (error) {
            console.error('Create session error', error);
            message.error('Không thể tạo phiên chiến dịch mới');
            return null;
        } finally {
            setCreatingSession(false);
        }
    };

    const openSession = async (sessionId, showLoading = true) => {
        if (!sessionId) return;
        if (showLoading) setLoadingSessions(true);
        try {
            const response = await marketingAiAPI.getSession(sessionId);
            const session = response?.result;
            if (session) {
                setActiveSession(session);
                setHighlights([]);
            }
        } catch (error) {
            console.error('Open session error', error);
            message.error('Không thể mở phiên chiến dịch');
        } finally {
            if (showLoading) setLoadingSessions(false);
        }
    };

    const sendMessage = async (messageText) => {
        const content = (messageText ?? input).trim();
        if (!content || sending) return;

        let session = activeSession;
        if (!session) {
            session = await createSession();
            if (!session) return;
        }

        const optimisticSession = {
            ...session,
            messages: [
                ...(session.messages || []),
                { role: 'USER', content, createdAt: new Date().toISOString() },
            ],
        };
        setActiveSession(optimisticSession);
        setInput('');
        setSending(true);

        try {
            const response = await marketingAiAPI.sendMessage(session.sessionId, content);
            const result = response?.result;
            if (result?.session) {
                setActiveSession(result.session);
                setHighlights(result.contextHighlights || []);
                setSessions((prev) => [result.session, ...prev.filter((item) => item.sessionId !== result.session.sessionId)]);
            }
        } catch (error) {
            console.error('Send message error', error);
            message.error('Không thể gửi thông điệp đến AI');
        } finally {
            setSending(false);
        }
    };

    const finalizeSession = async () => {
        if (!activeSession) return;
        try {
            const response = await marketingAiAPI.finalizeSession(activeSession.sessionId);
            const session = response?.result;
            if (session) {
                setActiveSession(session);
                setSessions((prev) => [session, ...prev.filter((item) => item.sessionId !== session.sessionId)]);
                message.success('Đã chốt ý tưởng chiến dịch');
            }
        } catch (error) {
            console.error('Finalize error', error);
            message.error('Không thể chốt ý tưởng');
        }
    };

    const exportPdf = async () => {
        if (!activeSession) return;
        setExporting(true);
        try {
            const response = await marketingAiAPI.exportPdf(activeSession.sessionId);
            const blob = response instanceof Blob ? response : response?.data;
            const pdfBlob = blob instanceof Blob ? blob : new Blob([blob], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(pdfBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = buildSafePdfFilename();
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            message.success('Đã xuất file PDF');
            await loadSessions();
        } catch (error) {
            console.error('Export PDF error', error);
            message.error('Không thể xuất PDF');
        } finally {
            setExporting(false);
        }
    };

    const stats = useMemo(() => {
        const messageCount = activeSession?.messageCount ?? activeSession?.messages?.length ?? 0;
        return [
            { label: 'Phiên chiến dịch', value: sessions.length, note: 'Lịch sử trao đổi gần nhất' },
            { label: 'Số tin nhắn', value: messageCount, note: 'Bao gồm user và AI' },
            { label: 'Trạng thái', value: STATUS_LABELS[activeSession?.status] || 'Chưa có', note: activeSession?.canExport ? 'Đủ điều kiện xuất PDF' : 'Đang soạn ý tưởng' },
        ];
    }, [activeSession, sessions.length]);

    const renderedMessages = activeSession?.messages || [];
    const isFinalizedSession = activeSession?.status === 'FINALIZED' || activeSession?.status === 'EXPORTED';

    return (
        <div className="marketing-ai-page">
            <div className="marketing-ai-hero">
                <div className="marketing-ai-hero-top">
                    <div>
                        <div className="marketing-ai-kicker">
                            <RocketOutlined /> Trợ lý AI Marketing
                        </div>
                        <h1 className="marketing-ai-title">
                            Chiến dịch <span>Marketing</span> được dựng từ dữ liệu thật
                        </h1>
                        <p className="marketing-ai-desc">
                            Không chỉ chat để lấy ý tưởng. Màn hình này dùng voucher, review, booking và dashboard thực tế của hệ thống
                            để xây dựng chiến dịch khả thi, sau đó chốt phương án cuối cùng và xuất PDF báo cáo chuyên nghiệp.
                        </p>
                    </div>

                    <div className="marketing-ai-actions">
                        <button className="marketing-ai-action-btn secondary" onClick={loadSessions} disabled={loadingSessions}>
                            <HistoryOutlined /> Làm mới
                        </button>
                        <button className="marketing-ai-action-btn primary" onClick={createSession} disabled={creatingSession}>
                            {creatingSession ? <LoadingOutlined /> : <PlusOutlined />} Tạo ý tưởng mới
                        </button>
                    </div>
                </div>

                <div className="marketing-ai-stats">
                    {stats.map((stat) => (
                        <div className="marketing-ai-stat" key={stat.label}>
                            <p className="marketing-ai-stat-label">{stat.label}</p>
                            <div className="marketing-ai-stat-value">{stat.value}</div>
                            <p className="marketing-ai-stat-note">{stat.note}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="marketing-ai-grid">
                <div className="marketing-ai-panel">
                    <div className="marketing-ai-panel-header">
                        <h2 className="marketing-ai-panel-title">Phiên gần đây</h2>
                        <p className="marketing-ai-panel-subtitle">Chọn lại một chiến dịch cũ hoặc bắt đầu phiên mới để tiếp tục.</p>
                    </div>
                    <div className="marketing-ai-panel-body">
                        {loadingSessions ? (
                            <Spin tip="Đang tải phiên chiến dịch..." />
                        ) : sessions.length === 0 ? (
                            <Empty description="Chưa có phiên chiến dịch nào" />
                        ) : (
                            <div className="marketing-ai-session-list">
                                {sessions.map((session) => (
                                    <button
                                        key={session.sessionId}
                                        type="button"
                                        className={`marketing-ai-session-item ${activeSession?.sessionId === session.sessionId ? 'active' : ''}`}
                                        onClick={() => openSession(session.sessionId)}
                                    >
                                        <div className="marketing-ai-session-top">
                                            <p className="marketing-ai-session-name">{session.title || 'Chiến dịch mới'}</p>
                                            <Tag className={`marketing-ai-status-tag ${STATUS_CLASSES[session.status] || 'is-draft'}`}>
                                                {STATUS_LABELS[session.status] || session.status || 'DRAFT'}
                                            </Tag>
                                        </div>
                                        <p className="marketing-ai-session-meta">
                                            {session.messageCount || 0} tin nhắn · {session.updatedAt ? new Date(session.updatedAt).toLocaleString('vi-VN') : 'Chưa cập nhật'}
                                        </p>
                                        <p className="marketing-ai-session-desc">{session.objective || 'Chưa có mô tả mục tiêu.'}</p>
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="marketing-ai-highlights">
                            <div className="marketing-ai-highlight">
                                <strong>Dữ liệu đang dùng:</strong> khuyến mãi đang áp dụng, đánh giá gần đây, booking gần đây, danh sách sân hoạt động.
                            </div>
                            {highlights.length > 0 && highlights.map((item, index) => (
                                <div className="marketing-ai-highlight" key={`${index}-${item}`}>
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="marketing-ai-panel marketing-ai-chat-shell">
                    <div className="marketing-ai-panel-header">
                        <div className="marketing-ai-chat-topbar">
                            <div>
                                <h2 className="marketing-ai-chat-title">
                                    {activeSession?.title || 'Khung chat chiến dịch'}
                                </h2>
                                <p className="marketing-ai-chat-subtitle">
                                    Viết mục tiêu, phân khúc khách hàng, hoặc hỏi AI một chiến lược cụ thể. Khi chốt xong, xuất PDF ở góc phải.
                                </p>
                            </div>

                            <div className="marketing-ai-actions">
                                <Tooltip title="Chốt nội dung chiến dịch">
                                    <button
                                        className={`marketing-ai-action-btn secondary ${isFinalizedSession ? 'is-finalized' : ''}`}
                                        onClick={finalizeSession}
                                        disabled={!activeSession || sending || isFinalizedSession}
                                    >
                                        <CheckCircleOutlined /> {isFinalizedSession ? 'Đã chốt' : 'Chốt ý tưởng'}
                                    </button>
                                </Tooltip>
                                <Tooltip title="Xuất báo cáo PDF">
                                    <button className="marketing-ai-action-btn primary" onClick={exportPdf} disabled={!activeSession || exporting || !activeSession?.canExport}>
                                        {exporting ? <LoadingOutlined /> : <FilePdfOutlined />} Xuất PDF
                                    </button>
                                </Tooltip>
                            </div>
                        </div>

                        <div className="marketing-ai-highlights">
                            <div className="marketing-ai-highlight">
                                <strong>Gợi ý prompt:</strong> mục tiêu, ngân sách, phân khúc khách, kênh triển khai, voucher nên dùng, KPI mong muốn.
                            </div>
                        </div>
                    </div>

                    <div className="marketing-ai-panel-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div className="marketing-ai-chat-area">
                            {renderedMessages.length === 0 ? (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="Bắt đầu một ý tưởng marketing mới bằng cách nhập brief hoặc chọn một prompt gợi ý."
                                />
                            ) : (
                                renderedMessages.map((entry, index) => (
                                    <div key={`${entry.role}-${index}`} className={`marketing-ai-message ${entry.role === 'USER' ? 'user' : 'ai'}`}>
                                        <AiAvatar type={entry.role === 'USER' ? 'user' : 'ai'} />
                                        <div className="marketing-ai-message-bubble">
                                            {entry.content}
                                        </div>
                                    </div>
                                ))
                            )}
                            {sending && (
                                <div className="marketing-ai-message ai">
                                    <AiAvatar />
                                    <div className="marketing-ai-message-bubble">
                                        <Spin size="small" /> Đang phân tích dữ liệu và đề xuất chiến dịch...
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="marketing-ai-quick-prompts">
                            {QUICK_PROMPTS.map((prompt) => (
                                <button key={prompt} type="button" className="marketing-ai-quick-prompt" onClick={() => sendMessage(prompt)}>
                                    {prompt}
                                </button>
                            ))}
                        </div>

                        <div className="marketing-ai-input-bar">
                            <Input.TextArea
                                value={input}
                                onChange={(event) => setInput(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter' && !event.shiftKey) {
                                        event.preventDefault();
                                        sendMessage();
                                    }
                                }}
                                placeholder="Nhập mục tiêu chiến dịch, phân khúc khách hàng, ngân sách hoặc thông điệp bạn muốn AI đề xuất..."
                                autoSize={{ minRows: 2, maxRows: 4 }}
                                className="marketing-ai-input"
                            />
                            <Button className="marketing-ai-send-btn" icon={<SendOutlined />} onClick={() => sendMessage()} disabled={!input.trim() || sending}>
                                Gửi
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MarketingCampaignPage;
