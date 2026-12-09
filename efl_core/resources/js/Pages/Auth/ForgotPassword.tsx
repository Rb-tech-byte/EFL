import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot Password — Liberty Study Abroad" />

            <div className="mb-5">
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                    Reset Password
                </h2>
                <p className="text-gray-500 mt-1 text-sm leading-relaxed">
                    Enter your registered email address and we will send you a secure password reset link.
                </p>
            </div>

            {status && (
                <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                    >
                        Email Address
                    </label>

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="block w-full bg-gray-50/70 border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2.5 px-4 text-sm font-medium"
                        autoComplete="username"
                        isFocused={true}
                        placeholder="you@example.com"
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 bg-[#006828] hover:bg-[#005020] text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#006828]/20 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Sending Reset Link...' : 'Email Password Reset Link'}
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
