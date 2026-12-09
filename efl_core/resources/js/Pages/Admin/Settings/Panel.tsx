import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

const isTruthy = (val: any) => val === true || val === 'true' || val === '1' || val === 1;

export default function PanelSettings({ settings }: { settings: any }) {
    const { data, setData, post, processing, errors } = useForm({
        admin_theme: settings?.admin_theme?.value || 'light',
        items_per_page: Number(settings?.items_per_page?.value) || 15,
        enable_maintenance: isTruthy(settings?.enable_maintenance?.value),
        maintenance_message: settings?.maintenance_message?.value || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.panel.update'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Panel Settings</h2>}>
            <Head title="Panel Settings" />
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="admin_theme" value="Admin Panel Theme" />
                                        <select
                                            id="admin_theme"
                                            value={data.admin_theme}
                                            onChange={(e) => setData('admin_theme', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                                        >
                                            <option value="light">Light</option>
                                            <option value="dark">Dark</option>
                                            <option value="system">System Default</option>
                                        </select>
                                        <InputError message={errors.admin_theme} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="items_per_page" value="Default Items Per Page" />
                                        <TextInput
                                            id="items_per_page"
                                            type="number"
                                            min={5}
                                            max={100}
                                            value={data.items_per_page}
                                            onChange={(e) => setData('items_per_page', Number(e.target.value))}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.items_per_page} className="mt-2" />
                                    </div>
                                </div>

                                <div className="border-t pt-6 space-y-4">
                                    <div className="flex items-center">
                                        <input
                                            id="enable_maintenance"
                                            type="checkbox"
                                            checked={data.enable_maintenance}
                                            onChange={(e) => setData('enable_maintenance', e.target.checked)}
                                            className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                                        />
                                        <label htmlFor="enable_maintenance" className="ml-2 text-sm text-gray-700">
                                            Enable Maintenance Mode Notice
                                        </label>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="maintenance_message" value="Maintenance Message" />
                                        <textarea
                                            id="maintenance_message"
                                            rows={3}
                                            value={data.maintenance_message}
                                            onChange={(e) => setData('maintenance_message', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                                            placeholder="We are currently performing scheduled maintenance. Please check back shortly."
                                        />
                                        <InputError message={errors.maintenance_message} className="mt-2" />
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        Save Panel Settings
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

