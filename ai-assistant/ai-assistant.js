/**
 * STARLINE AI ASSISTANT — General-Purpose Problem-Solving Client Controller
 * - Connects to Starline AI backend (/api/chat and https://starline-website.onrender.com/api/chat)
 * - Uses independent storage keys so it never conflicts with the website popup chatbot
 * - Zero API keys and zero sales elements in frontend JavaScript
 */
(function initStarlineAiAssistantPage() {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const RENDER_CHAT_API_URL = 'https://starline-website.onrender.com/api/chat';
    const STORAGE_MESSAGES_KEY = 'starline_ai_assistant_messages_v2';
    const STORAGE_SESSION_KEY = 'starline_ai_assistant_session_v2';
    const LEGACY_MESSAGES_KEY = 'starline_ai_assistant_messages_v1';
    const MAX_STORED_MESSAGES = 40;
    const MAX_HISTORY_TO_SEND = 12;

    const WELCOME_MESSAGE = {
        id: 'welcome',
        role: 'assistant',
        text: "Hello! Welcome to STARLINE AI ASSISTANT. I'm your intelligent AI assistant. Ask me anything, and I'll help you understand, solve problems and explore information."
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatInlineMarkdown(escapedText) {
        const placeholders = [];
        let result = String(escapedText || '');

        // Preserve inline code spans before bold/italic/link parsing
        result = result.replace(/`([^`]+)`/g, (_, codeContent) => {
            const idx = placeholders.length;
            placeholders.push(`<code>${codeContent}</code>`);
            return `__SL_INLINE_${idx}__`;
        });

        // Safe HTTPS/HTTP links only
        result = result.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
            const idx = placeholders.length;
            placeholders.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="chat-inline-link">${label}</a>`);
            return `__SL_INLINE_${idx}__`;
        });

        result = result
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

        placeholders.forEach((html, idx) => {
            result = result.replace(`__SL_INLINE_${idx}__`, html);
        });
        return result;
    }

    function isTableSeparatorLine(line) {
        const trimmed = String(line || '').trim();
        if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
        const cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|');
        return cells.length >= 2 && cells.every(c => /^\s*:?-{2,}:?\s*$/.test(c));
    }

    function splitTableRow(line) {
        return String(line || '')
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map(cell => cell.trim());
    }

    function renderMarkdownTable(headerCells, bodyRows) {
        const headHtml = headerCells.map(c => `<th>${formatInlineMarkdown(escapeHtml(c))}</th>`).join('');
        const bodyHtml = bodyRows.map(row => {
            const tds = headerCells.map((_, idx) => `<td>${formatInlineMarkdown(escapeHtml(row[idx] || ''))}</td>`).join('');
            return `<tr>${tds}</tr>`;
        }).join('');

        return `<div class="chat-table-wrap"><table class="chat-table"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
    }

    function formatMessageHtml(rawText) {
        const codeBlocks = [];
        const rawSource = String(rawText || '');

        // Extract fenced code blocks first so internal lines are preserved verbatim
        const withCodePlaceholders = rawSource.replace(/```([a-zA-Z0-9_+-]*)[ \t]*\r?\n([\s\S]*?)```/g, (_, lang, codeBody) => {
            const idx = codeBlocks.length;
            const cleanLang = escapeHtml((lang || 'code').trim());
            const cleanCode = escapeHtml(codeBody.replace(/\r?\n$/, ''));
            codeBlocks.push(
                `<div class="chat-code-block">` +
                    `<div class="chat-code-header">` +
                        `<span class="chat-code-lang">${cleanLang}</span>` +
                        `<button type="button" class="chat-copy-code-btn">Copy code</button>` +
                    `</div>` +
                    `<pre class="chat-code-pre"><code>${cleanCode}</code></pre>` +
                `</div>`
            );
            return `\n__SL_CODE_BLOCK_${idx}__\n`;
        });

        const lines = withCodePlaceholders.split(/\r?\n/);
        const htmlParts = [];
        let listType = null; // 'ul' | 'ol' | null

        function closeList() {
            if (listType) {
                htmlParts.push(`</${listType}>`);
                listType = null;
            }
        }

        for (let i = 0; i < lines.length; i++) {
            const rawLine = lines[i];
            const trimmed = rawLine.trim();

            const codeMatch = trimmed.match(/^__SL_CODE_BLOCK_(\d+)__$/);
            if (codeMatch) {
                closeList();
                htmlParts.push(codeBlocks[Number(codeMatch[1])] || '');
                continue;
            }

            // Check for Markdown table (header row + separator row)
            if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
                closeList();
                const headerCells = splitTableRow(rawLine);
                const bodyRows = [];
                i += 2;
                while (i < lines.length && lines[i].trim().includes('|')) {
                    bodyRows.push(splitTableRow(lines[i]));
                    i++;
                }
                i--; // Step back once for outer loop increment
                htmlParts.push(renderMarkdownTable(headerCells, bodyRows));
                continue;
            }

            const escapedTrimmed = escapeHtml(trimmed);
            const headingMatch = escapedTrimmed.match(/^#{1,4}\s+(.+)$/);
            const hrMatch = /^(\*{3,}|-{3,})$/.test(trimmed);
            const ulMatch = escapedTrimmed.match(/^[-*•]\s+(.+)$/);
            const olMatch = escapedTrimmed.match(/^\d+\.\s+(.+)$/);

            if (headingMatch) {
                closeList();
                htmlParts.push(`<div class="chat-heading">${formatInlineMarkdown(headingMatch[1])}</div>`);
            } else if (hrMatch) {
                closeList();
                htmlParts.push('<hr class="chat-divider">');
            } else if (ulMatch) {
                if (listType !== 'ul') {
                    closeList();
                    htmlParts.push('<ul class="chat-list">');
                    listType = 'ul';
                }
                htmlParts.push(`<li>${formatInlineMarkdown(ulMatch[1])}</li>`);
            } else if (olMatch) {
                if (listType !== 'ol') {
                    closeList();
                    htmlParts.push('<ol class="chat-list">');
                    listType = 'ol';
                }
                htmlParts.push(`<li>${formatInlineMarkdown(olMatch[1])}</li>`);
            } else {
                closeList();
                if (trimmed !== '') {
                    htmlParts.push(`<p class="chat-p">${formatInlineMarkdown(escapedTrimmed)}</p>`);
                }
            }
        }

        closeList();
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
            localStorage.removeItem(LEGACY_MESSAGES_KEY);
            const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const valid = parsed.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && !m.isTyping && !m.isError);
                    if (valid.length > 0) {
                        if (valid[0].id === 'welcome') {
                            valid[0].text = WELCOME_MESSAGE.text;
                        }
                        return valid.slice(-MAX_STORED_MESSAGES);
                    }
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

    /**
     * Build clean, strictly alternating (user -> model) completed pairs before the active user question.
     * Drops any orphaned user messages lacking an assistant reply so earlier prompts never bleed into the latest question.
     */
    function buildHistoryForApi(msgs, endIndexExclusive) {
        const subset = (msgs || []).slice(0, endIndexExclusive);
        const candidates = subset.filter(m =>
            m &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string' &&
            m.text.trim() !== '' &&
            !m.isTyping &&
            !m.isError &&
            m.id !== 'welcome'
        );

        const paired = [];
        for (let i = 0; i < candidates.length - 1; i++) {
            const cur = candidates[i];
            const next = candidates[i + 1];
            if (cur.role === 'user' && next.role === 'assistant') {
                paired.push({ role: 'user', text: cur.text.trim() });
                paired.push({ role: 'model', text: next.text.trim() });
                i++; // Advance past the paired assistant turn
            }
        }

        return paired.slice(-MAX_HISTORY_TO_SEND);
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
            const defaultByStatus = res.status === 429
                ? 'The AI assistant is receiving high demand right now. Please wait a moment and try again.'
                : res.status === 504
                    ? 'The request took too long to complete. Please try again.'
                    : 'STARLINE AI ASSISTANT is temporarily unable to answer right now. Please try again in a moment.';
            const formattedError = backendErr || defaultByStatus;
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
                errorMessage: 'Unable to read the AI assistant response right now. Please try again.',
                shouldFallbackToRender: true
            };
        }

        if (!rawText || data === null || data === undefined) {
            return {
                status: 'empty_response',
                errorMessage: 'STARLINE AI ASSISTANT returned an empty response. Please try again.',
                shouldFallbackToRender: false
            };
        }

        if (typeof data === 'object' && (data.ok === false || (backendErr && !replyText))) {
            const formattedBackendErr = backendErr || 'STARLINE AI ASSISTANT could not complete your request right now. Please try again.';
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
            cache: 'no-store',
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

        let sessionId = getOrCreateSessionId();
        let messages = loadMessages();
        let isSending = false;
        let activeRequestId = 0;
        let activeController = null;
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
            document.querySelectorAll('.sidebar-prompt-btn, .prompt-card, .msg-regenerate-btn').forEach(btn => {
                btn.disabled = sending;
            });
        }

        function updateWelcomePromptsVisibility() {
            if (!welcomePromptsSection) return;
            const hasUserMessages = messages.some(m => m && m.role === 'user');
            welcomePromptsSection.hidden = hasUserMessages;
        }

        function findLatestAssistantIndex() {
            for (let i = messages.length - 1; i >= 0; i--) {
                const m = messages[i];
                if (m && m.role === 'assistant' && !m.isTyping && !m.isError && m.id !== 'welcome') {
                    return i;
                }
            }
            return -1;
        }

        function renderMessages() {
            if (!messagesEl) return;

            const latestAssistantIdx = findLatestAssistantIndex();

            messagesEl.innerHTML = messages.map((m, idx) => {
                if (m.isTyping) {
                    return `
                        <div class="msg-row msg-row--assistant" aria-label="STARLINE AI ASSISTANT is thinking">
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

                const showActions = m.id !== 'welcome';
                const showRegenerate = showActions && idx === latestAssistantIdx;
                return `
                    <div class="msg-row msg-row--assistant">
                        <div class="msg-avatar msg-avatar--assistant" aria-hidden="true">AI</div>
                        <div class="msg-bubble-wrap">
                            <div class="msg-bubble msg-bubble--assistant">${formatMessageHtml(m.text)}</div>
                            ${showActions ? `
                                <div class="msg-meta">
                                    <span class="msg-meta-label">STARLINE AI ASSISTANT</span>
                                    <span class="msg-meta-sep" aria-hidden="true">&middot;</span>
                                    <button type="button" class="msg-action-btn msg-copy-btn" data-copy-idx="${idx}">Copy</button>
                                    ${showRegenerate ? `<button type="button" class="msg-action-btn msg-regenerate-btn" data-regen-idx="${idx}" ${isSending ? 'disabled' : ''}>Regenerate</button>` : ''}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');

            updateWelcomePromptsVisibility();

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

            // Build strictly paired conversation turns preceding the active user message
            const activeUserIdx = messages.length - 1;
            const historyForApi = buildHistoryForApi(messages, activeUserIdx);

            const reqId = ++activeRequestId;
            const typingId = 'typing_' + now + '_' + reqId;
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
            activeController = controller;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 65000) : null;

            try {
                const primaryResult = await postToBackend(primaryUrl, payload, controller ? controller.signal : undefined);
                if (reqId !== activeRequestId) return;

                let evaluated = evaluateBackendResult(primaryResult);

                if (evaluated.status !== 'success' && evaluated.shouldFallbackToRender && primaryUrl !== RENDER_CHAT_API_URL) {
                    try {
                        const renderResult = await postToBackend(RENDER_CHAT_API_URL, payload, controller ? controller.signal : undefined);
                        if (reqId !== activeRequestId) return;
                        evaluated = evaluateBackendResult(renderResult);
                    } catch (fallbackErr) {
                        if (fallbackErr && fallbackErr.name === 'AbortError') {
                            throw fallbackErr;
                        }
                    }
                }

                if (timeoutId) clearTimeout(timeoutId);
                if (reqId !== activeRequestId) return;

                messages = messages.filter(m => m.id !== typingId);

                if (evaluated.status === 'success' && evaluated.reply) {
                    messages.push({
                        id: 'a_' + Date.now(),
                        role: 'assistant',
                        text: evaluated.reply,
                        requestQuestion: cleanText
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
                if (reqId !== activeRequestId) return;

                let fallbackEvaluated = null;
                if (primaryUrl !== RENDER_CHAT_API_URL && !(err && err.name === 'AbortError')) {
                    try {
                        const fallback = await postToBackend(RENDER_CHAT_API_URL, payload, controller ? controller.signal : undefined);
                        if (reqId !== activeRequestId) return;
                        fallbackEvaluated = evaluateBackendResult(fallback);
                    } catch (fallbackErr) {}
                }

                if (timeoutId) clearTimeout(timeoutId);
                if (reqId !== activeRequestId) return;

                messages = messages.filter(m => m.id !== typingId);

                if (fallbackEvaluated && fallbackEvaluated.status === 'success' && fallbackEvaluated.reply) {
                    messages.push({
                        id: 'a_' + Date.now(),
                        role: 'assistant',
                        text: fallbackEvaluated.reply,
                        requestQuestion: cleanText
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
                if (timeoutId) clearTimeout(timeoutId);
                if (activeController === controller) {
                    activeController = null;
                }
                if (reqId === activeRequestId) {
                    setSendingState(false);
                    saveMessages(messages);
                    renderMessages();
                    if (chatInput && !chatInput.disabled) {
                        chatInput.focus();
                    }
                }
            }
        }

        function performClearChat() {
            activeRequestId++;
            if (activeController) {
                try { activeController.abort(); } catch (e) {}
                activeController = null;
            }
            setSendingState(false);
            sessionId = generateSessionId();
            try {
                localStorage.setItem(STORAGE_SESSION_KEY, sessionId);
                localStorage.removeItem(STORAGE_MESSAGES_KEY);
                localStorage.removeItem(LEGACY_MESSAGES_KEY);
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

            const regenBtn = e.target.closest('.msg-regenerate-btn');
            if (regenBtn && !isSending) {
                const idx = Number(regenBtn.getAttribute('data-regen-idx'));
                const item = messages[idx];
                let questionText = item && item.requestQuestion ? item.requestQuestion : '';
                if (!questionText) {
                    for (let j = idx - 1; j >= 0; j--) {
                        if (messages[j] && messages[j].role === 'user' && messages[j].text) {
                            questionText = messages[j].text;
                            break;
                        }
                    }
                }
                if (questionText) {
                    // Remove the assistant response being regenerated and re-query its paired user question
                    messages = messages.slice(0, idx);
                    sendMessage(questionText, { isRetry: true });
                }
                return;
            }

            const copyCodeBtn = e.target.closest('.chat-copy-code-btn');
            if (copyCodeBtn) {
                const block = copyCodeBtn.closest('.chat-code-block');
                const codeEl = block ? block.querySelector('pre code') : null;
                if (codeEl && navigator.clipboard) {
                    navigator.clipboard.writeText(codeEl.textContent || '').then(() => {
                        copyCodeBtn.textContent = 'Copied';
                        setTimeout(() => {
                            copyCodeBtn.textContent = 'Copy code';
                        }, 1600);
                    }).catch(() => {});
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
