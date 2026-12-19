import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import './components/kiosk/kiosk.css';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { VoiceProvider } from './context/VoiceContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { kioskConfig } from './config/kiosk';
import { KioskHome, KioskScreen, KIOSK_SCREEN_LABELS } from './components/kiosk/KioskHome';
import { KioskTopBar } from './components/kiosk/KioskTopBar';
import { IdlePromptModal } from './components/kiosk/IdlePromptModal';
import { useKioskIdle } from './components/kiosk/useKioskIdle';
import { QRHandoffModal } from './components/common/QRHandoffModal';
import { BackToTop } from './components/common/UIPrimitives';
import { EmergencySOSModal } from './components/modules/EmergencySOSModal';
import { CampusMap2D } from './components/navigation/CampusMap2D';
import { AIChatKiosk } from './components/ai/AIChatKiosk';
import { FacultyFinderModule } from './components/modules/FacultyFinderModule';
import { BusManagementModule } from './components/modules/BusManagementModule';
import { HostelModule } from './components/modules/HostelModule';
import { AdmissionsModule } from './components/modules/AdmissionsModule';
import { EventsModule } from './components/modules/EventsModule';
import { StudentParentGuideModule } from './components/modules/StudentParentGuideModule';
import { AboutModule } from './components/modules/AboutModule';
import { AnalyticsDashboard } from './components/modules/AnalyticsDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const DECOR_IDLE_PAUSE_MS = 20000;

const KioskShell: React.FC = () => {
    const { currentLanguage, setLanguage } = useLanguage();
    const { isQRModalOpen, setQRModalOpen, clearRoute } = useNavigation();
    const mainScrollRef = useRef<HTMLElement>(null);

    const [history, setHistory] = useState<KioskScreen[]>(() =>
        new URLSearchParams(window.location.search).has('to')
            ? ['home', 'navigation']
            : ['home']
    );
    const [isEmergencyModalOpen, setEmergencyModalOpen] = useState(false);
    const [searchDraft, setSearchDraft] = useState('');
    const [isDecorIdle, setIsDecorIdle] = useState(false);

    useEffect(() => {
        if (currentLanguage !== kioskConfig.defaultLanguage) {
            setLanguage(kioskConfig.defaultLanguage);
        }
        // Apply configured default language only on initial mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const currentScreen = history[history.length - 1];
    const isHome = currentScreen === 'home';

    const navigateTo = useCallback((screen: KioskScreen) => {
        setHistory(prev => {
            if (screen === 'home') return ['home'];
            if (prev[prev.length - 1] === screen) return prev;
            return [...prev, screen];
        });
        mainScrollRef.current?.scrollTo({ top: 0 });
        window.scrollTo(0, 0);
    }, []);

    const goBack = useCallback(() => {
        setHistory(prev => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
        mainScrollRef.current?.scrollTo({ top: 0 });
        window.scrollTo(0, 0);
    }, []);

    const goHome = useCallback(() => {
        setHistory(['home']);
        setEmergencyModalOpen(false);
        setQRModalOpen(false);
        mainScrollRef.current?.scrollTo({ top: 0 });
        window.scrollTo(0, 0);
    }, [setQRModalOpen]);

    const handleIdleReset = useCallback(() => {
        setHistory(['home']);
        setEmergencyModalOpen(false);
        setQRModalOpen(false);
        setSearchDraft('');
        setLanguage(kioskConfig.defaultLanguage);
        sessionStorage.removeItem('campus-prompt');
        clearRoute();
        mainScrollRef.current?.scrollTo({ top: 0 });
        window.scrollTo(0, 0);
    }, [clearRoute, setLanguage, setQRModalOpen]);

    const hasActiveSession =
        !isHome ||
        isEmergencyModalOpen ||
        isQRModalOpen ||
        searchDraft.length > 0 ||
        currentLanguage !== kioskConfig.defaultLanguage;

    const {
        isPromptOpen,
        secondsRemaining,
        confirmStillHere,
        resetNow,
    } = useKioskIdle({
        enabled: hasActiveSession,
        idleTimeoutSeconds: kioskConfig.idleTimeoutSeconds,
        countdownSeconds: kioskConfig.idlePromptCountdownSeconds,
        onReset: handleIdleReset,
    });

    // Pause decorative marquee motion when the kiosk sits untouched or during idle prompt
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        const resetDecorTimer = () => {
            setIsDecorIdle(false);
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => setIsDecorIdle(true), DECOR_IDLE_PAUSE_MS);
        };

        resetDecorTimer();
        const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart', 'mousemove'];
        events.forEach(evt => window.addEventListener(evt, resetDecorTimer, { passive: true }));

        return () => {
            if (timer) clearTimeout(timer);
            events.forEach(evt => window.removeEventListener(evt, resetDecorTimer));
        };
    }, []);

    const idleDecorPaused = isPromptOpen || isDecorIdle;

    return (
        <div
            className={`kiosk-shell mode-${kioskConfig.mode}`}
            data-kiosk-mode={kioskConfig.mode}
            data-kiosk-orientation={kioskConfig.orientation}
        >
            <AnimatePresence mode="wait">
                {isHome ? (
                    <motion.div
                        key="kiosk-home"
                        className="kiosk-screen-frame"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                    >
                        <KioskTopBar
                            isHome={true}
                            canGoBack={false}
                            onBack={goBack}
                            onHome={goHome}
                            onOpenEmergency={() => setEmergencyModalOpen(true)}
                        />
                        <KioskHome
                            onNavigate={navigateTo}
                            orientation={kioskConfig.orientation}
                            searchDraft={searchDraft}
                            onSearchDraftChange={setSearchDraft}
                            idlePaused={idleDecorPaused}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key={`kiosk-module-${currentScreen}`}
                        className="kiosk-module-screen"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <KioskTopBar
                            isHome={false}
                            screenTitle={KIOSK_SCREEN_LABELS[currentScreen]}
                            canGoBack={history.length > 1}
                            onBack={goBack}
                            onHome={goHome}
                            onOpenEmergency={() => setEmergencyModalOpen(true)}
                        />

                        <main ref={mainScrollRef} id="main-content" className="kiosk-module-content">
                            {currentScreen === 'navigation' && (
                                <div className="kiosk-module-inner max-w-7xl mx-auto">
                                    <CampusMap2D />
                                </div>
                            )}
                            {currentScreen === 'ai' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <AIChatKiosk onNavigateToMap={() => navigateTo('navigation')} />
                                </div>
                            )}
                            {currentScreen === 'faculty' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <FacultyFinderModule onNavigateToMap={() => navigateTo('navigation')} />
                                </div>
                            )}
                            {currentScreen === 'bus' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <BusManagementModule />
                                </div>
                            )}
                            {currentScreen === 'hostel' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <HostelModule />
                                </div>
                            )}
                            {currentScreen === 'admissions' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <AdmissionsModule />
                                </div>
                            )}
                            {currentScreen === 'events' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <EventsModule onNavigateToMap={() => navigateTo('navigation')} />
                                </div>
                            )}
                            {currentScreen === 'guide' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <StudentParentGuideModule onNavigate={navigateTo} />
                                </div>
                            )}
                            {currentScreen === 'about' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <AboutModule onSelectTab={navigateTo} />
                                </div>
                            )}
                            {currentScreen === 'analytics' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <AnalyticsDashboard />
                                </div>
                            )}
                            {currentScreen === 'admin' && (
                                <div className="kiosk-module-inner max-w-6xl mx-auto">
                                    <AdminDashboard />
                                </div>
                            )}
                        </main>

                        <BackToTop containerRef={mainScrollRef} />
                    </motion.div>
                )}
            </AnimatePresence>

            <QRHandoffModal />
            <EmergencySOSModal
                isOpen={isEmergencyModalOpen}
                onClose={() => setEmergencyModalOpen(false)}
                onNavigateToMap={() => navigateTo('navigation')}
            />
            <IdlePromptModal
                isOpen={isPromptOpen}
                secondsRemaining={secondsRemaining}
                onContinue={confirmStillHere}
                onResetNow={resetNow}
            />
        </div>
    );
};

export const App: React.FC = () => {
    return (
        <MotionConfig reducedMotion="user">
            <LanguageProvider>
                <ToastProvider>
                    <VoiceProvider>
                        <NavigationProvider>
                            <AuthProvider>
                                <KioskShell />
                            </AuthProvider>
                        </NavigationProvider>
                    </VoiceProvider>
                </ToastProvider>
            </LanguageProvider>
        </MotionConfig>
    );
};

export default App;
