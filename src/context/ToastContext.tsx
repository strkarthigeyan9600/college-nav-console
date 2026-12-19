import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
    id: string;
    message: string;
    variant: ToastVariant;
}

interface ToastContextType {
    showToast: (message: string, variant?: ToastVariant, durationMs?: number) => void;
    dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

    const dismissToast = useCallback((id: string) => {
        const timer = timersRef.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(id);
        }
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message: string, variant: ToastVariant = 'success', durationMs = 3600) => {
            const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts(prev => [...prev.slice(-2), { id, message, variant }]);

            const timer = setTimeout(() => {
                timersRef.current.delete(id);
                setToasts(prev => prev.filter(t => t.id !== id));
            }, durationMs);
            timersRef.current.set(id, timer);
        },
        []
    );

    useEffect(() => {
        const timers = timersRef.current;
        return () => {
            timers.forEach(clearTimeout);
            timers.clear();
        };
    }, []);

    const getStyles = (variant: ToastVariant) => {
        switch (variant) {
            case 'error':
                return {
                    bg: 'bg-[#FDECEC] border-[#B71C1C] text-[#7A1010]',
                    icon: AlertCircle,
                    iconColor: 'text-[#B71C1C]',
                };
            case 'warning':
                return {
                    bg: 'bg-[#FDF4E3] border-[#D98C1E] text-[#6F4300]',
                    icon: AlertTriangle,
                    iconColor: 'text-[#B67212]',
                };
            case 'info':
                return {
                    bg: 'bg-[#EBF2F8] border-[#245280] text-[#173657]',
                    icon: Info,
                    iconColor: 'text-[#245280]',
                };
            case 'success':
            default:
                return {
                    bg: 'bg-[#E5F2EA] border-[#1E7E52] text-[#005633]',
                    icon: CheckCircle2,
                    iconColor: 'text-[#1E7E52]',
                };
        }
    };

    return (
        <ToastContext.Provider value={{ showToast, dismissToast }}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="true"
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2.5 w-full max-w-md px-4 pointer-events-none"
            >
                {toasts.map(toast => {
                    const style = getStyles(toast.variant);
                    const Icon = style.icon;
                    return (
                        <div
                            key={toast.id}
                            role={toast.variant === 'error' ? 'alert' : 'status'}
                            className={`rmk-toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-[12px] border-2 shadow-[0_6px_20px_rgba(18,33,22,0.14)] ${style.bg}`}
                        >
                            <Icon size={22} className={`shrink-0 ${style.iconColor}`} aria-hidden="true" />
                            <p className="text-[15px] font-semibold flex-1 leading-snug">{toast.message}</p>
                            <button
                                type="button"
                                onClick={() => dismissToast(toast.id)}
                                aria-label="Dismiss notification"
                                className="min-w-[40px] min-h-[40px] rounded-[8px] flex items-center justify-center hover:bg-black/5 transition-colors shrink-0"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};
