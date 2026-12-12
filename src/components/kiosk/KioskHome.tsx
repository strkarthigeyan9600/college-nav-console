import React from 'react';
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
    highContrast: boolean;
    onToggleHighContrast: () => void;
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
}) => {
    const { setTargetDestination } = useNavigation();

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

    const layoutOrientationClass =
        orientation === 'landscape'
            ? 'is-landscape'
            : orientation === 'portrait'
                ? 'is-portrait'
                : 'is-auto';

    return (
        <div className={`kiosk-home-screen ${layoutOrientationClass}`}>
            <main id="main-content" className="kiosk-home-main">
                {/* LEFT (~30%): Compact Access Buttons + Assistant Slideshow */}
                <div className="kiosk-left-rail">
                    <nav className="kiosk-access-stack" aria-label="Campus services">
                        {ACCESS_BUTTONS.map(({ screen, label, icon: Icon, primary }) => (
                            <button
                                key={screen}
                                type="button"
                                onClick={() => onNavigate(screen)}
                                className={
                                    primary
                                        ? 'kiosk-btn-fill kiosk-rail-btn'
                                        : 'kiosk-btn-outline kiosk-rail-btn'
                                }
                            >
                                <Icon size={22} aria-hidden="true" className="kiosk-rail-icon" />
                                <span>{label}</span>
                            </button>
                        ))}
                    </nav>

                    <AssistantHeroSlideshow
                        searchDraft={searchDraft}
                        onSearchDraftChange={onSearchDraftChange}
                        onSubmitQuery={handleAskSubmit}
                    />
                </div>

                {/* RIGHT (~70%): Campus showcase with compact campus events below */}
                <div className="kiosk-right-stage">
                    <CampusShowcaseSlideshow onNavigate={onNavigate} />
                    <CampusEventsSlideshow
                        events={CAMPUS_EVENTS}
                        onOpenVenueDirections={handleOpenVenueDirections}
                        onAskEvents={handleAskEvents}
                    />
                </div>
            </main>
        </div>
    );
};
