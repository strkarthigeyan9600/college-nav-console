import { useEffect, useRef, useState } from 'react';
import { createIdleController, IdleController, IdleState } from './idleTimer';

interface UseKioskIdleOptions {
    enabled: boolean;
    idleTimeoutSeconds: number;
    countdownSeconds: number;
    onReset: () => void;
}

const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
    'pointerdown',
    'keydown',
    'touchstart',
    'mousemove',
    'wheel',
];

export function useKioskIdle({
    enabled,
    idleTimeoutSeconds,
    countdownSeconds,
    onReset,
}: UseKioskIdleOptions) {
    const [idleState, setIdleState] = useState<IdleState>({
        phase: 'active',
        secondsRemaining: countdownSeconds,
    });
    const controllerRef = useRef<IdleController | null>(null);
    const onResetRef = useRef(onReset);
    onResetRef.current = onReset;

    useEffect(() => {
        const controller = createIdleController({
            idleTimeoutSeconds,
            countdownSeconds,
            onStateChange: setIdleState,
            onReset: () => onResetRef.current(),
        });
        controllerRef.current = controller;

        if (!enabled) {
            controller.stop();
            return () => {
                controller.stop();
                controllerRef.current = null;
            };
        }

        controller.start();

        const handleActivity = () => controller.recordActivity();
        ACTIVITY_EVENTS.forEach(evt =>
            window.addEventListener(evt, handleActivity, { passive: true })
        );

        return () => {
            ACTIVITY_EVENTS.forEach(evt =>
                window.removeEventListener(evt, handleActivity)
            );
            controller.stop();
            controllerRef.current = null;
        };
    }, [enabled, idleTimeoutSeconds, countdownSeconds]);

    return {
        isPromptOpen: enabled && idleState.phase === 'prompting',
        secondsRemaining: idleState.secondsRemaining,
        confirmStillHere: () => controllerRef.current?.confirmStillHere(),
        resetNow: () => controllerRef.current?.resetNow(),
    };
}
