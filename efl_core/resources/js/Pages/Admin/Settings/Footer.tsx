import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import Card, { CardContent, CardHeader, CardTitle } from '@/Components/Card';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

interface FooterLink {
    label: string;
    href: string;
    highlight?: boolean;
}

interface FooterConfig {
    brand_name: string;
    brand_subtitle: string;
    brand_description: string;
    platform_title: string;
    platform_links: FooterLink[];
    resources_title: string;
    resources_links: FooterLink[];
    contact_title: string;
    office_address: string;
    contact_email: string;
    whatsapp_number: string;
    whatsapp_prefill: string;
    whatsapp_widget_enabled: boolean;
    whatsapp_widget_label: string;
    cta_label: string;
    cta_href: string;
    social_links: {
        facebook: string;
        instagram: string;
        linkedin: string;
        twitter: string;
        youtube: string;
    };
    copyright_text: string;
    legal_links: FooterLink[];
}

export default function FooterSettings({ footerConfig }: { footerConfig: FooterConfig }) {
    const { flash } = usePage().props as any;
    const { data, setData, post, processing, errors, recentlySuccessful } = useForm<FooterConfig>({
        ...footerConfig,
        platform_links: footerConfig.platform_links || [],
        resources_links: footerConfig.resources_links || [],
        legal_links: footerConfig.legal_links || [],
        social_links: {
            facebook: footerConfig.social_links?.facebook || '',
            instagram: footerConfig.social_links?.instagram || '',
            linkedin: footerConfig.social_links?.linkedin || '',
            twitter: footerConfig.social_links?.twitter || '',
            youtube: footerConfig.social_links?.youtube || '',
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.footer.update'), { preserveScroll: true });
    };

    const updateLink = (
        field: 'platform_links' | 'resources_links' | 'legal_links',
        index: number,
        key: keyof FooterLink,
        value: string | boolean
    ) => {
        const updated = [...data[field]];
        updated[index] = { ...updated[index], [key]: value };
        setData(field, updated);
    };

    const addLink = (field: 'platform_links' | 'resources_links' | 'legal_links') => {
        const item: FooterLink =
            field === 'resources_links'
                ? { label: '', href: '/', highlight: false }
                : { label: '', href: '/' };
        setData(field, [...data[field], item]);
    };

    const removeLink = (field: 'platform_links' | 'resources_links' | 'legal_links', index: number) => {
        setData(
            field,
            data[field].filter((_, i) => i !== index)
        );
    };

    const moveLink = (
        field: 'platform_links' | 'resources_links' | 'legal_links',
        index: number,
        direction: -1 | 1
    ) => {
        const target = index + direction;
        if (target < 0 || target >= data[field].length) return;
        const updated = [...data[field]];
        const temp = updated[index];
        updated[index] = updated[target];
        updated[target] = temp;
        setData(field, updated);
    };

    const cleanWhatsappDigits = (data.whatsapp_number || '').replace(/[^0-9]/g, '');

    return (
        <AuthenticatedLayout header="Footer CMS & WhatsApp Widget">
            <Head title="Footer CMS Settings" />

            <div className="max-w-5xl mx-auto space-y-6 pb-12">
                {(flash?.success || recentlySuccessful) && (
                    <div className="p-4 rounded-xl bg-primary-50 border border-primary-200 text-primary-800 text-sm font-semibold">
                        {flash?.success || 'Footer CMS settings saved successfully.'}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 1. Brand Identity & Social Links */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Brand Identity &amp; Description</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="brand_name" value="Brand Title" />
                                    <TextInput
                                        id="brand_name"
                                        value={data.brand_name}
                                        onChange={(e) => setData('brand_name', e.target.value)}
                                        className="mt-1 block w-full"
                                        placeholder="Liberty"
                                        required
                                    />
                                    {errors.brand_name && <p className="text-xs text-red-600 mt-1">{errors.brand_name}</p>}
                                </div>
                                <div>
                                    <InputLabel htmlFor="brand_subtitle" value="Brand Subtitle" />
                                    <TextInput
                                        id="brand_subtitle"
                                        value={data.brand_subtitle}
                                        onChange={(e) => setData('brand_subtitle', e.target.value)}
                                        className="mt-1 block w-full"
                                        placeholder="Study Abroad"
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="brand_description" value="Footer Brand Statement" />
                                <textarea
                                    id="brand_description"
                                    rows={3}
                                    value={data.brand_description}
                                    onChange={(e) => setData('brand_description', e.target.value)}
                                    className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm text-sm"
                                />
                            </div>

                            <div className="pt-2 border-t border-gray-100">
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                                    Optional Social Media URLs (leave blank to hide)
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {(['facebook', 'instagram', 'linkedin', 'twitter', 'youtube'] as const).map((net) => (
                                        <div key={net}>
                                            <InputLabel htmlFor={`social_${net}`} value={net.charAt(0).toUpperCase() + net.slice(1)} />
                                            <TextInput
                                                id={`social_${net}`}
                                                value={data.social_links[net]}
                                                onChange={(e) =>
                                                    setData('social_links', { ...data.social_links, [net]: e.target.value })
                                                }
                                                className="mt-1 block w-full text-xs"
                                                placeholder={`https://${net}.com/...`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 2. Platform Column */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Column 1 — Platform Links</CardTitle>
                            <SecondaryButton type="button" onClick={() => addLink('platform_links')}>
                                + Add Link
                            </SecondaryButton>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="max-w-sm">
                                <InputLabel htmlFor="platform_title" value="Column Heading" />
                                <TextInput
                                    id="platform_title"
                                    value={data.platform_title}
                                    onChange={(e) => setData('platform_title', e.target.value)}
                                    className="mt-1 block w-full"
                                    required
                                />
                            </div>

                            <div className="space-y-2.5">
                                {data.platform_links.map((link, idx) => (
                                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-gray-50 border border-gray-200">
                                        <div className="md:col-span-5">
                                            <TextInput
                                                value={link.label}
                                                onChange={(e) => updateLink('platform_links', idx, 'label', e.target.value)}
                                                className="w-full text-sm"
                                                placeholder="Link Label (e.g. Universities)"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <TextInput
                                                value={link.href}
                                                onChange={(e) => updateLink('platform_links', idx, 'href', e.target.value)}
                                                className="w-full text-sm font-mono"
                                                placeholder="/universities"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-2 flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveLink('platform_links', idx, -1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                                title="Move Up"
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveLink('platform_links', idx, 1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                                title="Move Down"
                                            >
                                                ↓
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeLink('platform_links', idx)}
                                                className="px-2.5 py-1.5 text-xs font-bold rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                                                title="Remove"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3. Resources Column */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Column 2 — Resources Links</CardTitle>
                            <SecondaryButton type="button" onClick={() => addLink('resources_links')}>
                                + Add Link
                            </SecondaryButton>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="max-w-sm">
                                <InputLabel htmlFor="resources_title" value="Column Heading" />
                                <TextInput
                                    id="resources_title"
                                    value={data.resources_title}
                                    onChange={(e) => setData('resources_title', e.target.value)}
                                    className="mt-1 block w-full"
                                    required
                                />
                            </div>

                            <div className="space-y-2.5">
                                {data.resources_links.map((link, idx) => (
                                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-gray-50 border border-gray-200">
                                        <div className="md:col-span-4">
                                            <TextInput
                                                value={link.label}
                                                onChange={(e) => updateLink('resources_links', idx, 'label', e.target.value)}
                                                className="w-full text-sm"
                                                placeholder="Link Label"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-4">
                                            <TextInput
                                                value={link.href}
                                                onChange={(e) => updateLink('resources_links', idx, 'href', e.target.value)}
                                                className="w-full text-sm font-mono"
                                                placeholder="/appointments"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-2 flex items-center gap-1.5">
                                            <input
                                                type="checkbox"
                                                id={`res_hi_${idx}`}
                                                checked={!!link.highlight}
                                                onChange={(e) => updateLink('resources_links', idx, 'highlight', e.target.checked)}
                                                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                            />
                                            <label htmlFor={`res_hi_${idx}`} className="text-xs font-medium text-gray-600">
                                                Gold accent
                                            </label>
                                        </div>
                                        <div className="md:col-span-2 flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveLink('resources_links', idx, -1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveLink('resources_links', idx, 1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                            >
                                                ↓
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeLink('resources_links', idx)}
                                                className="px-2.5 py-1.5 text-xs font-bold rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* 4. Contact & Support + WhatsApp Support Widget */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Column 3 — Contact, Support &amp; WhatsApp Widget</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="contact_title" value="Section Heading" />
                                    <TextInput
                                        id="contact_title"
                                        value={data.contact_title}
                                        onChange={(e) => setData('contact_title', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="office_address" value="Office Address / Location" />
                                    <TextInput
                                        id="office_address"
                                        value={data.office_address}
                                        onChange={(e) => setData('office_address', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="contact_email" value="Support Email" />
                                    <TextInput
                                        id="contact_email"
                                        type="email"
                                        value={data.contact_email}
                                        onChange={(e) => setData('contact_email', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="whatsapp_number" value="WhatsApp Support Number" />
                                    <TextInput
                                        id="whatsapp_number"
                                        value={data.whatsapp_number}
                                        onChange={(e) => setData('whatsapp_number', e.target.value)}
                                        className="mt-1 block w-full"
                                        placeholder="+255 747 003 357"
                                    />
                                    {cleanWhatsappDigits && (
                                        <p className="text-[11px] text-gray-500 mt-1">
                                            Link target: https://wa.me/{cleanWhatsappDigits}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <InputLabel htmlFor="cta_label" value="Contact CTA Button Label" />
                                    <TextInput
                                        id="cta_label"
                                        value={data.cta_label}
                                        onChange={(e) => setData('cta_label', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="cta_href" value="Contact CTA Button URL" />
                                    <TextInput
                                        id="cta_href"
                                        value={data.cta_href}
                                        onChange={(e) => setData('cta_href', e.target.value)}
                                        className="mt-1 block w-full font-mono"
                                    />
                                </div>
                            </div>

                            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-bold text-emerald-900">Floating WhatsApp Support Icon Widget</p>
                                        <p className="text-xs text-emerald-700">
                                            Displays a persistent WhatsApp Support button at the bottom-left corner of public pages alongside the footer WhatsApp icon.
                                        </p>
                                    </div>
                                    <label className="inline-flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={!!data.whatsapp_widget_enabled}
                                            onChange={(e) => setData('whatsapp_widget_enabled', e.target.checked)}
                                            className="rounded border-emerald-300 text-primary-600 focus:ring-primary-500 h-5 w-5"
                                        />
                                        <span className="text-xs font-bold text-emerald-900">Enabled</span>
                                    </label>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="whatsapp_widget_label" value="WhatsApp Button Tooltip / Label" />
                                        <TextInput
                                            id="whatsapp_widget_label"
                                            value={data.whatsapp_widget_label}
                                            onChange={(e) => setData('whatsapp_widget_label', e.target.value)}
                                            className="mt-1 block w-full text-sm"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="whatsapp_prefill" value="Default Prefilled WhatsApp Message" />
                                        <TextInput
                                            id="whatsapp_prefill"
                                            value={data.whatsapp_prefill}
                                            onChange={(e) => setData('whatsapp_prefill', e.target.value)}
                                            className="mt-1 block w-full text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 5. Bottom Legal Bar & Copyright */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Bottom Bar — Copyright &amp; Legal Links</CardTitle>
                            <SecondaryButton type="button" onClick={() => addLink('legal_links')}>
                                + Add Legal Link
                            </SecondaryButton>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <InputLabel htmlFor="copyright_text" value="Copyright Notice (use {year} for automatic current year)" />
                                <TextInput
                                    id="copyright_text"
                                    value={data.copyright_text}
                                    onChange={(e) => setData('copyright_text', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                            </div>

                            <div className="space-y-2.5">
                                {data.legal_links.map((link, idx) => (
                                    <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-gray-50 border border-gray-200">
                                        <div className="md:col-span-5">
                                            <TextInput
                                                value={link.label}
                                                onChange={(e) => updateLink('legal_links', idx, 'label', e.target.value)}
                                                className="w-full text-sm"
                                                placeholder="Privacy Policy"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-5">
                                            <TextInput
                                                value={link.href}
                                                onChange={(e) => updateLink('legal_links', idx, 'href', e.target.value)}
                                                className="w-full text-sm font-mono"
                                                placeholder="/privacy"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-2 flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveLink('legal_links', idx, -1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveLink('legal_links', idx, 1)}
                                                className="px-2 py-1.5 text-xs font-bold rounded bg-white border border-gray-300 hover:bg-gray-100"
                                            >
                                                ↓
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeLink('legal_links', idx)}
                                                className="px-2.5 py-1.5 text-xs font-bold rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <PrimaryButton disabled={processing} className="px-8 py-3">
                            {processing ? 'Saving Footer CMS...' : 'Save Footer CMS Changes'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}

