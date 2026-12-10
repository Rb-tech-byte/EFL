import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

interface SettingsCardItem {
    name: string;
    description: string;
    href: string;
    badge?: string;
}

interface SettingsGroup {
    title: string;
    subtitle: string;
    items: SettingsCardItem[];
}

const SETTINGS_GROUPS: SettingsGroup[] = [
    {
        title: 'General, Branding & CMS',
        subtitle: 'Core site identity, navigation, homepage, footer, and official printable document branding.',
        items: [
            { name: 'System', description: 'Site name, logo, favicon, timezone, and date/time formats.', href: '/admin/settings/system' },
            { name: 'Homepage', description: 'Hero banners, announcement badge, feature highlights, and CTA blocks.', href: '/admin/settings/homepage' },
            { name: 'Public Pages CMS', description: 'Edit Who We Are, Connect, Community, Living, Application, Support & Expert Advice pages.', href: '/admin/settings/pages', badge: 'Full CMS' },
            { name: 'Header Menu', description: 'Manage top navigation mega-menu columns and links.', href: '/admin/menu' },
            { name: 'Footer CMS', description: 'Footer links, office address, WhatsApp widget, and legal links.', href: '/admin/settings/footer' },
            { name: 'Stamp & Letterhead', description: 'Official letterhead, company stamp, signatory name, and signature.', href: '/admin/settings/documents', badge: 'Documents' },
            { name: 'Panel', description: 'Admin dashboard layout, appearance, and interface preferences.', href: '/admin/settings/panel' },
            { name: 'Languages', description: 'Default locale and supported languages configuration.', href: '/admin/settings/languages' },
        ],
    },
    {
        title: 'Communications & Advising',
        subtitle: 'Configure outbound email, SMS alerts, live video counseling, and messaging channels.',
        items: [
            { name: 'Email Server', description: 'SMTP host, port, TLS/SSL encryption, and sender identity.', href: '/admin/settings/email' },
            { name: 'SMS', description: 'SMS gateway credentials for applicant reminders and alerts.', href: '/admin/settings/sms' },
            { name: 'Live Meet', description: 'Zoom and Google Meet settings for advisor consultations.', href: '/admin/settings/live-meet' },
            { name: 'Chat Messenger', description: 'Real-time chat and live support messenger configuration.', href: '/admin/settings/chat' },
        ],
    },
    {
        title: 'Infrastructure & Billing',
        subtitle: 'File storage drivers, payment processors, and push notification services.',
        items: [
            { name: 'Storage', description: 'Local disk, Cloudflare R2, and S3-compatible bucket settings.', href: '/admin/settings/storage' },
            { name: 'Payment Gateway', description: 'Checkout payment providers, currencies, and API keys.', href: '/admin/settings/payment' },
            { name: 'Firebase', description: 'Firebase project credentials for real-time push notifications.', href: '/admin/settings/firebase' },
        ],
    },
];

export default function SettingsHub() {
    const { basePath = '' } = usePage().props as any;

    const resolveHref = (href: string) => {
        const normalized = href.startsWith('/') ? href : `/${href}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Settings Center</h2>}>
            <Head title="Settings Center" />

            <div className="py-10">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    {SETTINGS_GROUPS.map((group) => (
                        <section key={group.title} className="space-y-4">
                            <div className="border-b border-gray-200 pb-2">
                                <h3 className="text-base font-bold text-gray-900">{group.title}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">{group.subtitle}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {group.items.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={resolveHref(item.href)}
                                        className="group bg-white rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md p-5 transition-all flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="text-sm font-bold text-gray-900 group-hover:text-primary-700 transition-colors">
                                                    {item.name}
                                                </h4>
                                                {item.badge && (
                                                    <span className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 text-[10px] font-bold uppercase tracking-wider">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{item.description}</p>
                                        </div>
                                        <div className="mt-4 text-xs font-bold text-primary-600 group-hover:translate-x-0.5 transition-transform">
                                            Configure &rarr;
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

