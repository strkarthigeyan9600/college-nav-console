import React from 'react';
import { ANALYTICS_DATA } from '../../data/mockData';
import { BarChart3, Users, Mic, Clock, Globe } from 'lucide-react';
import { PageHeading, StatusBadge } from '../common/UIPrimitives';

export const AnalyticsDashboard: React.FC = () => {
    const maxCount = ANALYTICS_DATA.topSearchedBuildings[0]?.count || 1;

    return (
        <div className="space-y-6">
            <PageHeading
                icon={BarChart3}
                iconAccent="blue"
                title="Kiosk Usage Insights"
                subtitle="Sample kiosk usage statistics, top searched destinations, and language breakdown."
                actions={<StatusBadge variant="gold-soft">Sample Metrics</StatusBadge>}
            />

            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rmk-card p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-[10px] bg-[var(--brand-mint)] text-[var(--brand-forest)] flex items-center justify-center">
                            <Users className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <StatusBadge variant="mint">Today</StatusBadge>
                    </div>
                    <strong className="block text-[26px] font-bold text-[var(--text-primary)] tabular-nums font-display leading-none">
                        {ANALYTICS_DATA.totalVisitorsToday.toLocaleString()}
                    </strong>
                    <span className="block text-[14px] text-[var(--text-secondary)] mt-1.5 font-medium">
                        Total Kiosk Visitors
                    </span>
                </div>

                <div className="rmk-card p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-[10px] bg-[#FDF4E3] text-[#8A5300] flex items-center justify-center">
                            <Clock className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <StatusBadge variant="gold-soft">Avg Session</StatusBadge>
                    </div>
                    <strong className="block text-[26px] font-bold text-[var(--text-primary)] tabular-nums font-display leading-none">
                        {ANALYTICS_DATA.avgSessionDurationSeconds}s
                    </strong>
                    <span className="block text-[14px] text-[var(--text-secondary)] mt-1.5 font-medium">
                        Interaction Time
                    </span>
                </div>

                <div className="rmk-card p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-[10px] bg-[#EBF2F8] text-[var(--accent-blue)] flex items-center justify-center">
                            <Mic className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <StatusBadge variant="blue-soft">Voice</StatusBadge>
                    </div>
                    <strong className="block text-[26px] font-bold text-[var(--text-primary)] tabular-nums font-display leading-none">
                        {ANALYTICS_DATA.activeVoiceQueries}
                    </strong>
                    <span className="block text-[14px] text-[var(--text-secondary)] mt-1.5 font-medium">
                        Voice Queries
                    </span>
                </div>

                <div className="rmk-card p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-[10px] bg-[var(--brand-mint)] text-[var(--brand-forest)] flex items-center justify-center">
                            <Globe className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <StatusBadge variant="mint">10 Languages</StatusBadge>
                    </div>
                    <strong className="block text-[22px] font-bold text-[var(--text-primary)] font-display leading-tight">
                        65% EN / 28% TA
                    </strong>
                    <span className="block text-[14px] text-[var(--text-secondary)] mt-1.5 font-medium">
                        Language Spread
                    </span>
                </div>
            </div>

            {/* Visual Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="rmk-card p-6 space-y-4">
                    <h2 className="rmk-heading-section m-0">Most Searched Destinations</h2>
                    <div className="space-y-4">
                        {ANALYTICS_DATA.topSearchedBuildings.map((bldg, idx) => {
                            const pct = Math.round((bldg.count / maxCount) * 100);
                            return (
                                <div key={idx} className="space-y-1.5">
                                    <div className="flex justify-between gap-2 text-[14px]">
                                        <span className="font-semibold text-[var(--text-primary)]">{bldg.name}</span>
                                        <span className="font-bold text-[var(--brand-forest)] tabular-nums shrink-0">
                                            {bldg.count} searches
                                        </span>
                                    </div>
                                    <div className="w-full h-3 bg-[var(--bg-canvas)] border border-[var(--border-sage)] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[var(--brand-accent)] rounded-full transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rmk-card p-6 space-y-4">
                    <h2 className="rmk-heading-section m-0">Frequent Natural-Language FAQs</h2>
                    <div className="space-y-3">
                        {ANALYTICS_DATA.frequentFaqs.map((faq, idx) => (
                            <div
                                key={idx}
                                className="rmk-card-muted p-3.5 flex items-center justify-between gap-3 text-[14px]"
                            >
                                <span className="font-semibold text-[var(--text-primary)]">
                                    &ldquo;{faq.question}&rdquo;
                                </span>
                                <StatusBadge variant="blue-soft" className="tabular-nums shrink-0">
                                    {faq.count} queries
                                </StatusBadge>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};
