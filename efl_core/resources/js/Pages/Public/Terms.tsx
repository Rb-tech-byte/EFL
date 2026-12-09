import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Terms() {
    return (
        <PublicLayout>
            <Head title="Terms of Service" />

            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Platform Agreement
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Terms of <span className="text-amber-400">Service</span>
                    </h1>
                    <p className="text-primary-100 text-sm max-w-xl mx-auto">
                        Please review the terms and admissions guidelines governing your use of Liberty Study Abroad services.
                    </p>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 text-sm leading-relaxed">
                        
                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
                            <p>
                                By accessing Liberty Study Abroad (LSA), creating a student account, or using our counseling, university application, and bookstore services, you agree to comply with and be bound by these Terms of Service.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">2. University Application & Documentation Accuracy</h2>
                            <p>
                                Students and applicants must provide accurate, authentic, and truthful information regarding their academic history, diplomas, transcripts, and financial status. Submitting falsified documents is strictly prohibited and results in immediate application forfeiture.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">3. Admission Offers & University Decisions</h2>
                            <p>
                                While Liberty Study Abroad facilitates fast-track processing and application reviews, final admission offers, CAS/I-20 issuance, and scholarship decisions remain the sole discretion of partner universities and relevant immigration authorities.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">4. Bookstore, E-books & Payment Terms</h2>
                            <p>
                                All digital downloads, e-books, and educational materials purchased through our Bookstore are subject to standard digital intellectual property rights. Unauthorized distribution, reproduction, or resale is prohibited.
                            </p>
                        </section>

                        <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                            <span>© {new Date().getFullYear()} Liberty Study Abroad.</span>
                            <Link href="/privacy" className="text-primary-600 font-bold hover:underline">
                                Privacy Policy →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
