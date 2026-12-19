import React, { useEffect, useState } from 'react';
import {
    MapPin,
    Users,
    Bus,
    BedDouble,
    GraduationCap,
    CalendarDays,
    Building2,
    LifeBuoy,
} from 'lucide-react';
import { CAMPUS_EVENTS } from '../../data/mockData';
import { useNavigation } from '../../context/NavigationContext';
import { useLanguage } from '../../context/LanguageContext';
import { KioskOrientation } from '../../config/kiosk';
import { CampusEventsSlideshow } from './CampusEventsSlideshow';
import { CampusShowcaseSlideshow } from './CampusShowcaseSlideshow';
import { AssistantHeroSlideshow } from './AssistantHeroSlideshow';

export type KioskScreen =
    | 'home'
    | 'navigation'
    | 'ai'
    | 'faculty'
    | 'bus'
    | 'hostel'
    | 'admissions'
    | 'events'
    | 'about'
    | 'guide'
    | 'analytics'
    | 'admin';

export const KIOSK_SCREEN_LABELS: Record<KioskScreen, string> = {
    home: 'Home',
    navigation: 'Find a Place',
    ai: 'Campus Assistant',
    faculty: 'Find Faculty',
    bus: 'Bus Routes',
    hostel: 'Hostels',
    admissions: 'Admissions',
    events: 'Events',
    about: 'Campus Info',
    guide: 'Help Desk',
    analytics: 'Usage Insights',
    admin: 'Administration',
};

interface AccessButtonItem {
    screen: KioskScreen;
    label: string;
    translationKey?: string;
    icon: React.ElementType;
    primary?: boolean;
}

const ACCESS_BUTTONS: AccessButtonItem[] = [
    { screen: 'navigation', label: 'Find a Place', icon: MapPin, primary: true },
    { screen: 'faculty', label: 'Find Faculty', icon: Users },
    { screen: 'bus', label: 'Bus Routes', icon: Bus },
    { screen: 'hostel', label: 'Hostels', icon: BedDouble },
    { screen: 'admissions', label: 'Admissions', icon: GraduationCap },
    { screen: 'events', label: 'Events', icon: CalendarDays },
    { screen: 'about', label: 'Campus Info', icon: Building2 },
    { screen: 'guide', label: 'Help Desk', icon: LifeBuoy },
];

export interface KioskHomeProps {
    onNavigate: (screen: KioskScreen) => void;
    orientation: KioskOrientation;
    searchDraft: string;
    onSearchDraftChange: (value: string) => void;
    idlePaused?: boolean;
}

export const KioskHome: React.FC<KioskHomeProps> = ({
    onNavigate,
    orientation,
    searchDraft,
    onSearchDraftChange,
    idlePaused = false,
}) => {
    const { setTargetDestination } = useNavigation();
    const { currentLanguage, t } = useLanguage();
    const [isAttractMode, setIsAttractMode] = useState(false);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        const scheduleAttractMode = () => {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => setIsAttractMode(true), 60000);
        };
        const handleActivity = () => {
            if (isAttractMode) setIsAttractMode(false);
            else scheduleAttractMode();
        };

        if (!isAttractMode) scheduleAttractMode();
        const events: (keyof WindowEventMap)[] = ['pointerdown', 'touchstart', 'keydown'];
        events.forEach(event => window.addEventListener(event, handleActivity, { passive: true }));

        return () => {
            if (timer) clearTimeout(timer);
            events.forEach(event => window.removeEventListener(event, handleActivity));
        };
    }, [isAttractMode]);

    const handleAskSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = searchDraft.trim();
        if (trimmed) {
            sessionStorage.setItem('campus-prompt', trimmed);
        } else {
            sessionStorage.removeItem('campus-prompt');
        }
        onSearchDraftChange('');
        onNavigate('ai');
    };

    const handleOpenVenueDirections = (buildingId: string) => {
        setTargetDestination(buildingId);
        onNavigate('navigation');
    };

    const handleAskEvents = () => {
        sessionStorage.setItem('campus-prompt', 'events');
        onNavigate('ai');
    };

    const leaveAttractMode = (event: React.SyntheticEvent<HTMLDivElement>) => {
        if (!isAttractMode) return;
        event.preventDefault();
        event.stopPropagation();
        setIsAttractMode(false);
    };

    const layoutOrientationClass =
        orientation === 'landscape'
            ? 'is-landscape'
            : orientation === 'portrait'
                ? 'is-portrait'
                : 'is-auto';

    // Map English defaults verbatim; translate when non-English is selected
    const getTileLabel = (item: AccessButtonItem) => {
        if (currentLanguage === 'en') return item.label;
        switch (item.screen) {
            case 'navigation': return t('campusMap');
            case 'faculty': return t('facultyFinder');
            case 'bus': return t('busRoutes');
            case 'hostel': return t('hostels');
            case 'admissions': return t('admissions');
            case 'events': return t('events');
            default: return item.label;
        }
    };

    return (
        <div
            className={`kiosk-home-screen ${layoutOrientationClass} ${isAttractMode ? 'is-attract-mode' : ''}`}
            onPointerDownCapture={leaveAttractMode}
            onTouchStartCapture={leaveAttractMode}
            onKeyDownCapture={leaveAttractMode}
        >
            <main id="main-content" className="kiosk-home-main">
                <div className="kiosk-left-rail">
                    <h1 className="kiosk-welcome">
                        {currentLanguage === 'en' ? 'Welcome. Tap here.' : t('welcome')}
                    </h1>
                    <nav
                        className={`kiosk-access-stack ${isAttractMode ? 'is-pulsing' : ''}`}
                        aria-label="Campus services"
                    >
                        {ACCESS_BUTTONS.map(item => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.screen}
                                    type="button"
                                    onClick={() => onNavigate(item.screen)}
                                    className={
                                        item.primary
                                            ? 'kiosk-btn-fill kiosk-rail-btn'
                                            : 'kiosk-btn-outline kiosk-rail-btn'
                                    }
                                >
                                    <Icon size={26} aria-hidden="true" className="kiosk-rail-icon" />
                                    <span>{getTileLabel(item)}</span>
                                </button>
                            );
                        })}
                    </nav>

                    <AssistantHeroSlideshow
                        paused={idlePaused || isAttractMode}
                        searchDraft={searchDraft}
                        onSearchDraftChange={onSearchDraftChange}
                        onSubmitQuery={handleAskSubmit}
                        onVoiceResult={onSearchDraftChange}
                    />
                </div>

                <div className="kiosk-right-stage">
                    <CampusShowcaseSlideshow
                        onNavigate={onNavigate}
                        attractMode={isAttractMode}
                    >
                        <CampusEventsSlideshow
                            events={CAMPUS_EVENTS}
                            onOpenVenueDirections={handleOpenVenueDirections}
                            onAskEvents={handleAskEvents}
                        />
                    </CampusShowcaseSlideshow>
                </div>
            </main>
        </div>
    );
};
