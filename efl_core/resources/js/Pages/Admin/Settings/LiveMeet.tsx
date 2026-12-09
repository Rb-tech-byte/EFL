import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

const isTruthy = (val: any) => val === true || val === 'true' || val === '1' || val === 1;

export default function LiveMeetSettings({ settings }: { settings: any }) {
    const { data, setData, post, processing, errors } = useForm({
        zoom_api_key: settings?.zoom_api_key?.value || '',
        zoom_api_secret: settings?.zoom_api_secret?.value || '',
        google_meet_enabled: isTruthy(settings?.google_meet_enabled?.value),
        microsoft_teams_enabled: isTruthy(settings?.microsoft_teams_enabled?.value),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.live-meet.update'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Live Meet Settings</h2>}>
            <Head title="Live Meet Settings" />
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <form onSubmit={submit} className="space-y-6">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Zoom Configuration</h3>
                                    <div>
                                        <InputLabel htmlFor="zoom_api_key" value="Zoom API Key" />
                                        <TextInput
                                            id="zoom_api_key"
                                            value={data.zoom_api_key}
                                            onChange={(e) => setData('zoom_api_key', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.zoom_api_key} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="zoom_api_secret" value="Zoom API Secret" />
                                        <TextInput
                                            id="zoom_api_secret"
                                            type="password"
                                            value={data.zoom_api_secret}
                                            onChange={(e) => setData('zoom_api_secret', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.zoom_api_secret} className="mt-2" />
                                    </div>
                                </div>

                                <div className="border-t pt-6 space-y-4">
                                    <h3 className="text-lg font-semibold">Additional Meeting Providers</h3>
                                    <div className="flex items-center">
                                        <input
                                            id="google_meet_enabled"
                                            type="checkbox"
                                            checked={data.google_meet_enabled}
                                            onChange={(e) => setData('google_meet_enabled', e.target.checked)}
                                            className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                                        />
                                        <label htmlFor="google_meet_enabled" className="ml-2 text-sm text-gray-700">
                                            Enable Google Meet Integration
                                        </label>
                                    </div>

                                    <div className="flex items-center">
                                        <input
                                            id="microsoft_teams_enabled"
                                            type="checkbox"
                                            checked={data.microsoft_teams_enabled}
                                            onChange={(e) => setData('microsoft_teams_enabled', e.target.checked)}
                                            className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                                        />
                                        <label htmlFor="microsoft_teams_enabled" className="ml-2 text-sm text-gray-700">
                                            Enable Microsoft Teams Integration
                                        </label>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        Save Live Meet Settings
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

