import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function ScholarshipsIndex({
    scholarships,
    destinations,
    filters,
    cms = {},
}: {
    scholarships: any;
    destinations: string[];
    filters: any;
    cms?: any;
}) {
    const { basePath = '' } = usePage().props as any;
    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const { data, setData, get, processing } = useForm({
        destination: filters.destination || '',
        level: filters.level || '',
        search: filters.search || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        get(route('scholarships'), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <PublicLayout>
            <Head title={cms?.pageTitle || 'Scholarships & Grants — Liberty Study Abroad'} />

            {/* Hero Section — Official LSA Forest Green & Gold */}
            <div className="relative bg-gradient-to-br from-[#04170c] via-[#072614] to-[#006828] pt-32 pb-24 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px] opacity-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 border border-[#f5b82e]/30 text-[#f5b82e] text-xs font-black uppercase tracking-widest mb-5">
                        {cms?.badge || 'Merit & Full-Funding Opportunities'}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 leading-tight">
                        {cms?.heading || 'Scholarships & Grants for'} <br />
                        <span className="text-[#f5b82e]">{cms?.accentHeading || 'Global Degrees'}</span>
                    </h1>
                    {cms?.subtitle && (
                        <p className="text-emerald-50/90 text-sm md:text-base max-w-2xl mx-auto mb-8">
                            {cms.subtitle}
                        </p>
                    )}

                    {/* Filter Card */}
                    <div className="bg-white rounded-3xl shadow-xl p-6 max-w-4xl mx-auto mt-10 border border-gray-200/80">
                        <div className="flex justify-center mb-6 space-x-2">
                            <Link
                                href={resolveHref('/universities')}
                                className="px-4 py-2 text-gray-500 font-medium hover:text-[#006828] transition"
                            >
                                Universities
                            </Link>
                            <Link
                                href={resolveHref('/programs')}
                                className="px-4 py-2 text-gray-500 font-medium hover:text-[#006828] transition"
                            >
                                Programs
                            </Link>
                            <span className="px-4 py-2 bg-[#d8f8e0]/70 text-[#005020] font-bold rounded-full border border-[#006828]/20">
                                Scholarships
                            </span>
                        </div>

                        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end text-left">
                            <div className="md:col-span-4">
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                                    Study Destination
                                </label>
                                <select
                                    className="w-full rounded-xl border-gray-300 bg-gray-50 py-3 px-4 text-gray-700 focus:ring-2 focus:ring-[#006828] focus:border-[#006828] transition-all cursor-pointer text-sm"
                                    value={data.destination}
                                    onChange={(e) => setData('destination', e.target.value)}
                                >
                                    <option value="">All Destinations</option>
                                    {destinations.map((country) => (
                                        <option key={country} value={country}>
                                            {country}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-4">
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                                    Study Level
                                </label>
                                <select
                                    className="w-full rounded-xl border-gray-300 bg-gray-50 py-3 px-4 text-gray-700 focus:ring-2 focus:ring-[#006828] focus:border-[#006828] transition-all cursor-pointer text-sm"
                                    value={data.level}
                                    onChange={(e) => setData('level', e.target.value)}
                                >
                                    <option value="">All Study Levels</option>
                                    <option value="Pre-University">Pre-University / Foundation</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Undergraduate">Undergraduate</option>
                                    <option value="Postgraduate">Postgraduate</option>
                                    <option value="Masters">Masters</option>
                                    <option value="PhD">PhD</option>
                                    <option value="Vocational">Vocational</option>
                                    <option value="Short Courses">Short Courses</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                                    Keyword
                                </label>
                                <input
                                    type="text"
                                    value={data.search}
                                    onChange={(e) => setData('search', e.target.value)}
                                    placeholder="Sponsor or title..."
                                    className="w-full rounded-xl border-gray-300 bg-gray-50 py-3 px-3 text-gray-700 focus:ring-2 focus:ring-[#006828] focus:border-[#006828] text-sm"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#006828] hover:bg-[#005020] text-white font-bold py-3 px-5 rounded-xl transition-colors shadow-lg cursor-pointer text-sm"
                                >
                                    Search
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="bg-gray-50 py-16 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {scholarships.data.length > 0 ? (
                            scholarships.data.map((scholarship: any) => (
                                <div
                                    key={scholarship.id}
                                    className="bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden group border border-gray-200/80 flex flex-col h-full"
                                >
                                    <div className="h-52 bg-gradient-to-br from-[#072614] via-[#005020] to-[#006828] relative overflow-hidden">
                                        {scholarship.university?.logo ? (
                                            <img
                                                src={scholarship.university.logo}
                                                alt={scholarship.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                                                <span className="px-3 py-1 rounded-full bg-[#e09800]/20 border border-[#f5b82e]/40 text-[#f5b82e] text-[10px] font-black uppercase tracking-widest mb-2">
                                                    {scholarship.funding_type || 'Scholarship Grant'}
                                                </span>
                                                <span className="text-white/90 text-sm font-bold line-clamp-2">
                                                    {scholarship.institution_display ||
                                                        scholarship.institution_name ||
                                                        'Liberty Study Abroad'}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-6 flex-grow flex flex-col">
                                        <h3 className="text-xl font-display font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-[#006828] transition-colors">
                                            {scholarship.title}
                                        </h3>
                                        <div className="text-gray-500 text-sm mb-4 font-medium">
                                            {scholarship.institution_display ||
                                                scholarship.university?.name ||
                                                scholarship.institution_name ||
                                                'Independent Sponsor'}
                                        </div>

                                        <div className="space-y-2 mb-6 mt-auto">
                                            <div className="flex items-center text-sm text-gray-600">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#006828] mr-2.5 flex-shrink-0"></span>
                                                {scholarship.university?.country || 'International'}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#006828] mr-2.5 flex-shrink-0"></span>
                                                {scholarship.study_level || 'All Levels'}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#e09800] mr-2.5 flex-shrink-0"></span>
                                                Funding Type: {scholarship.funding_type || 'Full Funded'}
                                            </div>
                                        </div>

                                        <Link
                                            href={resolveHref('/appointments')}
                                            className="inline-flex items-center text-[#006828] font-bold text-sm group-hover:translate-x-1 transition-transform"
                                        >
                                            Apply With a Counsellor
                                            <span className="ml-2">→</span>
                                        </Link>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-20">
                                <h3 className="text-2xl font-bold text-gray-900">No scholarships found</h3>
                                <p className="text-gray-500 mt-2">Try adjusting your search criteria</p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {scholarships.links && scholarships.links.length > 3 && (
                        <div className="mt-12 flex justify-center">
                            <div className="flex flex-wrap gap-2">
                                {scholarships.links.map((link: any, key: number) => (
                                    <Link
                                        key={key}
                                        href={link.url || '#'}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            link.active
                                                ? 'bg-[#006828] text-white'
                                                : 'bg-white text-gray-600 hover:bg-gray-100'
                                        } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
