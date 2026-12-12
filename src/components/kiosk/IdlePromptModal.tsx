import React, { useEffect, useRef } from 'react';
import { Clock, Home, RotateCcw } from 'lucide-react';

interface IdlePromptModalProps {
    isOpen: boolean;
    secondsRemaining: number;
    onContinue: () => void;
    onResetNow: () => void;
}

export const IdlePromptModal: React.FC<IdlePromptModalProps> = ({
    isOpen,
    secondsRemaining,
    onContinue,
    onResetNow,
}) => {
    const continueBtnRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (isOpen) {
            continueBtnRef.current?.focus();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className="kiosk-modal-backdrop"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="kiosk-idle-title"
            aria-describedby="kiosk-idle-desc"
        >
            <div className="kiosk-modal-card kiosk-idle-modal">
                <div className="kiosk-idle-badge" aria-hidden="true">
                    <Clock size={36} />
                </div>

                <h2 id="kiosk-idle-title">Still there?</h2>
                <p id="kiosk-idle-desc">
                    Returning to the home screen in{' '}
                    <strong className="kiosk-idle-count">{secondsRemaining}s</strong>
                </p>

                <div className="kiosk-idle-actions">
                    <button
                        ref={continueBtnRef}
                        type="button"
                        onClick={onContinue}
                        className="kiosk-action-btn kiosk-idle-continue"
                    >
                        <RotateCcw size={24} aria-hidden="true" />
                        <span>Yes, keep browsing</span>
                    </button>

                    <button
                        type="button"
                        onClick={onResetNow}
                        className="kiosk-action-btn kiosk-idle-home"
                    >
                        <Home size={24} aria-hidden="true" />
                        <span>Return Home</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
