import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Visa({ cms = {} }: { cms?: any }) {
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
                  title: item.title,
                  desc: item.description,
                  code: `Step ${String(idx + 1).padStart(2, '0')}`,
              }))
            : [
                  {
                      title: '1. Receive CAS or I-20 Confirmation',
                      desc: 'Upon accepting your university offer, your institution issues the official Confirmation of Acceptance for Studies (CAS - UK) or Form I-20 (US/Canada).',
                      code: 'Step 01',
                  },
                  {
                      title: '2. Financial Proof & Bank Statements',
                      desc: 'Prepare authenticated bank statements showing tuition plus 9–12 months of living expenses held for the mandatory holding period.',
                      code: 'Step 02',
                  },
                  {
                      title: '3. Online Visa Application & Biometrics',
                      desc: 'Complete the government student visa portal (e.g. UKVI, Malaysia EMGS, Canada IRCC, US DS-160), pay required health fees, and schedule biometrics.',
                      code: 'Step 03',
                  },
                  {
                      title: '4. Embassy Interview Preparation',
                      desc: 'Our visa counsellors conduct mock interviews covering academic intent, post-graduation plans, and credibility questions.',
                      code: 'Step 04',
                  },
              ];

    return (
        <PublicLayout>
            <Head title={cms?.pageTitle || 'Visa & Immigration - Student Visa Guidance'} />

            <div className="bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-white/10 text-[#f5b82e] font-black text-xs uppercase tracking-widest border border-[#f5b82e]/30 inline-block mb-4">
                        {cms?.badge || 'Immigration & Travel Assistance'}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-white">
                        {cms?.heading || 'Student Visa &'}{' '}
                        <span className="text-[#f5b82e]">{cms?.accentHeading || 'Immigration Support'}</span>
                    </h1>
                    <p className="text-emerald-50/90 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        {cms?.subtitle ||
                            'Complete visa application roadmaps, proof of funds guidance, and embassy interview coaching with high success rates.'}
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {steps.map((s: any, idx: number) => (
                        <div
                            key={idx}
                            className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200/80 flex flex-col justify-between hover:-translate-y-2 hover:border-[#006828]/40 transition-all"
                        >
                            <div>
                                <div className="text-xs font-black uppercase tracking-wider px-3 py-1.5 bg-[#d8f8e0]/60 text-[#005020] rounded-xl w-fit mb-6 border border-[#006828]/20">
                                    {s.code}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{s.title}</h3>
                                <p className="text-gray-600 text-xs leading-relaxed font-medium">{s.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-gradient-to-r from-[#04170c] via-[#072614] to-[#006828] rounded-3xl p-10 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-[#006828]/40 border-t-4 border-t-[#e09800]">
                    <div>
                        <span className="text-xs font-black text-[#f5b82e] uppercase tracking-widest mb-2 block">
                            {cms?.ctaBadge || 'Visa Compliance Desk'}
                        </span>
                        <h3 className="text-2xl md:text-3xl font-black text-white mb-2">
                            {cms?.ctaTitle || 'Book 1-on-1 Visa Coaching'}
                        </h3>
                        <p className="text-emerald-50/90 text-sm">
                            {cms?.ctaSubtitle ||
                                'Have our certified immigration counsellors review your financial sponsor documents before submission.'}
                        </p>
                    </div>
                    <Link
                        href={resolveHref(cms?.ctaButtonHref || '/appointments')}
                        className="px-8 py-4 bg-[#e09800] hover:bg-[#f5b82e] text-[#072614] font-black text-xs uppercase tracking-wider rounded-2xl transition shadow-xl flex-shrink-0"
                    >
                        {cms?.ctaButtonLabel || 'Schedule Visa Session →'}
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
