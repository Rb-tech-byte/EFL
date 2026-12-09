import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Deadlines() {
    const intakes = [
        {
            season: 'Fall Intake (September / October)',
            badge: 'Primary Academic Intake',
            color: 'border-amber-500 bg-amber-500/10 text-amber-400',
            deadlines: [
                { label: 'Scholarship & Early Bird Priority', date: 'April 30, 2026' },
                { label: 'General Application Deadline', date: 'July 15, 2026' },
                { label: 'Late Enrollment & Visa Clearance', date: 'August 15, 2026' },
                { label: 'Orientation & Classes Begin', date: 'Mid September 2026' }
            ]
        },
        {
            season: 'Spring Intake (January / February)',
            badge: 'Secondary Intake',
            color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400',
            deadlines: [
                { label: 'Early Application & Grants', date: 'October 15, 2026' },
                { label: 'Final Application Submission', date: 'November 30, 2026' },
                { label: 'CAS / Visa Processing Cutoff', date: 'December 20, 2026' },
                { label: 'Semester Classes Begin', date: 'Late January 2027' }
            ]
        },
        {
            season: 'Summer & Short Courses Intake (May / June)',
            badge: 'Accelerated / Research',
            color: 'border-primary-500 bg-primary-500/10 text-indigo-400',
            deadlines: [
                { label: 'Application Submission', date: 'March 15, 2026' },
                { label: 'Document & Visa Submission', date: 'April 15, 2026' },
                { label: 'Program Commencement', date: 'Late May / June 2026' },
                { label: 'Continuous Rolling Admissions', date: 'All Year Round' }
            ]
        }
    ];

    return (
        <PublicLayout>
            <Head title="Admission Deadlines & Intake Calendar" />

            <div className="bg-slate-900 text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#006828]/40 via-slate-900 to-slate-950"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 font-black text-xs uppercase tracking-widest border border-amber-500/30 inline-block mb-4">
                        Academic Calendar
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Admission Deadlines & Dates
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Stay ahead of institutional cutoff dates, priority scholarship deadlines, and visa processing timelines.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {intakes.map((intake, idx) => (
                        <div key={idx} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col justify-between hover:shadow-2xl transition-all">
                            <div>
                                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${intake.color} inline-block mb-4`}>
                                    {intake.badge}
                                </span>
                                <h3 className="text-xl font-bold text-slate-900 mb-6">
                                    {intake.season}
                                </h3>

                                <div className="space-y-4">
                                    {intake.deadlines.map((d, dIdx) => (
                                        <div key={dIdx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center gap-2">
                                            <span className="text-xs font-semibold text-slate-700">{d.label}</span>
                                            <span className="text-xs font-black text-primary-700 flex-shrink-0">{d.date}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-slate-100">
                                <Link
                                    href="/programs"
                                    className="w-full block text-center py-3 bg-slate-900 hover:bg-primary-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md"
                                >
                                    Apply For This Intake →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
