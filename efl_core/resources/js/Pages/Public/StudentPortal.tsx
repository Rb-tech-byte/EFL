import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function StudentPortal() {
    return (
        <PublicLayout>
            <Head title="Student Portal & Career Launchpad" />

            {/* Hero */}
            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-secondary-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Integrated Student Ecosystem
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Your Complete <span className="text-secondary-400">Student Portal</span>
                    </h1>
                    <p className="text-primary-100 text-sm md:text-base max-w-2xl mx-auto mb-8">
                        Track university applications, schedule advisor meetings, download textbooks from the digital library, and manage your student visa journey all in one place.
                    </p>

                    <div className="flex flex-wrap justify-center gap-3">
                        <Link href="/dashboard" className="px-6 py-3.5 bg-secondary-400 hover:bg-secondary-300 text-navy-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition">
                            Go to My Dashboard
                        </Link>
                        <Link href="/appointments" className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition">
                            Book 1-on-1 Advising
                        </Link>
                    </div>
                </div>
            </div>

            {/* Features */}
            <div className="bg-slate-50 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        
                        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 font-black text-xs tracking-wider">
                                01
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">Application Tracker</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Real-time status milestones from Submission, Document Verification, University Review, to Conditional &amp; Unconditional Offer letters.
                            </p>
                            <Link href="/applications" className="inline-block text-xs font-bold text-primary-600 hover:underline">
                                View My Applications →
                            </Link>
                        </div>

                        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 font-black text-xs tracking-wider">
                                02
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">Bookstore &amp; Digital Library</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Access academic textbooks, peer reviews, study guides, and e-learning resources curated by world-class authors and educators.
                            </p>
                            <Link href="/shop" className="inline-block text-xs font-bold text-primary-600 hover:underline">
                                Explore Book Shop →
                            </Link>
                        </div>

                        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4">
                            <div className="inline-flex px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 font-black text-xs tracking-wider">
                                03
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">Counselor Appointments</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Connect with international admissions officers over Zoom or Google Meet with instant confirmation and link sharing.
                            </p>
                            <Link href="/student/appointments" className="inline-block text-xs font-bold text-primary-600 hover:underline">
                                My Scheduled Sessions →
                            </Link>
                        </div>

                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
