import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

interface University {
    id: number;
    name: string;
    slug: string;
    country: string;
    logo?: string;
}

interface Consultant {
    id: number;
    name: string;
    email: string;
}

interface Appointment {
    id: number;
    date: string;
    time: string;
    status: string;
    topic?: string;
    type?: string;
    communication_channel?: string;
    university_name?: string;
    meeting_link?: string;
    consultant?: { name: string };
}

export default function BookAppointment({
    consultants = [],
    universities = [],
    preselectedUniversity = '',
    preselectedTopic = '',
    myAppointments = [],
}: {
    consultants: Consultant[];
    universities: University[];
    preselectedUniversity: string;
    preselectedTopic: string;
    myAppointments: Appointment[];
}) {
    const pageProps = usePage().props as any;
    const authUser = pageProps.auth?.user;
    const flash = pageProps.flash || {};

    const [selectedTopic, setSelectedTopic] = useState(preselectedTopic || 'University & Program Selection');
    const [selectedChannel, setSelectedChannel] = useState('Zoom');
    const [selectedTime, setSelectedTime] = useState('11:00 AM');

    // Default tomorrow date (YYYY-MM-DD)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const defaultDate = tomorrow.toISOString().split('T')[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        full_name: authUser?.name || '',
        email: authUser?.email || '',
        dial_code: '+255',
        phone: '',
        date: defaultDate,
        time: '11:00 AM',
        type: 'virtual',
        communication_channel: 'Zoom',
        topic: preselectedTopic || 'University & Program Selection',
        university_name: preselectedUniversity || '',
        notes: '',
        consultant_id: consultants[0]?.id ? String(consultants[0].id) : '',
    });

    const topics = [
        { id: 'University & Program Selection', icon: '🎓', title: 'University & Programs', desc: 'Choose the right university, ranking, and major for your career.' },
        { id: 'Visa & Immigration Guidance', icon: '🛂', title: 'Visa & Immigration', desc: 'Student visa paperwork, embassy interview prep, and requirements.' },
        { id: 'Scholarship & Financial Aid', icon: '💰', title: 'Scholarships & Grants', desc: 'Find partial & full tuition fee funding opportunities.' },
        { id: 'Application & Document Review', icon: '📑', title: 'Application Assistance', desc: 'Personal statement review, transcripts, and deadline tracking.' },
        { id: 'General Career Counseling', icon: '🧭', title: 'Career & Path Counseling', desc: 'Explore career trajectories, job markets, and post-study work.' },
    ];

    const channels = [
        { id: 'Zoom', icon: '💻', name: 'Zoom Video Call', tag: 'Recommended' },
        { id: 'Google Meet', icon: '🎥', name: 'Google Meet', tag: 'Fast & Easy' },
        { id: 'WhatsApp', icon: '💬', name: 'WhatsApp Call / Chat', tag: 'Mobile' },
        { id: 'Phone Call', icon: '📞', name: 'Direct Phone Call', tag: 'Voice' },
    ];

    const timeSlots = [
        '09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM', '07:00 PM'
    ];

    const handleTopicChange = (topicId: string) => {
        setSelectedTopic(topicId);
        setData('topic', topicId);
    };

    const handleChannelChange = (channelId: string) => {
        setSelectedChannel(channelId);
        setData('communication_channel', channelId);
    };

    const handleTimeChange = (time: string) => {
        setSelectedTime(time);
        setData('time', time);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('appointments.store'), {
            preserveScroll: true,
            onSuccess: () => {
                if (!authUser) {
                    reset('notes');
                }
            }
        });
    };

    return (
        <PublicLayout>
            <Head title="Ask an Advisor - Book 1-on-1 Counseling Session" />

            {/* Hero Header */}
            <div className="bg-gradient-to-br from-[#002d7a] via-[#003da5] to-indigo-950 text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-amber-300 text-xs font-bold uppercase tracking-wider mb-6 border border-white/10">
                        <span>✨</span> 1-on-1 Personalized Education Counseling
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Talk to an Expert <span className="text-amber-400">Education Advisor</span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-base md:text-lg text-blue-100/90 leading-relaxed">
                        Book a free 30-minute consultation with our verified advisors to discuss university admissions, scholarships, visa support, and career guidance.
                    </p>
                </div>
            </div>

            <div className="bg-slate-50 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Flash Success Message */}
                    {flash.success && (
                        <div className="mb-8 p-5 rounded-2xl bg-green-50 border border-green-200 text-green-800 flex items-center gap-4 shadow-sm animate-fade-in">
                            <span className="text-3xl">🎉</span>
                            <div>
                                <h4 className="font-bold text-base">Booking Confirmed!</h4>
                                <p className="text-sm">{flash.success}</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                        {/* Left 2 Columns: The Booking Form */}
                        <div className="lg:col-span-2 space-y-8">
                            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 sm:p-10 space-y-10">

                                {/* Step 1: Select Consultation Topic */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-200">1</span>
                                        <h3 className="text-xl font-bold text-slate-900">What would you like to discuss?</h3>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        {topics.map((t) => (
                                            <div
                                                key={t.id}
                                                onClick={() => handleTopicChange(t.id)}
                                                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${selectedTopic === t.id
                                                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                                                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="text-2xl">{t.icon}</span>
                                                    <h4 className="font-bold text-sm text-slate-900">{t.title}</h4>
                                                </div>
                                                <p className="text-xs text-slate-500 leading-normal">{t.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <InputError message={errors.topic} className="mt-2" />
                                </div>

                                {/* Step 2: Preferred Mode / Channel */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-200">2</span>
                                        <h3 className="text-xl font-bold text-slate-900">Choose Consultation Mode</h3>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {channels.map((ch) => (
                                            <div
                                                key={ch.id}
                                                onClick={() => handleChannelChange(ch.id)}
                                                className={`p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer ${selectedChannel === ch.id
                                                    ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 font-bold shadow-sm'
                                                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                                    }`}
                                            >
                                                <div className="text-2xl mb-1.5">{ch.icon}</div>
                                                <div className="text-xs font-bold truncate">{ch.name}</div>
                                                <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{ch.tag}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <InputError message={errors.communication_channel} className="mt-2" />
                                </div>

                                {/* Step 3: Date & Time Slot */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-200">3</span>
                                        <h3 className="text-xl font-bold text-slate-900">Select Date & Time Slot</h3>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-4">
                                        <div className="sm:col-span-1">
                                            <InputLabel htmlFor="date" value="Preferred Date" />
                                            <input
                                                type="date"
                                                id="date"
                                                min={new Date().toISOString().split('T')[0]}
                                                value={data.date}
                                                onChange={(e) => setData('date', e.target.value)}
                                                className="mt-1 block w-full border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl shadow-sm text-sm"
                                            />
                                            <InputError message={errors.date} className="mt-1" />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <InputLabel value="Available Time Slots" />
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
                                                {timeSlots.map((slot) => (
                                                    <button
                                                        type="button"
                                                        key={slot}
                                                        onClick={() => handleTimeChange(slot)}
                                                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${selectedTime === slot
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                                                            }`}
                                                    >
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                            <InputError message={errors.time} className="mt-1" />
                                        </div>
                                    </div>
                                </div>

                                {/* Step 4: Target University & Questions */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-200">4</span>
                                        <h3 className="text-xl font-bold text-slate-900">Target University & Questions</h3>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <InputLabel htmlFor="university_name" value="Target University or Country (Optional)" />
                                            <select
                                                id="university_name"
                                                value={data.university_name}
                                                onChange={(e) => setData('university_name', e.target.value)}
                                                className="mt-1 block w-full border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl shadow-sm text-sm"
                                            >
                                                <option value="">-- General Counseling (Any Country / Multiple) --</option>
                                                {universities.map((u) => (
                                                    <option key={u.id} value={u.name}>
                                                        {u.name} ({u.country})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="notes" value="Questions or Details for the Advisor (Optional)" />
                                            <textarea
                                                id="notes"
                                                value={data.notes}
                                                onChange={(e) => setData('notes', e.target.value)}
                                                rows={3}
                                                placeholder="Tell us about your background, desired intake, GPA, or specific questions you want to ask..."
                                                className="mt-1 block w-full border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl shadow-sm text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Step 5: Applicant Contact Info */}
                                <div className="border-t border-slate-100 pt-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-200">5</span>
                                        <h3 className="text-xl font-bold text-slate-900">Your Contact Details</h3>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel htmlFor="full_name" value="Full Name" />
                                            <TextInput
                                                id="full_name"
                                                value={data.full_name}
                                                onChange={(e) => setData('full_name', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="e.g. John Doe"
                                                required
                                            />
                                            <InputError message={errors.full_name} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="email" value="Email Address" />
                                            <TextInput
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="mt-1 block w-full"
                                                placeholder="email@example.com"
                                                required
                                            />
                                            <InputError message={errors.email} className="mt-1" />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <InputLabel htmlFor="phone" value="Phone / WhatsApp Number" />
                                            <div className="flex gap-2 mt-1">
                                                <select
                                                    value={data.dial_code}
                                                    onChange={(e) => setData('dial_code', e.target.value)}
                                                    className="w-32 border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl shadow-sm text-sm font-semibold"
                                                >
                                                    <option value="+255">🇹🇿 +255 (TZ)</option>
                                                    <option value="+254">🇰🇪 +254 (KE)</option>
                                                    <option value="+256">🇺🇬 +256 (UG)</option>
                                                    <option value="+250">🇷🇼 +250 (RW)</option>
                                                    <option value="+44">🇬🇧 +44 (UK)</option>
                                                    <option value="+1">🇺🇸 +1 (US)</option>
                                                    <option value="+971">🇦🇪 +971 (UAE)</option>
                                                    <option value="+91">🇮🇳 +91 (IN)</option>
                                                    <option value="+60">🇲🇾 +60 (MY)</option>
                                                </select>
                                                <TextInput
                                                    id="phone"
                                                    value={data.phone}
                                                    onChange={(e) => setData('phone', e.target.value)}
                                                    className="block w-full"
                                                    placeholder="712345678"
                                                    required
                                                />
                                            </div>
                                            <InputError message={errors.phone} className="mt-1" />
                                        </div>
                                    </div>
                                </div>

                                {/* Submit Action */}
                                <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <span>🔒</span> Free 30-min consultation • Instant booking confirmation
                                    </div>
                                    <PrimaryButton
                                        disabled={processing}
                                        className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold bg-[#003da5] hover:bg-indigo-800 rounded-xl shadow-lg shadow-indigo-900/10"
                                    >
                                        {processing ? 'Booking Consultation...' : '🗓️ Confirm & Book Session'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>

                        {/* Right Column: Advisor Info & My Scheduled Sessions */}
                        <div className="space-y-6">

                            {/* Why Talk to Us Card */}
                            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                    <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl">
                                        💡
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-base">Expert Education Guidance</h4>
                                        <p className="text-xs text-slate-500">Certified International Counselors</p>
                                    </div>
                                </div>

                                <ul className="space-y-3.5 text-xs text-slate-600">
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-green-600 font-bold text-sm">✓</span>
                                        <span>Direct university application processing and fast-track offer letters.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-green-600 font-bold text-sm">✓</span>
                                        <span>100% visa success strategy and mock embassy interview preparation.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-green-600 font-bold text-sm">✓</span>
                                        <span>Comprehensive scholarship search and financial aid essay review.</span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="text-green-600 font-bold text-sm">✓</span>
                                        <span>Pre-departure briefing, student housing assistance, and flight planning.</span>
                                    </li>
                                </ul>

                                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-900">
                                    <p className="font-bold mb-1">Need Immediate Assistance?</p>
                                    <p className="text-slate-600 mb-2">Our advisors are available via WhatsApp for fast questions.</p>
                                    <a
                                        href="https://wa.me/255747003357"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-bold text-indigo-700 hover:text-indigo-900"
                                    >
                                        <span>💬 Chat on WhatsApp ↗</span>
                                    </a>
                                </div>
                            </div>

                            {/* My Booked Sessions (For Logged in students) */}
                            {myAppointments && myAppointments.length > 0 && (
                                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                                    <h4 className="font-bold text-slate-900 text-sm flex items-center justify-between border-b pb-3">
                                        <span>My Scheduled Sessions</span>
                                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                                            {myAppointments.length}
                                        </span>
                                    </h4>

                                    <div className="space-y-3 max-h-80 overflow-y-auto">
                                        {myAppointments.map((app) => (
                                            <div key={app.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                                                <div className="flex justify-between items-start">
                                                    <span className="font-bold text-slate-900">{app.topic || 'Advising Session'}</span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${app.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                        app.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                            'bg-amber-100 text-amber-800'
                                                        }`}>
                                                        {app.status?.toUpperCase()}
                                                    </span>
                                                </div>

                                                <div className="text-slate-500 flex items-center gap-3">
                                                    <span>📅 {app.date}</span>
                                                    <span>⏰ {app.time}</span>
                                                </div>

                                                {app.meeting_link ? (
                                                    <a
                                                        href={app.meeting_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-block px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-[11px] transition shadow-sm"
                                                    >
                                                        Join Meeting ↗
                                                    </a>
                                                ) : (
                                                    <p className="text-[11px] text-slate-400 italic">Meeting link will be shared upon counselor confirmation.</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
