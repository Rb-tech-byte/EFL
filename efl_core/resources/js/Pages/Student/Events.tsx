import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Badge from '@/Components/Badge';

interface EventItem {
    id: number;
    title: string;
    slug: string;
    description: string;
    start_time: string;
    end_time: string;
    location: string;
    type: string;
    link?: string;
    is_registered?: boolean;
}

interface EventsPagination {
    data: EventItem[];
    current_page: number;
    last_page: number;
    total: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

export default function StudentEvents({
    events,
    myRegistrationsCount = 0
}: {
    events: EventsPagination;
    myRegistrationsCount: number;
}) {
    const pageProps = usePage().props as any;
    const flash = pageProps.flash || {};

    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [loadingId, setLoadingId] = useState<number | null>(null);

    const handleRegister = (eventId: number) => {
        setLoadingId(eventId);
        router.post(route('student.events.register', eventId), {}, {
            preserveScroll: true,
            onFinish: () => setLoadingId(null),
        });
    };

    const handleUnregister = (eventId: number) => {
        if (confirm('Are you sure you want to cancel your event registration?')) {
            setLoadingId(eventId);
            router.delete(route('student.events.unregister', eventId), {
                preserveScroll: true,
                onFinish: () => setLoadingId(null),
            });
        }
    };

    const filteredEvents = events.data.filter((e) => {
        const matchesTab = activeTab === 'all' || e.type === activeTab || (activeTab === 'registered' && e.is_registered);
        const matchesSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || (e.description && e.description.toLowerCase().includes(search.toLowerCase()));
        return matchesTab && matchesSearch;
    });

    const formatDateTime = (dateStr: string) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const formatTimeOnly = (dateStr: string) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'webinar': return '💻';
            case 'workshop': return '✍️';
            case 'campus_tour': return '🏛️';
            default: return '📅';
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'webinar': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'workshop': return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'campus_tour': return 'bg-purple-100 text-purple-800 border-purple-200';
            default: return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    return (
        <AuthenticatedLayout header="Student Events & Masterclasses">
            <Head title="Student Events & Live Masterclasses" />

            <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-8">

                {/* Hero Header Banner */}
                <div className="bg-gradient-to-r from-[#002d7a] via-[#003da5] to-indigo-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3 border border-white/10">
                                <span>🎙️</span> Live Admissions & Visa Briefings
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                                Student Workshops & Virtual Fairs
                            </h2>
                            <p className="text-blue-100/80 text-xs sm:text-sm mt-1.5 max-w-xl leading-relaxed">
                                Attend live masterclasses with university admissions officers, mock visa interview coaches, and scholarship reviewers.
                            </p>
                        </div>

                        {/* Quick Stats Widget */}
                        <div className="flex gap-4">
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
                                <div className="text-2xl font-black text-amber-300">{events.total}</div>
                                <div className="text-[11px] font-bold text-blue-100 uppercase tracking-wider">Upcoming</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
                                <div className="text-2xl font-black text-green-300">{myRegistrationsCount}</div>
                                <div className="text-[11px] font-bold text-blue-100 uppercase tracking-wider">My RSVPs</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Flash Success Notification */}
                {flash.success && (
                    <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs sm:text-sm font-bold flex items-center gap-3 shadow-xs animate-fade-in">
                        <span className="text-lg">🎉</span> {flash.success}
                    </div>
                )}

                {/* Search & Filter Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                    
                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'all'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                        >
                            All Events ({events.total})
                        </button>
                        <button
                            onClick={() => setActiveTab('registered')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'registered'
                                ? 'bg-green-600 text-white shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                        >
                            <span>✓</span> My RSVPs ({myRegistrationsCount})
                        </button>
                        <button
                            onClick={() => setActiveTab('webinar')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'webinar'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                        >
                            <span>💻</span> Webinars
                        </button>
                        <button
                            onClick={() => setActiveTab('workshop')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'workshop'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                        >
                            <span>✍️</span> Workshops
                        </button>
                        <button
                            onClick={() => setActiveTab('campus_tour')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'campus_tour'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                        >
                            <span>🏛️</span> Tours
                        </button>
                    </div>

                    {/* Search Field */}
                    <div className="relative min-w-[240px]">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search masterclasses..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl border-slate-200 text-xs focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <span className="absolute left-3 top-2.5 text-slate-400 text-xs">🔍</span>
                    </div>
                </div>

                {/* Events Cards Grid */}
                {filteredEvents.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
                        <div className="text-4xl mb-3">🎙️</div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">No Events Found</h3>
                        <p className="text-xs text-slate-500 mb-6">There are currently no events matching your filter criteria.</p>
                        <button
                            onClick={() => { setActiveTab('all'); setSearch(''); }}
                            className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-indigo-700 transition"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredEvents.map((event) => {
                            const isRegistered = event.is_registered;

                            return (
                                <div
                                    key={event.id}
                                    className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-lg ${isRegistered
                                        ? 'border-green-300 ring-2 ring-green-100'
                                        : 'border-slate-200/90'
                                        }`}
                                >
                                    {/* Event Card Header */}
                                    <div className="p-6 space-y-4">
                                        <div className="flex justify-between items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border flex items-center gap-1.5 ${getTypeColor(event.type)}`}>
                                                <span>{getTypeIcon(event.type)}</span>
                                                <span>{event.type.replace('_', ' ')}</span>
                                            </span>

                                            {isRegistered ? (
                                                <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px] font-bold flex items-center gap-1">
                                                    <span>✓</span> Confirmed RSVP
                                                </span>
                                            ) : (
                                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                                                    Free Access
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="text-base font-bold text-slate-900 leading-snug hover:text-indigo-600 transition-colors">
                                                {event.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                                                {event.description}
                                            </p>
                                        </div>

                                        {/* Date, Time & Venue */}
                                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs text-slate-700">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-base">📅</span>
                                                <span className="font-bold text-slate-900">
                                                    {formatDateTime(event.start_time)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-base">⏰</span>
                                                <span>
                                                    {formatTimeOnly(event.start_time)}
                                                    {event.end_time && ` – ${formatTimeOnly(event.end_time)}`}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-base">📍</span>
                                                <span className="truncate font-medium text-slate-600">
                                                    {event.location || 'Virtual Auditorium'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons Footer */}
                                    <div className="p-6 pt-0 space-y-2 border-t border-slate-100 mt-2">
                                        {event.link && isRegistered && (
                                            <a
                                                href={event.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl text-center flex items-center justify-center gap-2 shadow-xs transition"
                                            >
                                                <span>🎥</span> Join Live Session ↗
                                            </a>
                                        )}

                                        <div className="flex gap-2">
                                            {isRegistered ? (
                                                <button
                                                    onClick={() => handleUnregister(event.id)}
                                                    disabled={loadingId === event.id}
                                                    className="w-full py-2.5 px-4 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-bold text-xs rounded-xl text-center border border-slate-200 transition disabled:opacity-50"
                                                >
                                                    {loadingId === event.id ? 'Cancelling...' : 'Cancel Registration'}
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleRegister(event.id)}
                                                    disabled={loadingId === event.id}
                                                    className="w-full py-2.5 px-4 bg-[#003da5] hover:bg-indigo-900 text-white font-bold text-xs rounded-xl text-center shadow-xs transition disabled:opacity-50"
                                                >
                                                    {loadingId === event.id ? 'Registering...' : '🎟️ RSVP / Register Now'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination Controls */}
                {events.links && events.links.length > 3 && (
                    <div className="flex justify-center items-center gap-2 pt-4">
                        {events.links.map((link, idx) => (
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${link.active
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                                        }`}
                                />
                            ) : (
                                <span
                                    key={idx}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed"
                                />
                            )
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
