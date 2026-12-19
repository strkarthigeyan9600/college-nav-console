import React, { useState } from 'react';
import { ADMISSION_COURSES } from '../../data/mockData';
import { GraduationCap, CheckSquare, Award, Sparkles, ChevronDown, ChevronUp, FileCheck2, HelpCircle } from 'lucide-react';
import { PageHeading, StatusBadge } from '../common/UIPrimitives';

const DOCUMENTS_CHECKLIST = [
    '10th & 12th Official Mark Sheets',
    'Entrance Exam Rank Card / TNEA Allotment Order',
    'Transfer Certificate & Community Certificate',
    'Government Photo ID (Aadhaar / Passport)',
];

const ADMISSION_STEPS = [
    {
        step: 'Step 1',
        title: 'Counseling Registration',
        desc: 'Apply through TNEA Single Window Counseling or RMK Management Quota.',
    },
    {
        step: 'Step 2',
        title: 'Certificate Verification',
        desc: 'Submit original certificates at Rajendra Naidu Block (RJ Block).',
    },
    {
        step: 'Step 3',
        title: 'Hostel & Transport Allotment',
        desc: 'Register for bus routes and hostel room preferences at the admissions desk.',
    },
];

const ADMISSION_FAQS = [
    {
        q: 'Where is the Admissions Office located on campus?',
        a: 'Visit Rajendra Naidu Block (R.J. Block), Room RJ-102, right along the main avenue from the Main Gate.',
    },
    {
        q: 'Are merit scholarships and fee waivers available?',
        a: 'Merit Scholarships and First Graduate waivers are mentioned in the campus guide. Confirm current eligibility and deadlines directly at Administrative Tower Room RJ-102.',
    },
    {
        q: 'Can students opt for hostel and college bus transport during admission?',
        a: 'Yes. Once certificates are verified, you can enquire about available hostel blocks and shuttle routes at the allotment desk.',
    },
];

export const AdmissionsModule: React.FC = () => {
    const [selectedCourseId, setSelectedCourseId] = useState(ADMISSION_COURSES[0].id);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const course = ADMISSION_COURSES.find(c => c.id === selectedCourseId) || ADMISSION_COURSES[0];

    return (
        <div className="space-y-6">
            <PageHeading
                icon={GraduationCap}
                title="Admissions & Academic Programs"
                subtitle="Explore degree programmes, eligibility criteria, required documents, and step-by-step admissions guidance."
                actions={
                    <div className="w-full sm:w-auto min-w-[260px]">
                        <label htmlFor="course-selector" className="sr-only">
                            Choose a degree programme
                        </label>
                        <select
                            id="course-selector"
                            aria-label="Choose a degree programme"
                            value={selectedCourseId}
                            onChange={e => setSelectedCourseId(e.target.value)}
                            className="rmk-select w-full px-4 font-semibold"
                        >
                            {ADMISSION_COURSES.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.degree} — {c.branch}
                                </option>
                            ))}
                        </select>
                    </div>
                }
            />

            {/* Quick Course Pills */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Degree programs">
                {ADMISSION_COURSES.map(c => {
                    const active = c.id === selectedCourseId;
                    return (
                        <button
                            key={c.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSelectedCourseId(c.id)}
                            className={`min-h-[44px] px-4 rounded-[12px] border text-[14px] font-semibold transition-all ${
                                active
                                    ? 'bg-[var(--brand-forest)] border-[var(--brand-forest)] text-white shadow-[0_2px_8px_rgba(18,33,22,0.12)]'
                                    : 'bg-[var(--bg-surface)] border-[var(--border-sage)] text-[var(--brand-forest)] hover:bg-[var(--brand-mint)]'
                            }`}
                        >
                            {c.degree} {c.id.replace('c-', '').toUpperCase()}
                        </button>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Course Overview & Checklist */}
                <section className="lg:col-span-2 rmk-card p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <StatusBadge variant="gold">{course.degree} Programme</StatusBadge>
                        <div className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-[var(--text-secondary)]">
                            <StatusBadge variant="blue-soft">Duration: {course.durationYears} Years</StatusBadge>
                            <StatusBadge variant="mint" className="tabular-nums">
                                Approved Intake: {course.intakeCapacity} Seats
                            </StatusBadge>
                        </div>
                    </div>

                    <div>
                        <h2 className="rmk-heading-page m-0 !text-[26px] text-[var(--text-primary)]">
                            {course.branch}
                        </h2>
                        <div className="mt-4 rmk-card-mint p-4">
                            <span className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--brand-forest)] mb-1">
                                Eligibility Criteria
                            </span>
                            <p className="text-[15px] text-[var(--text-primary)] leading-relaxed m-0">
                                {course.eligibility}
                            </p>
                        </div>
                    </div>

                    {/* Documents Checklist */}
                    <div className="pt-4 border-t border-[var(--border-sage)] space-y-3">
                        <h3 className="text-[15px] font-bold text-[var(--brand-forest)] uppercase tracking-[0.06em] flex items-center gap-2 m-0">
                            <FileCheck2 className="w-5 h-5 text-[var(--brand-accent)]" aria-hidden="true" />
                            <span>Required Documents Checklist</span>
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
                            {DOCUMENTS_CHECKLIST.map((doc, idx) => (
                                <li
                                    key={idx}
                                    className="rmk-card-muted p-3.5 flex items-center gap-3 text-[15px] text-[var(--text-primary)] font-medium"
                                >
                                    <CheckSquare className="w-5 h-5 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                                    <span>
                                        {idx + 1}. {doc}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Step-by-Step Process & Scholarship Info */}
                <section className="rmk-card p-6 space-y-4">
                    <h2 className="rmk-heading-section m-0 flex items-center gap-2 pb-3 border-b border-[var(--border-sage)]">
                        <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" aria-hidden="true" />
                        <span>Admission Process</span>
                    </h2>

                    <ol className="space-y-3 list-none p-0 m-0">
                        {ADMISSION_STEPS.map(item => (
                            <li key={item.step} className="rmk-card-muted p-4 space-y-1">
                                <span className="rmk-badge rmk-badge-gold text-[12px] py-1 px-2.5">
                                    {item.step}
                                </span>
                                <h3 className="text-[16px] font-bold text-[var(--text-primary)] m-0 pt-1">
                                    {item.title}
                                </h3>
                                <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed m-0">
                                    {item.desc}
                                </p>
                            </li>
                        ))}
                    </ol>

                    <div className="p-4 rounded-[12px] bg-[#FDF4E3] border border-[#F0D29C] text-[#6F4300] space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-[14px]">
                            <Award className="w-5 h-5 text-[#8A5300] shrink-0" aria-hidden="true" />
                            <span>Scholarships &amp; Waivers</span>
                        </div>
                        <p className="text-[14px] leading-relaxed m-0">
                            Merit Scholarships and First Graduate waivers are available. Visit Administrative Tower Room RJ-102 for official fee structures and deadlines.
                        </p>
                    </div>
                </section>
            </div>

            {/* FAQ Accordion */}
            <section className="rmk-card p-6 space-y-4">
                <h2 className="rmk-heading-section m-0 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[var(--accent-blue)]" aria-hidden="true" />
                    <span>Frequently Asked Questions</span>
                </h2>
                <div className="space-y-2.5">
                    {ADMISSION_FAQS.map((faq, idx) => {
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
