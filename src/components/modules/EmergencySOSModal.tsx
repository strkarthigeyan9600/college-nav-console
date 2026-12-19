import React, { useEffect, useRef } from 'react';
import { X, ShieldAlert, PhoneCall, Navigation, ExternalLink } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export const EmergencySOSModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onNavigateToMap: () => void;
}> = ({ isOpen, onClose, onNavigateToMap }) => {
    const { setTargetDestination } = useNavigation();
    const panel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const previous = document.activeElement as HTMLElement | null;
        panel.current?.focus();

        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'Tab') {
                const items = panel.current?.querySelectorAll<HTMLElement>('button,a[href]');
                if (!items?.length) return;
                const first = items[0];
                const last = items[items.length - 1];
                if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        window.addEventListener('keydown', handler);
        return () => {
            window.removeEventListener('keydown', handler);
            previous?.focus();
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="kiosk-modal-backdrop"
            onClick={e => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                ref={panel}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="emergency-title"
                className="kiosk-modal-card max-w-lg border-2 border-[#B71C1C]"
            >
                <div className="kiosk-modal-header">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-[12px] bg-[#FDECEC] border border-[#F5C2C2] text-[#B71C1C] flex items-center justify-center shrink-0">
                            <ShieldAlert size={26} aria-hidden="true" />
                        </div>
                        <div>
                            <h2 id="emergency-title" className="!text-[#7A1010]">Emergency Assistance</h2>
                            <p>Immediate support & medical guidance</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Close emergency information"
                        onClick={onClose}
                        className="kiosk-action-btn kiosk-modal-close"
                    >
                        <X size={22} aria-hidden="true" />
                    </button>
                </div>

                <p className="text-[15px] text-[var(--text-primary)] leading-relaxed m-0">
                    For urgent police, fire, or medical assistance anywhere in India, dial <strong>112</strong> from your phone.
                </p>

                <a
                    href="tel:112"
                    className="mt-4 flex items-center justify-between bg-[#FDECEC] hover:bg-[#FBD8D8] border-2 border-[#B71C1C] rounded-[12px] p-5 text-[#7A1010] transition-colors no-underline"
                >
                    <span>
                        <strong className="block text-[26px] font-bold leading-none tabular-nums">112</strong>
                        <span className="text-[14px] font-semibold block mt-1">
                            National Emergency Helpline (Toll-Free)
                        </span>
                    </span>
                    <div className="w-12 h-12 rounded-full bg-[#B71C1C] text-white flex items-center justify-center shrink-0">
                        <PhoneCall size={22} aria-hidden="true" />
                    </div>
                </a>

                <div className="mt-4 p-4 rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-sage)] text-[14px] text-[var(--text-secondary)] leading-relaxed">
                    The call link opens your device&apos;s dialler. This kiosk does not dispatch security or place automatic calls. If you are on a public kiosk, use your phone or contact the Main Gate Security Desk immediately.
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            setTargetDestination('b-health');
                            onClose();
                            onNavigateToMap();
                        }}
                        className="rmk-btn-primary flex-1"
                    >
                        <Navigation size={18} aria-hidden="true" />
                        <span>Find Campus Health Centre</span>
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rmk-btn-secondary"
                    >
                        Close
                    </button>
                </div>

                <a
                    className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent-blue)] hover:underline"
                    href="https://112.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                >
                    <span>Emergency Response Support System · Government of India</span>
                    <ExternalLink size={14} aria-hidden="true" />
                </a>
            </div>
        </div>
    );
};
