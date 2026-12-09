import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ResetPassword({
    token,
    email,
}: {
    token: string;
    email: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputClass =
        'block w-full bg-gray-50/70 border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2.5 px-4 text-sm font-medium';
    const labelClass =
        'block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5';

    return (
        <GuestLayout>
            <Head title="Choose New Password — Liberty Study Abroad" />

            <div className="mb-5">
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                    Set New Password
                </h2>
                <p className="text-gray-500 mt-1 text-sm">
                    Choose a strong password for your Liberty Study Abroad account.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label htmlFor="email" className={labelClass}>
                        Email Address
                    </label>

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className={inputClass}
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="password" className={labelClass}>
                            New Password
                        </label>

                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            className={inputClass}
                            autoComplete="new-password"
                            isFocused={true}
                            placeholder="••••••••"
                            onChange={(e) => setData('password', e.target.value)}
                        />

                        <InputError message={errors.password} className="mt-1.5" />
                    </div>

                    <div>
                        <label htmlFor="password_confirmation" className={labelClass}>
                            Confirm Password
                        </label>

                        <TextInput
                            id="password_confirmation"
                            type="password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className={inputClass}
                            autoComplete="new-password"
                            placeholder="••••••••"
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                        />

                        <InputError message={errors.password_confirmation} className="mt-1.5" />
                    </div>
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 bg-[#006828] hover:bg-[#005020] text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#006828]/20 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Updating Password...' : 'Reset Password'}
                    </button>
                </div>

                <div className="pt-2 text-center border-t border-gray-100">
                    <Link
                        href={route('login')}
                        className="text-xs font-bold text-[#006828] hover:text-[#005020] transition-colors"
                    >
                        &larr; Back to Login
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
