import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Deadlines({ cms = {} }: { cms?: any }) {
    const { basePath = '' } = usePage().props as any;
    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const badgeColors = [
        'border-[#e09800]/40 bg-[#fef3c7] text-[#92400e]',
        'border-[#006828]/30 bg-[#d8f8e0]/70 text-[#005020]',
        'border-[#005020]/30 bg-emerald-50 text-[#072614]',
    ];

    const intakes =
        Array.isArray(cms?.sections) && cms.sections.length > 0
            ? cms.sections.map((sec: any, idx: number) => ({
                  season: sec.heading,
                  badge: sec.badge || 'Academic Intake',
                  color: badgeColors[idx % badgeColors.length],
                  deadlines: (Array.isArray(sec.bullets) ? sec.bullets : []).map((line: string) => {
                      const parts = line.split(':');
                      return parts.length >= 2
                          ? { label: parts[0].trim(), date: parts.slice(1).join(':').trim() }
                          : { label: line, date: 'Open' };
                  }),
              }))
            : [
                  {
                      season: 'Fall Intake (September / October)',
                      badge: 'Primary Academic Intake',
                      color: badgeColors[0],
                      deadlines: [
                          { label: 'Scholarship & Early Bird Priority', date: 'April 30' },
                          { label: 'General Application Deadline', date: 'July 15' },
                          { label: 'Late Enrollment & Visa Clearance', date: 'August 15' },
                          { label: 'Orientation & Classes Begin', date: 'Mid September' },
                      ],
                  },
                  {
                      season: 'Spring Intake (January / February)',
                      badge: 'Secondary Intake',
                      color: badgeColors[1],
                      deadlines: [
                          { label: 'Early Application & Grants', date: 'October 15' },
                          { label: 'Final Application Submission', date: 'November 30' },
                          { label: 'CAS / Visa Processing Cutoff', date: 'December 20' },
                          { label: 'Semester Classes Begin', date: 'Late January' },
                      ],
                  },
                  {
                      season: 'Summer & Short Courses Intake (May / June)',
                      badge: 'Accelerated / Rolling',
                      color: badgeColors[2],
                      deadlines: [
                          { label: 'Application Submission', date: 'March 15' },
                          { label: 'Document & Visa Submission', date: 'April 15' },
                          { label: 'Program Commencement', date: 'Late May / June' },
                          { label: 'Continuous Rolling Admissions', date: 'All Year Round' },
                      ],
                  },
              ];

    return (
        <PublicLayout>
            <Head title={cms?.pageTitle || 'Admission Deadlines & Intake Calendar'} />

            <div className="bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-white/10 text-[#f5b82e] font-black text-xs uppercase tracking-widest border border-[#f5b82e]/30 inline-block mb-4">
                        {cms?.badge || 'Academic Calendar'}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-white">
                        {cms?.heading || 'Admission Deadlines'}{' '}
                        <span className="text-[#f5b82e]">{cms?.accentHeading || '& Intake Dates'}</span>
                    </h1>
                    <p className="text-emerald-50/90 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        {cms?.subtitle ||
                            'Stay ahead of institutional cutoff dates, priority scholarship deadlines, and visa processing timelines.'}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {intakes.map((intake: any, idx: number) => (
                        <div
                            key={idx}
                            className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200/80 flex flex-col justify-between hover:shadow-2xl hover:border-[#006828]/40 transition-all"
                        >
                            <div>
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${intake.color} inline-block mb-4`}
                                >
                                    {intake.badge}
                                </span>
                                <h3 className="text-xl font-bold text-gray-900 mb-6">{intake.season}</h3>

                                <div className="space-y-3.5">
                                    {intake.deadlines.map((d: any, dIdx: number) => (
                                        <div
                                            key={dIdx}
                                            className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex justify-between items-center gap-2"
                                        >
                                            <span className="text-xs font-semibold text-gray-700">{d.label}</span>
                                            <span className="text-xs font-black text-[#006828] flex-shrink-0">{d.date}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <Link
                                    href={resolveHref(cms?.ctaButtonHref || '/programs')}
                                    className="w-full block text-center py-3 bg-[#006828] hover:bg-[#005020] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md"
                                >
                                    {cms?.ctaButtonLabel || 'Apply For This Intake →'}
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
