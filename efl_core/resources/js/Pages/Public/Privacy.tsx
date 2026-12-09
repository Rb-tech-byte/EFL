import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Privacy() {
    return (
        <PublicLayout>
            <Head title="Privacy Policy" />

            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Legal & Data Protection
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Privacy <span className="text-amber-400">Policy</span>
                    </h1>
                    <p className="text-primary-100 text-sm max-w-xl mx-auto">
                        Last Updated: January 2026 • We value your trust and are committed to protecting your personal information and student data.
                    </p>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 text-sm leading-relaxed">
                        
                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
                            <p>
                                When you create an account, submit university applications, upload identification or academic records, or book advisor consultations on Liberty Study Abroad, we collect:
                            </p>
                            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
                                <li>Personal Identity Data (Full Name, Date of Birth, Passport/ID scans, Nationality).</li>
                                <li>Contact Information (Email Address, Phone / WhatsApp Number, Country of Residence).</li>
                                <li>Academic Dossier (High School / Degree Transcripts, Certificates, English Proficiency results).</li>
                                <li>Consultation logs, messaging histories, and application submission status.</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">2. How We Use Your Information</h2>
                            <p>We process your data strictly to facilitate your higher education journey:</p>
                            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
                                <li>Submitting official admission applications directly to your selected partner universities.</li>
                                <li>Verifying eligibility for tuition scholarships, student visas, and grants.</li>
                                <li>Scheduling and conducting 1-on-1 advisor sessions via Zoom, Google Meet, or WhatsApp.</li>
                                <li>Sending critical admission updates, offer letter notifications, and pre-departure briefings.</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">3. Data Security & Storage</h2>
                            <p>
                                All sensitive documents, credentials, and attachments uploaded to our platform are encrypted in transit (TLS/SSL) and stored in secure data centers. We never sell, rent, or trade your personal information to third-party advertisers.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-bold text-slate-900">4. Your Rights</h2>
                            <p>
                                You have the right to access, update, or request the deletion of your personal account data at any time through your Student Profile settings or by contacting our Data Protection Officer at <a href="mailto:privacy@libertystudyabroad.com" className="text-primary-600 font-bold hover:underline">privacy@libertystudyabroad.com</a>.
                            </p>
                        </section>

                        <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                            <span>Liberty Study Abroad</span>
                            <Link href="/terms" className="text-primary-600 font-bold hover:underline">
                                Terms of Service →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
