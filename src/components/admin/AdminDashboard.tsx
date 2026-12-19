import React, { useMemo, useState } from 'react';
import { BUILDINGS, FACULTY_LIST, CAMPUS_EVENTS, BUS_ROUTES, HOSTELS, ADMISSION_COURSES } from '../../data/mockData';
import { KNOWLEDGE_CORPUS } from '../../services/ragEngine';
import { useToast } from '../../context/ToastContext';
import { Database, Download, SearchX } from 'lucide-react';
import { EmptyState, PageHeading, SearchInput, StatusBadge } from '../common/UIPrimitives';

const datasets = {
    buildings: BUILDINGS,
    faculty: FACULTY_LIST,
    events: CAMPUS_EVENTS,
    transport: BUS_ROUTES,
    hostels: HOSTELS,
    admissions: ADMISSION_COURSES,
    knowledge: KNOWLEDGE_CORPUS,
};

type Dataset = keyof typeof datasets;

export const AdminDashboard: React.FC = () => {
    const { showToast } = useToast();
    const [active, setActive] = useState<Dataset>('buildings');
    const [query, setQuery] = useState('');

    const exportData = () => {
        try {
            const url = URL.createObjectURL(
                new Blob([JSON.stringify(datasets, null, 2)], { type: 'application/json' })
            );
            const link = document.createElement('a');
            link.href = url;
            link.download = 'rmk-campus-data.json';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToast('Campus data exported (rmk-campus-data.json)', 'success');
        } catch {
            showToast('Could not export data. Please try again.', 'error');
        }
    };

    const records = datasets[active] as unknown as Record<string, unknown>[];
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return records;
        return records.filter(record => JSON.stringify(record).toLowerCase().includes(q));
    }, [records, query]);

    return (
        <div className="space-y-6">
            <PageHeading
                icon={Database}
                title="Campus Data Review"
                subtitle="Inspect local dataset records included in this kiosk presentation and export JSON for handover."
                actions={
                    <button type="button" className="rmk-btn-primary" onClick={exportData}>
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>Export JSON</span>
                    </button>
                }
            />

            <div className="p-4 rounded-[12px] bg-[#FDF4E3] border border-[#F0D29C] text-[#6F4300] text-[14px] font-medium">
                These are local sample records. This review screen does not provide authenticated administrative access or modify college backend systems.
            </div>

            {/* Dataset Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select dataset">
                {(Object.keys(datasets) as Dataset[]).map(key => {
                    const isActive = active === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                                setActive(key);
                                setQuery('');
                            }}
                            className={`min-h-[44px] px-4 rounded-[12px] border text-[14px] font-semibold capitalize transition-all ${
                                isActive
                                    ? 'bg-[var(--brand-forest)] border-[var(--brand-forest)] text-white'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-sage)] text-[var(--brand-forest)] hover:bg-[var(--brand-mint)]'
                            }`}
                        >
                            {key} ({datasets[key].length})
                        </button>
                    );
                })}
            </div>

            {/* Search & Count */}
            <div className="rmk-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={`Search ${active} records...`}
                    ariaLabel="Search campus records"
                    className="flex-1"
                />
                <StatusBadge variant="mint" className="tabular-nums justify-center">
                    {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
                </StatusBadge>
            </div>

            {/* Records Grid */}
            {filtered.length === 0 ? (
                <EmptyState
                    icon={SearchX}
                    title="No matching records"
                    description="Try another search term or switch dataset tabs."
                    actionLabel="Clear Search"
                    onAction={() => setQuery('')}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filtered.map(record => (
                        <article key={String(record.id)} className="rmk-card p-5 space-y-3">
                            <h2 className="rmk-heading-card m-0 text-[18px]">
                                {String(record.name || record.title || record.routeName || record.branch || record.id)}
                            </h2>
                            <dl className="m-0 space-y-2">
                                {Object.entries(record)
                                    .filter(
                                        ([key, value]) =>
                                            key !== 'id' &&
                                            typeof value !== 'object' &&
                                            !['name', 'title', 'routeName', 'branch', 'photoUrl'].includes(key)
                                    )
                                    .map(([key, value]) => (
                                        <div key={key} className="rmk-card-muted px-3 py-2 text-[13px]">
                                            <dt className="text-[var(--text-secondary)] font-bold capitalize">
                                                {key.replace(/([A-Z])/g, ' $1')}
                                            </dt>
                                            <dd className="text-[var(--text-primary)] m-0 mt-0.5 break-words font-medium">
                                                {String(value)}
                                            </dd>
                                        </div>
                                    ))}
                            </dl>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};
