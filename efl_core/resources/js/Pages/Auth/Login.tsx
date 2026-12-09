import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Sign In — Liberty Study Abroad" />

            <div className="mb-5">
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                    Welcome back
                </h2>
                <p className="text-gray-500 mt-1 text-sm">
                    Sign in to access your Liberty Study Abroad portal.
                </p>
            </div>

            {status && (
                <div className="mb-4 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800">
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
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="you@example.com"
                    />

                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <div className="flex justify-between items-center mb-1.5">
                        <label
                            htmlFor="password"
                            className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
                        >
                            Password
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs font-bold text-[#006828] hover:text-[#005020] transition-colors"
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="block w-full bg-gray-50/70 border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2.5 px-4 text-sm font-medium"
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="••••••••"
                    />

                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div className="flex items-center">
                    <Checkbox
                        name="remember"
                        checked={data.remember}
                        onChange={(e) =>
                            setData('remember', (e.target.checked || false) as false)
                        }
                        className="rounded border-gray-300 text-[#006828] focus:ring-[#006828]"
                    />
                    <span className="ms-2.5 text-xs font-semibold text-gray-600">
                        Keep me signed in
                    </span>
                </div>

                <div className="pt-1">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 bg-[#006828] hover:bg-[#005020] text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#006828]/20 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Signing In...' : 'Log In'}
                    </button>
                </div>

                <div className="pt-2 text-center border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-600">
                        New to Liberty Study Abroad?{' '}
                        <Link
                            href={route('register')}
                            className="font-bold text-[#006828] hover:text-[#005020] underline underline-offset-4"
                        >
                            Create an Account
                        </Link>
                    </p>
                </div>
            </form>
        </GuestLayout>
    );
}
