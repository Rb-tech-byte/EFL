import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

export default function Contact() {
    const pageProps = usePage().props as any;
    const authUser = pageProps.auth?.user;
    const flash = pageProps.flash || {};

    const { data, setData, post, processing, errors, reset } = useForm({
        name: authUser?.name || '',
        email: authUser?.email || '',
        phone: '',
        subject: 'General Inquiry',
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('contact.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset('message');
            }
        });
    };

    return (
        <PublicLayout>
            <Head title="Contact Us - Global Admissions & Student Support" />

            {/* Hero Header */}
            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-secondary-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Get in Touch
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Contact <span className="text-amber-400">Liberty Study Abroad</span>
                    </h1>
                    <p className="text-primary-100 text-sm md:text-base max-w-xl mx-auto">
                        Have questions about admissions, partner universities, or application deadlines? Our team is here to help.
                    </p>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {flash.success && (
                        <div className="mb-8 p-5 rounded-2xl bg-green-50 border border-green-200 text-green-800 flex items-center gap-3 text-sm font-bold">
                            <span>✓</span> {flash.success}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        
                        {/* Contact Info Cards */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-slate-900">Direct Contact</h3>
                                
                                <div className="space-y-4 text-xs text-slate-600">
                                    <div className="flex items-start gap-3">
                                        <span className="mt-1 w-2 h-2 rounded-full bg-primary-600 flex-shrink-0"></span>
                                        <div>
                                            <div className="font-bold text-slate-900">Main Office</div>
                                            <p>Knowledge City &amp; Global Admissions Hub</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="mt-1 w-2 h-2 rounded-full bg-primary-600 flex-shrink-0"></span>
                                        <div>
                                            <div className="font-bold text-slate-900">Email Admissions</div>
                                            <a href="mailto:info@libertystudyabroad.com" className="text-primary-600 font-bold hover:underline">
                                                info@libertystudyabroad.com
                                            </a>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="mt-1 w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0"></span>
                                        <div>
                                            <div className="font-bold text-slate-900">WhatsApp Hotline</div>
                                            <a
                                                href="https://wa.me/255774059981?text=Hello%20Liberty%20Study%20Abroad%2C%20I%20would%20like%20admissions%20guidance."
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-emerald-600 font-bold hover:underline"
                                            >
                                                +255 774 059 981
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-2">
                            <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm space-y-6">
                                <h3 className="text-2xl font-bold text-slate-900">Send us a Message</h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="name" value="Your Name" />
                                        <TextInput
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.name} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="email" value="Email Address" />
                                        <TextInput
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.email} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="phone" value="Phone Number" />
                                        <TextInput
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="mt-1 block w-full"
                                            placeholder="+255 712 345 678"
                                        />
                                        <InputError message={errors.phone} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="subject" value="Subject / Inquiry Topic" />
                                        <select
                                            id="subject"
                                            value={data.subject}
                                            onChange={(e) => setData('subject', e.target.value)}
                                            className="mt-1 block w-full border-slate-300 focus:border-primary-500 focus:ring-primary-500 rounded-xl shadow-sm text-sm"
                                        >
                                            <option value="General Inquiry">General Inquiry</option>
                                            <option value="University Admission">University Admission Help</option>
                                            <option value="Visa Support">Visa & Immigration Support</option>
                                            <option value="Scholarships">Scholarships & Funding</option>
                                            <option value="Partnership">University Partnership</option>
                                        </select>
                                        <InputError message={errors.subject} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel htmlFor="message" value="Your Message" />
                                    <textarea
                                        id="message"
                                        rows={4}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        className="mt-1 block w-full border-slate-300 focus:border-primary-500 focus:ring-primary-500 rounded-xl shadow-sm text-sm"
                                        placeholder="How can our admissions and advisory team help you?"
                                        required
                                    />
                                    <InputError message={errors.message} className="mt-1" />
                                </div>

                                <PrimaryButton disabled={processing} className="px-8 py-3.5 bg-[#006828] hover:bg-primary-800 rounded-xl font-bold text-xs">
                                    {processing ? 'Sending...' : 'Send Message'}
                                </PrimaryButton>
                            </form>
                        </div>

                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
