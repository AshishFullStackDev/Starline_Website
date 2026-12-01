/**
 * STARLINE AI ASSISTANT — Independent Full-Page Client Controller
 * - Connects to Starline AI backend (/api/chat and https://starline-website.onrender.com/api/chat)
 * - Uses independent storage keys so it never conflicts with the website popup chatbot
 * - Zero API keys in frontend JavaScript
 */
(function initStarlineAiAssistantPage() {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const RENDER_CHAT_API_URL = 'https://starline-website.onrender.com/api/chat';
    const STORAGE_MESSAGES_KEY = 'starline_ai_assistant_messages_v1';
    const STORAGE_SESSION_KEY = 'starline_ai_assistant_session_v1';
    const MAX_STORED_MESSAGES = 40;
    const MAX_HISTORY_TO_SEND = 12;

    const WELCOME_MESSAGE = {
        id: 'welcome',
        role: 'assistant',
        text: 'Welcome to STARLINE AI ASSISTANT. Your intelligent adventure planning partner. How can I help you today?'
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatInlineMarkdown(text) {
        const placeholders = [];
        let result = String(text || '').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
            const idx = placeholders.length;
            placeholders.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="chat-inline-link">${label}</a>`);
            return `__SL_LINK_${idx}__`;
        });

        result = result
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/(\+91[-\s]?\d{4,5}[-\s]?\d{5,6})/g, '<a href="tel:$1" class="chat-inline-link">$1</a>');

        placeholders.forEach((html, idx) => {
            result = result.replace(`__SL_LINK_${idx}__`, html);
        });
        return result;
    }

    function formatMessageHtml(rawText) {
        const escaped = escapeHtml(rawText || '');
        const lines = escaped.split(/\r?\n/);
        const htmlParts = [];
        let inList = false;

        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
            const hrMatch = /^(\*{3,}|-{3,})$/.test(trimmed);
            const bulletMatch = trimmed.match(/^(?:[-*•]|(\d+)\.)\s+(.+)$/);

            if (headingMatch) {
                if (inList) {
                    htmlParts.push('</ul>');
                    inList = false;
                }
                htmlParts.push(`<div class="chat-heading">${formatInlineMarkdown(headingMatch[1])}</div>`);
            } else if (hrMatch) {
                if (inList) {
                    htmlParts.push('</ul>');
                    inList = false;
                }
                htmlParts.push('<hr class="chat-divider">');
            } else if (bulletMatch) {
                if (!inList) {
                    htmlParts.push('<ul class="chat-list">');
                    inList = true;
                }
                htmlParts.push(`<li>${formatInlineMarkdown(bulletMatch[2])}</li>`);
            } else {
                if (inList) {
                    htmlParts.push('</ul>');
                    inList = false;
                }
                if (trimmed !== '') {
                    htmlParts.push(`<p class="chat-p">${formatInlineMarkdown(trimmed)}</p>`);
                }
            }
        }

        if (inList) {
            htmlParts.push('</ul>');
        }

        return htmlParts.join('');
    }

    function generateSessionId() {
        const rand = Math.random().toString(36).slice(2, 10);
        return `assistant_${Date.now().toString(36)}_${rand}`;
    }

    function getOrCreateSessionId() {
        try {
            const existing = localStorage.getItem(STORAGE_SESSION_KEY);
            if (existing && /^[a-zA-Z0-9_-]{6,128}$/.test(existing)) {
                return existing;
            }
            const fresh = generateSessionId();
            localStorage.setItem(STORAGE_SESSION_KEY, fresh);
            return fresh;
        } catch (e) {
            return generateSessionId();
        }
    }

    function loadMessages() {
        try {
            const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const valid = parsed.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && !m.isTyping && !m.isError);
                    if (valid.length > 0) return valid.slice(-MAX_STORED_MESSAGES);
                }
            }
        } catch (e) {}
        return [{ ...WELCOME_MESSAGE }];
    }

    function saveMessages(msgs) {
        try {
            const clean = (msgs || [])
                .filter(m => m && !m.isTyping && !m.isError)
                .slice(-MAX_STORED_MESSAGES);
            localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(clean));
        } catch (e) {}
    }

    function resolvePrimaryChatUrl() {
        if (window.STARLINE_CONFIG && typeof window.STARLINE_CONFIG.getChatEndpointInfo === 'function') {
            const info = window.STARLINE_CONFIG.getChatEndpointInfo();
            if (info && info.configured && info.url) {
                return info.url;
            }
        }
        return RENDER_CHAT_API_URL;
    }

    function buildDynamicWhatsAppHref(msgs) {
        const userMsgs = (msgs || []).filter(m => m && m.role === 'user').map(m => m.text).slice(-4).join(' | ');
        const text = userMsgs
            ? `Hello Starline Adventures, I was planning on STARLINE AI ASSISTANT and would like to discuss: ${userMsgs.slice(0, 300)}`
            : 'Hello Starline Adventures, I would like to discuss an adventure project.';
        return `https://wa.me/919424904000?text=${encodeURIComponent(text)}`;
    }

    function extractReplyText(data) {
        if (!data) return '';
        if (typeof data === 'string') return data.trim();
        if (typeof data !== 'object') return '';

        const primaryFields = ['reply', 'response', 'answer', 'text', 'output', 'content'];
        for (const field of primaryFields) {
            if (typeof data[field] === 'string' && data[field].trim()) {
                return data[field].trim();
            }
        }

        if (typeof data.message === 'string' && data.message.trim() && data.ok !== false && !data.error) {
            return data.message.trim();
        }

        if (data.data && typeof data.data === 'object') {
            const nested = extractReplyText(data.data);
            if (nested) return nested;
        }

        if (Array.isArray(data.candidates) && data.candidates.length > 0) {
            const parts = data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
            if (Array.isArray(parts)) {
                const joined = parts
                    .map(p => (p && typeof p.text === 'string' ? p.text : ''))
                    .join('')
                    .trim();
                if (joined) return joined;
            }
        }

        return '';
    }

    function extractErrorMessage(data) {
        if (!data || typeof data !== 'object') return '';
        if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
        if (data.error && typeof data.error === 'object' && typeof data.error.message === 'string' && data.error.message.trim()) {
            return data.error.message.trim();
        }
        if (data.ok === false && typeof data.message === 'string' && data.message.trim()) {
            return data.message.trim();
        }
        return '';
    }

    function evaluateBackendResult(result) {
        if (!result || !result.res) {
            return {
                status: 'network_error',
                errorMessage: 'Unable to reach STARLINE AI ASSISTANT. Please check your connection and retry.',
                shouldFallbackToRender: true
            };
        }

        const { res, data, rawText, parseError } = result;
        const replyText = extractReplyText(data);
        const backendErr = extractErrorMessage(data);
        const code = data && typeof data.code === 'string' ? data.code.trim() : '';

        if (!res.ok) {
            const statusLabel = `HTTP ${res.status}${code ? ` · ${code}` : ''}`;
            const formattedError = backendErr
                ? `${backendErr} (${statusLabel})`
                : `STARLINE AI ASSISTANT returned an error (${statusLabel}). Please retry.`;
            const shouldFallback = res.status === 404 || res.status === 405;
            return {
                status: 'http_error',
                httpStatus: res.status,
                code,
                errorMessage: formattedError,
                shouldFallbackToRender: shouldFallback
            };
        }

        if (parseError) {
            return {
                status: 'parse_error',
                errorMessage: 'Unable to parse the AI assistant JSON response. Please retry.',
                shouldFallbackToRender: true
            };
        }

        if (!rawText || data === null || data === undefined) {
            return {
                status: 'empty_response',
                errorMessage: 'STARLINE AI ASSISTANT returned an empty response. Please retry.',
                shouldFallbackToRender: false
            };
        }

        if (typeof data === 'object' && (data.ok === false || (backendErr && !replyText))) {
            const formattedBackendErr = backendErr
                ? (code ? `${backendErr} (${code})` : backendErr)
                : `STARLINE AI ASSISTANT could not complete your request${code ? ` (${code})` : ''}. Please retry.`;
            return {
                status: 'backend_error',
                code,
                errorMessage: formattedBackendErr,
                shouldFallbackToRender: false
            };
        }

        if (replyText) {
            return {
                status: 'success',
                reply: replyText,
                shouldFallbackToRender: false
            };
        }

        return {
            status: 'empty_response',
            errorMessage: 'STARLINE AI ASSISTANT returned an empty reply. Please retry.',
            shouldFallbackToRender: false
        };
    }

    async function postToBackend(url, payload, signal) {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload),
            ...(signal ? { signal } : {})
        });

        const rawText = (await res.text() || '').trim();
        let data = null;
        let parseError = null;

        if (rawText) {
            try {
                data = JSON.parse(rawText);
            } catch (e) {
                parseError = e;
            }
        }

        return { res, data, rawText, parseError };
    }

    function init() {
        const messagesEl = document.getElementById('chat-messages');
        const scrollRegion = document.getElementById('chat-scroll-region');
        const welcomePromptsSection = document.getElementById('welcome-prompts-section');
        const composerForm = document.getElementById('chat-composer-form');
        const chatInput = document.getElementById('chat-input');
        const sendBtn = document.getElementById('send-btn');

        const clearChatBtn = document.getElementById('clear-chat-btn');
        const clearMobileBtn = document.getElementById('composer-clear-mobile');
        const confirmBanner = document.getElementById('clear-confirm-banner');
        const confirmYesBtn = document.getElementById('confirm-clear-yes');
        const confirmNoBtn = document.getElementById('confirm-clear-no');

        const sidebar = document.getElementById('assistant-sidebar');
        const sidebarBackdrop = document.getElementById('sidebar-backdrop');
        const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
        const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
        const sidebarWaLink = document.getElementById('sidebar-wa-link');

        let sessionId = getOrCreateSessionId();
        let messages = loadMessages();
        let isSending = false;
        let lastSubmittedText = '';
        let lastSubmittedAt = 0;

        function closeMobileSidebar() {
            if (sidebar) sidebar.classList.remove('is-open');
            if (sidebarBackdrop) sidebarBackdrop.classList.remove('is-open');
            if (mobileSidebarToggle) mobileSidebarToggle.setAttribute('aria-expanded', 'false');
        }

        function openMobileSidebar() {
            if (sidebar) sidebar.classList.add('is-open');
            if (sidebarBackdrop) sidebarBackdrop.classList.add('is-open');
            if (mobileSidebarToggle) mobileSidebarToggle.setAttribute('aria-expanded', 'true');
        }

        mobileSidebarToggle?.addEventListener('click', () => {
            if (sidebar && sidebar.classList.contains('is-open')) {
                closeMobileSidebar();
            } else {
                openMobileSidebar();
            }
        });

        sidebarCloseBtn?.addEventListener('click', closeMobileSidebar);
        sidebarBackdrop?.addEventListener('click', closeMobileSidebar);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeMobileSidebar();
                if (confirmBanner && !confirmBanner.hidden) {
                    confirmBanner.hidden = true;
                }
            }
        });

        function autoResizeTextarea() {
            if (!chatInput) return;
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + 'px';
        }

        function setSendingState(sending) {
            isSending = sending;
            if (sendBtn) {
                sendBtn.disabled = sending;
                sendBtn.classList.toggle('is-loading', sending);
            }
            if (chatInput) {
                chatInput.disabled = sending;
            }
            document.querySelectorAll('.sidebar-prompt-btn, .prompt-card').forEach(btn => {
                btn.disabled = sending;
            });
        }

        function updateWelcomePromptsVisibility() {
            if (!welcomePromptsSection) return;
            const hasUserMessages = messages.some(m => m && m.role === 'user');
            welcomePromptsSection.hidden = hasUserMessages;
        }

        function renderMessages() {
            if (!messagesEl) return;

            messagesEl.innerHTML = messages.map((m, idx) => {
                if (m.isTyping) {
                    return `
                        <div class="msg-row msg-row--assistant" aria-label="STARLINE AI ASSISTANT is typing">
                            <div class="msg-avatar msg-avatar--assistant" aria-hidden="true">AI</div>
                            <div class="msg-bubble-wrap">
                                <div class="typing-bubble">
                                    <div class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                                    <span class="typing-label">Thinking...</span>
                                </div>
                            </div>
                        </div>
                    `;
                }

                if (m.isError) {
                    const retryBtn = m.retryText
                        ? `<button type="button" class="msg-retry-btn" data-retry-idx="${idx}">Retry Request</button>`
                        : '';
                    return `
                        <div class="msg-row msg-row--assistant" role="alert">
                            <div class="msg-avatar msg-avatar--assistant" aria-hidden="true">AI</div>
                            <div class="msg-bubble-wrap">
                                <div class="msg-bubble msg-bubble--error">
                                    <div>${escapeHtml(m.text)}</div>
                                    ${retryBtn}
                                </div>
                            </div>
                        </div>
                    `;
                }

                if (m.role === 'user') {
                    return `
                        <div class="msg-row msg-row--user">
                            <div class="msg-bubble-wrap">
                                <div class="msg-bubble msg-bubble--user">${escapeHtml(m.text)}</div>
                            </div>
                            <div class="msg-avatar msg-avatar--user" aria-hidden="true">You</div>
                        </div>
                    `;
                }

                const showCopy = m.id !== 'welcome';
                return `
                    <div class="msg-row msg-row--assistant">
                        <div class="msg-avatar msg-avatar--assistant" aria-hidden="true">AI</div>
                        <div class="msg-bubble-wrap">
                            <div class="msg-bubble msg-bubble--assistant">${formatMessageHtml(m.text)}</div>
                            ${showCopy ? `
                                <div class="msg-meta">
                                    <span>STARLINE AI ASSISTANT</span>
                                    <button type="button" class="msg-copy-btn" data-copy-idx="${idx}">Copy</button>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');

            updateWelcomePromptsVisibility();

            if (sidebarWaLink) {
                sidebarWaLink.href = buildDynamicWhatsAppHref(messages);
            }

            if (scrollRegion) {
                requestAnimationFrame(() => {
                    scrollRegion.scrollTop = scrollRegion.scrollHeight;
                });
            }
        }

        async function sendMessage(textToSend, options = {}) {
            const cleanText = String(textToSend || '').trim();
            if (!cleanText || isSending) return;

            const now = Date.now();
            if (!options.isRetry && cleanText === lastSubmittedText && (now - lastSubmittedAt) < 1500) {
                return;
            }
            lastSubmittedText = cleanText;
            lastSubmittedAt = now;

            if (confirmBanner) confirmBanner.hidden = true;
            closeMobileSidebar();

            messages = messages.filter(m => !m.isError && !m.isTyping);

            const lastMsg = messages[messages.length - 1];
            if (!options.isRetry || !lastMsg || lastMsg.role !== 'user' || lastMsg.text !== cleanText) {
                messages.push({
                    id: 'u_' + now,
                    role: 'user',
                    text: cleanText
                });
                if (!options.isRetry && chatInput) {
                    chatInput.value = '';
                    autoResizeTextarea();
                }
            }

            const historyForApi = messages
                .slice(0, -1)
                .filter(m => !m.isTyping && !m.isError && m.id !== 'welcome')
                .slice(-MAX_HISTORY_TO_SEND)
                .map(m => ({
                    role: m.role === 'user' ? 'user' : 'model',
                    text: m.text
                }));

            const typingId = 'typing_' + Date.now();
            messages.push({ id: typingId, role: 'assistant', text: '', isTyping: true });
            setSendingState(true);
            renderMessages();

            const payload = {
                message: cleanText,
                sessionId: sessionId,
                history: historyForApi
            };

            const primaryUrl = resolvePrimaryChatUrl();
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 65000) : null;

            try {
                const primaryResult = await postToBackend(primaryUrl, payload, controller ? controller.signal : undefined);
                let evaluated = evaluateBackendResult(primaryResult);

                if (evaluated.status !== 'success' && evaluated.shouldFallbackToRender && primaryUrl !== RENDER_CHAT_API_URL) {
                    try {
                        const renderResult = await postToBackend(RENDER_CHAT_API_URL, payload, controller ? controller.signal : undefined);
                        evaluated = evaluateBackendResult(renderResult);
                    } catch (fallbackErr) {
                        if (fallbackErr && fallbackErr.name === 'AbortError') {
                            throw fallbackErr;
                        }
                    }
                }

                if (timeoutId) clearTimeout(timeoutId);
                messages = messages.filter(m => m.id !== typingId);

                if (evaluated.status === 'success' && evaluated.reply) {
                    messages.push({
                        id: 'a_' + Date.now(),
                        role: 'assistant',
                        text: evaluated.reply
                    });
                } else {
                    messages.push({
                        id: 'err_' + Date.now(),
                        role: 'assistant',
                        isError: true,
                        retryText: cleanText,
                        text: evaluated.errorMessage || 'Unable to reach STARLINE AI ASSISTANT. Please retry.'
                    });
                }
            } catch (err) {
                let fallbackEvaluated = null;
                if (primaryUrl !== RENDER_CHAT_API_URL && !(err && err.name === 'AbortError')) {
                    try {
                        const fallback = await postToBackend(RENDER_CHAT_API_URL, payload, controller ? controller.signal : undefined);
                        fallbackEvaluated = evaluateBackendResult(fallback);
                    } catch (fallbackErr) {}
                }

                if (timeoutId) clearTimeout(timeoutId);
                messages = messages.filter(m => m.id !== typingId);

                if (fallbackEvaluated && fallbackEvaluated.status === 'success' && fallbackEvaluated.reply) {
                    messages.push({
                        id: 'a_' + Date.now(),
                        role: 'assistant',
                        text: fallbackEvaluated.reply
                    });
                } else if (fallbackEvaluated && fallbackEvaluated.errorMessage) {
                    messages.push({
                        id: 'err_' + Date.now(),
                        role: 'assistant',
                        isError: true,
                        retryText: cleanText,
                        text: fallbackEvaluated.errorMessage
                    });
                } else {
                    const isAbort = err && err.name === 'AbortError';
                    messages.push({
                        id: 'err_' + Date.now(),
                        role: 'assistant',
                        isError: true,
                        retryText: cleanText,
                        text: isAbort
                            ? 'The request timed out while waiting for STARLINE AI ASSISTANT. Please retry.'
                            : 'Unable to connect to STARLINE AI ASSISTANT right now. Please check your connection and retry.'
                    });
                }
            } finally {
                setSendingState(false);
                saveMessages(messages);
                renderMessages();
                if (chatInput && !chatInput.disabled) {
                    chatInput.focus();
                }
            }
        }

        function performClearChat() {
            sessionId = generateSessionId();
            try {
                localStorage.setItem(STORAGE_SESSION_KEY, sessionId);
                localStorage.removeItem(STORAGE_MESSAGES_KEY);
            } catch (e) {}
            messages = [{ ...WELCOME_MESSAGE }];
            lastSubmittedText = '';
            lastSubmittedAt = 0;
            if (confirmBanner) confirmBanner.hidden = true;
            renderMessages();
            if (chatInput) chatInput.focus();
        }

        function requestClearChat() {
            if (messages.length <= 1) {
                performClearChat();
                return;
            }
            if (confirmBanner) {
                confirmBanner.hidden = !confirmBanner.hidden;
            }
        }

        clearChatBtn?.addEventListener('click', requestClearChat);
        clearMobileBtn?.addEventListener('click', requestClearChat);
        confirmYesBtn?.addEventListener('click', performClearChat);
        confirmNoBtn?.addEventListener('click', () => {
            if (confirmBanner) confirmBanner.hidden = true;
        });

        composerForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!chatInput) return;
            sendMessage(chatInput.value);
        });

        chatInput?.addEventListener('input', autoResizeTextarea);
        chatInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(chatInput.value);
            }
        });

        document.querySelectorAll('.sidebar-prompt-btn, .prompt-card').forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt') || '';
                if (prompt) sendMessage(prompt);
            });
        });

        messagesEl?.addEventListener('click', (e) => {
            const retryBtn = e.target.closest('.msg-retry-btn');
            if (retryBtn) {
                const idx = Number(retryBtn.getAttribute('data-retry-idx'));
                const item = messages[idx];
                if (item && item.retryText) {
                    sendMessage(item.retryText, { isRetry: true });
                }
                return;
            }

            const copyBtn = e.target.closest('.msg-copy-btn');
            if (copyBtn) {
                const idx = Number(copyBtn.getAttribute('data-copy-idx'));
                const item = messages[idx];
                if (item && item.text && navigator.clipboard) {
                    navigator.clipboard.writeText(item.text).then(() => {
                        copyBtn.textContent = 'Copied';
                        setTimeout(() => {
                            copyBtn.textContent = 'Copy';
                        }, 1600);
                    }).catch(() => {});
                }
            }
        });

        renderMessages();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
