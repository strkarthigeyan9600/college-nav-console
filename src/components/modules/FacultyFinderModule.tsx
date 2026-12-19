import React, { useMemo, useState } from 'react';
import { FACULTY_MEMBERS } from '../../data/mockData';
import { useNavigation } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { Faculty } from '../../types';
import { MapPin, Mail, Clock, GraduationCap, Navigation, Copy, Phone, UserX } from 'lucide-react';
import { EmptyState, PageHeading, SearchInput, StatusBadge } from '../common/UIPrimitives';

export const FacultyFinderModule: React.FC<{ onNavigateToMap: () => void }> = ({ onNavigateToMap }) => {
    const { setTargetDestination } = useNavigation();
    const { showToast } = useToast();
    const [search, setSearch] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');

    const departments = useMemo(
        () => ['All', ...Array.from(new Set(FACULTY_MEMBERS.map(f => f.department)))],
        []
    );

    const filteredFaculty = useMemo(() => {
        const q = search.trim().toLowerCase();
        return FACULTY_MEMBERS.filter((fac: Faculty) => {
            const matchesDept = selectedDept === 'All' || fac.department === selectedDept;
            if (!matchesDept) return false;
            if (!q) return true;
            return (
                fac.name.toLowerCase().includes(q) ||
                fac.department.toLowerCase().includes(q) ||
                fac.designation.toLowerCase().includes(q) ||
                fac.title.toLowerCase().includes(q) ||
                fac.researchArea.toLowerCase().includes(q) ||
                fac.cabinNumber.toLowerCase().includes(q) ||
                fac.buildingName.toLowerCase().includes(q)
            );
        });
    }, [search, selectedDept]);

    const handleNavigateToFaculty = (fac: Faculty) => {
        setTargetDestination(fac.buildingId);
        onNavigateToMap();
    };

    const handleCopyEmail = async (email: string, name: string) => {
        try {
            await navigator.clipboard.writeText(email);
            showToast(`Copied email for ${name}`, 'success');
        } catch {
            showToast('Could not copy automatically. Email: ' + email, 'warning', 5000);
        }
    };

    const resetFilters = () => {
        setSearch('');
        setSelectedDept('All');
    };

    const getInitials = (name: string) =>
        name
            .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(n => n[0])
            .join('')
            .toUpperCase();

    return (
        <div className="space-y-6">
            <PageHeading
                icon={GraduationCap}
                title="Find Faculty & Departments"
                subtitle="Search professor cabins, office hours, departments, and research specializations"
                actions={
                    <StatusBadge variant="mint" className="tabular-nums">
                        {filteredFaculty.length} {filteredFaculty.length === 1 ? 'member' : 'members'} found
                    </StatusBadge>
                }
            />

            {/* Filter Toolbar Card */}
            <section aria-label="Faculty filters" className="rmk-card p-5 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <div className="md:w-72 shrink-0">
                    <label htmlFor="faculty-dept-select" className="sr-only">
                        Filter by department
                    </label>
                    <select
                        id="faculty-dept-select"
                        aria-label="Filter by department"
                        value={selectedDept}
                        onChange={e => setSelectedDept(e.target.value)}
                        className="rmk-select w-full px-4 font-semibold"
                    >
                        {departments.map(d => (
                            <option key={d} value={d}>
                                {d === 'All' ? 'All Departments' : d}
                            </option>
                        ))}
                    </select>
                </div>

                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search name, designation, department, cabin, or research area..."
                    ariaLabel="Search faculty"
                    className="flex-1"
                />

                {(search || selectedDept !== 'All') && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="rmk-btn-secondary shrink-0"
                    >
                        Reset Filters
                    </button>
                )}
            </section>

            {/* Empty State */}
            {filteredFaculty.length === 0 ? (
                <EmptyState
                    icon={UserX}
                    title="No matching faculty found"
                    description="Try searching by another name, designation, or cabin number, or clear your department filter."
                    actionLabel="Reset Filters"
                    onAction={resetFilters}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredFaculty.map((fac: Faculty) => (
                        <article
                            key={fac.id}
                            className="rmk-card rmk-card-interactive p-6 flex flex-col justify-between h-full"
                        >
                            <div>
                                <div className="flex items-start gap-4">
                                    <div
                                        aria-hidden="true"
                                        className="w-16 h-16 rounded-[12px] bg-[var(--brand-mint)] border border-[var(--border-sage)] flex items-center justify-center text-[22px] font-bold text-[var(--brand-forest)] shrink-0 font-display"
                                    >
                                        {getInitials(fac.name)}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h2 className="rmk-heading-card m-0 text-[19px] text-[var(--text-primary)]">
                                            {fac.name}
                                        </h2>
                                        <p className="text-[14px] font-semibold text-[var(--brand-accent)] m-0 mt-1">
                                            {fac.designation}
                                        </p>
                                        <p className="text-[14px] text-[var(--text-secondary)] m-0 mt-0.5">
                                            {fac.department}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 space-y-2.5 text-[15px]">
                                    <div className="rmk-card-muted flex items-start gap-3 px-3.5 py-2.5">
                                        <MapPin className="w-4 h-4 text-[var(--brand-forest)] shrink-0 mt-1" aria-hidden="true" />
                                        <span className="text-[var(--text-primary)]">
                                            <strong>Cabin:</strong> {fac.cabinNumber} &middot; {fac.buildingName}
                                        </span>
                                    </div>

                                    <div className="rmk-card-muted flex items-center gap-3 px-3.5 py-2.5">
                                        <Clock className="w-4 h-4 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                        <span className="text-[var(--text-primary)]">
                                            <strong>Office Hours:</strong> {fac.officeHours}
                                        </span>
                                    </div>

                                    <div className="rmk-card-muted flex items-center justify-between gap-2 px-3.5 py-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Mail className="w-4 h-4 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                            <span className="text-[var(--text-primary)] truncate">{fac.email}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyEmail(fac.email, fac.name)}
                                            aria-label={`Copy email address for ${fac.name}`}
                                            className="min-h-[40px] px-3 rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-sage)] text-[var(--brand-forest)] hover:bg-[var(--brand-mint)] hover:border-[var(--brand-accent)] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                                        >
                                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                            <span>Copy</span>
                                        </button>
                                    </div>

                                    {fac.phone && (
                                        <div className="rmk-card-muted flex items-center gap-3 px-3.5 py-2.5">
                                            <Phone className="w-4 h-4 text-[var(--brand-forest)] shrink-0" aria-hidden="true" />
                                            <a
                                                href={`tel:${fac.phone.replace(/\s+/g, '')}`}
                                                className="text-[var(--brand-forest)] font-semibold hover:underline"
                                            >
                                                {fac.phone}
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <p className="mt-4 text-[14px] text-[var(--text-secondary)] leading-relaxed m-0">
                                    <strong className="text-[var(--text-primary)]">Research Focus:</strong> {fac.researchArea}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleNavigateToFaculty(fac)}
                                className="rmk-btn-primary mt-5 w-full"
                            >
                                <Navigation className="w-4 h-4" aria-hidden="true" />
                                <span>Navigate to Cabin</span>
                            </button>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};
