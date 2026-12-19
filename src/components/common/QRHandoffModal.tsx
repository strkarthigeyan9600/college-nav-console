import React, { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigation } from '../../context/NavigationContext';
import { X, Smartphone, CheckCircle2, ArrowRight } from 'lucide-react';

export const QRHandoffModal: React.FC = () => {
    const { isQRModalOpen, setQRModalOpen, activeRoute } = useNavigation();
    const panel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isQRModalOpen) return;
        const previous = document.activeElement as HTMLElement | null;
        panel.current?.focus();

        const handler = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setQRModalOpen(false);
            if (event.key === 'Tab') {
                const items = panel.current?.querySelectorAll<HTMLElement>('button,a[href]');
                if (!items?.length) return;
                const first = items[0];
                const last = items[items.length - 1];
                if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        window.addEventListener('keydown', handler);
        return () => {
            window.removeEventListener('keydown', handler);
            previous?.focus();
        };
    }, [isQRModalOpen, setQRModalOpen]);

    if (!isQRModalOpen) return null;

    const mobilePayloadUrl = activeRoute
        ? `${window.location.origin}/?from=${encodeURIComponent(activeRoute.fromNodeId)}&to=${encodeURIComponent(activeRoute.toNodeId)}`
        : `${window.location.origin}/`;

    return (
        <div
            className="kiosk-modal-backdrop"
            onClick={e => {
                if (e.target === e.currentTarget) setQRModalOpen(false);
            }}
        >
            <div
                ref={panel}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="qr-title"
                className="kiosk-modal-card max-w-md text-center"
            >
                <div className="kiosk-modal-header text-left">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-[12px] bg-[var(--brand-mint)] border border-[var(--border-sage)] text-[var(--brand-forest)] flex items-center justify-center shrink-0">
                            <Smartphone className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div>
                            <h2 id="qr-title">Take your route with you</h2>
                            <p>Scan with your phone camera</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Close QR code"
                        onClick={() => setQRModalOpen(false)}
                        className="kiosk-action-btn kiosk-modal-close"
                    >
                        <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="my-5 p-5 bg-[var(--bg-canvas)] border border-[var(--border-sage)] rounded-[18px] inline-flex items-center justify-center">
                    <div className="p-3 bg-white rounded-[12px] border border-[var(--border-sage)]">
                        <QRCodeSVG value={mobilePayloadUrl} size={196} level="H" includeMargin={false} fgColor="#122116" />
                    </div>
                </div>

                <p className="text-[14px] text-[var(--text-secondary)] mb-4 leading-relaxed">
                    Your phone must be able to reach this application&apos;s address. For public campus use, host the kiosk on an HTTPS college domain.
                </p>

                {activeRoute && (
                    <div className="p-4 bg-[var(--brand-mint)] border border-[var(--border-sage)] rounded-[12px] text-left text-[14px] text-[var(--text-primary)] space-y-1 mb-5">
                        <div className="flex items-center gap-2 text-[var(--brand-forest)] font-bold">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Route Active: {activeRoute.fromBuilding.code} → {activeRoute.toBuilding.code}</span>
                        </div>
                        <p className="m-0 text-[var(--text-secondary)]">
                            Open the map on your phone to continue following walking directions.
                        </p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setQRModalOpen(false)}
                    className="rmk-btn-primary w-full"
                >
                    <span>Done</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
};
