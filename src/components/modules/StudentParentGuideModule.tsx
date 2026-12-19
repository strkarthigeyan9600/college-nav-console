import React, { useState } from 'react';
import {
    LifeBuoy,
    Building,
    ShieldCheck,
    PhoneCall,
    MapPin,
    Navigation,
    ChevronDown,
    ChevronUp,
    HelpCircle,
    Bus,
    BedDouble,
    GraduationCap,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import type { KioskScreen } from '../kiosk/KioskHome';
import { PageHeading, StatusBadge } from '../common/UIPrimitives';

const HELP_FAQS = [
    {
        q: 'How do visitors or parents get a guest pass?',
        a: 'Present a valid government photo ID at the Main Gate Security Kiosk to receive a visitor pass.',
    },
    {
        q: 'Where can I collect hall tickets or transcripts?',
        a: 'Visit the Administrative Reception in Rajendra Naidu Block (R.J. Block) and ask for the Examination Cell.',
    },
    {
        q: 'Where is medical or student welfare assistance located?',
        a: 'The Campus Health Centre is located near the Main Gate avenue. Room 104 offers student welfare and counseling support.',
    },
];

export const StudentParentGuideModule: React.FC<{ onNavigate?: (screen: KioskScreen) => void }> = ({
    onNavigate,
}) => {
    const { setTargetDestination } = useNavigation();
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const openBuilding = (buildingId: string) => {
        setTargetDestination(buildingId);
        onNavigate?.('navigation');
    };

    return (
        <div className="space-y-6">
            <PageHeading
                icon={LifeBuoy}
                title="Help Desk & Visitor Guide"
                subtitle="Key administrative offices, campus safety info, quick directions, and emergency assistance."
                actions={<StatusBadge variant="mint">Main Gate &amp; RJ Block</StatusBadge>}
            />

            {/* Offices & Safety Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="rmk-card p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-sage)]">
                        <div className="w-10 h-10 rounded-[10px] bg-[var(--brand-mint)] border border-[var(--border-sage)] text-[var(--brand-forest)] flex items-center justify-center shrink-0">
                            <Building className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h2 className="rmk-heading-section m-0">Administrative Offices</h2>
                    </div>

                    <div className="space-y-3">
                        <div className="rmk-card-muted p-4 space-y-1">
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0">
                                Principal / Director Office
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 leading-relaxed">
                                Rajendra Naidu Block &middot; Room RJ-101, 1st Floor. Confirm visiting hours at reception.
                            </p>
                        </div>
                        <div className="rmk-card-muted p-4 space-y-1">
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0">
                                Accounts &amp; Fee Counter
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 leading-relaxed">
                                Rajendra Naidu Block &middot; Ask the reception desk for the current accounts counter.
                            </p>
                        </div>
                        <div className="rmk-card-muted p-4 space-y-1">
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0">
                                Examination Cell
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 leading-relaxed">
                                For hall tickets and transcripts, ask at the administrative reception for the Examination Cell.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => openBuilding('b-rj')}
                        className="rmk-btn-primary w-full"
                    >
                        <Navigation className="w-4 h-4" aria-hidden="true" />
                        <span>Directions to R.J. Block</span>
                    </button>
                </section>

                <section className="rmk-card p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-sage)]">
                        <div className="w-10 h-10 rounded-[10px] bg-[#EBF2F8] border border-[#C8D9EA] text-[var(--accent-blue)] flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h2 className="rmk-heading-section m-0">Safety &amp; Visitor Info</h2>
                    </div>

                    <div className="space-y-3">
                        <div className="rmk-card-muted p-4 space-y-1">
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0">
                                Parent Guest Pass
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 leading-relaxed">
                                Parents and visitors must present a valid government photo ID at the Main Gate Security Kiosk.
                            </p>
                        </div>
                        <div className="rmk-card-muted p-4 space-y-1">
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0">
                                Student Welfare &amp; Counseling
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 leading-relaxed">
                                Campus Health Centre, Room 104 &middot; Mental health and academic guidance support.
                            </p>
                        </div>
                        <a
                            href="tel:112"
                            className="flex items-center justify-between p-4 rounded-[12px] bg-[#FDECEC] hover:bg-[#FBD8D8] border border-[#F5C2C2] text-[#7A1010] no-underline transition-colors"
                        >
                            <div>
                                <strong className="block text-[16px] font-bold">Emergency Helpline: 112</strong>
                                <span className="text-[13px] font-medium">Opens your phone dialler (India ERSS)</span>
                            </div>
                            <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
                        </a>
                    </div>

                    <button
                        type="button"
                        onClick={() => openBuilding('b-health')}
                        className="rmk-btn-secondary w-full"
                    >
                        <MapPin className="w-4 h-4" aria-hidden="true" />
                        <span>Directions to Health Centre</span>
                    </button>
                </section>
            </div>

            {/* Quick Assistance Shortcuts */}
            <section className="rmk-card p-6 space-y-4">
                <h2 className="rmk-heading-section m-0">Quick Assistance Shortcuts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                        type="button"
                        onClick={() => onNavigate?.('bus')}
                        className="rmk-card-muted hover:bg-[var(--brand-mint)] hover:border-[var(--brand-accent)] p-4 flex items-center gap-3 text-left transition-colors"
                    >
                        <Bus className="w-5 h-5 text-[#8A5300] shrink-0" aria-hidden="true" />
                        <div>
                            <strong className="block text-[15px] text-[var(--text-primary)]">Transport Help</strong>
                            <span className="text-[13px] text-[var(--text-secondary)]">View sample bus routes</span>
                        </div>
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate?.('hostel')}
                        className="rmk-card-muted hover:bg-[var(--brand-mint)] hover:border-[var(--brand-accent)] p-4 flex items-center gap-3 text-left transition-colors"
                    >
                        <BedDouble className="w-5 h-5 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                        <div>
                            <strong className="block text-[15px] text-[var(--text-primary)]">Hostel Wardens</strong>
                            <span className="text-[13px] text-[var(--text-secondary)]">Contacts &amp; mess menus</span>
                        </div>
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate?.('admissions')}
                        className="rmk-card-muted hover:bg-[var(--brand-mint)] hover:border-[var(--brand-accent)] p-4 flex items-center gap-3 text-left transition-colors"
                    >
                        <GraduationCap className="w-5 h-5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                        <div>
                            <strong className="block text-[15px] text-[var(--text-primary)]">Admissions Desk</strong>
                            <span className="text-[13px] text-[var(--text-secondary)]">Programmes &amp; checklist</span>
                        </div>
                    </button>
                </div>
            </section>

            {/* Help FAQ */}
            <section className="rmk-card p-6 space-y-4">
                <h2 className="rmk-heading-section m-0 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[var(--brand-accent)]" aria-hidden="true" />
                    <span>Common Visitor Questions</span>
                </h2>
                <div className="space-y-2.5">
                    {HELP_FAQS.map((faq, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                            <div
                                key={idx}
                                className="rounded-[12px] border border-[var(--border-sage)] overflow-hidden bg-[var(--bg-canvas)]"
                            >
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                                    className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left text-[15px] font-bold text-[var(--text-primary)] hover:bg-[var(--brand-mint)] transition-colors"
                                >
                                    <span>{faq.q}</span>
                                    {isOpen ? (
                                        <ChevronUp className="w-5 h-5 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                    )}
                                </button>
                                {isOpen && (
                                    <div className="px-4 pb-4 pt-1 text-[15px] text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-surface)] border-t border-[var(--border-sage)]">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};
