import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import Modal from '@/Components/Modal';
import {
    AdminPagination,
    AdminTableFilterConfig,
    AdminTableToolbar,
    ExportColumn,
    useAdminTable,
} from '@/Components/AdminTableControls';
import { useMemo, useState } from 'react';
import {
    CheckCircleIcon,
    ExclamationTriangleIcon,
    PaperAirplaneIcon,
    ArrowPathIcon,
    TrashIcon,
    EyeIcon,
    EnvelopeIcon,
    DevicePhoneMobileIcon,
    ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';

interface NotificationLogRow {
    id: number;
    channel: 'email' | 'sms' | 'message';
    event_type: string;
    recipient: string;
    recipient_name?: string | null;
    subject?: string | null;
    body_preview?: string | null;
    status: 'sent' | 'logged' | 'failed';
    error_message?: string | null;
    payload?: Record<string, any> | null;
    created_at?: string | null;
    created_human?: string | null;
}

interface ActiveMailerSummary {
    driver: string;
    host: string;
    port: number;
    encryption: string;
    username: string;
    from_address: string;
    from_name: string;
    db_configured: boolean;
}

interface LogStats {
    total: number;
    sent: number;
    logged: number;
    failed: number;
    email_count: number;
    sms_count: number;
    message_count: number;
}

interface Props {
    settings: Record<string, { value?: string | null }>;
    activeMailer: ActiveMailerSummary;
    triggers: Record<string, boolean>;
    logs: NotificationLogRow[];
    logStats: LogStats;
}

const TRIGGER_LABELS: { key: string; title: string; description: string }[] = [
    {
        key: 'notify_welcome',
        title: 'Registration Welcome Email & SMS',
        description: 'Send LSA-branded welcome email, SMS, and portal greeting immediately after registration.',
    },
    {
        key: 'notify_password_reset',
        title: 'Password Reset Links',
        description: 'Deliver LSA-branded password recovery emails via /forgot-password.',
    },
    {
        key: 'notify_application_submitted',
        title: 'Application Submitted Alerts',
        description: 'Confirm application receipt to students and notify admissions admins.',
    },
    {
        key: 'notify_application_status',
        title: 'Application Decisions (Accepted / Rejected / Under Review)',
        description: 'Notify applicants via email, SMS, and portal message on every application status update.',
    },
    {
        key: 'notify_appointments',
        title: 'Consultation Appointments',
        description: 'Send confirmations and status updates when sessions are booked, confirmed, completed, or cancelled.',
    },
    {
        key: 'notify_enquiries',
        title: 'Public Study Enquiries',
        description: 'Send acknowledgement to prospective students and alert admissions counsellors.',
    },
    {
        key: 'notify_messages',
        title: 'Direct Portal Messages',
        description: 'Alert recipients by email whenever a counselor or student sends a portal message.',
    },
    {
        key: 'notify_marketplace',
        title: 'Digital Library & Author Updates',
        description: 'Notify authors when profiles are approved/rejected or books are published/unpublished.',
    },
    {
        key: 'notify_sms_enabled',
        title: 'Companion LSA SMS Alerts',
        description: 'Dispatch LSA-branded SMS notifications alongside emails whenever a phone number is on file.',
    },
];

function formatEventLabel(eventType: string): string {
    return eventType
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
}

export default function EmailSettings({
    settings,
    activeMailer,
    triggers,
    logs = [],
    logStats,
}: Props) {
    const pageProps = usePage().props as any;
    const flashSuccess = pageProps?.flash?.success;
    const flashError = pageProps?.flash?.error;

    const [showPassword, setShowPassword] = useState(false);
    const [selectedLog, setSelectedLog] = useState<NotificationLogRow | null>(null);
    const [resendingId, setResendingId] = useState<number | null>(null);

    const { data, setData, post, processing, errors } = useForm({
        mail_driver: settings?.mail_driver?.value || activeMailer?.driver || 'smtp',
        mail_host: settings?.mail_host?.value || activeMailer?.host || '',
        mail_port: String(settings?.mail_port?.value || activeMailer?.port || '465'),
        mail_username: settings?.mail_username?.value || activeMailer?.username || '',
        mail_password: settings?.mail_password?.value || '',
        mail_encryption: settings?.mail_encryption?.value || 'ssl',
        mail_from_address: settings?.mail_from_address?.value || activeMailer?.from_address || 'info@libertystudyabroad.com',
        mail_from_name: settings?.mail_from_name?.value || activeMailer?.from_name || 'Liberty Study Abroad Consultancy',
        notify_welcome: triggers?.notify_welcome ?? true,
        notify_password_reset: triggers?.notify_password_reset ?? true,
        notify_application_submitted: triggers?.notify_application_submitted ?? true,
        notify_application_status: triggers?.notify_application_status ?? true,
        notify_appointments: triggers?.notify_appointments ?? true,
        notify_enquiries: triggers?.notify_enquiries ?? true,
        notify_messages: triggers?.notify_messages ?? true,
        notify_marketplace: triggers?.notify_marketplace ?? true,
        notify_sms_enabled: triggers?.notify_sms_enabled ?? true,
    });

    const testForm = useForm({
        test_email: pageProps?.auth?.user?.email || 'info@libertystudyabroad.com',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.email.update'), { preserveScroll: true });
    };

    const sendTest = (e: React.FormEvent) => {
        e.preventDefault();
        testForm.post(route('admin.settings.email.test'), { preserveScroll: true });
    };

    const handleResend = (log: NotificationLogRow) => {
        setResendingId(log.id);
        router.post(
            route('admin.settings.email.logs.resend', log.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setResendingId(null),
            }
        );
    };

    const handleClearLogs = () => {
        if (!confirm('Clear all notification delivery logs? This cannot be undone.')) return;
        router.delete(route('admin.settings.email.logs.clear'), { preserveScroll: true });
    };

    const eventOptions = useMemo(() => {
        const unique = Array.from(new Set(logs.map((l) => l.event_type))).sort();
        return unique.map((ev) => ({ label: formatEventLabel(ev), value: ev }));
    }, [logs]);

    const filters = useMemo<AdminTableFilterConfig<NotificationLogRow>[]>(
        () => [
            {
                key: 'channel',
                label: 'Channels',
                options: [
                    { label: 'Email', value: 'email' },
                    { label: 'SMS', value: 'sms' },
                    { label: 'Portal Message', value: 'message' },
                ],
                match: (item, val) => item.channel === val,
            },
            {
                key: 'status',
                label: 'Statuses',
                options: [
                    { label: 'Sent', value: 'sent' },
                    { label: 'Logged (Local/Dev)', value: 'logged' },
                    { label: 'Failed', value: 'failed' },
                ],
                match: (item, val) => item.status === val,
            },
            {
                key: 'event_type',
                label: 'Events',
                options: eventOptions,
                match: (item, val) => item.event_type === val,
            },
        ],
        [eventOptions]
    );

    const table = useAdminTable<NotificationLogRow>({
        items: logs,
        defaultPerPage: 5,
        searchText: (item) =>
            [
                item.recipient,
                item.recipient_name,
                item.subject,
                item.event_type,
                item.body_preview,
                item.error_message,
                item.status,
                item.channel,
            ]
                .filter(Boolean)
                .join(' '),
        filters,
    });

    const exportColumns: ExportColumn<NotificationLogRow>[] = [
        { header: 'ID', accessor: (r) => r.id },
        { header: 'Channel', accessor: (r) => r.channel.toUpperCase() },
        { header: 'Event', accessor: (r) => formatEventLabel(r.event_type) },
        { header: 'Recipient', accessor: (r) => r.recipient },
        { header: 'Name', accessor: (r) => r.recipient_name || '' },
        { header: 'Subject', accessor: (r) => r.subject || '' },
        { header: 'Status', accessor: (r) => r.status.toUpperCase() },
        { header: 'Error', accessor: (r) => r.error_message || '' },
        { header: 'Timestamp', accessor: (r) => r.created_at || '' },
    ];

    const statusBadge = (status: string) => {
        if (status === 'sent') {
            return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
        }
        if (status === 'logged') {
            return 'bg-amber-100 text-amber-800 border border-amber-200';
        }
        return 'bg-red-100 text-red-800 border border-red-200';
    };

    const channelBadge = (channel: string) => {
        if (channel === 'email') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-50 text-primary-800 border border-primary-200">
                    <EnvelopeIcon className="w-3.5 h-3.5" /> Email
                </span>
            );
        }
        if (channel === 'sms') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-50 text-primary-800 border border-primary-200">
                    <DevicePhoneMobileIcon className="w-3.5 h-3.5" /> SMS
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-secondary-50 text-secondary-800 border border-secondary-200">
                <ChatBubbleLeftRightIcon className="w-3.5 h-3.5" /> Message
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                        <h2 className="font-bold text-xl text-gray-900 leading-tight">
                            Email Server & Notification Center
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Configure live SMTP delivery, automated LSA triggers, and audit every Email, SMS, and Portal notification event.
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200 text-xs font-bold text-primary-800">
                        <span className="w-2 h-2 rounded-full bg-primary-600" />
                        Active Driver: {activeMailer?.driver?.toUpperCase() || 'LOG'}
                        {activeMailer?.host ? ` • ${activeMailer.host}:${activeMailer.port}` : ''}
                    </div>
                </div>
            }
        >
            <Head title="Email Server & Notification Logs" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Flash alerts */}
                    {flashSuccess && (
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
                            <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{flashSuccess}</span>
                        </div>
                    )}
                    {flashError && (
                        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-medium">
                            <ExclamationTriangleIcon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            <span>{flashError}</span>
                        </div>
                    )}

                    {/* Delivery Overview Metrics */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Events Logged</div>
                            <div className="text-2xl font-extrabold text-gray-900 mt-1">{logStats?.total ?? 0}</div>
                            <div className="text-xs text-gray-500 mt-1">
                                {logStats?.email_count ?? 0} Email &bull; {logStats?.sms_count ?? 0} SMS &bull; {logStats?.message_count ?? 0} Messages
                            </div>
                        </div>
                        <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Delivered (Sent)</div>
                            <div className="text-2xl font-extrabold text-emerald-700 mt-1">{logStats?.sent ?? 0}</div>
                            <div className="text-xs text-gray-500 mt-1">Dispatched via active transport</div>
                        </div>
                        <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-wider text-amber-700">Recorded (Log Mode)</div>
                            <div className="text-2xl font-extrabold text-amber-700 mt-1">{logStats?.logged ?? 0}</div>
                            <div className="text-xs text-gray-500 mt-1">Captured locally without live SMTP</div>
                        </div>
                        <div className="bg-white rounded-xl border border-red-200 p-4 shadow-sm">
                            <div className="text-xs font-bold uppercase tracking-wider text-red-700">Delivery Failures</div>
                            <div className="text-2xl font-extrabold text-red-700 mt-1">{logStats?.failed ?? 0}</div>
                            <div className="text-xs text-gray-500 mt-1">Inspect &amp; resend below</div>
                        </div>
                    </div>

                    {/* Configuration & Live Test Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left 2 cols: SMTP & Trigger Settings */}
                        <div className="lg:col-span-2 bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                            <form onSubmit={submit} className="space-y-6">
                                <div className="border-b border-gray-100 pb-3">
                                    <h3 className="text-base font-bold text-gray-900">Mail Server Credentials</h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Applied automatically at runtime to all password resets, welcome emails, and status alerts. For cPanel use port <strong>465 (SSL)</strong> or <strong>587 (TLS)</strong>.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="mail_driver" value="Mail Driver" />
                                        <select
                                            id="mail_driver"
                                            value={data.mail_driver}
                                            onChange={(e) => setData('mail_driver', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                        >
                                            <option value="smtp">SMTP (Production Inbox Delivery)</option>
                                            <option value="log">Log (Local Dev / Testing)</option>
                                            <option value="sendmail">Sendmail</option>
                                            <option value="ses">Amazon SES</option>
                                            <option value="postmark">Postmark</option>
                                            <option value="resend">Resend</option>
                                            <option value="failover">Failover (SMTP &rarr; Log)</option>
                                        </select>
                                        <InputError message={errors.mail_driver} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="mail_encryption" value="Encryption / Security" />
                                        <select
                                            id="mail_encryption"
                                            value={data.mail_encryption}
                                            onChange={(e) => setData('mail_encryption', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                        >
                                            <option value="ssl">SSL / SMTPS (Port 465)</option>
                                            <option value="tls">TLS / STARTTLS (Port 587)</option>
                                            <option value="none">None</option>
                                        </select>
                                        <InputError message={errors.mail_encryption} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2">
                                        <InputLabel htmlFor="mail_host" value="SMTP Host" />
                                        <TextInput
                                            id="mail_host"
                                            value={data.mail_host}
                                            onChange={(e) => setData('mail_host', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="mail.libertystudyabroad.com"
                                        />
                                        <InputError message={errors.mail_host} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="mail_port" value="SMTP Port" />
                                        <TextInput
                                            id="mail_port"
                                            value={data.mail_port}
                                            onChange={(e) => setData('mail_port', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="465"
                                        />
                                        <InputError message={errors.mail_port} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="mail_username" value="SMTP Username" />
                                        <TextInput
                                            id="mail_username"
                                            value={data.mail_username}
                                            onChange={(e) => setData('mail_username', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="info@libertystudyabroad.com"
                                        />
                                        <InputError message={errors.mail_username} className="mt-1" />
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between">
                                            <InputLabel htmlFor="mail_password" value="SMTP Password" />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="text-xs font-semibold text-primary-700 hover:underline cursor-pointer"
                                            >
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </div>
                                        <TextInput
                                            id="mail_password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.mail_password}
                                            onChange={(e) => setData('mail_password', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="Mailbox / App password"
                                        />
                                        <InputError message={errors.mail_password} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="mail_from_address" value="From Email Address" />
                                        <TextInput
                                            id="mail_from_address"
                                            type="email"
                                            value={data.mail_from_address}
                                            onChange={(e) => setData('mail_from_address', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="info@libertystudyabroad.com"
                                        />
                                        <InputError message={errors.mail_from_address} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="mail_from_name" value="From Display Name" />
                                        <TextInput
                                            id="mail_from_name"
                                            value={data.mail_from_name}
                                            onChange={(e) => setData('mail_from_name', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="Liberty Study Abroad Consultancy"
                                        />
                                        <InputError message={errors.mail_from_name} className="mt-1" />
                                    </div>
                                </div>

                                {/* Automated Event Triggers */}
                                <div className="pt-4 border-t border-gray-100">
                                    <h3 className="text-base font-bold text-gray-900">Automated LSA Notification Triggers</h3>
                                    <p className="text-xs text-gray-500 mt-0.5 mb-4">
                                        Control which system actions automatically send branded Liberty Study Abroad emails, SMS alerts, and portal messages.
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {TRIGGER_LABELS.map((item) => (
                                            <label
                                                key={item.key}
                                                className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-primary-300 bg-gray-50/50 cursor-pointer transition"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean((data as any)[item.key])}
                                                    onChange={(e) => setData(item.key as any, e.target.checked)}
                                                    className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                                />
                                                <div>
                                                    <div className="text-xs font-bold text-gray-900">{item.title}</div>
                                                    <div className="text-[11px] text-gray-500 leading-snug mt-0.5">{item.description}</div>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-end pt-2">
                                    <PrimaryButton disabled={processing}>
                                        {processing ? 'Saving...' : 'Save Email & Trigger Settings'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>

                        {/* Right col: Live Test Email & Branded Template Summary */}
                        <div className="space-y-6">
                            <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <PaperAirplaneIcon className="w-5 h-5 text-primary-700" />
                                    <h3 className="text-base font-bold text-gray-900">Send Live Test Email</h3>
                                </div>
                                <p className="text-xs text-gray-500 mb-4">
                                    Verify SMTP authentication, TLS/SSL handshake, and your Liberty Study Abroad branded HTML + plain-text template.
                                </p>
                                <form onSubmit={sendTest} className="space-y-4">
                                    <div>
                                        <InputLabel htmlFor="test_email" value="Recipient Email Address" />
                                        <TextInput
                                            id="test_email"
                                            type="email"
                                            value={testForm.data.test_email}
                                            onChange={(e) => testForm.setData('test_email', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="recipient@example.com"
                                            required
                                        />
                                        <InputError message={testForm.errors.test_email} className="mt-1" />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={testForm.processing}
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-700 hover:bg-primary-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition disabled:opacity-50 cursor-pointer"
                                    >
                                        <PaperAirplaneIcon className="w-4 h-4" />
                                        {testForm.processing ? 'Sending Test...' : 'Send Branded Test Email'}
                                    </button>
                                </form>
                            </div>

                            {/* Branded Template Preview Card */}
                            <div className="bg-gradient-to-br from-[#072614] to-[#005020] text-white rounded-xl p-5 shadow-sm border border-primary-800">
                                <div className="flex items-center gap-3 pb-3 border-b border-white/15">
                                    <div className="w-10 h-10 rounded-lg bg-[#e09800] text-[#072614] font-black text-xs flex items-center justify-center">
                                        LSA
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold">Liberty Study Abroad Consultancy</div>
                                        <div className="text-[10px] tracking-[0.18em] text-[#f5b82e] font-bold">
                                            DREAM &bull; PLAN &bull; STUDY &bull; ACHIEVE
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-3 text-xs text-emerald-100 space-y-2 leading-relaxed">
                                    <p>
                                        Every email uses multipart <strong>HTML + Plain-Text</strong> templates with LSA Forest Green &amp; Gold branding, structured status badges, detail summaries, and verified contact headers.
                                    </p>
                                    <p className="text-[11px] text-emerald-200/90 pt-1">
                                        P.O. Box 20833, Dar-es-salaam, Tanzania &bull; T: +255 774 059 981 &bull; WhatsApp: +255 774 059 981
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notification Event Logs Table */}
                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                    Email, SMS &amp; Portal Notification Event Logs
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Real-time audit trail of every welcome email, password reset, application decision (accepted/rejected/under review), consultation, and direct message notification.
                                </p>
                            </div>
                            {logs.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleClearLogs}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition cursor-pointer self-start sm:self-auto"
                                >
                                    <TrashIcon className="w-4 h-4" /> Clear Logs
                                </button>
                            )}
                        </div>

                        <AdminTableToolbar
                            search={table.search}
                            onSearchChange={table.setSearch}
                            searchPlaceholder="Search recipient, event, subject, or error..."
                            filters={filters}
                            filterValues={table.filterValues}
                            onFilterChange={table.setFilter}
                            hasActiveFilters={table.hasActiveFilters}
                            onResetFilters={table.resetFilters}
                            totalCount={table.rawItems.length}
                            filteredCount={table.totalItems}
                            exportFilename="lsa-notification-logs"
                            exportTitle="Notification Event Logs"
                            exportColumns={exportColumns}
                            exportItems={table.filteredItems}
                        />

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Channel</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Event</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Recipient</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Subject / Preview</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200 text-sm">
                                    {table.paginatedItems.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                                                No notification events recorded yet. Send a test email above or trigger a workflow to inspect delivery logs here.
                                            </td>
                                        </tr>
                                    ) : (
                                        table.paginatedItems.map((log) => (
                                            <tr key={log.id} className="hover:bg-gray-50/70">
                                                <td className="px-4 py-3 whitespace-nowrap">{channelBadge(log.channel)}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className="text-xs font-bold text-gray-800">
                                                        {formatEventLabel(log.event_type)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="text-xs font-semibold text-gray-900">{log.recipient}</div>
                                                    {log.recipient_name && (
                                                        <div className="text-[11px] text-gray-500">{log.recipient_name}</div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 max-w-xs">
                                                    <div className="text-xs font-semibold text-gray-900 truncate">
                                                        {log.subject || '—'}
                                                    </div>
                                                    <div className="text-[11px] text-gray-500 truncate">
                                                        {log.error_message ? (
                                                            <span className="text-red-600 font-medium">{log.error_message}</span>
                                                        ) : (
                                                            log.body_preview || ''
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className={`px-2.5 py-0.5 text-[11px] font-bold uppercase rounded-full ${statusBadge(log.status)}`}>
                                                        {log.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                                                    <div>{log.created_human || '—'}</div>
                                                    <div className="text-[10px] text-gray-400">{log.created_at}</div>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedLog(log)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md cursor-pointer"
                                                            title="Inspect details"
                                                        >
                                                            <EyeIcon className="w-3.5 h-3.5" /> View
                                                        </button>
                                                        {(log.channel === 'email' || log.channel === 'sms') && (
                                                            <button
                                                                type="button"
                                                                disabled={resendingId === log.id}
                                                                onClick={() => handleResend(log)}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-md disabled:opacity-50 cursor-pointer"
                                                                title="Resend notification"
                                                            >
                                                                <ArrowPathIcon className={`w-3.5 h-3.5 ${resendingId === log.id ? 'animate-spin' : ''}`} />
                                                                Resend
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <AdminPagination
                            currentPage={table.currentPage}
                            totalPages={table.totalPages}
                            totalItems={table.totalItems}
                            startIndex={table.startIndex}
                            endIndex={table.endIndex}
                            perPage={table.perPage}
                            onPageChange={table.setPage}
                            onPerPageChange={table.setPerPage}
                        />
                    </div>
                </div>
            </div>

            {/* Log Inspection Modal */}
            <Modal show={Boolean(selectedLog)} onClose={() => setSelectedLog(null)} maxWidth="2xl">
                {selectedLog && (
                    <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between border-b border-gray-200 pb-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    {channelBadge(selectedLog.channel)}
                                    <span className={`px-2 py-0.5 text-[11px] font-bold uppercase rounded-full ${statusBadge(selectedLog.status)}`}>
                                        {selectedLog.status}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mt-2">
                                    {selectedLog.subject || formatEventLabel(selectedLog.event_type)}
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Event: <strong>{formatEventLabel(selectedLog.event_type)}</strong> &bull; {selectedLog.created_at}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-gray-50 p-3.5 rounded-lg border border-gray-200">
                            <div>
                                <span className="text-gray-500 font-semibold">Recipient:</span>{' '}
                                <span className="font-bold text-gray-900">{selectedLog.recipient}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 font-semibold">Name:</span>{' '}
                                <span className="font-bold text-gray-900">{selectedLog.recipient_name || '—'}</span>
                            </div>
                        </div>

                        {selectedLog.error_message && (
                            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-mono break-all">
                                <div className="font-bold uppercase text-red-700 mb-1 font-sans">Delivery Error</div>
                                {selectedLog.error_message}
                            </div>
                        )}

                        <div>
                            <div className="text-xs font-bold uppercase text-gray-500 mb-1">Content Preview</div>
                            <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-800 whitespace-pre-line">
                                {selectedLog.body_preview || 'No preview available.'}
                            </div>
                        </div>

                        {selectedLog.payload && Object.keys(selectedLog.payload).length > 0 && (
                            <div>
                                <div className="text-xs font-bold uppercase text-gray-500 mb-1">Metadata / Payload</div>
                                <pre className="p-3 rounded-lg bg-gray-900 text-emerald-200 text-[11px] overflow-x-auto max-h-56">
                                    {JSON.stringify(selectedLog.payload, null, 2)}
                                </pre>
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                            {(selectedLog.channel === 'email' || selectedLog.channel === 'sms') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleResend(selectedLog);
                                        setSelectedLog(null);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-primary-700 hover:bg-primary-800 rounded-lg cursor-pointer"
                                >
                                    <ArrowPathIcon className="w-4 h-4" /> Resend Now
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
