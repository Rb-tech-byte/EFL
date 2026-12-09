import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Faq() {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [openItem, setOpenItem] = useState<number | null>(0);

    const categories = [
        { id: 'all', name: 'All Questions' },
        { id: 'admissions', name: 'Admissions & Apply' },
        { id: 'visas', name: 'Visas & Immigration' },
        { id: 'scholarships', name: 'Scholarships & Fees' },
        { id: 'housing', name: 'Campus Life & Housing' },
    ];

    const faqs = [
        {
            category: 'admissions',
            q: 'How do I apply for universities through Liberty Study Abroad (LSA)?',
            a: 'You can apply directly using our online Application Portal. Select your desired university and program, fill in your personal and academic history, upload your transcripts and ID, and submit. Our advisors review and process your documents directly with university admissions.'
        },
        {
            category: 'admissions',
            q: 'What are the general entry requirements for Undergraduate and Postgraduate programs?',
            a: 'Undergraduate programs typically require high school diploma/A-levels/IB with competitive grades and proof of English proficiency (IELTS/TOEFL/Duolingo or high school English proof). Postgraduate courses require a recognized Bachelor’s degree (minimum 2:2 or equivalent GPA) and relevant academic transcripts.'
        },
        {
            category: 'visas',
            q: 'Does LSA provide student visa guidance and mock interview preparation?',
            a: 'Yes! We provide 100% comprehensive visa support, including CAS/I-20 issuance assistance, financial statement audits, embassy appointment scheduling, and mock visa interview sessions with certified counselors.'
        },
        {
            category: 'visas',
            q: 'How early should I apply for my student visa before the semester intake?',
            a: 'We strongly recommend applying for your student visa 2 to 3 months prior to your program start date to allow adequate time for biometric appointments, medical checks, and visa processing.'
        },
        {
            category: 'scholarships',
            q: 'Can international students get merit scholarships or financial aid?',
            a: 'Yes! Our partner universities offer partial and full tuition scholarships ranging from $2,000 up to 100% tuition coverage for qualified candidates based on academic excellence, leadership, or regional grants.'
        },
        {
            category: 'scholarships',
            q: 'How and when are university tuition fees paid?',
            a: 'Tuition fees are paid directly to the university via secure international wire transfer, credit card, or payment partners (Flywire / Convera). Initial tuition deposits are required before your CAS/visa letter is issued.'
        },
        {
            category: 'housing',
            q: 'Do partner universities provide on-campus student accommodation?',
            a: 'Yes, most universities guarantee on-campus dormitory accommodation for international first-year students who apply before the housing deadline. Private off-campus student studios are also available.'
        },
        {
            category: 'housing',
            q: 'Can I work part-time while studying abroad?',
            a: 'In destinations like the UK, Malaysia, and Europe, international students on a student visa can generally work up to 20 hours per week during term time and full-time during official vacation periods.'
        },
    ];

    const filteredFaqs = faqs.filter(f => {
        const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
        const matchesSearch = !search || f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <PublicLayout>
            <Head title="Help Center & FAQs" />

            {/* Hero */}
            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-secondary-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Student Help &amp; Knowledge Base
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Frequently Asked <span className="text-amber-400">Questions</span>
                    </h1>
                    <p className="text-primary-100 text-sm md:text-base max-w-xl mx-auto mb-8">
                        Everything you need to know about university admissions, visa processing, scholarships, and studying abroad.
                    </p>

                    {/* Search */}
                    <div className="max-w-xl mx-auto relative">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Type a question (e.g. visa, scholarship, fees)..."
                            className="w-full pl-11 pr-4 py-3.5 bg-white text-slate-900 rounded-2xl text-sm shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-400 border-0"
                        />
                        <svg className="w-4 h-4 absolute left-4 top-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Category tabs & FAQ Accordion */}
            <div className="bg-slate-50 py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">

                    {/* Category Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
                        {categories.map((c) => (
                            <button
                                key={c.id}
                                onClick={() => setActiveCategory(c.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${activeCategory === c.id
                                    ? 'bg-primary-600 text-white shadow-md'
                                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                                    }`}
                            >
                                <span>{c.name}</span>
                            </button>
                        ))}
                    </div>

                    {/* FAQ Items */}
                    <div className="space-y-4">
                        {filteredFaqs.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-3xl p-8 border border-slate-200">
                                <p className="text-slate-500 text-sm">No answers matched your query. Need direct help?</p>
                                <Link href="/appointments" className="mt-4 inline-block px-5 py-2.5 bg-primary-600 text-white text-xs font-bold rounded-xl">
                                    Ask an Advisor
                                </Link>
                            </div>
                        ) : (
                            filteredFaqs.map((faq, idx) => {
                                const isOpen = openItem === idx;
                                return (
                                    <div
                                        key={idx}
                                        className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all shadow-xs"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenItem(isOpen ? null : idx)}
                                            className="w-full px-6 py-5 text-left flex justify-between items-center gap-4 hover:bg-slate-50/50 transition-colors"
                                        >
                                            <span className="font-bold text-slate-900 text-sm md:text-base">{faq.q}</span>
                                            <span className={`w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center font-bold text-sm text-slate-600 transition-transform ${isOpen ? 'rotate-180 bg-primary-50 text-primary-600' : ''}`}>
                                                ⌄
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="px-6 pb-5 pt-1 text-slate-600 text-xs md:text-sm leading-relaxed border-t border-slate-100">
                                                {faq.a}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Bottom CTA Card */}
                    <div className="mt-16 bg-white rounded-3xl p-8 border border-primary-100 shadow-sm text-center space-y-4">
                        <h3 className="text-xl font-bold text-slate-900">Still have questions?</h3>
                        <p className="text-slate-600 text-xs max-w-md mx-auto">
                            Our team of certified education counselors is available for 1-on-1 consultations to answer your specific case.
                        </p>
                        <div className="flex justify-center gap-3 pt-2">
                            <Link href="/appointments" className="px-6 py-3 bg-[#006828] text-white text-xs font-bold rounded-xl shadow-md hover:bg-primary-800 transition">
                                Book Free Consultation
                            </Link>
                            <Link href="/contact" className="px-6 py-3 bg-slate-100 text-slate-800 text-xs font-bold rounded-xl hover:bg-slate-200 transition">
                                Contact Support
                            </Link>
                        </div>
                    </div>

                </div>
            </div>
        </PublicLayout>
    );
}
