import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, router } from '@inertiajs/react';
import { sanitizeHtml } from '@/utils/sanitize';
import SafeImage from '@/Components/SafeImage';

interface University {
    id: number;
    name: string;
    slug: string;
    country: string;
    ranking: string | number | null;
    description: string;
    logo: string;
    hero_image: string;
    video_url: string;
    university_type: string;
    student_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface UniversitiesResponse {
    data: University[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

export default function UniversitiesIndex({ universities }: { universities: UniversitiesResponse }) {
    const [search, setSearch] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('all');
    const [selectedType, setSelectedType] = useState('all');

    // Extract unique countries
    const countries = Array.from(new Set(universities.data.map(u => u.country).filter(Boolean)));

    // Filter universities client-side or search
    const filteredUniversities = universities.data.filter(u => {
        const matchesSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || (u.country && u.country.toLowerCase().includes(search.toLowerCase()));
        const matchesCountry = selectedCountry === 'all' || u.country === selectedCountry;
        const matchesType = selectedType === 'all' || (u.university_type || 'Public') === selectedType;
        return matchesSearch && matchesCountry && matchesType;
    });

    return (
        <PublicLayout>
            <Head title="Universities - Explore Global Partner Institutions" />

            {/* Header Hero Section */}
            <div className="bg-gradient-to-br from-[#005020] via-[#006828] to-[#04170c] text-white pt-36 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-secondary-300 text-xs font-bold uppercase tracking-wider mb-6 border border-white/10">
                        Accredited World-Class Higher Education
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
                        Explore Global <span className="text-amber-400">Partner Universities</span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-base md:text-lg text-primary-100/90 leading-relaxed">
                        Discover leading institutions across the UK, USA, Malaysia, Turkey, Mauritius, India, and beyond. Compare rankings, intake dates, and campus tour videos.
                    </p>

                    {/* Quick Search Bar */}
                    <div className="max-w-3xl mx-auto mt-8 bg-white/10 backdrop-blur-xl p-2.5 rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row gap-2">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search university name, country, or location..."
                                className="w-full pl-10 pr-4 py-3.5 bg-white text-slate-900 rounded-xl placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 border-0"
                            />
                            <svg className="w-4 h-4 absolute left-3.5 top-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
                            </svg>
                        </div>

                        <select
                            value={selectedCountry}
                            onChange={(e) => setSelectedCountry(e.target.value)}
                            className="bg-white text-slate-800 text-sm font-semibold rounded-xl px-4 py-3.5 border-0 focus:ring-2 focus:ring-secondary-400"
                        >
                            <option value="all">All Destinations</option>
                            {countries.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>

                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="bg-white text-slate-800 text-sm font-semibold rounded-xl px-4 py-3.5 border-0 focus:ring-2 focus:ring-secondary-400"
                        >
                            <option value="all">All Types</option>
                            <option value="Public">Public Universities</option>
                            <option value="Private">Private Universities</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* University Grid Section */}
            <div className="bg-slate-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Results Counter & Actions */}
                    <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">Featured Universities</h2>
                            <p className="text-xs text-slate-500 mt-0.5">Showing {filteredUniversities.length} institutions ready for application</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Link
                                href="/appointments"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-secondary-400 hover:bg-secondary-300 text-navy-950 text-xs font-bold rounded-xl transition shadow-sm"
                            >
                                Ask an Advisor
                            </Link>
                            <Link
                                href="/programs"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl transition shadow-sm"
                            >
                                Browse Programs
                            </Link>
                        </div>
                    </div>

                    {/* University Cards Grid */}
                    {filteredUniversities.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                            <h3 className="text-lg font-bold text-slate-800 mb-1">No Universities Found</h3>
                            <p className="text-xs text-slate-500 mb-6">Try adjusting your search query or destination filter.</p>
                            <button
                                onClick={() => { setSearch(''); setSelectedCountry('all'); setSelectedType('all'); }}
                                className="px-5 py-2.5 bg-primary-600 text-white text-xs font-bold rounded-xl shadow-md hover:bg-primary-700 transition"
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredUniversities.map((uni) => (
                                <div
                                    key={uni.id}
                                    className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
                                >
                                    {/* Card Cover Image */}
                                    <div className="relative h-48 bg-slate-100 overflow-hidden">
                                        <SafeImage
                                            src={uni.hero_image}
                                            alt={uni.name}
                                            label={uni.name}
                                            variant="university-hero"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20"></div>

                                        {/* Country Badge */}
                                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary-600"></span>
                                            {uni.country}
                                        </div>

                                        {/* Video badge if video exists */}
                                        {uni.video_url && (
                                            <div className="absolute top-3 right-3 bg-red-600/90 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                                                <span>▶</span> Tour Video
                                            </div>
                                        )}

                                        {/* Ranking Badge */}
                                        <div className="absolute bottom-3 left-3 text-white">
                                            <div className="text-[10px] uppercase font-bold tracking-wider text-amber-300">Ranking</div>
                                            <div className="text-lg font-black leading-tight">
                                                {uni.ranking ? (/^\d+$/.test(String(uni.ranking).trim()) ? `#${uni.ranking}` : uni.ranking) : 'Top 100'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2.5">
                                                <SafeImage
                                                    src={uni.logo}
                                                    alt={uni.name}
                                                    label={uni.name}
                                                    variant="university-logo"
                                                    className="w-10 h-10 rounded-xl object-contain border border-slate-100 p-0.5 bg-white shadow-xs flex-shrink-0"
                                                    fallbackClassName="w-10 h-10 rounded-xl flex-shrink-0 shadow-xs"
                                                />
                                                <div>
                                                    <h3 className="font-bold text-slate-900 text-base group-hover:text-primary-600 transition-colors line-clamp-1">
                                                        {uni.name}
                                                    </h3>
                                                    <span className="text-xs text-slate-500 font-medium">
                                                        {uni.university_type || 'Public'} University
                                                    </span>
                                                </div>
                                            </div>

                                            <div
                                                className="text-xs text-slate-600 line-clamp-2 leading-relaxed"
                                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(uni.description || `<p>${uni.name} offers world-class academic degrees, research facilities, and scholarship opportunities for international students.</p>`) }}
                                            />
                                        </div>

                                        {/* Metadata Row */}
                                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                                            <span className="flex items-center gap-1">
                                                {uni.student_count?.toLocaleString() || '16,000'}+ Students
                                            </span>
                                            <span className="text-primary-600 font-bold">
                                                Active Admissions ✓
                                            </span>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="grid grid-cols-2 gap-2 pt-1">
                                            <Link
                                                href={route('universities.show', uni.slug)}
                                                className="py-2.5 px-3 bg-slate-900 hover:bg-primary-600 text-white font-bold text-xs rounded-xl text-center transition shadow-sm"
                                            >
                                                View University →
                                            </Link>
                                            <Link
                                                href={`/appointments?university=${encodeURIComponent(uni.name)}`}
                                                className="py-2.5 px-3 bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 font-bold text-xs rounded-xl text-center transition"
                                            >
                                                Ask Advisor
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination Links */}
                    {universities.links && universities.links.length > 3 && (
                        <div className="mt-12 flex justify-center items-center gap-2">
                            {universities.links.map((link, idx) => (
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${link.active
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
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
            </div>
        </PublicLayout>
    );
}
