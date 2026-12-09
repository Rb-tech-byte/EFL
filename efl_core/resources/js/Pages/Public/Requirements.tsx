import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Requirements() {
    const categories = [
        {
            title: 'Undergraduate Degrees (Bachelors)',
            badge: 'BSc / BA / BEng',
            code: '01',
            requirements: [
                'High School Diploma, A-Levels, IB Diploma, WAEC, KCSE, NECTA, or equivalent high school certification.',
                'Minimum Grade / GPA equivalent to 2.5–3.0 / 4.0 or Division II / Grade B.',
                'Official High School Academic Transcripts (Certified copies).',
                'Valid International Passport (Minimum 6 months validity).',
                'Statement of Purpose (1-page explaining academic interest).'
            ]
        },
        {
            title: 'Postgraduate Programs (Masters)',
            badge: 'MSc / MBA / MA / MEng',
            code: '02',
            requirements: [
                "Recognized Bachelor's Degree (Honours or equivalent) in a relevant discipline.",
                'Minimum GPA of 2.75 / 4.0 or Second Class Honours (Upper/Lower Division).',
                'Complete University Academic Transcripts & Degree Certificate.',
                'Two Academic or Professional Reference Letters.',
                'Curriculum Vitae (CV) / Resume showcasing relevant work or research experience.'
            ]
        },
        {
            title: 'Doctoral Degrees (PhDs & Research)',
            badge: 'PhD / DPhil / Doctorate',
            code: '03',
            requirements: [
                "Master's Degree with Merit or Distinction from an accredited institution.",
                'Comprehensive Research Proposal (3,000–5,000 words outlining methodology & scope).',
                'Academic Publications or Master’s Thesis Summary.',
                'Faculty Advisor / Supervisor Alignment & Recommendation Letters.',
                'Interview with Departmental Admissions Board.'
            ]
        },
        {
            title: 'English Language Proficiency Tests',
            badge: 'IELTS / TOEFL / Duolingo / MOI',
            code: '04',
            requirements: [
                'IELTS Academic: Overall 6.0–6.5 (No sub-band below 5.5).',
                'TOEFL iBT: 80–90 minimum score.',
                'Duolingo English Test: 105–120 score accepted by most partner universities.',
                'Medium of Instruction (MOI) English exemption letter available for students who completed previous studies in English.'
            ]
        }
    ];

    return (
        <PublicLayout>
            <Head title="Admission Requirements - Academic & Language Criteria" />

            <div className="bg-slate-900 text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#006828]/40 via-slate-900 to-slate-950"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 font-black text-xs uppercase tracking-widest border border-teal-500/30 inline-block mb-4">
                        Admission Standards
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Admission Requirements
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Clear academic criteria and documentation checklists for undergraduate, postgraduate, doctoral, and language proficiency admissions.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {categories.map((cat, idx) => (
                        <div key={idx} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col justify-between hover:shadow-2xl transition-all">
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-xs font-black tracking-wider px-3 py-1.5 bg-primary-50 text-primary-700 rounded-xl border border-primary-100">
                                        {cat.code}
                                    </span>
                                    <span className="px-3.5 py-1 bg-primary-50 text-primary-700 font-black text-xs uppercase tracking-wider rounded-full border border-primary-100">
                                        {cat.badge}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-6">
                                    {cat.title}
                                </h3>
                                <ul className="space-y-3.5 text-sm text-slate-600 font-medium">
                                    {cat.requirements.map((req, rIdx) => (
                                        <li key={rIdx} className="flex items-start gap-3">
                                            <span className="text-emerald-500 font-bold text-base mt-0.5">✓</span>
                                            <span className="leading-relaxed">{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-xs text-slate-400 font-bold">Eligibility evaluation available</span>
                                <Link href="/appointments" className="text-xs font-black uppercase tracking-wider text-primary-600 hover:text-primary-800 transition">
                                    Check My Eligibility →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
