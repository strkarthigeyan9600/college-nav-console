import React, { useEffect, useState } from 'react';
import { ArrowLeft, Home, Globe, Eye, Check, X, ShieldAlert } from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../context/LanguageContext';

export interface KioskTopBarProps {
    isHome: boolean;
    screenTitle?: string;
    canGoBack: boolean;
    onBack: () => void;
    onHome: () => void;
    onOpenEmergency: () => void;
    highContrast: boolean;
    onToggleHighContrast: () => void;
}

export const KioskTopBar: React.FC<KioskTopBarProps> = ({
    isHome,
    screenTitle,
    canGoBack,
    onBack,
    onHome,
    onOpenEmergency,
    highContrast,
    onToggleHighContrast,
}) => {
    const { currentLanguage, setLanguage } = useLanguage();
    const [now, setNow] = useState(() => new Date());
    const [langModalOpen, setLangModalOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 10000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!langModalOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setLangModalOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [langModalOpen]);

    const activeLang = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

    const timeString = now.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
    });

    const dateString = now.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
    });

    return (
        <>
            <header className="kiosk-topbar">
                <div className="kiosk-topbar-left">
                    {!isHome && (
                        <div className="kiosk-nav-controls">
                            <button
                                type="button"
                                onClick={onBack}
                                disabled={!canGoBack}
                                className="kiosk-action-btn kiosk-back-btn"
                                aria-label="Go back"
                            >
                                <ArrowLeft size={24} aria-hidden="true" />
                                <span>Back</span>
                            </button>
                            <button
                                type="button"
                                onClick={onHome}
                                className="kiosk-action-btn kiosk-home-btn"
                                aria-label="Go to Home screen"
                            >
                                <Home size={32} aria-hidden="true" />
                                <span>Home</span>
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={onHome}
                        className="kiosk-brand-btn"
                        aria-label="R.M.K. Engineering College Home"
                    >
                        <img
                            src="/assets/rmk_logo.png"
                            alt="RMK Engineering College Crest"
                            className="kiosk-crest"
                        />
                        <span className="kiosk-brand-text">
                            <strong>R.M.K. Engineering College</strong>
                            <small>
                                {isHome ? 'Kavaraipettai, Tamil Nadu' : screenTitle || 'Campus Concierge'}
                            </small>
                        </span>
                    </button>
                </div>

                <div className="kiosk-topbar-right">
                    <div className="kiosk-clock" aria-label={`Current time ${timeString}, ${dateString}`}>
                        <strong className="kiosk-clock-time">{timeString}</strong>
                        <span className="kiosk-clock-date">{dateString}</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setLangModalOpen(true)}
                        className="kiosk-action-btn kiosk-util-btn"
                        aria-label={`Change language, current ${activeLang.name}`}
                        aria-haspopup="dialog"
                    >
                        <Globe size={22} aria-hidden="true" />
                        <span>{activeLang.nativeName}</span>
                    </button>

                    <button
                        type="button"
                        onClick={onToggleHighContrast}
                        aria-pressed={highContrast}
                        className={`kiosk-action-btn kiosk-util-btn ${highContrast ? 'is-active' : ''}`}
                        aria-label="Toggle large text and high contrast mode"
                    >
                        <Eye size={22} aria-hidden="true" />
                        <span>{highContrast ? 'Standard View' : 'High Contrast'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={onOpenEmergency}
                        className="kiosk-sos-header-btn"
                        aria-label="Emergency SOS"
                    >
                        <ShieldAlert size={20} aria-hidden="true" />
                        <span>SOS</span>
                    </button>
                </div>
            </header>

            {langModalOpen && (
                <div
                    className="kiosk-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="kiosk-lang-title"
                >
                    <div className="kiosk-modal-card kiosk-lang-modal">
                        <div className="kiosk-modal-header">
                            <div>
                                <h2 id="kiosk-lang-title">Select Language</h2>
                                <p>Choose your preferred display language</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setLangModalOpen(false)}
                                className="kiosk-action-btn kiosk-modal-close"
                                aria-label="Close language selector"
                            >
                                <X size={26} aria-hidden="true" />
                            </button>
                        </div>

                        <div className="kiosk-lang-grid">
                            {SUPPORTED_LANGUAGES.map(lang => {
                                const selected = lang.code === currentLanguage;
                                return (
                                    <button
                                        key={lang.code}
                                        type="button"
                                        onClick={() => {
                                            setLanguage(lang.code);
                                            setLangModalOpen(false);
                                        }}
                                        className={`kiosk-lang-option ${selected ? 'is-selected' : ''}`}
                                        aria-pressed={selected}
                                    >
                                        <span className="kiosk-lang-flag" aria-hidden="true">
                                            {lang.flag}
                                        </span>
                                        <span className="kiosk-lang-names">
                                            <strong>{lang.nativeName}</strong>
                                            <small>{lang.name}</small>
                                        </span>
                                        {selected && <Check size={22} aria-hidden="true" className="kiosk-lang-check" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
