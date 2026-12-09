import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

const COURSE_OPTIONS = [
    'Computer Science & IT',
    'Business & Management',
    'Engineering',
    'Health & Medicine',
    'Law & Legal Studies',
    'English Preparatory Program',
];

const ENTRY_LEVEL_OPTIONS = [
    'Pre-University / Foundation',
    'Diploma',
    'Undergraduate / Bachelor',
    'Postgraduate / Master',
    'PhD / Doctorate',
    'Short Courses',
];

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        entry_level: '',
        course: '',
        custom_course: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputClass =
        'block w-full bg-gray-50/70 border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2 px-3.5 text-sm font-medium';
    const labelClass =
        'block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1';

    return (
        <GuestLayout wide>
            <Head title="Apply Now — Create Student Account" />

            <div className="mb-4">
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                    Apply Now
                </h2>
                <p className="text-gray-500 mt-0.5 text-xs sm:text-sm">
                    Create your student account and select your study interest.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-3">
                {/* Row 1: Full Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="name" className={labelClass}>
                            Full Name *
                        </label>
                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            className={inputClass}
                            autoComplete="name"
                            isFocused={true}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            placeholder="As per Passport / ID"
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <label htmlFor="email" className={labelClass}>
                            Email Address *
                        </label>
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className={inputClass}
                            autoComplete="username"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            placeholder="you@example.com"
                        />
                        <InputError message={errors.email} className="mt-1" />
                    </div>
                </div>

                {/* Row 2: Phone & Study Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="phone" className={labelClass}>
                            Phone / WhatsApp
                        </label>
                        <TextInput
                            id="phone"
                            type="tel"
                            name="phone"
                            value={data.phone}
                            className={inputClass}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="+255 7XX XXX XXX"
                        />
                        <InputError message={errors.phone} className="mt-1" />
                    </div>

                    <div>
                        <label htmlFor="entry_level" className={labelClass}>
                            Study Level
                        </label>
                        <select
                            id="entry_level"
                            name="entry_level"
                            value={data.entry_level}
                            onChange={(e) => setData('entry_level', e.target.value)}
                            className="block w-full bg-gray-50/70 border border-gray-300 rounded-xl text-gray-900 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2 px-3 text-sm font-medium"
                        >
                            <option value="">Select Level (Optional)</option>
                            {ENTRY_LEVEL_OPTIONS.map((lvl) => (
                                <option key={lvl} value={lvl}>
                                    {lvl}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.entry_level} className="mt-1" />
                    </div>
                </div>

                {/* Row 3: Preferred Course (+ inline Custom Course when Other is selected) */}
                <div className={`grid grid-cols-1 ${data.course === 'Other' ? 'sm:grid-cols-2' : ''} gap-3`}>
                    <div>
                        <label htmlFor="course" className={labelClass}>
                            Preferred Course
                        </label>
                        <select
                            id="course"
                            name="course"
                            value={data.course}
                            onChange={(e) => {
                                const val = e.target.value;
                                setData((prev) => ({
                                    ...prev,
                                    course: val,
                                    custom_course: val === 'Other' ? prev.custom_course : '',
                                }));
                            }}
                            className="block w-full bg-gray-50/70 border border-gray-300 rounded-xl text-gray-900 focus:bg-white focus:ring-primary-500 focus:border-primary-600 py-2 px-3 text-sm font-medium"
                        >
                            <option value="">Select Course (Optional)</option>
                            {COURSE_OPTIONS.map((course) => (
                                <option key={course} value={course}>
                                    {course}
                                </option>
                            ))}
                            <option value="Other">Other (Type custom course)</option>
                        </select>
                        <InputError message={errors.course} className="mt-1" />
                    </div>

                    {data.course === 'Other' && (
                        <div>
                            <label htmlFor="custom_course" className="block text-[11px] font-bold text-[#b87d00] uppercase tracking-wider mb-1">
                                Type Your Course *
                            </label>
                            <TextInput
                                id="custom_course"
                                name="custom_course"
                                value={data.custom_course}
                                className="block w-full bg-amber-50/40 border-2 border-[#e09800] rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-[#e09800] focus:border-[#e09800] py-2 px-3.5 text-sm font-medium"
                                onChange={(e) => setData('custom_course', e.target.value)}
                                required
                                autoFocus
                                placeholder="e.g. Architecture, Nursing, Aviation"
                            />
                            <InputError message={errors.custom_course} className="mt-1" />
                        </div>
                    )}
                </div>

                {/* Row 4: Password & Confirm Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="password" className={labelClass}>
                            Password *
                        </label>
                        <TextInput
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            className={inputClass}
                            autoComplete="new-password"
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                        <InputError message={errors.password} className="mt-1" />
                    </div>

                    <div>
                        <label htmlFor="password_confirmation" className={labelClass}>
                            Confirm Password *
                        </label>
                        <TextInput
                            id="password_confirmation"
                            type="password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className={inputClass}
                            autoComplete="new-password"
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                        <InputError message={errors.password_confirmation} className="mt-1" />
                    </div>
                </div>

                <div className="pt-1.5">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 bg-[#006828] hover:bg-[#005020] text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-md shadow-[#006828]/20 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                    >
                        {processing
                            ? 'Creating Account...'
                            : data.course
                                ? 'Create Account & Continue Application'
                                : 'Sign Up'}
                    </button>
                </div>

                <div className="pt-2 text-center border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-600">
                        Already have an account?{' '}
                        <Link
                            href={route('login')}
                            className="font-bold text-[#006828] hover:text-[#005020] underline underline-offset-4"
                        >
                            Log In
                        </Link>
                    </p>
                </div>
            </form>
        </GuestLayout>
    );
}
