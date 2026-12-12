import { LanguageCode } from '../types';

export type KioskOrientation = 'auto' | 'landscape' | 'portrait';
export type KioskMode = 'kiosk' | 'tablet' | 'desktop';

export interface KioskConfig {
    idleTimeoutSeconds: number;
    idlePromptCountdownSeconds: number;
    defaultLanguage: LanguageCode;
    orientation: KioskOrientation;
    mode: KioskMode;
}

const VALID_MODES: ReadonlySet<KioskMode> = new Set(['kiosk', 'tablet', 'desktop']);
const VALID_ORIENTATIONS: ReadonlySet<KioskOrientation> = new Set(['auto', 'landscape', 'portrait']);

/**
 * Resolve runtime kiosk configuration from URL query parameters with safe defaults.
 */
export function getKioskConfig(search: string = typeof window !== 'undefined' ? window.location.search : ''): KioskConfig {
    const params = new URLSearchParams(search);
    const modeParam = params.get('mode') as KioskMode | null;
    const orientationParam = params.get('orientation') as KioskOrientation | null;

    return {
        idleTimeoutSeconds: 60,
        idlePromptCountdownSeconds: 10,
        defaultLanguage: 'en',
        orientation: orientationParam && VALID_ORIENTATIONS.has(orientationParam) ? orientationParam : 'auto',
        mode: modeParam && VALID_MODES.has(modeParam) ? modeParam : 'kiosk',
    };
}

export const kioskConfig: KioskConfig = getKioskConfig();
