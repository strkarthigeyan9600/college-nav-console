import React, { useState } from 'react';
import { HOSTELS } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';
import { BedDouble, Utensils, ShieldCheck, Phone, CheckCircle2, Copy, Users, Building2 } from 'lucide-react';
import { PageHeading, StatusBadge } from '../common/UIPrimitives';

export const HostelModule: React.FC = () => {
    const { showToast } = useToast();
    const [selectedHostelId, setSelectedHostelId] = useState(HOSTELS[0].id);

    const activeHostel = HOSTELS.find(h => h.id === selectedHostelId) || HOSTELS[0];

    const handleCopyContact = async (phone: string, warden: string) => {
        try {
            await navigator.clipboard.writeText(phone);
            showToast(`Copied contact for ${warden}`, 'success');
        } catch {
            showToast(`Warden contact: ${phone}`, 'info', 4500);
        }
    };

    return (
        <div className="space-y-6">
            {/* Hostel Header & Segmented Residence Toggle */}
            <PageHeading
                icon={BedDouble}
                title="Hostel Accommodation & Dining Mess"
                subtitle="Explore residential facilities, warden contacts, hostel guidelines, and sample weekly dining menus."
                actions={
                    <div
                        role="group"
                        aria-label="Select residence"
                        className="inline-flex items-center p-1.5 rounded-[12px] bg-[var(--brand-mint)] border border-[var(--border-sage)] gap-1.5"
                    >
                        {HOSTELS.map(h => {
                            const isActive = selectedHostelId === h.id;
                            return (
                                <button
                                    key={h.id}
                                    type="button"
                                    onClick={() => setSelectedHostelId(h.id)}
                                    aria-pressed={isActive}
                                    className={`min-h-[48px] px-5 rounded-[10px] text-[15px] font-bold transition-all whitespace-nowrap ${
                                        isActive
                                            ? 'bg-[var(--brand-forest)] text-white shadow-[0_2px_8px_rgba(18,33,22,0.16)]'
                                            : 'bg-transparent text-[var(--brand-forest)] hover:bg-white/70'
                                    }`}
                                >
                                    {h.type === 'Boys' ? 'Boys Residence' : 'Girls Residence'}
                                </button>
                            );
                        })}
                    </div>
                }
            />

            {/* Two-column layout preserving Screenshot 2 structure */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left Column: Hostel Overview */}
                <section className="rmk-card p-6 space-y-5">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <StatusBadge variant="blue-soft">{activeHostel.code}</StatusBadge>
                            <StatusBadge variant="mint">{activeHostel.type} Block</StatusBadge>
                        </div>
                        <h2 className="rmk-heading-section m-0 mt-2">{activeHostel.name}</h2>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-[15px] text-[var(--text-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                                <Users className="w-4 h-4 text-[var(--brand-accent)]" aria-hidden="true" />
                                <strong className="text-[var(--text-primary)] tabular-nums">{activeHostel.capacity}</strong> Residents
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 text-[var(--brand-accent)]" aria-hidden="true" />
                                Code: <strong className="text-[var(--text-primary)]">{activeHostel.code}</strong>
                            </span>
                        </div>
                    </div>

                    {/* Soft Mint Warden Contact Card */}
                    <div className="rmk-card-mint p-4 space-y-2.5">
                        <span className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--brand-forest)]">
                            Hostel Warden
                        </span>
                        <div>
                            <h3 className="text-[18px] font-bold text-[var(--text-primary)] m-0 font-display">
                                {activeHostel.wardenName}
                            </h3>
                            <p className="text-[14px] text-[var(--text-secondary)] m-0 mt-0.5">
                                Chief Warden &middot; {activeHostel.type} Residence
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-sage)]">
                            <a
                                href={`tel:${activeHostel.wardenContact.replace(/\s+/g, '')}`}
                                className="inline-flex items-center gap-2 text-[15px] font-bold text-[var(--brand-forest)] hover:underline tabular-nums"
                            >
                                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                                <span>{activeHostel.wardenContact}</span>
                            </a>
                            <button
                                type="button"
                                onClick={() => handleCopyContact(activeHostel.wardenContact, activeHostel.wardenName)}
                                aria-label={`Copy warden contact for ${activeHostel.wardenName}`}
                                className="min-h-[40px] px-3 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-sage)] text-[var(--brand-forest)] hover:border-[var(--brand-accent)] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy</span>
                            </button>
                        </div>
                    </div>

                    {/* Facilities Checklist */}
                    <div>
                        <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] m-0 mb-3">
                            Included Facilities
                        </h3>
                        <ul className="list-none p-0 m-0 space-y-2">
                            {activeHostel.facilities.map((fac, fIdx) => (
                                <li
                                    key={fIdx}
                                    className="rmk-card-muted px-3.5 py-2.5 flex items-center gap-3 text-[15px] text-[var(--text-primary)] font-medium"
                                >
                                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                    <span>{fac}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Guidelines */}
                    {activeHostel.rules && activeHostel.rules.length > 0 && (
                        <div>
                            <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] m-0 mb-3 flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[var(--accent-blue)]" aria-hidden="true" />
                                <span>Residential Guidelines</span>
                            </h3>
                            <ul className="list-disc pl-5 m-0 space-y-1.5 text-[14px] text-[var(--text-secondary)] leading-relaxed">
                                {activeHostel.rules.map((rule, rIdx) => (
                                    <li key={rIdx}>{rule}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>

                {/* Right Column: Weekly Dining Menu */}
                <section className="lg:col-span-2 rmk-card p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-sage)]">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-[12px] bg-[#FDF4E3] border border-[#F0D29C] text-[#8A5300] flex items-center justify-center shrink-0">
                                <Utensils className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 className="rmk-heading-section m-0">Weekly Dining Menu</h2>
                                <p className="text-[14px] text-[var(--text-secondary)] m-0 mt-0.5">
                                    {activeHostel.type} Mess &middot; {activeHostel.messSchedule.length} days listed
                                </p>
                            </div>
                        </div>
                        <StatusBadge variant="gold-soft">Sample Menu</StatusBadge>
                    </div>

                    <div className="space-y-4">
                        {activeHostel.messSchedule.map((dayMenu, dIdx) => {
                            const isEven = dIdx % 2 === 0;
                            return (
                                <div
                                    key={`${activeHostel.id}-${dayMenu.day}`}
                                    className="rounded-[12px] border border-[var(--border-sage)] bg-[var(--bg-surface)] overflow-hidden"
                                >
                                    <div
                                        className={`px-4 py-2.5 flex items-center justify-between border-b border-[var(--border-sage)] ${
                                            isEven ? 'bg-[#FDF4E3]' : 'bg-[#EBF2F8]'
                                        }`}
                                    >
                                        <span
                                            className={`text-[15px] font-bold uppercase tracking-[0.06em] font-display ${
                                                isEven ? 'text-[#8A5300]' : 'text-[var(--accent-blue)]'
                                            }`}
                                        >
                                            {dayMenu.day}
                                        </span>
                                        <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
                                            4 Meals
                                        </span>
                                    </div>

                                    <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                                        {[
                                            { label: 'Breakfast', value: dayMenu.breakfast },
                                            { label: 'Lunch', value: dayMenu.lunch },
                                            { label: 'Snacks', value: dayMenu.snacks },
                                            { label: 'Dinner', value: dayMenu.dinner },
                                        ].map(meal => (
                                            <div
                                                key={meal.label}
                                                className="rmk-card-muted p-3.5 flex flex-col gap-1"
                                            >
                                                <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--brand-forest)]">
                                                    {meal.label}
                                                </span>
                                                <span className="text-[14px] text-[var(--text-primary)] leading-snug">
                                                    {meal.value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <p className="text-[13px] text-[var(--text-secondary)] m-0">
                        Note: Sample menu shown for preview. Confirm daily meal schedule with the hostel mess office.
                    </p>
                </section>
            </div>
        </div>
    );
};
