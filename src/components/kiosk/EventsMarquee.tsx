import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CampusEvent } from '../../types';

export interface EventsMarqueeProps {
    events: CampusEvent[];
    isToday: boolean;
    paused?: boolean;
    onSelectEvent: (event: CampusEvent) => void;
}

export const EventsMarquee: React.FC<EventsMarqueeProps> = ({
    events,
    isToday,
    paused = false,
    onSelectEvent,
}) => {
    const prefersReducedMotion = useReducedMotion();
    const [isInteracting, setIsInteracting] = useState(false);

    const disableMarquee = Boolean(prefersReducedMotion);
    const isMarqueePaused = disableMarquee || paused || isInteracting;

    const renderEventCard = (ev: CampusEvent, duplicate: boolean) => (
        <button
            key={duplicate ? `${ev.id}-dup` : ev.id}
            type="button"
            tabIndex={duplicate ? -1 : undefined}
            aria-hidden={duplicate || undefined}
            onClick={() => onSelectEvent(ev)}
            className="kiosk-event-pill"
        >
            <strong className="kiosk-event-title">{ev.title}</strong>
            <span className="kiosk-event-meta">
                <span className="kiosk-event-date">{ev.date}</span>
                <span className="kiosk-event-venue">{ev.location}</span>
            </span>
        </button>
    );

    return (
        <section
            className="kiosk-events-strip"
            aria-label={isToday ? "Today's campus events" : 'Campus events'}
            onMouseEnter={() => setIsInteracting(true)}
            onMouseLeave={() => setIsInteracting(false)}
            onTouchStart={() => setIsInteracting(true)}
            onTouchEnd={() => setIsInteracting(false)}
            onTouchCancel={() => setIsInteracting(false)}
            onFocusCapture={() => setIsInteracting(true)}
            onBlurCapture={() => setIsInteracting(false)}
        >
            <div className="kiosk-events-label">
                <span>{isToday ? "Today's events" : 'Campus events'}</span>
            </div>

            <div className={`kiosk-marquee-viewport ${disableMarquee ? 'is-static' : ''}`}>
                <div
                    className={`kiosk-marquee-track ${isMarqueePaused ? 'is-paused' : ''} ${disableMarquee ? 'is-static' : ''}`}
                >
                    <div className="kiosk-marquee-group">
                        {events.map(ev => renderEventCard(ev, false))}
                    </div>
                    {!disableMarquee && events.length > 0 && (
                        <div className="kiosk-marquee-group" aria-hidden="true">
                            {events.map(ev => renderEventCard(ev, true))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
