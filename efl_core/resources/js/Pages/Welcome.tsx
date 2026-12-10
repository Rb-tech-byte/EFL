import PublicLayout from '@/Layouts/PublicLayout';
import SafeImage from '@/Components/SafeImage';
import { Head, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import { useState, useEffect } from 'react';
import { sanitizeHtml } from '@/utils/sanitize';
import {
    AcademicCapIcon,
    BanknotesIcon,
    BookOpenIcon,
    BuildingLibraryIcon,
    ChatBubbleLeftRightIcon,
    CheckBadgeIcon,
    DocumentTextIcon,
    MapPinIcon,
    VideoCameraIcon,
} from '@heroicons/react/24/outline';

export default function Welcome({ auth, universities, scholarships, hero, stats, features, options, counts }: PageProps & { universities: any[], scholarships: any[], hero: any, stats: any[], features: any[], options: any, counts: any }) {
    const [currentSlide, setCurrentSlide] = useState(0);

    // Use admin-managed backgrounds, fallback to hero.background if backgrounds array is empty
    const sliderImages = (hero.backgrounds && hero.backgrounds.length > 0 && hero.backgrounds[0] !== null)
        ? hero.backgrounds.filter((img: any) => img && img.trim() !== '')
        : [hero.background || 'https://images.unsplash.com/photo-1523050335392-9ae38d19a09e?auto=format&fit=crop&q=80'];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [sliderImages.length]);

    const quickLinks = [
        { name: 'Universities', href: route('universities.index'), Icon: BuildingLibraryIcon, subtext: (counts?.universities > 0 ? counts.universities : universities?.length) + '+ Open' },
        { name: 'Programs', href: route('programs.index'), Icon: AcademicCapIcon, subtext: (counts?.programs > 0 ? counts.programs : '500') + '+ Open' },
        { name: 'Scholarships', href: route('scholarships'), Icon: BanknotesIcon, subtext: (counts?.scholarships > 0 ? counts.scholarships : scholarships?.length || '10') + '+ Open' },
        { name: 'Expert Advice', href: route('appointments.index'), Icon: ChatBubbleLeftRightIcon, subtext: 'Free Consultation' },
    ];

    return (
        <PublicLayout>
            <Head title="Global Education Redefined" />

            {/* Hero Slider Section — Full Visibility Without Clipping */}
            <section className="relative w-full overflow-hidden bg-[#04170c] py-12 md:py-16 lg:py-20">
                {sliderImages.map((img: string, idx: number) => (
                    <div
                        key={idx}
                        className={`absolute inset-0 transition-all duration-1000 ease-in-out transform ${idx === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
                            }`}
                    >
                        {img && <img src={img} alt="Education" className="w-full h-full object-cover opacity-55" />}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#04170c]/90 via-[#072614]/70 to-[#04170c]/45"></div>
                    </div>
                ))}

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-3xl">
                        {/* Announcement Badge */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#006828]/80 border border-secondary-400/50 backdrop-blur-md mb-5 animate-fade-in text-secondary-300">
                            <span className="flex h-2 w-2 rounded-full bg-secondary-400 animate-ping"></span>
                            <span className="text-xs font-bold uppercase tracking-widest">{hero.announcement || 'Announcement'}</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-4 leading-tight animate-slide-up" dangerouslySetInnerHTML={{ __html: sanitizeHtml(hero.title) }}></h1>
                        <p className="text-base md:text-lg text-slate-100 mb-7 max-w-2xl leading-relaxed animate-slide-up delay-100" dangerouslySetInnerHTML={{ __html: sanitizeHtml(hero.subtitle) }}></p>

                        <div className="flex flex-col sm:flex-row gap-4 animate-slide-up delay-200 pb-4">
                            <Link href={route('register')} className="px-8 py-3.5 bg-secondary-400 text-navy-950 font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-secondary-500/30 hover:bg-secondary-300 hover:scale-[1.02] transition-all text-center">
                                Apply Now
                            </Link>
                            <Link href={route('universities.index')} className="px-8 py-3.5 bg-primary-600/90 backdrop-blur-md border border-white/25 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-primary-600 transition-all text-center">
                                Explore Institutes
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Slider Indicators */}
                {sliderImages.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2.5">
                        {sliderImages.map((img: string, idx: number) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                aria-label={`Slide ${idx + 1}`}
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-secondary-400' : 'w-4 bg-white/35 hover:bg-white/60'}`}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Compact Quick Navigation Bar — Sits Cleanly Below Hero With Zero Overlap */}
            <section className="relative z-20 bg-slate-50 border-b border-slate-200/80 py-5 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        {quickLinks.map((link: any, idx: number) => {
                            const IconComponent = link.Icon;
                            return (
                                <Link
                                    key={idx}
                                    href={link.href}
                                    className="bg-white px-4 py-3.5 md:px-5 md:py-4 rounded-2xl shadow-sm border border-slate-200/80 hover:border-primary-400 hover:shadow-md hover:-translate-y-0.5 transition-all group flex items-center gap-3.5 text-left"
                                >
                                    <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 text-primary-700 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                        <IconComponent className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-wider truncate">{link.name}</h3>
                                        <p className="text-[10px] md:text-xs font-bold text-primary-600 mt-0.5 uppercase tracking-wider truncate">{link.subtext}</p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Stats Summary Bar */}
            <div className="py-16 bg-white border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap justify-between gap-8 md:gap-0">
                        {stats.map((stat: any, index: number) => (
                            <div key={index} className="text-center flex-1 min-w-[120px]">
                                <div className="text-3xl font-display font-bold text-slate-900 mb-1">{stat.value}</div>
                                <div className="text-xs text-slate-400 font-bold tracking-widest uppercase">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Featured Universities - Horizontal Cards */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                        <div>
                            <span className="text-primary-600 font-black tracking-[0.2em] uppercase text-[10px] mb-2 block">Institutions</span>
                            <h2 className="text-3xl md:text-5xl font-display font-bold text-slate-900 leading-tight">Elite Partner <span className="text-primary-600">Universities</span></h2>
                        </div>
                        <Link href={route('universities.index')} className="text-xs font-black uppercase tracking-widest text-primary-600 hover:gap-4 transition-all flex items-center gap-2">
                            Browse All <span>→</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {universities?.slice(0, 6).map((uni: any) => (
                            <Link key={uni.id} href={route('universities.show', uni.slug)} className="group bg-[#f8fafc] rounded-[2rem] md:rounded-[2.5rem] p-4 border border-slate-100/50 hover:bg-white hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] hover:-translate-y-2 transition-all duration-500">
                                <div className="aspect-[16/10] bg-white rounded-[1.5rem] md:rounded-[2rem] mb-4 overflow-hidden relative shadow-inner">
                                    <SafeImage
                                        src={uni.logo}
                                        alt={uni.name}
                                        label={uni.name}
                                        variant="university-hero"
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[9px] font-black text-slate-900 uppercase tracking-widest shadow-sm">
                                        Partnered
                                    </div>
                                </div>
                                <div className="px-2 pb-2">
                                    <h3 className="text-base md:text-xl font-black text-slate-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-1">{uni.name}</h3>
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                                            <MapPinIcon className="w-3.5 h-3.5 text-primary-600 flex-shrink-0" /> {uni.country}
                                        </p>
                                        <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">View Institute</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Resources Section - Premium Glassmorphism */}
            <section className="py-16 relative overflow-hidden bg-slate-950">
                {/* Modern Mesh Background */}
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-1/4 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-primary-600/20 blur-[100px] md:blur-[150px] rounded-full animate-pulse"></div>
                    <div className="absolute bottom-0 right-1/4 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-primary-600/10 blur-[100px] md:blur-[150px] rounded-full"></div>
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
                        <div className="max-w-2xl">
                            <span className="text-primary-400 font-black tracking-[0.3em] uppercase text-[10px] mb-4 block">Knowledge Hub</span>
                            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4 leading-tight">
                                Success <span className="text-primary-500">Resources</span>
                            </h2>
                            <p className="text-slate-400 text-sm md:text-base font-medium leading-relaxed">Tools designed to accelerate your global academic journey.</p>
                        </div>
                        <Link href={route('blog.index')} className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white text-xs font-black uppercase tracking-widest transition-all backdrop-blur-md">
                            View All Resources
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                        {[
                            {
                                name: 'E-Book Marketplace',
                                Icon: BookOpenIcon,
                                gradient: 'from-primary-500/20 to-primary-700/20',
                                iconBg: 'bg-primary-500/15',
                                iconColor: 'text-secondary-400',
                                href: route('shop.index'),
                                desc: 'Exclusive access to study guides, IELTS journals, and success checklists.'
                            },
                            {
                                name: 'Student Stories',
                                Icon: DocumentTextIcon,
                                gradient: 'from-primary-500/20 to-secondary-500/15',
                                iconBg: 'bg-primary-500/15',
                                iconColor: 'text-secondary-400',
                                href: route('blog.index'),
                                desc: 'Inspiring journeys from students who transitioned to dream universities.'
                            },
                            {
                                name: 'Live Webinars',
                                Icon: VideoCameraIcon,
                                gradient: 'from-primary-500/20 to-primary-700/20',
                                iconBg: 'bg-primary-500/15',
                                iconColor: 'text-secondary-400',
                                href: route('events.index'),
                                desc: 'Interactive sessions with university representatives and admission experts.'
                            },
                        ].map((item: any, idx: number) => {
                            const IconComponent = item.Icon;
                            return (
                                <Link
                                    key={idx}
                                    href={item.href}
                                    className="group relative p-8 md:p-10 rounded-[2.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-xl hover:bg-white/[0.06] transition-all overflow-hidden"
                                >
                                    {/* Hover Glow */}
                                    <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

                                    <div className="relative z-10">
                                        <div className={`w-14 h-14 md:w-16 md:h-16 ${item.iconBg} ${item.iconColor} rounded-2xl flex items-center justify-center mb-6 border border-white/10 group-hover:scale-105 transition-transform`}>
                                            <IconComponent className="w-7 h-7" />
                                        </div>
                                        <h3 className="text-xl md:text-2xl font-black text-white mb-3 group-hover:text-secondary-300 transition-colors uppercase tracking-tight">{item.name}</h3>
                                        <p className="text-slate-300 text-xs md:text-sm leading-relaxed mb-6 group-hover:text-slate-200 transition-colors font-medium line-clamp-2">{item.desc}</p>
                                        <div className="flex items-center gap-3 text-secondary-400 text-xs font-black uppercase tracking-widest group-hover:gap-5 transition-all">
                                            Explore <span>→</span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA Section - Epic Modern Invitation */}
            <section className="py-16 px-4 overflow-hidden" id="cta-section">
                <div className="max-w-7xl mx-auto">
                    <div className="relative bg-[#f8fafc] rounded-[3rem] md:rounded-[4rem] p-10 md:p-16 shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden text-center">
                        {/* Decorative elements */}
                        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 bg-primary-100/50 blur-[80px] rounded-full"></div>
                        <div className="absolute bottom-0 left-0 -ml-12 -mb-12 w-64 h-64 bg-primary-100/50 blur-[80px] rounded-full"></div>

                        <div className="relative z-10 max-w-3xl mx-auto">
                            {!auth.user ? (
                                <>
                                    <span className="inline-block px-4 py-2 rounded-full bg-primary-50 text-primary-600 font-black text-[10px] uppercase tracking-[0.2em] mb-6">Join the Elite Community</span>
                                    <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6 leading-tight">Elevate Your Future</h2>
                                    <p className="text-base md:text-lg text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">Access exclusive resources, personalized counseling, and direct university applications.</p>

                                    <div className="flex flex-col sm:flex-row justify-center items-center gap-5">
                                        <Link
                                            href={route('register')}
                                            className="w-full sm:w-auto px-12 py-5 bg-primary-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-primary-500/20 hover:bg-primary-500 hover:scale-105 transition-all"
                                        >
                                            Create Account
                                        </Link>
                                        <Link
                                            href={route('login')}
                                            className="w-full sm:w-auto px-12 py-5 bg-white text-slate-900 border border-slate-200 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 hover:scale-105 transition-all shadow-xl"
                                        >
                                            Login Now
                                        </Link>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span className="inline-block px-4 py-2 rounded-full bg-primary-50 text-primary-600 font-black text-[10px] uppercase tracking-[0.2em] mb-6">Welcome Back</span>
                                    <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6 leading-tight">Your Journey Awaits</h2>
                                    <p className="text-base md:text-lg text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">Manage your applications, browse new opportunities, and connect with your counselors.</p>

                                    <div className="flex flex-col sm:flex-row justify-center items-center gap-5">
                                        <Link
                                            href={route('dashboard')}
                                            className="w-full sm:w-auto px-12 py-5 bg-primary-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-primary-500/20 hover:bg-primary-500 hover:scale-105 transition-all"
                                        >
                                            Go to Dashboard
                                        </Link>
                                        <Link
                                            href={route('student.appointments')}
                                            className="w-full sm:w-auto px-12 py-5 bg-white text-slate-900 border border-slate-200 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
                                        >
                                            Talk to Counselor
                                        </Link>
                                    </div>
                                </>
                            )}

                            <div className="mt-12 pt-12 border-t border-slate-100 flex flex-wrap justify-center gap-8 items-center text-slate-500 font-semibold font-sans text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span> Free Assessment
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span> Global Reach
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-primary-600"></span> Expert Support
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            {/* Core Features - Visual Balance & Premium Grid */}
            <section className="py-32 bg-slate-50/50 relative overflow-hidden">
                <div className="absolute top-1/2 left-0 w-64 h-64 bg-primary-100/50 blur-[100px] rounded-full -ml-32"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-20">
                        <div className="flex-1 text-left">
                            <span className="text-primary-600 font-bold tracking-widest uppercase text-xs mb-4 block">Why Choose Us</span>
                            <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-8 leading-tight" dangerouslySetInnerHTML={{ __html: sanitizeHtml(hero.features_title) }}></h2>
                            <p className="text-lg text-slate-600 mb-10 max-w-xl leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitizeHtml(hero.features_subtitle) }}></p>

                            <div className="grid gap-8">
                                {features.slice(0, 3).map((f: any, i: number) => (
                                    <div key={i} className="group flex gap-6 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all">
                                        <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-primary-50 border border-primary-100 text-primary-700 flex items-center justify-center text-lg font-black tracking-wider group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                            {String(i + 1).padStart(2, '0')}
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-slate-900 mb-2">{f.title}</h4>
                                            <p className="text-slate-500 leading-relaxed">{f.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 relative">
                            {/* Decorative Background for Image Grid */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary-100 to-primary-100 rounded-[3rem] rotate-3 scale-105 opacity-50"></div>

                            <div className="relative grid grid-cols-2 gap-6 p-4">
                                <div className="space-y-6 pt-16">
                                    <div className="aspect-[4/5] bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white rotate-[-2deg] group">
                                        <img src={hero.features_images?.[0] || 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80'} alt="Students" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                    <div className="aspect-square bg-white rounded-[2rem] overflow-hidden shadow-xl border-4 border-white rotate-[3deg] group">
                                        <img src={hero.features_images?.[1] || 'https://images.unsplash.com/photo-1544531585-9847b68c8c86?auto=format&fit=crop&q=80'} alt="Library" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="aspect-[4/5] bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white rotate-[2deg] group">
                                        <img src={hero.features_images?.[2] || 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80'} alt="Lecture" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                    <div className="aspect-square bg-white rounded-[2rem] overflow-hidden shadow-xl border-4 border-white rotate-[-3deg] group">
                                        <img src={hero.features_images?.[3] || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80'} alt="Collaboration" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                </div>
                            </div>

                            {/* Floating Success Badge */}
                            <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 animate-bounce-slow hidden md:block">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center border border-primary-100">
                                        <CheckBadgeIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900">Success Rate</div>
                                        <div className="text-primary-600 font-display font-bold text-xl">98% Success</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

        </PublicLayout>
    );
}
