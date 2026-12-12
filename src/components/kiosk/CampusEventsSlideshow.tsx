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
    if (Number.isNaN(date.getTime())) return rawDate;
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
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

    return (
        <>
            <section
                className="kiosk-events-stage"
                aria-label={`${selection.heading} campus events`}
            >
                <h2 className="kiosk-events-status">{selection.heading}</h2>
                {currentSlide ? (
                    <>
                        <div className="kiosk-events-slide-viewport">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.button
                                    key={currentSlide.id}
                                    type="button"
                                    onClick={() => setSelectedEvent(currentSlide)}
                                    className="kiosk-event-slide-card"
                                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                                    transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                                >
                                    <h3 className="kiosk-event-slide-title">{currentSlide.title}</h3>
                                    <div className="kiosk-event-compact-details">
                                        <span>
                                            <CalendarDays size={20} aria-hidden="true" />
                                            {getEventDateDisplay(currentSlide.date)}
                                        </span>
                                        <span>
                                            <Clock size={20} aria-hidden="true" />
                                            {currentSlide.time}
                                        </span>
                                        <span className="kiosk-event-compact-venue">
                                            <MapPin size={20} aria-hidden="true" />
                                            {currentSlide.location}
                                        </span>
                                    </div>
                                </motion.button>
                            </AnimatePresence>
                        </div>

                        {slides.length > 1 && (
                            <div className="kiosk-event-dots" role="tablist" aria-label="Choose event">
                                {slides.map((event, index) => (
                                    <button
                                        key={event.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={index === safeIndex}
                                        aria-label={`Show event ${index + 1}: ${event.title}`}
                                        className={`kiosk-event-dot ${index === safeIndex ? 'is-active' : ''}`}
                                        onClick={() => setActiveIndex(index)}
                                    >
                                        <span aria-hidden="true" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <button
                        type="button"
                        className="kiosk-events-empty"
                        onClick={onAskEvents}
                    >
                        No events scheduled right now. Ask the Campus Assistant about events.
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
                                <span>{getEventDateDisplay(selectedEvent.date)}</span>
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
