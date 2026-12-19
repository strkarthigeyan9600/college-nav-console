import React, { useMemo, useState } from 'react';
import { BUS_ROUTES } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';
import { Bus, Clock, Phone, Copy, MapPin, BusFront } from 'lucide-react';
import { EmptyState, PageHeading, SearchInput, StatusBadge } from '../common/UIPrimitives';

export const BusManagementModule: React.FC = () => {
    const { showToast } = useToast();
    const [search, setSearch] = useState('');

    const filteredRoutes = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return BUS_ROUTES;
        return BUS_ROUTES.filter(
            bus =>
                bus.routeNumber.toLowerCase().includes(q) ||
                bus.routeName.toLowerCase().includes(q) ||
                bus.busNumber.toLowerCase().includes(q) ||
                bus.stops.some(stop => stop.name.toLowerCase().includes(q))
        );
    }, [search]);

    const handleCopyPhone = async (phone: string, routeNumber: string) => {
        try {
            await navigator.clipboard.writeText(phone);
            showToast(`Copied driver contact for ${routeNumber}`, 'success');
        } catch {
            showToast(`Driver contact: ${phone}`, 'info', 4500);
        }
    };

    return (
        <div className="space-y-6">
            <PageHeading
                icon={Bus}
                iconAccent="gold"
                title="Bus Routes & Shuttle Schedule"
                subtitle="Sample route schedules. Confirm current stops and timings with the college transport office."
                actions={
                    <StatusBadge variant="mint">
                        Sample Schedule &middot; {filteredRoutes.length} {filteredRoutes.length === 1 ? 'route' : 'routes'}
                    </StatusBadge>
                }
            />

            <section aria-label="Search bus routes" className="rmk-card p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search by route number (e.g. R-12), destination, vehicle #, or stop name..."
                    ariaLabel="Search bus routes or stops"
                    className="flex-1"
                />
                {search && (
                    <button type="button" onClick={() => setSearch('')} className="rmk-btn-secondary shrink-0">
                        Clear
                    </button>
                )}
            </section>

            {filteredRoutes.length === 0 ? (
                <EmptyState
                    icon={BusFront}
                    title="No matching bus routes"
                    description="No shuttle routes match that route number or stop name. Clear your search to see all sample routes."
                    actionLabel="Show All Routes"
                    onAction={() => setSearch('')}
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filteredRoutes.map(bus => {
                        const firstStop = bus.stops[0];
                        const lastStop = bus.stops[bus.stops.length - 1];

                        return (
                            <article key={bus.id} className="rmk-card rmk-card-interactive p-6 flex flex-col h-full">
                                {/* Route Header */}
                                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-sage)]">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                                            <span className="rmk-badge rmk-badge-gold text-[14px] tabular-nums">
                                                {bus.routeNumber}
                                            </span>
                                            <span className="rmk-badge rmk-badge-mint">
                                                Sample Schedule
                                            </span>
                                        </div>
                                        <h2 className="rmk-heading-card m-0 text-[20px]">
                                            {bus.routeName}
                                        </h2>
                                    </div>

                                    <div className="rmk-card-muted px-3.5 py-2 text-right shrink-0">
                                        <span className="block text-[12px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                                            Campus Arrival
                                        </span>
                                        <strong className="text-[18px] font-bold text-[#8A5300] tabular-nums">
                                            {lastStop.time}
                                        </strong>
                                    </div>
                                </div>

                                {/* Key Meta Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-[14px]">
                                    <div className="rmk-card-muted p-3">
                                        <span className="block text-[12px] font-semibold text-[var(--text-secondary)]">Departure</span>
                                        <strong className="text-[var(--text-primary)] tabular-nums">{firstStop.time}</strong>
                                    </div>
                                    <div className="rmk-card-muted p-3">
                                        <span className="block text-[12px] font-semibold text-[var(--text-secondary)]">Vehicle #</span>
                                        <strong className="text-[var(--text-primary)] tabular-nums">{bus.busNumber}</strong>
                                    </div>
                                    <div className="rmk-card-muted p-3 col-span-2 sm:col-span-1">
                                        <span className="block text-[12px] font-semibold text-[var(--text-secondary)]">Total Stops</span>
                                        <strong className="text-[var(--text-primary)] tabular-nums">{bus.stops.length} stops</strong>
                                    </div>
                                </div>

                                {/* Driver Contact Bar */}
                                <div className="rmk-card-mint px-4 py-3 flex flex-wrap items-center justify-between gap-2 mb-5">
                                    <div className="flex items-center gap-2.5 text-[14px]">
                                        <Phone className="w-4 h-4 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                        <span className="font-semibold text-[var(--text-secondary)]">Driver Contact:</span>
                                        <a
                                            href={`tel:${bus.driverContact.replace(/\s+/g, '')}`}
                                            className="font-bold text-[var(--brand-forest)] hover:underline tabular-nums"
                                        >
                                            {bus.driverContact}
                                        </a>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleCopyPhone(bus.driverContact, bus.routeNumber)}
                                        aria-label={`Copy driver phone number for ${bus.routeNumber}`}
                                        className="min-h-[40px] px-3 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-sage)] text-[var(--brand-forest)] hover:border-[var(--brand-accent)] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                                    >
                                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Copy</span>
                                    </button>
                                </div>

                                {/* Connected Vertical Stops Timeline */}
                                <div className="mt-auto">
                                    <h3 className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.06em] mb-3 flex items-center gap-2 m-0">
                                        <Clock className="w-4 h-4 text-[var(--brand-accent)]" aria-hidden="true" />
                                        <span>Route Stops Timeline</span>
                                    </h3>

                                    <ol className="rmk-card-muted p-4 m-0 list-none space-y-0">
                                        {bus.stops.map((stop, sIdx) => {
                                            const isLast = sIdx === bus.stops.length - 1;
                                            return (
                                                <li key={sIdx} className="relative flex items-start gap-3.5 pb-4 last:pb-0">
                                                    {!isLast && (
                                                        <span
                                                            aria-hidden="true"
                                                            className="absolute left-[13px] top-7 bottom-0 w-[2px] bg-[var(--border-sage)]"
                                                        />
                                                    )}
                                                    <span
                                                        aria-hidden="true"
                                                        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 tabular-nums border-2 ${
                                                            isLast
                                                                ? 'bg-[var(--accent-gold)] border-[#B67212] text-[#122116]'
                                                                : 'bg-[var(--brand-accent)] border-[var(--brand-mint)] text-white'
                                                        }`}
                                                    >
                                                        {isLast ? <MapPin className="w-3.5 h-3.5" /> : sIdx + 1}
                                                    </span>
                                                    <div className="flex-1 min-w-0 flex flex-wrap items-baseline justify-between gap-x-3 pt-0.5">
                                                        <span
                                                            className={`text-[15px] font-semibold ${
                                                                isLast ? 'text-[var(--brand-forest)] font-bold' : 'text-[var(--text-primary)]'
                                                            }`}
                                                        >
                                                            {stop.name}
                                                        </span>
                                                        <span
                                                            className={`text-[14px] font-bold tabular-nums ${
                                                                isLast ? 'text-[#8A5300]' : 'text-[var(--text-secondary)]'
                                                            }`}
                                                        >
                                                            {stop.time}
                                                        </span>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <p className="text-[13px] text-[var(--text-secondary)] text-center m-0">
                Note: Bus numbers, contacts, and stop timings shown above are sample schedule data. Live GPS tracking is not enabled on this kiosk.
            </p>
        </div>
    );
};
