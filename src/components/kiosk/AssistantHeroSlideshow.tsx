import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Search } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { HERO_SLIDES, HeroSlide } from '../../config/heroSlides';
import { useVoice } from '../../context/VoiceContext';
import { useLanguage } from '../../context/LanguageContext';

export interface AssistantHeroSlideshowProps {
    slides?: HeroSlide[];
    paused?: boolean;
    searchDraft: string;
    onSearchDraftChange: (value: string) => void;
    onSubmitQuery: (e: React.FormEvent) => void;
    onVoiceResult: (value: string) => void;
}

const HERO_SLIDE_INTERVAL_MS = 7000;

export const AssistantHeroSlideshow: React.FC<AssistantHeroSlideshowProps> = ({
    slides = HERO_SLIDES,
    paused = false,
    searchDraft,
    onSearchDraftChange,
    onSubmitQuery,
    onVoiceResult,
}) => {
    const prefersReducedMotion = useReducedMotion();
    const { isListening, voiceError, startListening, stopListening } = useVoice();
    const { currentLanguage, t } = useLanguage();
    const [activeIndex, setActiveIndex] = useState(0);
    const [isInputFocused, setIsInputFocused] = useState(false);

    const hasMultipleSlides = slides.length >= 2;
    const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
    const shouldPause = paused || isInputFocused || !hasMultipleSlides;

    useEffect(() => {
        if (shouldPause) return;
        const timer = setInterval(() => {
            setActiveIndex(prev => (prev + 1) % slides.length);
        }, HERO_SLIDE_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [shouldPause, slides.length]);

    return (
        <section className="kiosk-assistant-panel" aria-labelledby="kiosk-assistant-heading">
            {slides.map((slide, index) => {
                const isActive = index === safeIndex;
                return (
                    <img
                        key={slide.src}
                        src={slide.src}
                        alt={slide.alt}
                        aria-hidden={!isActive}
                        className={`kiosk-assistant-bg ${isActive ? 'is-active' : ''} ${prefersReducedMotion ? 'is-instant' : ''}`}
                    />
                );
            })}

            <div className="kiosk-assistant-scrim" aria-hidden="true" />

            <div className="kiosk-assistant-content">
                <h2 id="kiosk-assistant-heading">
                    {currentLanguage === 'en' ? 'Ask the Campus Assistant' : t('aiAssistant')}
                </h2>

                <form className="kiosk-ask-bar" onSubmit={onSubmitQuery} role="search">
                    <Search size={20} aria-hidden="true" className="kiosk-ask-icon" />
                    <input
                        type="text"
                        value={searchDraft}
                        onChange={e => onSearchDraftChange(e.target.value)}
                        onFocus={() => setIsInputFocused(true)}
                        onBlur={() => setIsInputFocused(false)}
                        placeholder={currentLanguage === 'en' ? 'Ask a question...' : t('askAnything')}
                        aria-label="Ask the Campus Assistant"
                        className="kiosk-ask-input"
                    />
                    <button
                        type="button"
                        className={`kiosk-voice-btn ${isListening ? 'is-listening' : ''}`}
                        onClick={() => {
                            if (isListening) {
                                stopListening();
                            } else {
                                startListening(onVoiceResult);
                            }
                        }}
                        aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                        aria-pressed={isListening}
                        title={isListening ? 'Listening... tap to stop' : 'Speak your question'}
                    >
                        {isListening
                            ? <MicOff size={22} aria-hidden="true" />
                            : <Mic size={22} aria-hidden="true" />}
                    </button>
                    <button type="submit" className="kiosk-ask-submit">
                        <span>Ask</span>
                    </button>
                </form>

                {isListening && (
                    <p className="text-[13px] font-semibold text-[#E5F2EA] m-0 flex items-center gap-2" role="status">
                        <span className="w-2 h-2 rounded-full bg-[#D98C1E] animate-pulse" aria-hidden="true" />
                        Listening... speak your question clearly
                    </p>
                )}

                {voiceError && (
                    <p className="kiosk-voice-error" role="status">
                        {voiceError}
                    </p>
                )}
            </div>
        </section>
    );
};
