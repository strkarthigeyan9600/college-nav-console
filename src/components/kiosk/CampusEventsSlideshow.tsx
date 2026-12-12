import React, { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, Navigation, User, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CampusEvent } from '../../types';
import { selectSlideshowEvents } from './eventSlideshowUtils';

export interface CampusEventsSlideshowProps {
    events: CampusEvent[];
    onOpenVenueDirections: (buildingId: string) => void;
    onAskEvents: () => void;
}

const SLIDE_INTERVAL_MS = 5000;

function getEventDateDisplay(rawDate: string) {
    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) {
        return { day: rawDate, month: '', fullDate: rawDate };
    }

    const format = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('en-IN', {
        ...options,
        timeZone: 'Asia/Kolkata',
    });

    return {
        day: format({ day: 'numeric' }),
        month: format({ month: 'short' }),
        fullDate: format({ day: 'numeric', month: 'short', year: 'numeric' }),
    };
}

export const CampusEventsSlideshow: React.FC<CampusEventsSlideshowProps> = ({
    events,
    onOpenVenueDirections,
    onAskEvents,
}) => {
    const prefersReducedMotion = useReducedMotion();
    const [now, setNow] = useState(() => new Date());
    const selection = selectSlideshowEvents(events, now);
    const slides = selection.events;
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 30000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (slides.length < 2 || selectedEvent) return;
        const timer = setInterval(() => {
            setActiveIndex(index => (index + 1) % slides.length);
        }, SLIDE_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [selectedEvent, slides.length]);

    useEffect(() => {
        if (!selectedEvent) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelectedEvent(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedEvent]);

    const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
    const currentSlide = slides[safeIndex];
    const currentDate = currentSlide ? getEventDateDisplay(currentSlide.date) : null;
    const selectedDate = selectedEvent ? getEventDateDisplay(selectedEvent.date) : null;

    return (
        <>
            <section
                className="kiosk-events-stage kiosk-events-strip"
                aria-label={`${selection.heading} campus events`}
            >
                {currentSlide ? (
                    <div className="kiosk-events-slide-viewport">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.button
                                key={currentSlide.id}
                                type="button"
                                onClick={() => setSelectedEvent(currentSlide)}
                                className="kiosk-event-slide-card"
                                aria-label={`${selection.heading}: ${currentSlide.title}, ${currentSlide.time}, ${currentSlide.location}. Open event details.`}
                                initial={prefersReducedMotion ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                                transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                            >
                                <span
                                    className="kiosk-event-date-badge"
                                    aria-label={currentDate?.fullDate}
                                >
                                    <strong>{currentDate?.day}</strong>
                                    <span>{currentDate?.month}</span>
                                </span>
                                <span
                                    className="kiosk-event-slide-title"
                                    role="heading"
                                    aria-level={3}
                                >
                                    {currentSlide.title}
                                </span>
                                <span className="kiosk-event-strip-time">
                                    <Clock size={22} aria-hidden="true" />
                                    <span>{currentSlide.time}</span>
                                </span>
                                <span className="kiosk-event-compact-venue">
                                    <MapPin size={22} aria-hidden="true" />
                                    <span>{currentSlide.location}</span>
                                </span>
                            </motion.button>
                        </AnimatePresence>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="kiosk-events-empty"
                        onClick={onAskEvents}
                    >
                        No events scheduled. Ask the Campus Assistant about events.
                    </button>
                )}
            </section>

            {selectedEvent && (
                <div
                    className="kiosk-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="kiosk-event-detail-title"
                >
                    <div className="kiosk-modal-card kiosk-event-detail-modal">
                        <div className="kiosk-modal-header">
                            <div>
                                <h2 id="kiosk-event-detail-title">{selectedEvent.title}</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                className="kiosk-btn-outline kiosk-modal-close"
                                aria-label="Close event details"
                            >
                                <X size={24} aria-hidden="true" />
                            </button>
                        </div>

                        <p className="kiosk-event-detail-desc">{selectedEvent.description}</p>

                        <div className="kiosk-event-detail-meta">
                            <p>
                                <CalendarDays size={22} aria-hidden="true" />
                                <span>{selectedDate?.fullDate}</span>
                            </p>
                            <p>
                                <Clock size={22} aria-hidden="true" />
                                <span>{selectedEvent.time}</span>
                            </p>
                            <p>
                                <MapPin size={22} aria-hidden="true" />
                                <span>{selectedEvent.location}</span>
                            </p>
                            <p>
                                <User size={22} aria-hidden="true" />
                                <span>Organised by {selectedEvent.organizer}</span>
                            </p>
                        </div>

                        <div className="kiosk-event-detail-actions">
                            <button
                                type="button"
                                onClick={() => {
                                    const targetBuilding = selectedEvent.buildingId;
                                    setSelectedEvent(null);
                                    onOpenVenueDirections(targetBuilding);
                                }}
                                className="kiosk-btn-fill"
                            >
                                <Navigation size={22} aria-hidden="true" />
                                <span>Get venue directions</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
