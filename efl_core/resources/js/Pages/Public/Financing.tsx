import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Financing({ cms = {} }: { cms?: any }) {
    const { basePath = '' } = usePage().props as any;
    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const plans =
        Array.isArray(cms?.highlights) && cms.highlights.length > 0
            ? cms.highlights.map((item: any, idx: number) => ({
                  title: item.title,
                  desc: item.description,
                  code: String(idx + 1).padStart(2, '0'),
              }))
            : [
                  {
                      title: 'Flexible Tuition Installments',
                      desc: 'Pay your tuition in 2 to 4 manageable semester installments rather than lump sums, easing financial planning for international students.',
                      code: '01',
                  },
                  {
                      title: 'Scholarships & Merit Grants',
                      desc: 'Up to 50%–100% tuition reduction awards available based on academic excellence, leadership, and regional eligibility.',
                      code: '02',
                  },
                  {
                      title: 'International Student Loans',
                      desc: 'Access education financing guidance through partner global institutions with flexible repayment terms.',
                      code: '03',
                  },
                  {
                      title: 'Part-Time Work & Study',
                      desc: 'Work up to 20 hours per week during term time and full-time during vacations under standard international student visa permissions.',
                      code: '04',
                  },
              ];

    return (
        <PublicLayout>
            <Head title={cms?.pageTitle || 'Tuition & Financing - Payment Plans & Student Funding'} />

            <div className="bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-white/10 text-[#f5b82e] font-black text-xs uppercase tracking-widest border border-[#f5b82e]/30 inline-block mb-4">
                        {cms?.badge || 'Financial Guidance & Funding'}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-white">
                        {cms?.heading || 'Tuition &'}{' '}
                        <span className="text-[#f5b82e]">{cms?.accentHeading || 'Financing Options'}</span>
                    </h1>
                    <p className="text-emerald-50/90 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        {cms?.subtitle ||
                            'Flexible payment schedules, scholarship opportunities, and funding pathways designed to make international education affordable.'}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {plans.map((p: any, idx: number) => (
                        <div
                            key={idx}
                            className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200/80 flex flex-col justify-between hover:-translate-y-2 hover:border-[#006828]/40 transition-all"
                        >
                            <div>
                                <div className="text-xs font-black tracking-wider px-3 py-1.5 bg-[#d8f8e0]/60 text-[#005020] rounded-xl w-fit mb-6 border border-[#006828]/20">
                                    {p.code}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{p.title}</h3>
                                <p className="text-gray-600 text-xs leading-relaxed font-medium">{p.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-gradient-to-r from-[#04170c] via-[#072614] to-[#006828] rounded-3xl p-10 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-[#006828]/40 border-t-4 border-t-[#e09800]">
                    <div>
                        <span className="text-xs font-black text-[#f5b82e] uppercase tracking-widest mb-2 block">
                            {cms?.ctaBadge || 'Tuition Grants'}
                        </span>
                        <h3 className="text-2xl md:text-3xl font-black text-white mb-2">
                            {cms?.ctaTitle || 'Explore Scholarship Grants'}
                        </h3>
                        <p className="text-emerald-50/90 text-sm">
                            {cms?.ctaSubtitle ||
                                'Check active scholarship funds and fee reduction criteria across our partner university directory.'}
                        </p>
                    </div>
                    <Link
                        href={resolveHref(cms?.ctaButtonHref || '/scholarships')}
                        className="px-8 py-4 bg-[#e09800] hover:bg-[#f5b82e] text-[#072614] font-black text-xs uppercase tracking-wider rounded-2xl transition shadow-xl flex-shrink-0"
                    >
                        {cms?.ctaButtonLabel || 'Browse Scholarships →'}
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
