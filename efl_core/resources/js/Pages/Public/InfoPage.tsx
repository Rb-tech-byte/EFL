import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

interface HighlightCard {
    icon: string;
    title: string;
    description: string;
}

interface StatItem {
    value: string;
    label: string;
}

interface SectionBlock {
    heading: string;
    body: string;
    bullets?: string[];
}

interface ActionLink {
    label: string;
    href: string;
    variant?: 'gold' | 'outline';
}

interface InfoPageProps {
    pageTitle: string;
    badge: string;
    heading: string;
    accentHeading: string;
    subtitle: string;
    stats?: StatItem[];
    highlights: HighlightCard[];
    sections?: SectionBlock[];
    ctaTitle?: string;
    ctaSubtitle?: string;
    ctaButtonLabel?: string;
    ctaButtonHref?: string;
    actions?: ActionLink[];
}

export default function InfoPage({
    pageTitle,
    badge,
    heading,
    accentHeading,
    subtitle,
    stats = [],
    highlights = [],
    sections = [],
    ctaTitle = 'Ready to Take the Next Step?',
    ctaSubtitle = 'Speak directly with our senior admissions counsellors for personalized university, scholarship, and visa guidance.',
    ctaButtonLabel = 'Book Consultation →',
    ctaButtonHref = '/appointments',
    actions = [
        { label: 'Book Free Consultation', href: '/appointments', variant: 'gold' },
        { label: 'Explore Universities', href: '/universities', variant: 'outline' },
    ],
}: InfoPageProps) {
    const { basePath = '' } = usePage().props as any;
    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };
    return (
        <PublicLayout>
            <Head title={pageTitle} />

            {/* Hero Banner */}
            <section className="bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] text-white pt-32 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 border border-secondary-400/30 text-secondary-300 text-xs font-black uppercase tracking-widest mb-5">
                        {badge}
                    </span>
                    <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight mb-5 leading-tight">
                        {heading}{' '}
                        <span className="text-secondary-400">{accentHeading}</span>
                    </h1>
                    <p className="text-slate-200 text-sm md:text-base max-w-2xl mx-auto leading-relaxed mb-8">
                        {subtitle}
                    </p>

                    {actions.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-3">
                            {actions.map((action, idx) => (
                                <Link
                                    key={idx}
                                    href={action.href}
                                    className={
                                        action.variant === 'outline'
                                            ? 'px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs font-black uppercase tracking-wider rounded-xl transition'
                                            : 'px-6 py-3.5 bg-secondary-400 hover:bg-secondary-300 text-navy-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition'
                                    }
                                >
                                    {action.label}
                                </Link>
                            ))}
                        </div>
                    )}

                    {stats.length > 0 && (
                        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                            {stats.map((stat, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-2xl bg-white/10 border border-white/15 px-4 py-4 backdrop-blur-sm"
                                >
                                    <div className="text-2xl md:text-3xl font-black text-secondary-400">
                                        {stat.value}
                                    </div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-200 mt-1">
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Highlights Grid */}
            <section className="bg-slate-50 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
                    {highlights.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {highlights.map((card, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 transition space-y-3"
                                >
                                    <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-primary-50 border border-primary-100 text-primary-700 font-black text-xs tracking-wider">
                                        {String(idx + 1).padStart(2, '0')}
                                    </div>
                                    <h3 className="font-display font-bold text-slate-900 text-lg">
                                        {card.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {card.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Detailed Sections */}
                    {sections.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {sections.map((section, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4"
                                >
                                    <h2 className="font-display font-bold text-xl text-navy-900">
                                        {section.heading}
                                    </h2>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {section.body}
                                    </p>
                                    {section.bullets && section.bullets.length > 0 && (
                                        <ul className="space-y-2.5 pt-2">
                                            {section.bullets.map((item, bIdx) => (
                                                <li
                                                    key={bIdx}
                                                    className="flex items-start gap-2.5 text-sm text-slate-700"
                                                >
                                                    <span className="mt-1.5 w-2 h-2 rounded-full bg-secondary-500 flex-shrink-0"></span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Bottom Call to Action */}
                    <div className="rounded-3xl bg-gradient-to-r from-[#072614] via-[#0d3b21] to-[#006828] p-8 md:p-12 text-white border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="max-w-2xl text-center md:text-left">
                            <h2 className="font-display font-extrabold text-2xl md:text-3xl mb-2">
                                {ctaTitle}
                            </h2>
                            <p className="text-slate-200 text-sm leading-relaxed">
                                {ctaSubtitle}
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3 flex-shrink-0">
                            <Link
                                href={resolveHref(ctaButtonHref)}
                                className="px-6 py-3 bg-[#e09800] hover:bg-[#f5b82e] text-[#072614] font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition"
                            >
                                {ctaButtonLabel}
                            </Link>
                            <Link
                                href={resolveHref('/contact')}
                                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-black text-xs uppercase tracking-wider rounded-xl transition"
                            >
                                Contact Us
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

