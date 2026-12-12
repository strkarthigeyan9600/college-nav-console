export type IdlePhase = 'active' | 'prompting';

export interface IdleState {
    phase: IdlePhase;
    secondsRemaining: number;
}

export interface IdleControllerOptions {
    idleTimeoutSeconds: number;
    countdownSeconds: number;
    onStateChange: (state: IdleState) => void;
    onReset: () => void;
}

export interface IdleController {
    start: () => void;
    stop: () => void;
    recordActivity: () => void;
    confirmStillHere: () => void;
    resetNow: () => void;
    getState: () => IdleState;
}

/**
 * Creates a deterministic idle-timeout controller:
 * waits `idleTimeoutSeconds` without activity, enters `prompting` with a
 * `countdownSeconds` 1-second countdown, and triggers `onReset` at zero.
 */
export function createIdleController(options: IdleControllerOptions): IdleController {
    const { idleTimeoutSeconds, countdownSeconds, onStateChange, onReset } = options;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let countdownInterval: ReturnType<typeof setInterval> | null = null;
    let running = false;
    let state: IdleState = {
        phase: 'active',
        secondsRemaining: countdownSeconds,
    };

    const clearTimers = () => {
        if (idleTimer !== null) {
            clearTimeout(idleTimer);
            idleTimer = null;
        }
        if (countdownInterval !== null) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
    };

    const emit = (next: IdleState) => {
        state = next;
        onStateChange(state);
    };

    const beginCountdown = () => {
        clearTimers();
        let remaining = countdownSeconds;
        emit({ phase: 'prompting', secondsRemaining: remaining });

        countdownInterval = setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
                clearTimers();
                running = false;
                emit({ phase: 'active', secondsRemaining: countdownSeconds });
                onReset();
                return;
            }
            emit({ phase: 'prompting', secondsRemaining: remaining });
        }, 1000);
    };

    const scheduleIdlePrompt = () => {
        clearTimers();
        if (state.phase !== 'active' || state.secondsRemaining !== countdownSeconds) {
            emit({ phase: 'active', secondsRemaining: countdownSeconds });
        }
        idleTimer = setTimeout(beginCountdown, idleTimeoutSeconds * 1000);
    };

    return {
        start() {
            if (running) return;
            running = true;
            scheduleIdlePrompt();
        },
        stop() {
            running = false;
            clearTimers();
            if (state.phase !== 'active' || state.secondsRemaining !== countdownSeconds) {
                emit({ phase: 'active', secondsRemaining: countdownSeconds });
            }
        },
        recordActivity() {
            if (!running || state.phase === 'prompting') return;
            scheduleIdlePrompt();
        },
        confirmStillHere() {
            if (!running) return;
            scheduleIdlePrompt();
        },
        resetNow() {
            clearTimers();
            running = false;
            emit({ phase: 'active', secondsRemaining: countdownSeconds });
            onReset();
        },
        getState() {
            return state;
        },
    };
}
