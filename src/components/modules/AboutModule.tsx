import React from 'react';
import { GraduationCap, Compass, Building2, ArrowUpRight, MapPin, BookOpen, ShieldCheck } from 'lucide-react';
import { BUILDINGS, ADMISSION_COURSES } from '../../data/mockData';
import type { KioskScreen } from '../kiosk/KioskHome';
import { StatusBadge } from '../common/UIPrimitives';

export const AboutModule: React.FC<{ onSelectTab: (tab: KioskScreen) => void }> = ({ onSelectTab }) => {
    const academicCount = BUILDINGS.filter(b => b.category === 'academic').length;
    const labCount = BUILDINGS.filter(b => b.category === 'labs').length;

    const highlights = [
        {
            title: 'Your Academic Journey',
            copy: 'Explore engineering programmes, course information and the admissions process. Find the right place to ask your questions.',
            tab: 'admissions' as KioskScreen,
            icon: GraduationCap,
            action: 'Explore Admissions',
            accent: 'mint' as const,
        },
        {
            title: 'Life Beyond the Classroom',
            copy: 'Get to know campus facilities, residential life, dining and transport. Find everyday essentials in one place.',
            tab: 'hostel' as KioskScreen,
            icon: Building2,
            action: 'Explore Hostels',
            accent: 'gold' as const,
        },
        {
            title: 'A Warm Welcome',
            copy: 'Visiting with family or arriving for the first time? Find administrative offices and practical guidance for your visit.',
            tab: 'guide' as KioskScreen,
            icon: Compass,
            action: 'Open Help Desk',
            accent: 'blue' as const,
        },
    ];

    const keyFacilities = BUILDINGS.filter(b =>
        ['b-rj', 'b-sn', 'b-new', 'b-aud', 'b-sports', 'b-health'].includes(b.id)
    );

    return (
        <div className="space-y-6">
            {/* Hero Section */}
            <section className="rmk-card overflow-hidden grid grid-cols-1 lg:grid-cols-2">
                <div className="p-7 sm:p-9 flex flex-col justify-center">
                    <StatusBadge variant="mint" className="w-fit mb-4">
                        WELCOME TO R.M.K.
                    </StatusBadge>
                    <h1 className="rmk-heading-page m-0 text-[30px] sm:text-[36px] leading-[1.15]">
                        A place to learn.<br />A community to belong to.
                    </h1>
                    <p className="text-[16px] text-[var(--text-secondary)] leading-relaxed mt-4 mb-6">
                        Explore R.M.K. Engineering College in Kavaraipettai, Tamil Nadu. This campus companion brings together destinations, departments, transport schedules, and visitor guidance to help you navigate with ease.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            className="rmk-btn-primary"
                            onClick={() => onSelectTab('navigation')}
                        >
                            <MapPin className="w-4 h-4" aria-hidden="true" />
                            <span>Discover the Campus</span>
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="rmk-btn-secondary"
                            onClick={() => onSelectTab('events')}
                        >
                            <span>View Events</span>
                        </button>
                    </div>
                </div>
                <div className="relative min-h-[240px] lg:min-h-[340px] bg-[var(--brand-mint)]">
                    <img
                        src="/assets/rmk_photo_2.png"
                        alt="R.M.K. Engineering College campus view"
                        className="w-full h-full object-cover"
                    />
                </div>
            </section>

            {/* Campus Snapshot Stats from Real Data */}
            <section aria-label="Campus snapshot" className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Mapped Locations', value: BUILDINGS.length, icon: MapPin },
                    { label: 'Academic Blocks', value: academicCount, icon: BookOpen },
                    { label: 'Research Lab Blocks', value: labCount, icon: ShieldCheck },
                    { label: 'Featured Programmes', value: ADMISSION_COURSES.length, icon: GraduationCap },
                ].map(stat => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="rmk-card p-5 flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-[12px] bg-[var(--brand-mint)] border border-[var(--border-sage)] text-[var(--brand-forest)] flex items-center justify-center shrink-0">
                                <Icon className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div>
                                <strong className="block text-[24px] font-bold text-[var(--brand-forest)] leading-none tabular-nums font-display">
                                    {stat.value}
                                </strong>
                                <span className="block text-[13px] text-[var(--text-secondary)] font-medium mt-1">
                                    {stat.label}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Three Highlight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {highlights.map(({ title, copy, tab, icon: Icon, action, accent }) => {
                    const iconStyle =
                        accent === 'gold'
                            ? 'bg-[#FDF4E3] text-[#8A5300] border-[#F0D29C]'
                            : accent === 'blue'
                                ? 'bg-[#EBF2F8] text-[#245280] border-[#C8D9EA]'
                                : 'bg-[var(--brand-mint)] text-[var(--brand-forest)] border-[var(--border-sage)]';

                    return (
                        <article key={tab} className="rmk-card rmk-card-interactive p-6 flex flex-col justify-between h-full">
                            <div>
                                <div className={`w-12 h-12 rounded-[12px] border flex items-center justify-center mb-4 ${iconStyle}`}>
                                    <Icon className="w-6 h-6" aria-hidden="true" />
                                </div>
                                <h2 className="rmk-heading-card m-0 text-[20px]">{title}</h2>
                                <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed mt-2.5 mb-0">
                                    {copy}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => onSelectTab(tab)}
                                className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-bold text-[var(--brand-forest)] hover:text-[var(--brand-accent)] transition-colors min-h-[44px] w-fit"
                            >
                                <span>{action}</span>
                                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </article>
                    );
                })}
            </div>

            {/* Key Campus Infrastructure */}
            <section className="rmk-card p-6 space-y-4">
                <h2 className="rmk-heading-section m-0">Key Campus Infrastructure</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {keyFacilities.map(b => (
                        <div key={b.id} className="rmk-card-muted p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rmk-badge rmk-badge-gold text-[11px] px-2 py-0.5">{b.code}</span>
                                {b.operatingHours && (
                                    <span className="text-[12px] text-[var(--text-secondary)] font-medium">
                                        {b.operatingHours}
                                    </span>
                                )}
                            </div>
                            <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0 pt-1">
                                {b.shortName || b.name}
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] leading-snug m-0">
                                {b.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};
