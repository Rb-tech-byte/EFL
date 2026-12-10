import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useMemo, useState } from 'react';
import {
    CheckCircleIcon,
    PlusIcon,
    TrashIcon,
    ArrowPathIcon,
    ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';

interface HighlightItem {
    title: string;
    description: string;
    link?: string;
    linkText?: string;
}

interface SectionItem {
    heading: string;
    badge?: string;
    body: string;
    bullets: string[];
}

interface CmsPageEntry {
    slug: string;
    group: string;
    label: string;
    path: string;
    pageTitle: string;
    badge: string;
    heading: string;
    accentHeading: string;
    subtitle: string;
    ctaBadge?: string;
    ctaTitle?: string;
    ctaSubtitle?: string;
    ctaButtonLabel?: string;
    ctaButtonHref?: string;
    highlights: HighlightItem[];
    sections: SectionItem[];
    is_customized?: boolean;
}

const GROUP_ORDER = [
    'Who We Are',
    'Connect',
    'Community',
    'Living',
    'Application',
    'Support',
    'Header MegaMenu',
];

export default function PublicPagesCmsSettings({
    pages,
}: {
    pages: Record<string, CmsPageEntry>;
}) {
    const pageProps = usePage().props as any;
    const basePath = pageProps?.basePath || '';
    const flashSuccess = pageProps?.flash?.success;

    const allSlugs = Object.keys(pages || {});
    const [activeSlug, setActiveSlug] = useState<string>(allSlugs[0] || 'about-mission');
    const activePage = pages[activeSlug];

    const form = useForm<{
        pageTitle: string;
        badge: string;
        heading: string;
        accentHeading: string;
        subtitle: string;
        ctaBadge: string;
        ctaTitle: string;
        ctaSubtitle: string;
        ctaButtonLabel: string;
        ctaButtonHref: string;
        highlights: HighlightItem[];
        sections: { heading: string; badge: string; body: string; bulletsText: string }[];
    }>({
        pageTitle: activePage?.pageTitle || '',
        badge: activePage?.badge || '',
        heading: activePage?.heading || '',
        accentHeading: activePage?.accentHeading || '',
        subtitle: activePage?.subtitle || '',
        ctaBadge: activePage?.ctaBadge || 'Personalized Support',
        ctaTitle: activePage?.ctaTitle || '',
        ctaSubtitle: activePage?.ctaSubtitle || '',
        ctaButtonLabel: activePage?.ctaButtonLabel || 'Book Consultation →',
        ctaButtonHref: activePage?.ctaButtonHref || '/appointments',
        highlights: (activePage?.highlights || []).map((h) => ({
            title: h.title || '',
            description: h.description || '',
            link: h.link || '',
            linkText: h.linkText || '',
        })),
        sections: (activePage?.sections || []).map((s) => ({
            heading: s.heading || '',
            badge: s.badge || '',
            body: s.body || '',
            bulletsText: Array.isArray(s.bullets) ? s.bullets.join('\n') : '',
        })),
    });

    const selectPage = (slug: string) => {
        setActiveSlug(slug);
        const p = pages[slug];
        if (!p) return;
        form.setData({
            pageTitle: p.pageTitle || '',
            badge: p.badge || '',
            heading: p.heading || '',
            accentHeading: p.accentHeading || '',
            subtitle: p.subtitle || '',
            ctaBadge: p.ctaBadge || 'Personalized Support',
            ctaTitle: p.ctaTitle || '',
            ctaSubtitle: p.ctaSubtitle || '',
            ctaButtonLabel: p.ctaButtonLabel || 'Book Consultation →',
            ctaButtonHref: p.ctaButtonHref || '/appointments',
            highlights: (p.highlights || []).map((h) => ({
                title: h.title || '',
                description: h.description || '',
                link: h.link || '',
                linkText: h.linkText || '',
            })),
            sections: (p.sections || []).map((s) => ({
                heading: s.heading || '',
                badge: s.badge || '',
                body: s.body || '',
                bulletsText: Array.isArray(s.bullets) ? s.bullets.join('\n') : '',
            })),
        });
    };

    const groupedPages = useMemo(() => {
        const groups: Record<string, CmsPageEntry[]> = {};
        Object.values(pages || {}).forEach((entry) => {
            if (!groups[entry.group]) groups[entry.group] = [];
            groups[entry.group].push(entry);
        });
        return GROUP_ORDER.filter((g) => groups[g]?.length > 0).map((g) => ({
            name: g,
            items: groups[g],
        }));
    }, [pages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            route('admin.settings.pages.update', activeSlug),
            {
                pageTitle: form.data.pageTitle,
                badge: form.data.badge,
                heading: form.data.heading,
                accentHeading: form.data.accentHeading,
                subtitle: form.data.subtitle,
                ctaBadge: form.data.ctaBadge,
                ctaTitle: form.data.ctaTitle,
                ctaSubtitle: form.data.ctaSubtitle,
                ctaButtonLabel: form.data.ctaButtonLabel,
                ctaButtonHref: form.data.ctaButtonHref,
                highlights: form.data.highlights as any,
                sections: form.data.sections.map((s) => ({
                    heading: s.heading,
                    badge: s.badge,
                    body: s.body,
                    bullets: s.bulletsText
                        .split('\n')
                        .map((b) => b.trim())
                        .filter(Boolean),
                })) as any,
            },
            { preserveScroll: true }
        );
    };

    const handleReset = () => {
        if (!confirm(`Restore "${activePage?.label}" back to its default content?`)) return;
        router.post(
            route('admin.settings.pages.reset', activeSlug),
            {},
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    const updated = (page.props as any)?.pages?.[activeSlug];
                    if (updated) {
                        form.setData({
                            pageTitle: updated.pageTitle || '',
                            badge: updated.badge || '',
                            heading: updated.heading || '',
                            accentHeading: updated.accentHeading || '',
                            subtitle: updated.subtitle || '',
                            ctaBadge: updated.ctaBadge || 'Personalized Support',
                            ctaTitle: updated.ctaTitle || '',
                            ctaSubtitle: updated.ctaSubtitle || '',
                            ctaButtonLabel: updated.ctaButtonLabel || 'Book Consultation →',
                            ctaButtonHref: updated.ctaButtonHref || '/appointments',
                            highlights: (updated.highlights || []).map((h: any) => ({
                                title: h.title || '',
                                description: h.description || '',
                                link: h.link || '',
                                linkText: h.linkText || '',
                            })),
                            sections: (updated.sections || []).map((s: any) => ({
                                heading: s.heading || '',
                                badge: s.badge || '',
                                body: s.body || '',
                                bulletsText: Array.isArray(s.bullets) ? s.bullets.join('\n') : '',
                            })),
                        });
                    }
                },
            }
        );
    };

    const addHighlight = () => {
        form.setData('highlights', [
            ...form.data.highlights,
            { title: '', description: '', link: '', linkText: '' },
        ]);
    };

    const updateHighlight = (index: number, field: keyof HighlightItem, value: string) => {
        const next = [...form.data.highlights];
        next[index] = { ...next[index], [field]: value };
        form.setData('highlights', next);
    };

    const removeHighlight = (index: number) => {
        form.setData(
            'highlights',
            form.data.highlights.filter((_, idx) => idx !== index)
        );
    };

    const addSection = () => {
        form.setData('sections', [
            ...form.data.sections,
            { heading: '', badge: '', body: '', bulletsText: '' },
        ]);
    };

    const updateSection = (
        index: number,
        field: 'heading' | 'badge' | 'body' | 'bulletsText',
        value: string
    ) => {
        const next = [...form.data.sections];
        next[index] = { ...next[index], [field]: value };
        form.setData('sections', next);
    };

    const removeSection = (index: number) => {
        form.setData(
            'sections',
            form.data.sections.filter((_, idx) => idx !== index)
        );
    };

    const liveUrl = `${basePath}${activePage?.path || '/'}`;

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="font-bold text-xl text-gray-900 leading-tight">
                        Public Pages CMS
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Manage headings, highlights, detailed sections, and call-to-action cards across Who We Are, Connect, Community, Living, Application, Support, and MegaMenu Expert Advice.
                    </p>
                </div>
            }
        >
            <Head title="Public Pages CMS" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {flashSuccess && (
                        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
                            <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
                            <span>{flashSuccess}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left Sidebar: Categorized Page Selector */}
                        <div className="lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-5 h-fit">
                            {groupedPages.map((group) => (
                                <div key={group.name}>
                                    <div className="px-2.5 mb-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#006828]">
                                        {group.name}
                                    </div>
                                    <div className="space-y-1">
                                        {group.items.map((item) => {
                                            const active = item.slug === activeSlug;
                                            return (
                                                <button
                                                    key={item.slug}
                                                    type="button"
                                                    onClick={() => selectPage(item.slug)}
                                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                                                        active
                                                            ? 'bg-[#006828] text-white shadow-sm'
                                                            : 'text-gray-700 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    <span className="truncate">{item.label}</span>
                                                    {item.is_customized && (
                                                        <span
                                                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                                                                active
                                                                    ? 'bg-[#f5b82e] text-[#072614]'
                                                                    : 'bg-emerald-100 text-emerald-800'
                                                            }`}
                                                        >
                                                            Edited
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Right Editor Panel */}
                        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                            {activePage && (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200">
                                        <div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-[#006828]">
                                                {activePage.group}
                                            </span>
                                            <h3 className="text-lg font-bold text-gray-900">
                                                {activePage.label}
                                            </h3>
                                            <p className="text-xs text-gray-500">
                                                Public URL: <span className="font-mono text-gray-700">{activePage.path}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <a
                                                href={liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                            >
                                                <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                                                Preview Page
                                            </a>
                                            {activePage.is_customized && (
                                                <button
                                                    type="button"
                                                    onClick={handleReset}
                                                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer"
                                                >
                                                    <ArrowPathIcon className="w-4 h-4" />
                                                    Reset Default
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Hero & Page Metadata */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="pageTitle" value="Browser Title *" />
                                            <TextInput
                                                id="pageTitle"
                                                value={form.data.pageTitle}
                                                onChange={(e) => form.setData('pageTitle', e.target.value)}
                                                className="mt-1 block w-full"
                                                required
                                            />
                                            <InputError message={form.errors.pageTitle} className="mt-1" />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="badge" value="Top Badge Label" />
                                            <TextInput
                                                id="badge"
                                                value={form.data.badge}
                                                onChange={(e) => form.setData('badge', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="heading" value="Main Heading *" />
                                            <TextInput
                                                id="heading"
                                                value={form.data.heading}
                                                onChange={(e) => form.setData('heading', e.target.value)}
                                                className="mt-1 block w-full"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="accentHeading" value="Gold Accent Heading" />
                                            <TextInput
                                                id="accentHeading"
                                                value={form.data.accentHeading}
                                                onChange={(e) => form.setData('accentHeading', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <InputLabel htmlFor="subtitle" value="Hero Subtitle / Introduction" />
                                            <textarea
                                                id="subtitle"
                                                rows={3}
                                                value={form.data.subtitle}
                                                onChange={(e) => form.setData('subtitle', e.target.value)}
                                                className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* Highlights / Feature Cards */}
                                    {activeSlug !== 'expert-advice' && (
                                        <div className="pt-4 border-t border-gray-100 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-sm font-bold text-gray-900">
                                                        Highlight Cards / Steps ({form.data.highlights.length})
                                                    </h4>
                                                    <p className="text-xs text-gray-500">
                                                        Displayed as numbered cards or roadmap steps on the page.
                                                    </p>
                                                </div>
                                                <SecondaryButton type="button" onClick={addHighlight}>
                                                    <PlusIcon className="w-4 h-4 mr-1" /> Add Card
                                                </SecondaryButton>
                                            </div>

                                            <div className="space-y-3">
                                                {form.data.highlights.map((card, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold text-[#006828]">
                                                                Card #{idx + 1}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeHighlight(idx)}
                                                                className="text-xs font-semibold text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                                                            >
                                                                <TrashIcon className="w-3.5 h-3.5" /> Remove
                                                            </button>
                                                        </div>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            <div className="sm:col-span-2">
                                                                <InputLabel value="Card Title" />
                                                                <TextInput
                                                                    value={card.title}
                                                                    onChange={(e) =>
                                                                        updateHighlight(idx, 'title', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full bg-white"
                                                                />
                                                            </div>
                                                            <div className="sm:col-span-2">
                                                                <InputLabel value="Description" />
                                                                <textarea
                                                                    rows={2}
                                                                    value={card.description}
                                                                    onChange={(e) =>
                                                                        updateHighlight(idx, 'description', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full text-sm bg-white border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                                                />
                                                            </div>
                                                            <div>
                                                                <InputLabel value="Optional Link Label" />
                                                                <TextInput
                                                                    value={card.linkText || ''}
                                                                    onChange={(e) =>
                                                                        updateHighlight(idx, 'linkText', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full bg-white"
                                                                    placeholder="e.g. Explore Universities →"
                                                                />
                                                            </div>
                                                            <div>
                                                                <InputLabel value="Optional Link Path" />
                                                                <TextInput
                                                                    value={card.link || ''}
                                                                    onChange={(e) =>
                                                                        updateHighlight(idx, 'link', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full bg-white"
                                                                    placeholder="/universities"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Detailed Sections with Bullets */}
                                    {activeSlug !== 'expert-advice' && (
                                        <div className="pt-4 border-t border-gray-100 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-sm font-bold text-gray-900">
                                                        Detailed Content Sections ({form.data.sections.length})
                                                    </h4>
                                                    <p className="text-xs text-gray-500">
                                                        Ideal for Requirements checklists, Deadlines (use &ldquo;Label: Date&rdquo; per line), Vision &amp; Values, etc.
                                                    </p>
                                                </div>
                                                <SecondaryButton type="button" onClick={addSection}>
                                                    <PlusIcon className="w-4 h-4 mr-1" /> Add Section
                                                </SecondaryButton>
                                            </div>

                                            <div className="space-y-3">
                                                {form.data.sections.map((sec, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold text-[#006828]">
                                                                Section #{idx + 1}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeSection(idx)}
                                                                className="text-xs font-semibold text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                                                            >
                                                                <TrashIcon className="w-3.5 h-3.5" /> Remove
                                                            </button>
                                                        </div>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            <div>
                                                                <InputLabel value="Section Heading" />
                                                                <TextInput
                                                                    value={sec.heading}
                                                                    onChange={(e) =>
                                                                        updateSection(idx, 'heading', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full bg-white"
                                                                />
                                                            </div>
                                                            <div>
                                                                <InputLabel value="Section Badge (Optional)" />
                                                                <TextInput
                                                                    value={sec.badge}
                                                                    onChange={(e) =>
                                                                        updateSection(idx, 'badge', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full bg-white"
                                                                    placeholder="e.g. Primary Intake / BSc"
                                                                />
                                                            </div>
                                                            <div className="sm:col-span-2">
                                                                <InputLabel value="Summary Paragraph" />
                                                                <textarea
                                                                    rows={2}
                                                                    value={sec.body}
                                                                    onChange={(e) =>
                                                                        updateSection(idx, 'body', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full text-sm bg-white border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                                                />
                                                            </div>
                                                            <div className="sm:col-span-2">
                                                                <InputLabel value="Bullet Points (One item per line)" />
                                                                <textarea
                                                                    rows={4}
                                                                    value={sec.bulletsText}
                                                                    onChange={(e) =>
                                                                        updateSection(idx, 'bulletsText', e.target.value)
                                                                    }
                                                                    className="mt-1 block w-full text-sm bg-white border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm font-mono"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Bottom Call to Action / Expert Advice Banner */}
                                    <div className="pt-4 border-t border-gray-100 space-y-3">
                                        <h4 className="text-sm font-bold text-gray-900">
                                            Call-to-Action / Expert Advice Banner
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <InputLabel htmlFor="ctaBadge" value="CTA Eyebrow / Badge" />
                                                <TextInput
                                                    id="ctaBadge"
                                                    value={form.data.ctaBadge}
                                                    onChange={(e) => form.setData('ctaBadge', e.target.value)}
                                                    className="mt-1 block w-full"
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="ctaTitle" value="CTA Heading" />
                                                <TextInput
                                                    id="ctaTitle"
                                                    value={form.data.ctaTitle}
                                                    onChange={(e) => form.setData('ctaTitle', e.target.value)}
                                                    className="mt-1 block w-full"
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <InputLabel htmlFor="ctaSubtitle" value="CTA Description" />
                                                <textarea
                                                    id="ctaSubtitle"
                                                    rows={2}
                                                    value={form.data.ctaSubtitle}
                                                    onChange={(e) => form.setData('ctaSubtitle', e.target.value)}
                                                    className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="ctaButtonLabel" value="CTA Button Label" />
                                                <TextInput
                                                    id="ctaButtonLabel"
                                                    value={form.data.ctaButtonLabel}
                                                    onChange={(e) => form.setData('ctaButtonLabel', e.target.value)}
                                                    className="mt-1 block w-full"
                                                />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="ctaButtonHref" value="CTA Button Link" />
                                                <TextInput
                                                    id="ctaButtonHref"
                                                    value={form.data.ctaButtonHref}
                                                    onChange={(e) => form.setData('ctaButtonHref', e.target.value)}
                                                    className="mt-1 block w-full"
                                                    placeholder="/appointments"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4 border-t border-gray-100">
                                        <PrimaryButton disabled={form.processing}>
                                            Save &ldquo;{activePage.label}&rdquo; Content
                                        </PrimaryButton>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

