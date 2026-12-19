import React from 'react';
import { useVoice } from '../../context/VoiceContext';

export const VoiceWaveVisualizer: React.FC = () => {
    const { isListening, isSpeaking, audioLevel } = useVoice();

    if (!isListening && !isSpeaking) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-1.5 py-2 px-4 bg-[var(--brand-mint)] rounded-[12px] border border-[var(--border-sage)]"
        >
            <span className="text-[13px] font-bold text-[var(--brand-forest)] uppercase tracking-wider mr-1.5">
                {isListening ? 'Listening...' : 'Speaking...'}
            </span>
            {Array.from({ length: 7 }).map((_, idx) => {
                const height = Math.max(8, Math.min(26, audioLevel * (idx % 2 === 0 ? 28 : 18) + 8));
                return (
                    <div
                        key={idx}
                        className="w-1 bg-[var(--brand-accent)] rounded-full transition-all duration-100 ease-in-out"
                        style={{ height: `${height}px` }}
                    />
                );
            })}
        </div>
    );
};
