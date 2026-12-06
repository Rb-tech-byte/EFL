import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function SuccessCenter() {
    return (
        <PublicLayout>
            <Head title="Student Success Center" />

            <div className="bg-gradient-to-br from-[#002d7a] via-[#003da5] to-indigo-950 text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        🌟 360° Academic & Career Acceleration
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        International Student <span className="text-amber-400">Success Center</span>
                    </h1>
                    <p className="text-blue-100 text-sm md:text-base max-w-2xl mx-auto mb-8">
                        From university shortlisting and visa compliance to CV writing, scholarship essays, and pre-departure briefings—we empower your global journey.
                    </p>

                    <div className="flex justify-center gap-3">
                        <Link href="/appointments" className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold rounded-xl shadow-lg transition">
                            🗓️ Talk to a Success Coach
                        </Link>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        
                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="text-3xl">🛂</div>
                            <h4 className="font-bold text-slate-900 text-sm">Visa & Embassy Prep</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Complete document auditing, financial statement verification, and 1-on-1 mock embassy interviews.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="text-3xl">💰</div>
                            <h4 className="font-bold text-slate-900 text-sm">Scholarship Grants</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Dedicated support in identifying tuition grants and drafting compelling motivation letters.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="text-3xl">🏠</div>
                            <h4 className="font-bold text-slate-900 text-sm">Housing & Settlement</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Guaranteed dormitory reservations, airport pickup coordination, and student SIM card setups.
                            </p>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                            <div className="text-3xl">💼</div>
                            <h4 className="font-bold text-slate-900 text-sm">Career & Internships</h4>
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
