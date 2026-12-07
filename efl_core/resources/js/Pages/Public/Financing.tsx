import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Financing() {
    const plans = [
        {
            title: 'Flexible Tuition Installments',
            desc: 'Pay your tuition in 2 to 4 manageable semester installments rather than lump sums, easing financial planning for international students.',
            code: '01'
        },
        {
            title: 'Scholarships & Merit Grants',
            desc: 'Up to 50% tuition reduction awards available based on academic excellence, leadership, and regional eligibility.',
            code: '02'
        },
        {
            title: 'International Student Loans',
            desc: 'Access collateral-free education loans through partner global lenders with deferred repayment until after graduation.',
            code: '03'
        },
        {
            title: 'Part-Time Work & Study',
            desc: 'Work up to 20 hours per week during term time and full-time during vacations under standard international student visa permissions.',
            code: '04'
        }
    ];

    return (
        <PublicLayout>
            <Head title="Tuition & Financing - Payment Plans & Student Funding" />

            <div className="bg-slate-900 text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-900 to-slate-950"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black text-xs uppercase tracking-widest border border-emerald-500/30 inline-block mb-4">
                        Financial Guidance & Funding
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        Tuition & Financing Options
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Flexible payment schedules, scholarship opportunities, and loans designed to make international education affordable.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {plans.map((p, idx) => (
                        <div key={idx} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col justify-between hover:-translate-y-2 transition-all">
                            <div>
                                <div className="text-xs font-black tracking-wider px-3 py-1.5 bg-primary-50 text-primary-700 rounded-xl w-fit mb-6 border border-primary-100">
                                    {p.code}
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-3">
                                    {p.title}
                                </h3>
                                <p className="text-slate-600 text-xs leading-relaxed font-medium">
                                    {p.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 rounded-3xl p-10 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-white/10">
                    <div>
                        <h3 className="text-2xl md:text-3xl font-black mb-2">Explore Scholarship Grants</h3>
                        <p className="text-slate-300 text-sm">Check active scholarship funds and fee reduction criteria across our partner university directory.</p>
                    </div>
                    <Link
                        href="/scholarships"
                        className="px-8 py-4 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl transition shadow-xl flex-shrink-0"
                    >
                        Browse Scholarships →
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
