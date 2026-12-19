import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useVoice } from '../../context/VoiceContext';
import { useNavigation } from '../../context/NavigationContext';
import { RAGEngine } from '../../services/ragEngine';
import { ChatMessage } from '../../types';
import { VoiceWaveVisualizer } from './VoiceWaveVisualizer';
import {
    Bot,
    User,
    Mic,
    MicOff,
    Send,
    Navigation,
    Bookmark,
    VolumeX,
    Lightbulb,
    MapPin,
    Loader2,
} from 'lucide-react';
import { StatusBadge } from '../common/UIPrimitives';

const QUICK_PROMPTS = [
    'Where is the CSE department?',
    'Take me to the Central Library',
    'Where is the Auditorium?',
    'Find the nearest restroom',
    'Where is the AICTE IDEA Lab?',
    'How do I reach the hostel?',
    'Where is the Computer Centre?',
    'Show me the nearest parking',
    "Where is the Principal's office?",
];

export const AIChatKiosk: React.FC<{ onNavigateToMap?: () => void }> = ({ onNavigateToMap }) => {
    const { currentLanguage } = useLanguage();
    const { isListening, isSpeaking, voiceError, startListening, stopListening, speak, stopSpeaking } = useVoice();
    const { setTargetDestination } = useNavigation();

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome-msg',
            sender: 'assistant',
            text: 'Welcome to R.M.K. Engineering College! I am your Campus Assistant. Ask me about departments, faculty cabins, Central Library, AICTE IDEA Lab, bus routes, hostel mess menus, or walking directions.',
            timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Asia/Kolkata',
            }),
            sources: [
                {
                    title: 'RMK Campus Guide',
                    category: 'Campus records',
                    snippet: 'Information from the supplied campus guide. Confirm current details with the college office.',
                },
            ],
        },
    ]);

    const [inputQuery, setInputQuery] = useState(() => sessionStorage.getItem('campus-prompt') || '');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const messageBody = useRef<HTMLDivElement>(null);
    const initialPromptSent = useRef(false);
    const voiceCleanup = useRef({ stopListening, stopSpeaking });
    voiceCleanup.current = { stopListening, stopSpeaking };

    useEffect(
        () => () => {
            voiceCleanup.current.stopListening();
            voiceCleanup.current.stopSpeaking();
        },
        []
    );

    useEffect(() => {
        messageBody.current?.scrollTo({ top: messageBody.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isLoading]);

    const resolveAssistantReply = async (query: string): Promise<ChatMessage> => {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 3500);
            const res = await fetch('/api/v1/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, language: currentLanguage }),
                signal: controller.signal,
            });
            clearTimeout(timeout);
            if (res.ok) {
                const data = (await res.json()) as ChatMessage;
                return data;
            }
        } catch {
            // Fall through cleanly to local campus knowledge retrieval when API server is unavailable
        }
        return RAGEngine.query(query, currentLanguage);
    };

    const handleSendMessage = async (textToSend?: string) => {
        const query = (textToSend ?? inputQuery).trim();
        if (!query || isLoading) return;

        setErrorMessage('');
        const userMsg: ChatMessage = {
            id: `user-${Date.now()}`,
            sender: 'user',
            text: query,
            timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Asia/Kolkata',
            }),
        };

        setMessages(prev => [...prev, userMsg]);
        if (textToSend === undefined) setInputQuery('');
        setIsLoading(true);

        try {
            const aiResponse = await resolveAssistantReply(query);
            setMessages(prev => [...prev, aiResponse]);
            speak(aiResponse.text.slice(0, 150));
        } catch {
            setErrorMessage('Could not retrieve campus information right now. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (initialPromptSent.current) return;
        const storedPrompt = sessionStorage.getItem('campus-prompt');
        if (storedPrompt) {
            initialPromptSent.current = true;
            sessionStorage.removeItem('campus-prompt');
            setInputQuery('');
            void handleSendMessage(storedPrompt);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleVoiceToggle = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening(spokenText => {
                setInputQuery(spokenText);
            });
        }
    };

    const handleTriggerNavigation = (buildingId: string, nodeId?: string) => {
        setTargetDestination(buildingId, nodeId);
        onNavigateToMap?.();
    };

    return (
        <div className="rmk-card w-full min-h-[620px] h-[calc(100dvh-160px)] max-h-[820px] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
            {/* Assistant Header */}
            <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-sage)]">
                <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-[12px] bg-[var(--brand-forest)] text-white flex items-center justify-center shrink-0">
                        <Bot className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="rmk-heading-section m-0">RMK Campus Assistant</h1>
                            <StatusBadge variant="mint">Local Knowledge Base</StatusBadge>
                        </div>
                        <p className="text-[14px] text-[var(--text-secondary)] m-0 mt-0.5">
                            Voice &amp; natural-language guide for buildings, faculty, buses, hostels, and events
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <VoiceWaveVisualizer />
                    {isSpeaking && (
                        <button
                            type="button"
                            onClick={stopSpeaking}
                            className="rmk-btn-secondary !min-h-[44px] !px-3 !border-[#F5C2C2] !bg-[#FDECEC] !text-[#7A1010]"
                            aria-label="Stop reading response aloud"
                        >
                            <VolumeX className="w-4 h-4" aria-hidden="true" />
                            <span>Mute</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Voice or Request Status */}
            {(voiceError || errorMessage) && (
                <p
                    role="alert"
                    className="mt-3 px-4 py-2.5 rounded-[10px] bg-[#FDECEC] border border-[#F5C2C2] text-[#7A1010] text-[14px] font-medium m-0"
                >
                    {voiceError || errorMessage}
                </p>
            )}

            {/* Chat Messages Body */}
            <div
                ref={messageBody}
                role="log"
                aria-label="Campus assistant conversation"
                aria-live="polite"
                className="flex-1 overflow-y-auto my-4 pr-2 space-y-4"
            >
                {messages.map(msg => {
                    const isUser = msg.sender === 'user';
                    return (
                        <div
                            key={msg.id}
                            className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                        >
                            {!isUser && (
                                <div
                                    aria-hidden="true"
                                    className="w-9 h-9 rounded-[10px] bg-[var(--brand-mint)] border border-[var(--border-sage)] text-[var(--brand-forest)] flex items-center justify-center shrink-0 mt-1"
                                >
                                    <Bot className="w-5 h-5" />
                                </div>
                            )}

                            <div className="max-w-[85%] sm:max-w-[78%] space-y-1.5">
                                <div
                                    className={`p-4 rounded-[16px] text-[15px] leading-relaxed ${
                                        isUser
                                            ? 'bg-[var(--brand-forest)] text-white rounded-br-[4px]'
                                            : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-sage)] rounded-bl-[4px]'
                                    }`}
                                >
                                    <p className="whitespace-pre-line font-medium m-0">{msg.text}</p>

                                    {/* Grounded Source Citations */}
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-[var(--border-sage)] space-y-2">
                                            <span className="text-[12px] font-bold text-[var(--brand-forest)] uppercase tracking-[0.06em] flex items-center gap-1.5">
                                                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                                                <span>Campus Sources</span>
                                            </span>
                                            {msg.sources.map((src, sIdx) => (
                                                <div
                                                    key={sIdx}
                                                    className="p-2.5 bg-[var(--bg-surface)] rounded-[10px] border border-[var(--border-sage)] text-[13px] flex flex-wrap items-center justify-between gap-2"
                                                >
                                                    <span className="font-bold text-[var(--text-primary)]">{src.title}</span>
                                                    <StatusBadge variant="blue-soft">{src.category}</StatusBadge>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Navigation Action Buttons */}
                                    {msg.navigationAction && (
                                        <div className="mt-3 pt-2 flex flex-wrap gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleTriggerNavigation(
                                                        msg.navigationAction!.toBuildingId,
                                                        msg.navigationAction!.toNodeId
                                                    )
                                                }
                                                className="rmk-btn-primary flex-1 min-w-[160px]"
                                            >
                                                <Navigation className="w-4 h-4" aria-hidden="true" />
                                                <span>{msg.navigationAction.label}</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleTriggerNavigation(msg.navigationAction!.toBuildingId)
                                                }
                                                className="rmk-btn-secondary flex-1 min-w-[140px]"
                                            >
                                                <MapPin className="w-4 h-4" aria-hidden="true" />
                                                <span>View on Map</span>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <span
                                    className={`text-[12px] text-[var(--text-secondary)] block px-1 tabular-nums ${
                                        isUser ? 'text-right' : 'text-left'
                                    }`}
                                >
                                    {msg.timestamp}
                                </span>
                            </div>

                            {isUser && (
                                <div
                                    aria-hidden="true"
                                    className="w-9 h-9 rounded-[10px] bg-[var(--brand-accent)] text-white flex items-center justify-center shrink-0 mt-1"
                                >
                                    <User className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                    );
                })}

                {isLoading && (
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[10px] bg-[var(--brand-mint)] border border-[var(--border-sage)] text-[var(--brand-forest)] flex items-center justify-center shrink-0">
                            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        </div>
                        <div className="px-4 py-3 rounded-[16px] bg-[var(--bg-canvas)] border border-[var(--border-sage)] text-[14px] font-medium text-[var(--text-secondary)]">
                            Checking campus directory...
                        </div>
                    </div>
                )}
            </div>

            {/* Suggested Prompts */}
            <div className="py-2.5 overflow-x-auto flex items-center gap-2 border-t border-[var(--border-sage)]">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FDF4E3] border border-[#F0D29C] rounded-[8px] text-[#8A5300] shrink-0">
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="text-[12px] font-bold uppercase tracking-[0.06em]">Suggested</span>
                </div>
                {QUICK_PROMPTS.map((prompt, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => void handleSendMessage(prompt)}
                        className="min-h-[40px] px-3.5 bg-[var(--bg-canvas)] hover:bg-[var(--brand-mint)] text-[var(--brand-forest)] rounded-[10px] text-[13px] font-semibold border border-[var(--border-sage)] hover:border-[var(--brand-accent)] whitespace-nowrap transition-colors shrink-0"
                    >
                        {prompt}
                    </button>
                ))}
            </div>

            {/* Input Form */}
            <form
                onSubmit={e => {
                    e.preventDefault();
                    void handleSendMessage();
                }}
                className="pt-3 border-t border-[var(--border-sage)] flex items-center gap-2.5"
            >
                <button
                    type="button"
                    onClick={handleVoiceToggle}
                    aria-label={isListening ? 'Stop voice input' : 'Speak your question'}
                    aria-pressed={isListening}
                    className={`min-w-[52px] min-h-[52px] rounded-[12px] border flex items-center justify-center transition-colors shrink-0 ${
                        isListening
                            ? 'bg-[#B71C1C] text-white border-[#B71C1C]'
                            : 'bg-[var(--brand-mint)] text-[var(--brand-forest)] border-[var(--border-sage)] hover:bg-[var(--brand-accent)] hover:text-white hover:border-[var(--brand-accent)]'
                    }`}
                >
                    {isListening ? <MicOff className="w-5 h-5" aria-hidden="true" /> : <Mic className="w-5 h-5" aria-hidden="true" />}
                </button>

                <input
                    aria-label="Ask the campus assistant"
                    type="text"
                    value={inputQuery}
                    onChange={e => setInputQuery(e.target.value)}
                    placeholder="Ask about buildings, departments, labs, hostels, or bus routes..."
                    className="rmk-input flex-1 px-4 min-h-[52px]"
                />

                <button
                    type="submit"
                    disabled={!inputQuery.trim() || isLoading}
                    aria-label="Send question"
                    className="rmk-btn-primary !min-h-[52px] !px-5 shrink-0"
                >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Send</span>
                </button>
            </form>
        </div>
    );
};
