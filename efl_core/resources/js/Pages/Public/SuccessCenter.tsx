import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function SuccessCenter() {
    return (
        <PublicLayout>
            <Head title="Student Success Center" />

            <div className="bg-gradient-to-br from-[#060e24] via-[#0b1633] to-[#003da5] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 border border-secondary-400/30 text-secondary-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        360° Academic &amp; Career Acceleration
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        International Student <span className="text-secondary-400">Success Center</span>
                    </h1>
                    <p className="text-slate-200 text-sm md:text-base max-w-2xl mx-auto mb-8">
                        From university shortlisting and visa compliance to CV writing, scholarship essays, and pre-departure briefings—we empower your global journey.
                    </p>

                    <div className="flex justify-center gap-3">
                        <Link href="/appointments" className="px-6 py-3.5 bg-secondary-400 hover:bg-secondary-300 text-navy-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition">
                            Talk to a Success Coach
                        </Link>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        
                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-black tracking-wider">01</div>
                            <h4 className="font-bold text-slate-900 text-sm">Visa &amp; Embassy Prep</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Complete document auditing, financial statement verification, and 1-on-1 mock embassy interviews.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-black tracking-wider">02</div>
                            <h4 className="font-bold text-slate-900 text-sm">Scholarship Grants</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Dedicated support in identifying tuition grants and drafting compelling motivation letters.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-black tracking-wider">03</div>
                            <h4 className="font-bold text-slate-900 text-sm">Housing &amp; Settlement</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Guaranteed dormitory reservations, airport pickup coordination, and student SIM card setups.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-black tracking-wider">04</div>
                            <h4 className="font-bold text-slate-900 text-sm">Career &amp; Internships</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Guidance on post-study work visas (PSW), part-time student employment, and global internships.
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
