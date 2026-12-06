import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function HowToApply() {
    const steps = [
        {
            number: '01',
            title: 'Choose Your Degree & University',
            desc: 'Explore accredited partner universities, degree levels (Undergraduate, Postgraduate, PhD), and specialized faculties across global destinations.',
            icon: '🏛️',
            link: '/universities',
            linkText: 'Explore Universities →'
        },
        {
            number: '02',
            title: 'Submit Online Application',
            desc: 'Complete the standardized online application form, upload your academic transcripts, identification (passport), and statement of purpose.',
            icon: '📝',
            link: '/programs',
            linkText: 'Browse Degree Programs →'
        },
        {
            number: '03',
            title: 'Receive Official Offer Letter',
            desc: 'Admissions committees review your dossier. Successful candidates receive conditional and unconditional admission offer letters within 48–72 hours.',
            icon: '📜',
            link: '/appointments',
            linkText: 'Talk to an Admissions Advisor →'
        },
        {
            number: '04',
            title: 'Visa & Enrollment Confirmation',
            desc: 'Get full visa guidance (CAS / I-20 documentation, proof of funds, embassy interview prep) and complete your course registration.',
            icon: '✈️',
            link: '/success-center',
            linkText: 'Visa & Success Center →'
        }
    ];

    return (
        <PublicLayout>
            <Head title="How to Apply - Admissions Process & Roadmap" />

            <div className="bg-slate-900 text-white pt-20 pb-28 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-900 to-slate-950"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 font-black text-xs uppercase tracking-widest border border-indigo-500/30 inline-block mb-4">
                        Step-by-Step Admissions Roadmap
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                        How to Apply for Your Degree
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Follow our streamlined 4-step application procedure to secure your international university admission and scholarship funding.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step) => (
                        <div key={step.number} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 group">
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-4xl p-3 bg-slate-50 rounded-2xl border border-slate-100 group-hover:scale-110 transition-transform">
                                        {step.icon}
                                    </span>
                                    <span className="text-3xl font-black text-slate-200 group-hover:text-indigo-600 transition-colors">
                                        {step.number}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">
                                    {step.title}
                                </h3>
                                <p className="text-slate-600 text-sm leading-relaxed mb-6 font-medium">
                                    {step.desc}
                                </p>
                            </div>
                            <Link href={step.link} className="text-xs font-black uppercase tracking-wider text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1.5 pt-4 border-t border-slate-100">
                                {step.linkText}
                            </Link>
                        </div>
                    ))}
                </div>

                {/* Free Counseling CTA */}
                <div className="mt-16 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 rounded-3xl p-10 md:p-14 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl border border-white/10">
                    <div className="max-w-xl">
                        <span className="text-xs font-black text-amber-400 uppercase tracking-widest mb-2 block">Personalized Support</span>
                        <h2 className="text-2xl md:text-4xl font-black mb-3">Need guidance with your documents?</h2>
                        <p className="text-slate-300 text-sm leading-relaxed">
                            Our experienced education advisors review your transcripts and guide you through program matching and scholarship essays at zero cost.
                        </p>
                    </div>
                    <Link
                        href="/appointments"
                        className="px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl transition-all shadow-xl hover:scale-105"
                    >
                        Book Free Advising Session →
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
