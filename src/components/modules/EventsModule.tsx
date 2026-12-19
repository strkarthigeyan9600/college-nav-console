import React, { useMemo, useState } from 'react';
import { CAMPUS_EVENTS } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';
import { CalendarDays, MapPin, Clock, Download, ArrowUpRight, User, CalendarX2 } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { CampusEvent } from '../../types';
import { EmptyState, PageHeading, StatusBadge } from '../common/UIPrimitives';

const escapeCalendar = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

const parseLocalDate = (rawDate: string): Date => {
    const iso = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (iso) {
        return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    }
    return new Date(rawDate);
};

const formatDisplayDate = (rawDate: string) => {
    const d = parseLocalDate(rawDate);
    if (Number.isNaN(d.getTime())) return rawDate;
    return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
    });
};

const getCategoryBadgeVariant = (category: CampusEvent['category']): 'mint' | 'blue' | 'gold' | 'blue-soft' => {
    switch (category) {
        case 'Hackathon':
            return 'mint';
        case 'Workshop':
            return 'blue';
        case 'Placement Drive':
            return 'gold';
        default:
            return 'blue-soft';
    }
};

const FILTER_TABS = ['Upcoming', 'Past events', 'All events'] as const;

export const EventsModule: React.FC<{ onNavigateToMap?: () => void }> = ({ onNavigateToMap }) => {
    const [filter, setFilter] = useState<(typeof FILTER_TABS)[number]>('Upcoming');
    const { setTargetDestination } = useNavigation();
    const { showToast } = useToast();

    const todayStart = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d.getTime();
    }, []);

    const events = useMemo(() => {
        return CAMPUS_EVENTS.filter(e => {
            if (filter === 'All events') return true;
            const eventTime = parseLocalDate(e.date).getTime();
            return filter === 'Upcoming' ? eventTime >= todayStart : eventTime < todayStart;
        });
    }, [filter, todayStart]);

    const downloadEvent = (event: CampusEvent) => {
        try {
            const date = parseLocalDate(event.date);
            const day = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
            const end = new Date(date);
            end.setDate(end.getDate() + 1);
            const endDay = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, '0')}${String(end.getDate()).padStart(2, '0')}`;

            const file = [
                'BEGIN:VCALENDAR',
                'VERSION:2.0',
                'PRODID:-//RMK Campus//Campus Events//EN',
                'BEGIN:VEVENT',
                `UID:${event.id}@rmk-campus.local`,
                `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
                `DTSTART;VALUE=DATE:${day}`,
                `DTEND;VALUE=DATE:${endDay}`,
                `SUMMARY:${escapeCalendar(event.title)}`,
                `LOCATION:${escapeCalendar(event.location)}`,
                `DESCRIPTION:${escapeCalendar(`${event.description}\nTime: ${event.time}\nConfirm availability with the organiser: ${event.organizer}`)}`,
                'END:VEVENT',
                'END:VCALENDAR',
            ].join('\r\n');

            const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = `${event.id}.ics`;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToast(`Added "${event.title}" (.ics downloaded)`, 'success');
        } catch {
            showToast('Could not generate calendar file. Please try again.', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeading
                icon={CalendarDays}
                title="Campus Events & Symposia"
                subtitle="Sample campus calendar. Confirm event dates and registration details with the organiser."
                actions={
                    <div role="tablist" aria-label="Filter events by time" className="flex flex-wrap gap-2">
                        {FILTER_TABS.map(tab => {
                            const isActive = filter === tab;
                            return (
                                <button
                                    key={tab}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setFilter(tab)}
                                    className={`min-h-[48px] px-4 rounded-[12px] text-[15px] font-semibold transition-all border ${
                                        isActive
                                            ? 'bg-[var(--brand-forest)] border-[var(--brand-forest)] text-white shadow-[0_2px_8px_rgba(18,33,22,0.14)]'
                                            : 'bg-[var(--bg-surface)] border-[var(--border-sage)] text-[var(--brand-forest)] hover:bg-[var(--brand-mint)] hover:border-[var(--brand-accent)]'
                                    }`}
                                >
                                    {tab}
                                </button>
                            );
                        })}
                    </div>
                }
            />

            {events.length === 0 ? (
                <EmptyState
                    icon={CalendarX2}
                    title={`No ${filter.toLowerCase()} found`}
                    description="Switch to All events to browse the complete sample campus calendar."
                    actionLabel="View All Events"
                    onAction={() => setFilter('All events')}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {events.map(event => {
                        const isPast = parseLocalDate(event.date).getTime() < todayStart;
                        return (
                            <article
                                key={event.id}
                                className="rmk-card rmk-card-interactive p-6 flex flex-col h-full"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                    <StatusBadge variant={getCategoryBadgeVariant(event.category)}>
                                        {event.category}
                                    </StatusBadge>
                                    <span className="text-[13px] font-semibold text-[var(--text-secondary)]">
                                        {isPast ? 'Past event' : 'Upcoming'}
                                    </span>
                                </div>

                                <h2 className="rmk-heading-card m-0 text-[20px] leading-snug">
                                    {event.title}
                                </h2>

                                <p className="text-[15px] text-[var(--text-secondary)] mt-2.5 mb-0 leading-relaxed">
                                    {event.description}
                                </p>

                                <div className="rmk-card-muted p-4 space-y-2.5 text-[14px] text-[var(--text-primary)] my-5">
                                    <p className="flex items-center gap-2.5 m-0 font-semibold">
                                        <CalendarDays className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                        <span>{formatDisplayDate(event.date)}</span>
                                    </p>
                                    <p className="flex items-center gap-2.5 m-0 font-medium">
                                        <Clock className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                        <span>{event.time}</span>
                                    </p>
                                    <p className="flex items-center gap-2.5 m-0 font-medium">
                                        <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                        <span>{event.location}</span>
                                    </p>
                                    <p className="flex items-center gap-2.5 m-0 text-[var(--text-secondary)]">
                                        <User className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                        <span>Organised by {event.organizer}</span>
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-3 mt-auto">
                                    <button
                                        type="button"
                                        onClick={() => downloadEvent(event)}
                                        className="rmk-btn-primary flex-1 min-w-[170px]"
                                    >
                                        <Download className="w-4 h-4" aria-hidden="true" />
                                        <span>Add to Calendar</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="rmk-btn-secondary flex-1 min-w-[140px]"
                                        onClick={() => {
                                            setTargetDestination(event.buildingId);
                                            onNavigateToMap?.();
                                        }}
                                    >
                                        <span>Find Venue</span>
                                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
