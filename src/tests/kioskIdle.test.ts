import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createIdleController, IdleState } from '../components/kiosk/idleTimer';
import { getKioskConfig } from '../config/kiosk';

describe('Kiosk config', () => {
    it('defaults to kiosk mode, auto orientation, en language, and 60s idle timeout', () => {
        const cfg = getKioskConfig('');
        expect(cfg.mode).toBe('kiosk');
        expect(cfg.orientation).toBe('auto');
        expect(cfg.defaultLanguage).toBe('en');
        expect(cfg.idleTimeoutSeconds).toBe(60);
        expect(cfg.idlePromptCountdownSeconds).toBe(10);
    });

    it('reads valid mode and orientation from URL query params', () => {
        const cfg = getKioskConfig('?mode=tablet&orientation=portrait');
        expect(cfg.mode).toBe('tablet');
        expect(cfg.orientation).toBe('portrait');
    });

    it('falls back to kiosk mode for unrecognized query values', () => {
        const cfg = getKioskConfig('?mode=unknown&orientation=diagonal');
        expect(cfg.mode).toBe('kiosk');
        expect(cfg.orientation).toBe('auto');
    });
});

describe('Kiosk idle reset logic', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('prompts after 60s of inactivity, counts down 10s, and calls onReset', () => {
        const states: IdleState[] = [];
        const onReset = vi.fn();

        const controller = createIdleController({
            idleTimeoutSeconds: 60,
            countdownSeconds: 10,
            onStateChange: state => states.push(state),
            onReset,
        });

        controller.start();
        expect(controller.getState()).toEqual({ phase: 'active', secondsRemaining: 10 });

        vi.advanceTimersByTime(59_000);
        expect(controller.getState().phase).toBe('active');
        expect(onReset).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1_000);
        expect(controller.getState()).toEqual({ phase: 'prompting', secondsRemaining: 10 });

        vi.advanceTimersByTime(5_000);
        expect(controller.getState()).toEqual({ phase: 'prompting', secondsRemaining: 5 });
        expect(onReset).not.toHaveBeenCalled();

        vi.advanceTimersByTime(5_000);
        expect(onReset).toHaveBeenCalledTimes(1);
        expect(controller.getState().phase).toBe('active');
        expect(states[states.length - 1].phase).toBe('active');
    });

    it('resets the 60s timer on user activity and allows confirming still here', () => {
        const onReset = vi.fn();
        const controller = createIdleController({
            idleTimeoutSeconds: 60,
            countdownSeconds: 10,
            onStateChange: () => {},
            onReset,
        });

        controller.start();
        vi.advanceTimersByTime(45_000);
        controller.recordActivity();

        vi.advanceTimersByTime(45_000);
        expect(controller.getState().phase).toBe('active');

        vi.advanceTimersByTime(15_000);
        expect(controller.getState()).toEqual({ phase: 'prompting', secondsRemaining: 10 });

        vi.advanceTimersByTime(4_000);
        expect(controller.getState().secondsRemaining).toBe(6);

        controller.confirmStillHere();
        expect(controller.getState()).toEqual({ phase: 'active', secondsRemaining: 10 });

        vi.advanceTimersByTime(59_000);
        expect(controller.getState().phase).toBe('active');
        expect(onReset).not.toHaveBeenCalled();
    });
});
