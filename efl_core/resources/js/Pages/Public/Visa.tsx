import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Visa() {
    const steps = [
        {
            title: '1. Receive CAS or I-20 Confirmation',
            desc: 'Upon accepting your university offer, your institution issues the official Confirmation of Acceptance for Studies (CAS - UK) or Form I-20 (US/Canada).',
            code: 'Step 01'
        },
        {
            title: '2. Financial Proof & Bank Statements',
            desc: 'Prepare authenticated bank statements showing tuition plus 9–12 months of living expenses held for the mandatory 28-day holding period.',
            code: 'Step 02'
        },
        {
            title: '3. Online Visa Application & Biometrics',
            desc: 'Complete the government student visa portal (e.g. UKVI, Canada IRCC, US DS-160), pay the Immigration Health Surcharge (IHS), and schedule biometrics.',
            code: 'Step 03'
        },
        {
            title: '4. Embassy Interview Preparation',
            desc: 'Our visa advisors conduct mock interviews covering academic intent, post-graduation plans, and credibility questions.',
            code: 'Step 04'
        }
    ];

    return (
        <PublicLayout>
            <Head title="Visa & Immigration - Student Visa Guidance" />

            <div className="bg-slate-900 text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#006828]/40 via-slate-900 to-slate-950"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-primary-500/20 text-indigo-300 font-black text-xs uppercase tracking-widest border border-primary-500/30 inline-block mb-4">
                        Immigration & Travel Assistance
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Student Visa & Immigration Support
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Complete visa application roadmaps, proof of funds guidance, and embassy interview coaching with high success rates.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {steps.map((s, idx) => (
                        <div key={idx} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col justify-between hover:-translate-y-2 transition-all">
                            <div>
                                <div className="text-xs font-black uppercase tracking-wider px-3 py-1.5 bg-primary-50 text-primary-700 rounded-xl w-fit mb-6 border border-primary-100">
                                    {s.code}
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-3">
                                    {s.title}
                                </h3>
                                <p className="text-slate-600 text-xs leading-relaxed font-medium">
                                    {s.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-gradient-to-r from-slate-900 to-[#04170c] rounded-3xl p-10 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-white/10">
                    <div>
                        <h3 className="text-2xl md:text-3xl font-black mb-2">Book 1-on-1 Visa Coaching</h3>
                        <p className="text-slate-300 text-sm">Have our certified immigration advisors review your financial sponsor documents before submission.</p>
                    </div>
                    <Link
                        href="/appointments"
                        className="px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition shadow-xl flex-shrink-0"
                    >
                        Schedule Visa Session →
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
