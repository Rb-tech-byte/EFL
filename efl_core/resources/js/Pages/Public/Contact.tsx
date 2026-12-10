import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

export default function Contact({ cms = {} }: { cms?: any }) {
    const pageProps = usePage().props as any;
    const authUser = pageProps.auth?.user;
    const flash = pageProps.flash || {};
    const footer = pageProps.footer || {};

    const contactTitle = footer.contact_title || 'Contact & Support';
    const officeAddress = footer.office_address || '196 Undali st, Upanga, Dar Es salaam';
    const contactEmail = footer.contact_email || 'info@libertystudyabroad.com';
    const whatsappNumber = footer.whatsapp_number || '+255 774 059 981';
    const whatsappPrefill =
        footer.whatsapp_prefill || 'Hello Liberty Study Abroad, I would like admissions guidance.';
    const whatsappDigits = whatsappNumber.replace(/[^0-9]/g, '') || '255774059981';
    const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappPrefill)}`;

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
            <Head title={cms?.pageTitle || 'Contact Us - Global Admissions & Student Support'} />

            {/* Hero Header */}
            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-secondary-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        {cms?.badge || 'Get in Touch'}
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-white">
                        {cms?.heading || 'Contact'}{' '}
                        <span className="text-[#f5b82e]">{cms?.accentHeading || 'Liberty Study Abroad'}</span>
                    </h1>
                    <p className="text-emerald-50/90 text-sm md:text-base max-w-xl mx-auto">
                        {cms?.subtitle ||
                            'Have questions about admissions, partner universities, or application deadlines? Our team is here to help.'}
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
                                <h3 className="text-xl font-bold text-slate-900">{contactTitle}</h3>

                                <div className="space-y-4 text-sm text-slate-600">
                                    <div className="flex items-start gap-3">
                                        <span className="mt-1.5 w-2 h-2 rounded-full bg-primary-600 flex-shrink-0"></span>
                                        <p className="font-medium text-slate-700">{officeAddress}</p>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="mt-1.5 w-2 h-2 rounded-full bg-primary-600 flex-shrink-0"></span>
                                        <a href={`mailto:${contactEmail}`} className="text-primary-600 font-bold hover:underline break-all">
                                            {contactEmail}
                                        </a>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0"></span>
                                        <a
                                            href={whatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-emerald-600 font-bold hover:underline"
                                        >
                                            {whatsappNumber}
                                        </a>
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
