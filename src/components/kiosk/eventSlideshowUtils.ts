import { CampusEvent } from '../../types';

export interface SlideshowSelection {
    mode: 'now' | 'upcoming';
    heading: string;
    events: CampusEvent[];
}

function parseDateOnly(rawDate: string): Date | null {
    const normalized = rawDate.replace(/\bSept\b/i, 'Sep').trim();
    const isoDate = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsed = isoDate
        ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]))
        : new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return null;
    if (
        isoDate &&
        (parsed.getFullYear() !== Number(isoDate[1]) ||
            parsed.getMonth() !== Number(isoDate[2]) - 1 ||
            parsed.getDate() !== Number(isoDate[3]))
    ) {
        return null;
    }
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function parseTimePart(part: string): { hours: number; minutes: number } | null {
    const match = part.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hours !== 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
}

function getEventBounds(event: CampusEvent): { start: Date; end: Date } | null {
    const day = parseDateOnly(event.date);
    if (!day) return null;

    const parts = event.time.split('-').map(p => p.trim());
    const startParsed = parts[0] ? parseTimePart(parts[0]) : null;
    const endParsed = parts[1] ? parseTimePart(parts[1]) : null;

    const start = new Date(day);
    if (startParsed) {
        start.setHours(startParsed.hours, startParsed.minutes, 0, 0);
    } else {
        start.setHours(0, 0, 0, 0);
    }

    const end = new Date(day);
    if (endParsed) {
        end.setHours(endParsed.hours, endParsed.minutes, 59, 999);
    } else {
        end.setHours(23, 59, 59, 999);
    }

    return { start, end };
}

/**
 * Select events currently running (start <= now <= end, single-day per event.date),
 * or fall back to up to 3 upcoming events labelled "Coming up next".
 */
export function selectSlideshowEvents(
    events: CampusEvent[],
    now: Date = new Date()
): SlideshowSelection {
    const nowMs = now.getTime();
    const withBounds = events
        .map(event => ({ event, bounds: getEventBounds(event) }))
        .filter((item): item is { event: CampusEvent; bounds: { start: Date; end: Date } } =>
            item.bounds !== null
        );

    const runningNow = withBounds
        .filter(({ bounds }) => bounds.start.getTime() <= nowMs && nowMs <= bounds.end.getTime())
        .sort((a, b) => a.bounds.start.getTime() - b.bounds.start.getTime())
        .map(item => item.event);

    if (runningNow.length > 0) {
        return {
            mode: 'now',
            heading: 'Happening now',
            events: runningNow,
        };
    }

    const upcoming = withBounds
        .filter(({ bounds }) => bounds.start.getTime() > nowMs)
        .sort((a, b) => a.bounds.start.getTime() - b.bounds.start.getTime())
        .slice(0, 3)
        .map(item => item.event);

    if (upcoming.length > 0) {
        return {
            mode: 'upcoming',
            heading: 'Coming up next',
            events: upcoming,
        };
    }

    return {
        mode: 'upcoming',
        heading: 'Coming up next',
        events: [],
    };
}
