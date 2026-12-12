import { describe, it, expect } from 'vitest';
import { selectSlideshowEvents } from '../components/kiosk/eventSlideshowUtils';
import { CAMPUS_EVENTS } from '../data/mockData';
import { CampusEvent } from '../types';

const SAMPLE_EVENTS: CampusEvent[] = [
    {
        id: 'ev-1',
        title: 'Morning Symposium',
        category: 'Hackathon',
        date: 'Sept 25, 2026',
        time: '09:00 AM - 04:30 PM',
        location: 'RMK Grand Auditorium',
        buildingId: 'b-aud',
        description: 'Technical symposium.',
        organizer: 'CSE Dept',
        registrationStatus: 'Open',
    },
    {
        id: 'ev-2',
        title: 'IDEA Lab Expo',
        category: 'Workshop',
        date: 'Oct 08, 2026',
        time: '10:00 AM - 03:30 PM',
        location: 'RJ Block',
        buildingId: 'b-rj',
        description: 'Prototype showcase.',
        organizer: 'IDEA Lab',
        registrationStatus: 'Open',
    },
    {
        id: 'ev-3',
        title: 'Placement Drive',
        category: 'Placement Drive',
        date: 'Oct 15, 2026',
        time: '08:30 AM - 06:00 PM',
        location: 'SN Block',
        buildingId: 'b-sn',
        description: 'Campus recruitment.',
        organizer: 'Placement Cell',
        registrationStatus: 'Open',
    },
    {
        id: 'ev-4',
        title: 'Alumni Meetup',
        category: 'Guest Lecture',
        date: 'Nov 02, 2026',
        time: '11:00 AM - 01:00 PM',
        location: 'RJ Block',
        buildingId: 'b-rj',
        description: 'Alumni talk.',
        organizer: 'Alumni Association',
        registrationStatus: 'Open',
    },
];

describe('Campus events slideshow selection', () => {
    it('keeps at least three sample events upcoming relative to today', () => {
        const now = new Date();
        const result = selectSlideshowEvents(CAMPUS_EVENTS, now);

        expect(result.mode).toBe('upcoming');
        expect(result.events).toHaveLength(3);
        expect(result.events.every(event => new Date(event.date).getTime() > now.getTime())).toBe(true);
    });

    it('shows only events happening right now when within single-day event time bounds', () => {
        const duringEvent = new Date(2026, 8, 25, 11, 30, 0); // Sept 25, 2026 11:30 AM
        const result = selectSlideshowEvents(SAMPLE_EVENTS, duringEvent);
        expect(result.mode).toBe('now');
        expect(result.heading).toBe('Happening now');
        expect(result.events.map(e => e.id)).toEqual(['ev-1']);
    });

    it('shows up to 3 upcoming events labelled "Coming up next" when none are running now', () => {
        const beforeEvents = new Date(2026, 8, 1, 9, 0, 0); // Sept 1, 2026
        const result = selectSlideshowEvents(SAMPLE_EVENTS, beforeEvents);
        expect(result.mode).toBe('upcoming');
        expect(result.heading).toBe('Coming up next');
        expect(result.events.map(e => e.id)).toEqual(['ev-1', 'ev-2', 'ev-3']);
    });

    it('parses ISO date-only event dates as local calendar days', () => {
        const event = { ...SAMPLE_EVENTS[0], date: '2026-09-25' };
        const beforeEvent = new Date(2026, 8, 24, 12, 0, 0);

        const result = selectSlideshowEvents([event], beforeEvent);

        expect(result.mode).toBe('upcoming');
        expect(result.events).toEqual([event]);
    });

    it('does not show past events when nothing is currently running or upcoming', () => {
        const afterEvents = new Date(2026, 11, 1, 9, 0, 0);
        const result = selectSlideshowEvents(SAMPLE_EVENTS, afterEvents);
        expect(result.mode).toBe('upcoming');
        expect(result.events).toEqual([]);
    });
});
