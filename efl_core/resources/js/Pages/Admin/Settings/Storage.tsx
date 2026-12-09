import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

export default function StorageSettings({ settings }: { settings: any }) {
    const { data, setData, post, processing, errors } = useForm({
        storage_driver: settings?.storage_driver?.value || 'public',
        s3_key: settings?.s3_key?.value || '',
        s3_secret: settings?.s3_secret?.value || '',
        s3_region: settings?.s3_region?.value || 'us-east-1',
        s3_bucket: settings?.s3_bucket?.value || '',
        max_upload_size: Number(settings?.max_upload_size?.value) || 10,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.storage.update'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Storage Settings</h2>}>
            <Head title="Storage Settings" />
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="storage_driver" value="Storage Driver" />
                                        <select
                                            id="storage_driver"
                                            value={data.storage_driver}
                                            onChange={(e) => setData('storage_driver', e.target.value)}
                                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                                        >
                                            <option value="public">Local Public Disk</option>
                                            <option value="local">Local Private Disk</option>
                                            <option value="s3">Amazon S3 / Compatible</option>
                                        </select>
                                        <InputError message={errors.storage_driver} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="max_upload_size" value="Max Upload Size (MB)" />
                                        <TextInput
                                            id="max_upload_size"
                                            type="number"
                                            min={1}
                                            max={500}
                                            value={data.max_upload_size}
                                            onChange={(e) => setData('max_upload_size', Number(e.target.value))}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.max_upload_size} className="mt-2" />
                                    </div>
                                </div>

                                <div className="border-t pt-6 space-y-4">
                                    <h3 className="text-lg font-semibold">Amazon S3 Configuration</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="s3_key" value="Access Key ID" />
                                            <TextInput
                                                id="s3_key"
                                                value={data.s3_key}
                                                onChange={(e) => setData('s3_key', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                            <InputError message={errors.s3_key} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="s3_secret" value="Secret Access Key" />
                                            <TextInput
                                                id="s3_secret"
                                                type="password"
                                                value={data.s3_secret}
                                                onChange={(e) => setData('s3_secret', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                            <InputError message={errors.s3_secret} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="s3_region" value="Region" />
                                            <TextInput
                                                id="s3_region"
                                                value={data.s3_region}
                                                onChange={(e) => setData('s3_region', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="us-east-1"
                                            />
                                            <InputError message={errors.s3_region} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="s3_bucket" value="Bucket Name" />
                                            <TextInput
                                                id="s3_bucket"
                                                value={data.s3_bucket}
                                                onChange={(e) => setData('s3_bucket', e.target.value)}
                                                className="mt-1 block w-full"
                                            />
                                            <InputError message={errors.s3_bucket} className="mt-2" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        Save Storage Settings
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

