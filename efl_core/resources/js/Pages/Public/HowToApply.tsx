import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function HowToApply({ cms = {} }: { cms?: any }) {
    const { basePath = '' } = usePage().props as any;
    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const steps =
        Array.isArray(cms?.highlights) && cms.highlights.length > 0
            ? cms.highlights.map((item: any, idx: number) => ({
                  number: String(idx + 1).padStart(2, '0'),
                  title: item.title,
                  desc: item.description,
                  link: item.link || '/appointments',
                  linkText: item.linkText || 'Learn More →',
              }))
            : [
                  {
                      number: '01',
                      title: 'Choose Your Degree & University',
                      desc: 'Explore accredited partner universities, degree levels (Undergraduate, Postgraduate, PhD), and specialized faculties across global destinations.',
                      link: '/universities',
                      linkText: 'Explore Universities →',
                  },
                  {
                      number: '02',
                      title: 'Submit Online Application',
                      desc: 'Complete the standardized online application form, upload your academic transcripts, identification (passport), and statement of purpose.',
                      link: '/programs',
                      linkText: 'Browse Degree Programs →',
                  },
                  {
                      number: '03',
                      title: 'Receive Official Offer Letter',
                      desc: 'Admissions committees review your dossier. Successful candidates receive conditional and unconditional admission offer letters within 48–72 hours.',
                      link: '/appointments',
                      linkText: 'Talk to an Admissions Counsellor →',
                  },
                  {
                      number: '04',
                      title: 'Visa & Enrollment Confirmation',
                      desc: 'Get full visa guidance (CAS / I-20 documentation, proof of funds, embassy interview prep) and complete your course registration.',
                      link: '/success-center',
                      linkText: 'Visa & Success Center →',
                  },
              ];

    return (
        <PublicLayout>
            <Head title={cms?.pageTitle || 'How to Apply - Admissions Process & Roadmap'} />

            <div className="bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-white/10 text-[#f5b82e] font-black text-xs uppercase tracking-widest border border-[#f5b82e]/30 inline-block mb-4">
                        {cms?.badge || 'Step-by-Step Admissions Roadmap'}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-white">
                        {cms?.heading || 'How to Apply for'}{' '}
                        <span className="text-[#f5b82e]">{cms?.accentHeading || 'Your Degree'}</span>
                    </h1>
                    <p className="text-emerald-50/90 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        {cms?.subtitle ||
                            'Follow our streamlined 4-step application procedure to secure your international university admission and scholarship funding.'}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step: any) => (
                        <div
                            key={step.number}
                            className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200/80 flex flex-col justify-between hover:-translate-y-2 hover:border-[#006828]/40 transition-all duration-300 group"
                        >
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-xs font-black uppercase tracking-widest px-3 py-1.5 bg-[#d8f8e0]/60 text-[#005020] rounded-xl border border-[#006828]/20">
                                        Step {step.number}
                                    </span>
                                    <span className="text-3xl font-black text-gray-200 group-hover:text-[#006828] transition-colors">
                                        {step.number}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#006828] transition-colors">
                                    {step.title}
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed mb-6 font-medium">
                                    {step.desc}
                                </p>
                            </div>
                            <Link
                                href={resolveHref(step.link)}
                                className="text-xs font-black uppercase tracking-wider text-[#006828] hover:text-[#005020] transition-colors flex items-center gap-1.5 pt-4 border-t border-gray-100"
                            >
                                {step.linkText}
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Free Counseling CTA — Official LSA Forest Green & Gold */}
                <div className="mt-16 bg-gradient-to-r from-[#04170c] via-[#072614] to-[#006828] rounded-3xl p-10 md:p-14 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-[#006828]/40 border-t-4 border-t-[#e09800]">
                    <div className="max-w-xl">
                        <span className="text-xs font-black text-[#f5b82e] uppercase tracking-widest mb-2 block">
                            {cms?.ctaBadge || 'Personalized Support'}
                        </span>
                        <h2 className="text-2xl md:text-4xl font-black text-white mb-3">
                            {cms?.ctaTitle || 'Need guidance with your documents?'}
                        </h2>
                        <p className="text-emerald-50/90 text-sm leading-relaxed">
                            {cms?.ctaSubtitle ||
                                'Our experienced education counsellors review your transcripts and guide you through program matching and scholarship essays at zero cost.'}
                        </p>
                    </div>
                    <Link
                        href={resolveHref(cms?.ctaButtonHref || '/appointments')}
                        className="px-8 py-4 bg-[#e09800] hover:bg-[#f5b82e] text-[#072614] font-black text-sm uppercase tracking-wider rounded-2xl transition-all shadow-xl hover:scale-105 shrink-0"
                    >
                        {cms?.ctaButtonLabel || 'Book Free Advising Session →'}
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
