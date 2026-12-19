import React, { useEffect, useState } from 'react';
import { ArrowUp, Search, X, AlertCircle, Inbox, Loader2 } from 'lucide-react';

export interface PageHeadingProps {
    icon?: React.ElementType;
    eyebrow?: string;
    title: string;
    subtitle?: string;
    iconAccent?: 'forest' | 'gold' | 'blue' | 'accent';
    actions?: React.ReactNode;
    className?: string;
}

export const PageHeading: React.FC<PageHeadingProps> = ({
    icon: Icon,
    eyebrow,
    title,
    subtitle,
    iconAccent = 'forest',
    actions,
    className = '',
}) => {
    const iconBoxClass =
        iconAccent === 'gold'
            ? 'bg-[#FDF4E3] text-[#8A5300] border-[#F0D29C]'
            : iconAccent === 'blue'
                ? 'bg-[#EBF2F8] text-[#245280] border-[#C8D9EA]'
                : 'bg-[var(--brand-mint)] text-[var(--brand-forest)] border-[var(--border-sage)]';

    return (
        <header className={`rmk-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${className}`}>
            <div className="flex items-start sm:items-center gap-4 min-w-0">
                {Icon && (
                    <div
                        aria-hidden="true"
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-[12px] border flex items-center justify-center shrink-0 ${iconBoxClass}`}
                    >
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                )}
                <div className="min-w-0">
                    {eyebrow && (
                        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--brand-accent)] mb-1">
                            {eyebrow}
                        </p>
                    )}
                    <h1 className="rmk-heading-page m-0">{title}</h1>
                    {subtitle && (
                        <p className="text-[15px] text-[var(--text-secondary)] mt-1 leading-relaxed m-0">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
        </header>
    );
};

export const SectionHeading: React.FC<{
    icon?: React.ElementType;
    title: string;
    subtitle?: string;
    accent?: 'forest' | 'gold' | 'blue';
    action?: React.ReactNode;
}> = ({ icon: Icon, title, subtitle, accent = 'forest', action }) => {
    const iconColor =
        accent === 'gold'
            ? 'text-[var(--accent-gold)]'
            : accent === 'blue'
                ? 'text-[var(--accent-blue)]'
                : 'text-[var(--brand-accent)]';

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
                {Icon && <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} aria-hidden="true" />}
                <div>
                    <h2 className="rmk-heading-section m-0">{title}</h2>
                    {subtitle && (
                        <p className="text-[14px] text-[var(--text-secondary)] m-0 mt-0.5">{subtitle}</p>
                    )}
                </div>
            </div>
            {action}
        </div>
    );
};

export const SearchInput: React.FC<{
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    ariaLabel: string;
    className?: string;
}> = ({ value, onChange, placeholder, ariaLabel, className = '' }) => (
    <div className={`relative w-full ${className}`}>
        <Search
            className="w-5 h-5 text-[var(--brand-accent)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
        />
        <input
            type="text"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            className="rmk-input w-full pl-11 pr-12"
        />
        {value && (
            <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--brand-mint)] hover:text-[var(--brand-forest)] transition-colors"
            >
                <X className="w-4 h-4" aria-hidden="true" />
            </button>
        )}
    </div>
);

export const StatusBadge: React.FC<{
    variant?: 'mint' | 'forest' | 'gold' | 'gold-soft' | 'blue' | 'blue-soft' | 'sos';
    children: React.ReactNode;
    className?: string;
}> = ({ variant = 'mint', children, className = '' }) => {
    const variantClass = {
        mint: 'rmk-badge-mint',
        forest: 'rmk-badge-forest',
        gold: 'rmk-badge-gold',
        'gold-soft': 'rmk-badge-gold-soft',
        blue: 'rmk-badge-blue',
        'blue-soft': 'rmk-badge-blue-soft',
        sos: 'rmk-badge-sos',
    }[variant];

    return <span className={`rmk-badge ${variantClass} ${className}`}>{children}</span>;
};

export const EmptyState: React.FC<{
    icon?: React.ElementType;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
}> = ({ icon: Icon = Inbox, title, description, actionLabel, onAction }) => (
    <div role="status" className="rmk-card p-10 text-center flex flex-col items-center justify-center gap-3">
        <div
            aria-hidden="true"
            className="w-16 h-16 rounded-[18px] bg-[var(--brand-mint)] border border-[var(--border-sage)] flex items-center justify-center text-[var(--brand-forest)]"
        >
            <Icon className="w-8 h-8" />
        </div>
        <h3 className="rmk-heading-card m-0 mt-1">{title}</h3>
        <p className="text-[15px] text-[var(--text-secondary)] max-w-md m-0 leading-relaxed">{description}</p>
        {actionLabel && onAction && (
            <button type="button" onClick={onAction} className="rmk-btn-primary mt-2">
                {actionLabel}
            </button>
        )}
    </div>
);

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading information...' }) => (
    <div role="status" aria-live="polite" className="rmk-card p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[var(--brand-accent)] animate-spin" aria-hidden="true" />
        <p className="text-[15px] font-semibold text-[var(--text-secondary)] m-0">{label}</p>
    </div>
);

export const ErrorState: React.FC<{
    title?: string;
    message: string;
    onRetry?: () => void;
}> = ({ title = 'Something went wrong', message, onRetry }) => (
    <div role="alert" className="rmk-card p-8 border-[#F5C2C2] bg-[#FDECEC] flex flex-col items-center text-center gap-3">
        <AlertCircle className="w-9 h-9 text-[#B71C1C]" aria-hidden="true" />
        <h3 className="text-[18px] font-bold text-[#7A1010] m-0">{title}</h3>
        <p className="text-[15px] text-[#7A1010] max-w-md m-0">{message}</p>
        {onRetry && (
            <button type="button" onClick={onRetry} className="rmk-btn-primary mt-2">
                Try Again
            </button>
        )}
    </div>
);

export const BackToTop: React.FC<{ containerRef: React.RefObject<HTMLElement | null> }> = ({ containerRef }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const handleScroll = () => {
            setVisible(el.scrollTop > 280);
        };

        el.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => el.removeEventListener('scroll', handleScroll);
    }, [containerRef]);

    if (!visible) return null;

    return (
        <button
            type="button"
            onClick={() => containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-40 min-w-[52px] min-h-[52px] px-4 rounded-[12px] bg-[var(--brand-forest)] hover:bg-[var(--brand-accent)] text-white border border-white/20 shadow-[0_6px_20px_rgba(18,33,22,0.18)] inline-flex items-center justify-center gap-2 text-[15px] font-semibold transition-all active:scale-[0.98]"
        >
            <ArrowUp className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Top</span>
        </button>
    );
};
