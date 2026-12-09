import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { sanitizeHtml } from '@/utils/sanitize';

interface Program {
    id: number;
    title: string;
    slug: string;
    level: string;
    duration: string;
    tuition_fee: number;
}

interface ImportantDate {
    id: number;
    title: string;
    date: string;
}

interface Story {
    id: number;
    title: string;
    description: string;
    image: string;
    link: string;
}

interface University {
    id: number;
    name: string;
    slug: string;
    country: string;
    ranking: number;
    description: string;
    logo: string;
    hero_image: string;
    video_url: string;
    website: string;
    university_type: string;
    student_count: number;
    about_content: string;
    academics_content: string;
    admissions_content: string;
    costs_content: string;
    campus_life_content: string;
    important_dates: ImportantDate[];
    stories: Story[];
}

// Convert any YouTube, Vimeo, MP4, or embed URL into a safe, playable embed URL
function parseVideoUrl(url: string | null | undefined): { isEmbed: boolean; embedUrl: string; isDirectVideo: boolean } | null {
    if (!url) return null;
    const trimmed = url.trim();
    if (!trimmed) return null;

    // YouTube formats (watch, embed, youtu.be, shorts)
    const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
    if (ytMatch && ytMatch[1]) {
        return {
            isEmbed: true,
            embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`,
            isDirectVideo: false,
        };
    }

    // Vimeo formats
    const vimeoMatch = trimmed.match(/(?:vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+))/);
    if (vimeoMatch && vimeoMatch[3]) {
        return {
            isEmbed: true,
            embedUrl: `https://player.vimeo.com/video/${vimeoMatch[3]}?autoplay=1`,
            isDirectVideo: false,
        };
    }

    // Direct MP4 / WebM / OGG video file
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
        return {
            isEmbed: false,
            embedUrl: trimmed,
            isDirectVideo: true,
        };
    }

    // If it's already an embed link
    if (trimmed.includes('embed') || trimmed.includes('player.')) {
        return {
            isEmbed: true,
            embedUrl: trimmed,
            isDirectVideo: false,
        };
    }

    return {
        isEmbed: true,
        embedUrl: trimmed,
        isDirectVideo: false,
    };
}

export default function UniversityShow({ university, programs, relatedUniversities }: { university: University; programs: any; relatedUniversities: University[] }) {
    const [activeTab, setActiveTab] = useState('about');
    const [selectedLevel, setSelectedLevel] = useState('Undergraduate');
    const [selectedIntake, setSelectedIntake] = useState('Spring 2026');
    const [videoModalOpen, setVideoModalOpen] = useState(false);

    const videoInfo = parseVideoUrl(university.video_url);

    // Close video modal on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setVideoModalOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const tabs = [
        { id: 'about', label: 'About' },
        { id: 'academics', label: 'Academics' },
        { id: 'admissions', label: 'Admissions' },
        { id: 'costs', label: 'Costs' },
        { id: 'campus', label: 'Campus Life' },
    ];

    const services = [
        {
            icon: '01',
            title: 'Research',
            description: 'Comprehensive research support and facilities to help you excel in your academic pursuits.',
        },
        {
            icon: '02',
            title: 'Admissions',
            description: 'Personalized admissions guidance to navigate the application process successfully.',
        },
        {
            icon: '03',
            title: 'Enrollment',
            description: 'Streamlined enrollment services to ensure a smooth transition to university life.',
        },
    ];

    return (
        <PublicLayout>
            <Head title={university.name} />

            {/* Hero Section */}
            <div className="bg-white pt-32 pb-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Left Column */}
                        <div>
                            <h1 className="text-5xl font-serif font-bold text-[#005020] mb-6 leading-tight">
                                {university.name}
                            </h1>

                            {/* Dropdowns */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Program Level</label>
                                    <select
                                        value={selectedLevel}
                                        onChange={(e) => setSelectedLevel(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option>Undergraduate</option>
                                        <option>Graduate</option>
                                        <option>PhD</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Intake Term</label>
                                    <select
                                        value={selectedIntake}
                                        onChange={(e) => setSelectedIntake(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option>Spring 2026</option>
                                        <option>Fall 2026</option>
                                        <option>Spring 2027</option>
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div
                                className="text-gray-600 leading-relaxed mb-6 prose prose-blue prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.description || `<p>${university.name} is a leading institution committed to academic excellence and innovation. We provide world-class education and research opportunities for international students.</p>`) }}
                            />

                            {/* Ranking Badges */}
                            <div className="flex flex-wrap gap-4 mb-6">
                                <div className="flex items-center gap-3 bg-primary-50 border border-primary-100 px-4 py-2.5 rounded-xl">
                                    <div>
                                        <div className="text-[11px] uppercase tracking-wider font-bold text-primary-700">Top Public Schools</div>
                                        <div className="font-black text-slate-900 text-lg">#{university.ranking || 'N/A'}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl">
                                    <div>
                                        <div className="text-[11px] uppercase tracking-wider font-bold text-slate-600">National Ranking</div>
                                        <div className="font-black text-slate-900 text-lg">#{university.ranking || 'N/A'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Statistics */}
                            <div className="flex flex-wrap gap-6 text-sm text-gray-600 font-medium">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span>
                                    <span>{university.country}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span>
                                    <span>{university.university_type || 'Public'} University</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span>
                                    <span>{university.student_count?.toLocaleString() || '16,000'}+ Students</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Video Thumbnail / Play Trigger */}
                        <div>
                            <div className="relative rounded-2xl overflow-hidden shadow-2xl group cursor-pointer" onClick={() => videoInfo && setVideoModalOpen(true)}>
                                <img
                                    src={university.hero_image || 'https://images.unsplash.com/photo-1562774053-701939374585?w=800'}
                                    alt={university.name}
                                    className="w-full h-96 object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                
                                {videoInfo ? (
                                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center group-hover:bg-black/50 transition-all">
                                        <div className="relative flex items-center justify-center mb-3">
                                            <span className="absolute w-24 h-24 rounded-full bg-white/20 animate-ping"></span>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setVideoModalOpen(true);
                                                }}
                                                className="w-20 h-20 rounded-full bg-white text-primary-600 flex items-center justify-center shadow-2xl hover:scale-110 hover:bg-blue-600 hover:text-white transition-all duration-300"
                                            >
                                                <svg className="w-8 h-8 ml-1 fill-current" viewBox="0 0 24 24">
                                                    <path d="M8 5v14l11-7z" />
                                                </svg>
                                            </button>
                                        </div>
                                        <span className="bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-2">
                                            Watch Campus Tour
                                        </span>
                                    </div>
                                ) : (
                                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-lg text-white text-xs font-semibold">
                                        {university.name} Campus
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <Link
                                    href="/apply"
                                    className="bg-[#005020] text-white text-center py-4 px-6 rounded-lg font-semibold hover:bg-blue-900 transition-colors shadow-sm"
                                >
                                    Apply Now
                                </Link>
                                <Link
                                    href={`/appointments?university=${encodeURIComponent(university.name)}`}
                                    className="bg-white text-[#005020] text-center py-4 px-6 rounded-lg font-semibold border-2 border-[#005020] hover:bg-gray-50 transition-colors shadow-sm"
                                >
                                    Ask an Advisor
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="sticky top-20 bg-white border-b border-gray-200 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex space-x-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-4 px-2 font-semibold text-sm border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-blue-600 text-primary-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Sections */}
            <div className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

                    <div className="bg-white rounded-2xl p-8 shadow-sm min-h-[400px]">
                        {activeTab === 'about' && (
                            <div className="space-y-8 animate-fade-in">
                                <div className="prose max-w-none text-gray-600">
                                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">About {university.name}</h2>
                                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.about_content || '<p>No description available.</p>') }} />
                                </div>
                            </div>
                        )}

                        {activeTab === 'academics' && (
                            <div className="space-y-8 animate-fade-in">
                                <div className="prose max-w-none text-gray-600">
                                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">Academics</h2>
                                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.academics_content || '<p>No academics information available.</p>') }} />
                                </div>
                            </div>
                        )}

                        {activeTab === 'admissions' && (
                            <div className="space-y-8 animate-fade-in">
                                <div className="prose max-w-none text-gray-600">
                                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">Admissions</h2>
                                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.admissions_content || '<p>No admissions information available.</p>') }} />
                                </div>

                                {/* Important Dates */}
                                <div className="bg-gray-50 rounded-xl p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">Important Dates</h3>
                                    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                                        {university.important_dates && university.important_dates.length > 0 ? university.important_dates.map((item: ImportantDate, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                                            >
                                                <span className="font-medium text-gray-900">{item.title}</span>
                                                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                                    {item.date}
                                                </span>
                                            </div>
                                        )) : (
                                            <div className="p-4 text-center text-gray-500 text-sm">No dates specified</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'costs' && (
                            <div className="space-y-8 animate-fade-in">
                                <div className="prose max-w-none text-gray-600">
                                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">Tuition & Costs</h2>
                                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.costs_content || '<p>No costs information available.</p>') }} />
                                </div>
                            </div>
                        )}

                        {activeTab === 'campus' && (
                            <div className="space-y-8 animate-fade-in">
                                <div className="prose max-w-none text-gray-600">
                                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">Campus Life</h2>
                                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(university.campus_life_content || '<p>Explore vibrant campus life, diverse student societies, state-of-the-art sports facilities, and international student communities.</p>') }} />
                                </div>

                                {/* Embedded Video Player inside Campus Life Tab */}
                                {videoInfo && (
                                    <div className="mt-8 border border-gray-200 rounded-2xl overflow-hidden shadow-lg bg-gray-900">
                                        <div className="p-4 bg-gray-800 text-white flex justify-between items-center">
                                            <div className="flex items-center gap-2 font-bold text-sm">
                                                Campus Tour Video
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setVideoModalOpen(true)}
                                                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md font-semibold transition"
                                            >
                                                Fullscreen Mode ↗
                                            </button>
                                        </div>
                                        <div className="aspect-video w-full">
                                            {videoInfo.isDirectVideo ? (
                                                <video src={videoInfo.embedUrl} controls className="w-full h-full" />
                                            ) : (
                                                <iframe
                                                    src={videoInfo.embedUrl.replace('autoplay=1', 'autoplay=0')}
                                                    title={`${university.name} Campus Tour`}
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                    className="w-full h-full border-0"
                                                />
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Stories */}
                                <div className="space-y-4 pt-4">
                                    <h3 className="text-xl font-bold text-gray-900">Student Stories</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {university.stories && university.stories.length > 0 ? university.stories.map((story: Story) => (
                                            <div key={story.id} className="flex flex-col md:flex-row gap-4 bg-gray-50 p-4 rounded-xl">
                                                <img
                                                    src={story.image}
                                                    alt={story.title}
                                                    className="w-full md:w-48 h-32 rounded-lg object-cover flex-shrink-0"
                                                />
                                                <div className="flex-grow">
                                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{story.title}</h3>
                                                    <p className="text-gray-600 mb-3 line-clamp-2">{story.description}</p>
                                                    <Link href="#" className="text-primary-600 font-semibold text-sm hover:text-blue-700">
                                                        Read more →
                                                    </Link>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="p-6 text-center text-gray-500 bg-gray-50 rounded-xl">No stories available</div>
                                        )}
                                    </div>
                                </div>

                                {/* Services Section */}
                                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Student Services</h3>
                                    <p className="text-gray-600 text-center mb-8">
                                        Supporting you at every stage of your journey.
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {services.map((service, index) => (
                                            <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                                <div className="text-4xl mb-4">{service.icon}</div>
                                                <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
                                                <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* More Top Universities */}
                    <section>
                        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-8 text-center">More Top Universities</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {relatedUniversities.map((uni) => (
                                <Link
                                    key={uni.id}
                                    href={route('universities.show', uni.slug)}
                                    className="bg-white rounded-xl p-6 shadow-sm hover:shadow-xl transition-all border border-gray-100 group"
                                >
                                    <div className="flex items-center gap-4 mb-4">
                                        {uni.logo ? (
                                            <img src={uni.logo} alt={uni.name} className="w-16 h-16 object-contain" />
                                        ) : (
                                            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-2xl font-bold text-primary-600">
                                                {uni.name.charAt(0)}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                {uni.name}
                                            </h3>
                                            <p className="text-sm text-gray-500">{uni.country}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                                        <div className="flex justify-between">
                                            <span>Ranking:</span>
                                            <span className="font-semibold">#{uni.ranking || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Location:</span>
                                            <span className="font-semibold">{uni.country}</span>
                                        </div>
                                    </div>
                                    <button className="w-full bg-gray-100 text-gray-900 py-2 rounded-lg font-semibold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        Learn more
                                    </button>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Video Player Modal */}
            {videoModalOpen && videoInfo && (
                <div
                    className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 animate-fade-in"
                    onClick={() => setVideoModalOpen(false)}
                >
                    <div
                        className="relative w-full max-w-5xl bg-gray-950 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900">
                            <div className="flex items-center gap-3">
                                <span className="w-8 h-8 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center font-bold text-sm">
                                    ▶
                                </span>
                                <div>
                                    <h3 className="text-sm font-bold text-white">
                                        Campus Tour: {university.name}
                                    </h3>
                                    <p className="text-xs text-gray-400">Official Video Presentation</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setVideoModalOpen(false)}
                                className="w-9 h-9 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white flex items-center justify-center font-bold transition text-sm cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Video Container */}
                        <div className="aspect-video w-full bg-black">
                            {videoInfo.isDirectVideo ? (
                                <video
                                    src={videoInfo.embedUrl}
                                    controls
                                    autoPlay
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <iframe
                                    src={videoInfo.embedUrl}
                                    title={`${university.name} Campus Tour`}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                    className="w-full h-full border-0"
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
