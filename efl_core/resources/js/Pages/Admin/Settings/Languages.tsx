import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

const isTruthy = (val: any) => val === true || val === 'true' || val === '1' || val === 1;

const LANGUAGE_OPTIONS = [
    { code: 'en', label: 'English' },
    { code: 'sw', label: 'Swahili' },
    { code: 'fr', label: 'French' },
    { code: 'ar', label: 'Arabic' },
    { code: 'es', label: 'Spanish' },
];

export default function LanguageSettings({ settings }: { settings: any }) {
    let parsedAvailable: string[] = ['en'];
    if (settings?.available_languages?.value) {
        try {
            const parsed = typeof settings.available_languages.value === 'string'
                ? JSON.parse(settings.available_languages.value)
                : settings.available_languages.value;
            if (Array.isArray(parsed) && parsed.length > 0) {
                parsedAvailable = parsed;
            }
        } catch {
            parsedAvailable = ['en'];
        }
    }

    const { data, setData, post, processing, errors } = useForm({
        default_language: settings?.default_language?.value || 'en',
        available_languages: parsedAvailable,
        rtl_enabled: isTruthy(settings?.rtl_enabled?.value),
    });

    const toggleLanguage = (code: string) => {
        const current = data.available_languages;
        if (current.includes(code)) {
            if (current.length > 1) {
                setData('available_languages', current.filter((c) => c !== code));
            }
        } else {
            setData('available_languages', [...current, code]);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.languages.update'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Language Settings</h2>}>
            <Head title="Language Settings" />
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="default_language" value="Default Platform Language" />
                                    <select
                                        id="default_language"
                                        value={data.default_language}
                                        onChange={(e) => setData('default_language', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                                    >
                                        {LANGUAGE_OPTIONS.map((lang) => (
                                            <option key={lang.code} value={lang.code}>
                                                {lang.label} ({lang.code.toUpperCase()})
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.default_language} className="mt-2" />
                                </div>

                                <div className="border-t pt-6">
                                    <InputLabel value="Available Languages" />
                                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {LANGUAGE_OPTIONS.map((lang) => (
                                            <label
                                                key={lang.code}
                                                className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={data.available_languages.includes(lang.code)}
                                                    onChange={() => toggleLanguage(lang.code)}
                                                    className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">{lang.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <InputError message={errors.available_languages} className="mt-2" />
                                </div>

                                <div className="border-t pt-6 flex items-center">
                                    <input
                                        id="rtl_enabled"
                                        type="checkbox"
                                        checked={data.rtl_enabled}
                                        onChange={(e) => setData('rtl_enabled', e.target.checked)}
                                        className="rounded border-gray-300 text-primary-600 shadow-sm focus:ring-primary-500"
                                    />
                                    <label htmlFor="rtl_enabled" className="ml-2 text-sm text-gray-700">
                                        Enable Right-to-Left (RTL) Layout Support
                                    </label>
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        Save Language Settings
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

