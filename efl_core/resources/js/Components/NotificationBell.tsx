import React, { useState, useEffect, useRef } from 'react';
import { Link, router } from '@inertiajs/react';

interface NotificationItem {
    id: number;
    title: string;
    message: string;
    type: string;
    action_url?: string;
    is_read: boolean;
    created_at: string;
}

export default function NotificationBell() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const previousUnreadRef = useRef<number>(0);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Realistic Web Audio API Melodic Harmonic Chime
    const playNotificationSound = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const now = ctx.currentTime;

            // Tone 1: High crisp harmonic (A5 - 880Hz)
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(880, now);
            gain1.gain.setValueAtTime(0.15, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.35);

            // Tone 2: Warm bell resolution (E6 - 1318.5Hz)
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1318.51, now + 0.1);
            gain2.gain.setValueAtTime(0.18, now + 0.1);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + 0.1);
            osc2.stop(now + 0.55);
        } catch (e) {
            console.debug('Web audio not allowed yet before user interaction.');
        }
    };

    const fetchNotifications = async (isInitial = false) => {
        try {
            const res = await fetch(route('notifications.index'), {
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            if (res.ok) {
                const data = await res.json();
                const newUnread = data.unreadCount || 0;

                // Play sound if new unread notification arrived
                if (!isInitial && newUnread > previousUnreadRef.current) {
                    playNotificationSound();
                }

                previousUnreadRef.current = newUnread;
                setNotifications(data.notifications || []);
                setUnreadCount(newUnread);
            }
        } catch (e) {
            // fail silently
        }
    };

    useEffect(() => {
        fetchNotifications(true);

        // Poll every 25 seconds for real-time updates
        const interval = setInterval(() => {
            fetchNotifications(false);
        }, 25000);

        return () => clearInterval(interval);
    }, []);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id: number, actionUrl?: string) => {
        try {
            await fetch(route('notifications.read', id), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as any)?.content || '',
                }
            });

            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));

            if (actionUrl) {
                setOpen(false);
                router.visit(actionUrl);
            }
        } catch (e) { }
    };

    const markAllAsRead = async () => {
        try {
            await fetch(route('notifications.readAll'), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as any)?.content || '',
                }
            });
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (e) { }
    };

    const deleteNotification = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        try {
            await fetch(route('notifications.destroy', id), {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as any)?.content || '',
                }
            });
            setNotifications(prev => prev.filter(n => n.id !== id));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (e) { }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'application': return 'APP';
            case 'appointment': return 'MTG';
            case 'event': return 'EVT';
            case 'message': return 'MSG';
            default: return 'NEW';
        }
    };

    const formatTimeAgo = (dateStr: string) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const now = new Date();
        const diffSecs = Math.floor((now.getTime() - d.getTime()) / 1000);

        if (diffSecs < 60) return 'Just now';
        if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
        if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Button */}
            <button
                type="button"
                onClick={() => {
                    setOpen(!open);
                    if (!open) {
                        fetchNotifications(true);
                    }
                }}
                className="relative p-2.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50/60 rounded-full transition-all duration-200 focus:outline-none"
                title="Notifications & Updates"
            >
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 border-2 border-white text-[9px] text-white font-bold items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    </span>
                )}
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-fade-in">
                    
                    {/* Header */}
                    <div className="p-4 bg-[#072614] text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm">Notifications</h4>
                            {unreadCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-primary-600 text-white text-[10px] font-extrabold">
                                    {unreadCount} New
                                </span>
                            )}
                        </div>

                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-[11px] font-bold text-secondary-400 hover:text-secondary-300 transition"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    {/* Notification List */}
                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                            <div className="text-center py-10 px-4 space-y-2">
                                <p className="text-xs font-bold text-slate-800">All caught up</p>
                                <p className="text-[11px] text-slate-500">You will receive notifications here when updates or session reminders arrive.</p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    onClick={() => markAsRead(n.id, n.action_url)}
                                    className={`p-4 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer relative group ${!n.is_read ? 'bg-primary-50/40' : ''
                                        }`}
                                >
                                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-700 text-[10px] font-black tracking-wider flex items-center justify-center mt-0.5 flex-shrink-0 border border-primary-100">
                                        {getIcon(n.type)}
                                    </div>

                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex justify-between items-baseline gap-2">
                                            <h5 className={`text-xs truncate ${!n.is_read ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                                                {n.title}
                                            </h5>
                                            <span className="text-[10px] text-slate-400 flex-shrink-0">
                                                {formatTimeAgo(n.created_at)}
                                            </span>
                                        </div>

                                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                            {n.message}
                                        </p>
                                    </div>

                                    {/* Delete Button on Hover */}
                                    <button
                                        onClick={(e) => deleteNotification(e, n.id)}
                                        className="opacity-0 group-hover:opacity-100 absolute right-2 top-3 p-1 text-slate-400 hover:text-rose-600 transition"
                                        title="Delete"
                                    >
                                        ✕
                                    </button>

                                    {!n.is_read && (
                                        <span className="w-2 h-2 rounded-full bg-primary-600 flex-shrink-0 self-center"></span>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                        <span className="text-[10px] text-slate-400 font-medium">
                            Auto-syncs live updates with audio chime
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
