import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import {
    CheckCircleIcon,
    ExclamationTriangleIcon,
    DevicePhoneMobileIcon,
    PaperAirplaneIcon,
} from '@heroicons/react/24/outline';

interface SmsLogRow {
    id: number;
    event_type: string;
    recipient: string;
    recipient_name?: string | null;
    body_preview?: string | null;
    status: string;
    error_message?: string | null;
    created_at?: string | null;
    created_human?: string | null;
}

export default function SMSSettings({
    settings,
    smsLogs = [],
}: {
    settings: Record<string, { value?: string | null }>;
    smsLogs?: SmsLogRow[];
}) {
    const pageProps = usePage().props as any;
    const flashSuccess = pageProps?.flash?.success;
    const flashError = pageProps?.flash?.error;

    const { data, setData, post, processing, errors } = useForm({
        sms_provider: settings?.sms_provider?.value || 'log',
        sms_sender_id: settings?.sms_sender_id?.value || 'Liberty Study Abroad',
        twilio_sid: settings?.twilio_sid?.value || '',
        twilio_token: settings?.twilio_token?.value || '',
        twilio_from: settings?.twilio_from?.value || '',
        at_username: settings?.at_username?.value || '',
        at_api_key: settings?.at_api_key?.value || '',
    });

    const testSmsForm = useForm({
        test_phone: '+255747003357',
        test_message:
            'Your Liberty Study Abroad Consultancy SMS notifications are active. Track your application anytime in your student portal.',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.sms.update'), { preserveScroll: true });
    };

    const sendTest = (e: React.FormEvent) => {
        e.preventDefault();
        testSmsForm.post(route('admin.settings.sms.test'), { preserveScroll: true });
    };

    const senderPrefix = `[${data.sms_sender_id || 'Liberty Study Abroad'}]`;

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="font-bold text-xl text-gray-900 leading-tight">
                        SMS Gateway &amp; Branded Templates
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Configure LSA-branded SMS delivery for student registrations, application decisions, and consultation reminders.
                    </p>
                </div>
            }
        >
            <Head title="SMS Settings" />
            <div className="py-8">
                <div className="max-w-6xl mx-auto sm:px-6 lg:px-8 space-y-6">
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

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                            <form onSubmit={submit} className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="sms_provider" value="SMS Provider" />
                                        <select
                                            id="sms_provider"
                                            value={data.sms_provider}
                                            onChange={(e) => setData('sms_provider', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                        >
                                            <option value="log">Log Mode (Record in Event Logs)</option>
                                            <option value="twilio">Twilio REST API</option>
                                            <option value="africastalking">Africa's Talking (Tanzania / East Africa)</option>
                                        </select>
                                        <InputError message={errors.sms_provider} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="sms_sender_id" value="Branded Sender Name / Prefix" />
                                        <TextInput
                                            id="sms_sender_id"
                                            value={data.sms_sender_id}
                                            onChange={(e) => setData('sms_sender_id', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="Liberty Study Abroad"
                                        />
                                        <InputError message={errors.sms_sender_id} className="mt-1" />
                                    </div>
                                </div>

                                {data.sms_provider === 'twilio' && (
                                    <div className="space-y-4 p-4 rounded-lg bg-gray-50 border border-gray-200">
                                        <div className="text-xs font-bold uppercase tracking-wider text-gray-600">
                                            Twilio Credentials
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="twilio_sid" value="Twilio Account SID" />
                                            <TextInput
                                                id="twilio_sid"
                                                value={data.twilio_sid}
                                                onChange={(e) => setData('twilio_sid', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                                            />
                                            <InputError message={errors.twilio_sid} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="twilio_token" value="Twilio Auth Token" />
                                            <TextInput
                                                id="twilio_token"
                                                type="password"
                                                value={data.twilio_token}
                                                onChange={(e) => setData('twilio_token', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                            <InputError message={errors.twilio_token} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="twilio_from" value="Twilio From Number" />
                                            <TextInput
                                                id="twilio_from"
                                                value={data.twilio_from}
                                                onChange={(e) => setData('twilio_from', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="+1234567890"
                                            />
                                            <InputError message={errors.twilio_from} className="mt-1" />
                                        </div>
                                    </div>
                                )}

                                {data.sms_provider === 'africastalking' && (
                                    <div className="space-y-4 p-4 rounded-lg bg-gray-50 border border-gray-200">
                                        <div className="text-xs font-bold uppercase tracking-wider text-gray-600">
                                            Africa&apos;s Talking Credentials
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="at_username" value="Africa's Talking Username" />
                                            <TextInput
                                                id="at_username"
                                                value={data.at_username}
                                                onChange={(e) => setData('at_username', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="sandbox or live username"
                                            />
                                            <InputError message={errors.at_username} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="at_api_key" value="Africa's Talking API Key" />
                                            <TextInput
                                                id="at_api_key"
                                                type="password"
                                                value={data.at_api_key}
                                                onChange={(e) => setData('at_api_key', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                            <InputError message={errors.at_api_key} className="mt-1" />
                                        </div>
                                    </div>
                                )}

                                {/* LSA Branded SMS Preview */}
                                <div className="p-4 rounded-xl bg-primary-50/70 border border-primary-200">
                                    <div className="text-xs font-bold text-primary-900 uppercase tracking-wider mb-1.5">
                                        LSA Branded SMS Format Preview
                                    </div>
                                    <div className="text-xs text-gray-700 font-mono bg-white p-3 rounded-lg border border-primary-100 leading-relaxed">
                                        {senderPrefix} Congratulations Amina! Your application (LSA-00017) for BSc Computer Science has been ACCEPTED. Log in to your portal or WhatsApp +255 747 003 357 for offer &amp; visa next steps.
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        {processing ? 'Saving...' : 'Save SMS Settings'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>

                        {/* Send Test SMS Card */}
                        <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                            <div className="flex items-center gap-2 mb-2">
                                <DevicePhoneMobileIcon className="w-5 h-5 text-primary-700" />
                                <h3 className="text-base font-bold text-gray-900">Send Test SMS</h3>
                            </div>
                            <p className="text-xs text-gray-500 mb-4">
                                Verify your LSA-branded SMS payload and gateway routing.
                            </p>
                            <form onSubmit={sendTest} className="space-y-4">
                                <div>
                                    <InputLabel htmlFor="test_phone" value="Recipient Phone (E.164)" />
                                    <TextInput
                                        id="test_phone"
                                        value={testSmsForm.data.test_phone}
                                        onChange={(e) => testSmsForm.setData('test_phone', e.target.value)}
                                        className="mt-1 block w-full"
                                        placeholder="+255747003357"
                                        required
                                    />
                                    <InputError message={testSmsForm.errors.test_phone} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="test_message" value="Message Text" />
                                    <textarea
                                        id="test_message"
                                        rows={3}
                                        value={testSmsForm.data.test_message}
                                        onChange={(e) => testSmsForm.setData('test_message', e.target.value)}
                                        className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={testSmsForm.processing}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-700 hover:bg-primary-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition disabled:opacity-50 cursor-pointer"
                                >
                                    <PaperAirplaneIcon className="w-4 h-4" />
                                    {testSmsForm.processing ? 'Sending...' : 'Send Branded Test SMS'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Recent SMS Logs */}
                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6">
                        <h3 className="text-base font-bold text-gray-900 mb-3">Recent SMS Dispatch Logs</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2.5 text-left text-xs font-bold text-gray-500 uppercase">Event</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-bold text-gray-500 uppercase">Phone</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-bold text-gray-500 uppercase">Message</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                                        <th className="px-4 py-2.5 text-left text-xs font-bold text-gray-500 uppercase">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {smsLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-gray-500 text-xs">
                                                No SMS notifications dispatched yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        smsLogs.slice(0, 15).map((log) => (
                                            <tr key={log.id}>
                                                <td className="px-4 py-2.5 text-xs font-bold text-gray-800 whitespace-nowrap">
                                                    {log.event_type.replace(/_/g, ' ')}
                                                </td>
                                                <td className="px-4 py-2.5 text-xs font-semibold text-gray-900 whitespace-nowrap">
                                                    {log.recipient}
                                                </td>
                                                <td className="px-4 py-2.5 text-xs text-gray-600 max-w-md truncate">
                                                    {log.error_message ? (
                                                        <span className="text-red-600">{log.error_message}</span>
                                                    ) : (
                                                        log.body_preview
                                                    )}
                                                </td>
                                                <td className="px-4 py-2.5 whitespace-nowrap">
                                                    <span
                                                        className={`px-2 py-0.5 text-[11px] font-bold uppercase rounded-full ${
                                                            log.status === 'sent'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : log.status === 'logged'
                                                                  ? 'bg-amber-100 text-amber-800'
                                                                  : 'bg-red-100 text-red-800'
                                                        }`}
                                                    >
                                                        {log.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                                                    {log.created_human || log.created_at}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
