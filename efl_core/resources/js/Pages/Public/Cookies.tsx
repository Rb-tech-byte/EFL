import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

export default function Cookies() {
    const [preferences, setPreferences] = useState({
        essential: true,
        analytics: true,
        marketing: false,
    });
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <PublicLayout>
            <Head title="Cookie Settings & Policy" />

            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <span className="px-3.5 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
                        Preference Center
                    </span>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Cookie <span className="text-amber-400">Settings & Policy</span>
                    </h1>
                    <p className="text-primary-100 text-sm max-w-xl mx-auto">
                        Manage your cookie preferences and learn how we use cookies to provide a seamless admission and learning experience.
                    </p>
                </div>
            </div>

            <div className="bg-slate-50 py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8">
                        
                        {saved && (
                            <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs font-bold flex items-center gap-3 animate-fade-in">
                                <span>✓</span> Your cookie preferences have been updated successfully!
                            </div>
                        )}

                        <div className="space-y-6">
                            {/* Essential */}
                            <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50">
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm mb-1">Strictly Necessary Cookies</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        Essential for user authentication, session security, shopping cart checkout, and application submissions. These cannot be disabled.
                                    </p>
                                </div>
                                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-[11px] font-bold rounded-full">
                                    Always Active
                                </span>
                            </div>

                            {/* Analytics */}
                            <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-slate-200">
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm mb-1">Performance & Analytics Cookies</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        Help us understand how students navigate universities and programs so we can optimize application speeds and experience.
                                    </p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={preferences.analytics}
                                    onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 mt-1 cursor-pointer"
                                />
                            </div>

                            {/* Marketing */}
                            <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-slate-200">
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm mb-1">Marketing & Personalization Cookies</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        Allow us to recommend relevant scholarship deadlines, intake alerts, and campus events tailored to your country of interest.
                                    </p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={preferences.marketing}
                                    onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 mt-1 cursor-pointer"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-100">
                            <button
                                onClick={handleSave}
                                className="px-8 py-3 bg-[#006828] hover:bg-[#072614] text-white font-bold text-xs rounded-xl shadow-md transition"
                            >
                                Save Cookie Preferences
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
