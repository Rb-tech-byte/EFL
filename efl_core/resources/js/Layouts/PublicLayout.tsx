import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect, useRef } from 'react';
import MegaMenu from '@/Components/MegaMenu';
import ApplicationLogo from '@/Components/ApplicationLogo';
import FloatingSidebar from '@/Components/FloatingSidebar';

export default function PublicLayout({ children }: PropsWithChildren) {
    const { auth, menuItems, settings } = usePage().props as any;
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [resourcesOpen, setResourcesOpen] = useState(false);
    const [academicsOpen, setAcademicsOpen] = useState(false);

    const resourcesTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const academicsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const systemSettings = settings?.system || {};
    const siteName = systemSettings.site_name || 'LIBERTY STUDY ABROAD';
    const siteLogo = systemSettings.site_logo;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleResourcesEnter = () => {
        if (resourcesTimeoutRef.current) clearTimeout(resourcesTimeoutRef.current);
        setResourcesOpen(true);
    };

    const handleResourcesLeave = () => {
        resourcesTimeoutRef.current = setTimeout(() => {
            setResourcesOpen(false);
        }, 150);
    };

    const handleAcademicsEnter = () => {
        if (academicsTimeoutRef.current) clearTimeout(academicsTimeoutRef.current);
        setAcademicsOpen(true);
    };

    const handleAcademicsLeave = () => {
        academicsTimeoutRef.current = setTimeout(() => {
            setAcademicsOpen(false);
        }, 150);
    };

    return (
        <div className="min-h-screen flex flex-col font-sans selection:bg-primary-200 selection:text-primary-900 bg-[#f8fafc]">
            {/* Navigation Bar */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 bg-[#0b1633] border-t-[3px] border-t-secondary-500 border-b border-white/15 shadow-[0_20px_50px_rgba(6,14,36,0.45)] ${scrolled ? 'h-20' : 'h-22'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
                    <div className="flex justify-between items-center h-full gap-4">
                        
                        {/* Brand Logo */}
                        <div className="flex-shrink-0 flex items-center">
                            <Link href="/" className="flex items-center gap-3 group">
                                {siteLogo ? (
                                    <img src={siteLogo} alt={siteName} className="h-10 w-auto object-contain" />
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 shadow-2xl group-hover:scale-105 transition-transform">
                                            <ApplicationLogo className="w-full h-full rounded-xl" />
                                        </div>
                                        <span className="text-xl font-black tracking-[0.2em] text-white uppercase">
                                            LSA
                                        </span>
                                    </div>
                                )}
                            </Link>
                        </div>

                        {/* Desktop Menu - Grouped with Dropdowns */}
                        <div className="hidden lg:flex items-center h-full space-x-1 xl:space-x-2">
                            
                            {/* Dynamic Database Mega Menu */}
                            {menuItems && menuItems.length > 0 && (
                                <MegaMenu scrolled={true} menuItems={menuItems} dark={true} />
                            )}

                            {/* Academics & Universities Dropdown */}
                            <div
                                className="relative h-full flex items-center"
                                onMouseEnter={handleAcademicsEnter}
                                onMouseLeave={handleAcademicsLeave}
                            >
                                <button
                                    onClick={() => setAcademicsOpen(!academicsOpen)}
                                    className="px-3 py-2 text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 rounded-xl hover:bg-white/5"
                                >
                                    <span>Academics</span>
                                    <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${academicsOpen ? 'rotate-180 text-amber-400' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {academicsOpen && (
                                    <div className="absolute top-[85%] left-0 w-72 bg-[#0b1633] rounded-2xl shadow-[0_25px_70px_rgba(6,14,36,0.9)] border border-white/15 border-t-2 border-t-secondary-400 p-3 z-50 animate-fade-in space-y-1">
                                        <Link
                                            href="/universities"
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#142758] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <span className="text-lg">🏛️</span>
                                            <div>
                                                <div className="text-white">Universities</div>
                                                <div className="text-[11px] text-slate-300 font-normal">Global Partner Institutions</div>
                                            </div>
                                        </Link>

                                        <Link
                                            href="/programs"
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#142758] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <span className="text-lg">🎓</span>
                                            <div>
                                                <div className="text-white">Degree Programs</div>
                                                <div className="text-[11px] text-slate-300 font-normal">Bachelor, Masters & PhDs</div>
                                            </div>
                                        </Link>

                                        <Link
                                            href="/scholarships"
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#142758] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <span className="text-lg">💰</span>
                                            <div>
                                                <div className="text-white">Scholarships</div>
                                                <div className="text-[11px] text-slate-300 font-normal">Tuition Grants & Funding</div>
                                            </div>
                                        </Link>

                                        <Link
                                            href="/short-courses"
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#142758] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <span className="text-lg">📜</span>
                                            <div>
                                                <div className="text-white">Short Courses</div>
                                                <div className="text-[11px] text-slate-300 font-normal">Fast Certifications</div>
                                            </div>
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Resources Dropdown (Community, Living & Expert Advice) */}
                            <div
                                className="relative h-full flex items-center"
                                onMouseEnter={handleResourcesEnter}
                                onMouseLeave={handleResourcesLeave}
                            >
                                <button
                                    onClick={() => setResourcesOpen(!resourcesOpen)}
                                    className="px-3 py-2 text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 rounded-xl hover:bg-white/5"
                                >
                                    <span>Resources</span>
                                    <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${resourcesOpen ? 'rotate-180 text-amber-400' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {resourcesOpen && (
                                    <div className="absolute top-[85%] left-1/2 -translate-x-1/2 w-[620px] xl:w-[680px] bg-[#0b1633] rounded-3xl shadow-[0_30px_90px_rgba(6,14,36,0.9)] p-8 border border-white/15 border-t-2 border-t-secondary-400 z-50 animate-fade-in">
                                        <div className="grid grid-cols-3 gap-6">
                                            
                                            {/* Column 1: Community */}
                                            <div>
                                                <h4 className="text-[11px] font-black text-secondary-400 uppercase tracking-[0.2em] mb-4 px-1">Community</h4>
                                                <ul className="space-y-3.5 text-xs">
                                                    <li>
                                                        <Link href="/blog" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Student Stories</span>
                                                        </Link>
                                                    </li>
                                                    <li>
                                                        <Link href="/success-center" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Ambassadors</span>
                                                        </Link>
                                                    </li>
                                                    <li>
                                                        <Link href="/universities" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Alumni Network</span>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            </div>

                                            {/* Column 2: Living */}
                                            <div>
                                                <h4 className="text-[11px] font-black text-secondary-400 uppercase tracking-[0.2em] mb-4 px-1">Living</h4>
                                                <ul className="space-y-3.5 text-xs">
                                                    <li>
                                                        <Link href="/success-center" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Accommodations</span>
                                                        </Link>
                                                    </li>
                                                    <li>
                                                        <Link href="/scholarships" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Cost of Living</span>
                                                        </Link>
                                                    </li>
                                                    <li>
                                                        <Link href="/faq" className="text-slate-100 hover:text-secondary-300 font-bold transition-all flex items-center group gap-2.5">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                            <span>Safety & Wellness</span>
                                                        </Link>
                                                    </li>
                                                </ul>
                                            </div>

                                            {/* Column 3: Expert Advice Sidecard */}
                                            <div className="p-5 rounded-2xl bg-[#11224d] border border-primary-500/40 flex flex-col justify-between items-start group hover:bg-[#162c63] transition-all">
                                                <div>
                                                    <span className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-2 block">Expert Advice</span>
                                                    <h5 className="font-black text-white text-sm leading-snug mb-1.5">Academic Excellence awaits.</h5>
                                                    <p className="text-xs text-slate-200 leading-relaxed">Book a free consultation session with our senior counselors.</p>
                                                </div>
                                                <Link
                                                    href="/appointments"
                                                    className="mt-4 px-4 py-2 bg-secondary-400 hover:bg-secondary-300 text-navy-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5"
                                                >
                                                    <span>Book Now</span>
                                                    <span>→</span>
                                                </Link>
                                            </div>

                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Book Shop Link */}
                            <Link
                                href="/shop"
                                className="px-3 py-2 text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white transition-colors rounded-xl hover:bg-white/5"
                            >
                                Shop
                            </Link>

                            {/* Ask an Advisor Highlight Button */}
                            <Link
                                href="/appointments"
                                className="px-3.5 py-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
                            >
                                <span>💬</span>
                                <span>Ask Advisor</span>
                            </Link>
                        </div>

                        {/* Right: Cart & Auth Buttons */}
                        <div className="hidden md:flex items-center space-x-3 xl:space-x-4">
                            {/* Shopping Cart */}
                            <Link
                                href="/cart"
                                className="relative p-2 transition-all rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white shadow-sm"
                                title="Shopping Cart"
                            >
                                {auth.cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 rounded-full border-2 border-[#0f172a] text-[9px] text-white flex items-center justify-center font-black">
                                        {auth.cartCount}
                                    </span>
                                )}
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                            </Link>

                            <div className="h-5 w-px bg-white/10"></div>

                            {auth.user ? (
                                <Link
                                    href="/dashboard"
                                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-primary-500/20 transition-all active:scale-95"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <Link
                                        href="/login"
                                        className="text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white px-2.5 py-1.5 transition-colors"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="px-4 py-2 bg-secondary-400 text-navy-950 hover:bg-secondary-300 text-xs font-black uppercase tracking-wider rounded-xl shadow-md shadow-secondary-500/20 transition-all active:scale-95"
                                    >
                                        Join Now
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Drawer Hamburger Button */}
                        <div className="lg:hidden flex items-center">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white shadow-md transition-all flex items-center justify-center focus:outline-none"
                                aria-label="Toggle Navigation"
                            >
                                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {mobileMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Drawer Overlay */}
            <div
                className={`lg:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9998] transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setMobileMenuOpen(false)}
            ></div>

            {/* Mobile Drawer Menu */}
            <div className={`lg:hidden fixed inset-y-0 right-0 h-[100dvh] w-[320px] max-w-[88vw] bg-[#0b1633] z-[9999] shadow-[-25px_0_60px_rgba(6,14,36,0.9)] transition-transform duration-300 ease-in-out transform border-l border-white/15 border-t-[3px] border-t-secondary-500 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full p-6 overflow-y-auto overscroll-contain">
                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 shadow-lg">
                                <ApplicationLogo className="w-full h-full rounded-xl" />
                            </div>
                            <span className="text-base font-black text-white tracking-[0.2em] uppercase">LSA</span>
                        </div>
                        <button
                            onClick={() => setMobileMenuOpen(false)}
                            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold transition-colors"
                            aria-label="Close Menu"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-5 text-xs font-bold flex-1">
                        <div>
                            <div className="text-[10px] uppercase text-secondary-400 tracking-widest font-black px-2 mb-2">Academics & Admissions</div>
                            <div className="space-y-1">
                                <Link href="/universities" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🏛️</span> Partner Universities
                                </Link>
                                <Link href="/programs" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🎓</span> Degree Programs
                                </Link>
                                <Link href="/scholarships" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">💰</span> Scholarships & Grants
                                </Link>
                                <Link href="/short-courses" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">📜</span> Short Courses
                                </Link>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-white/10">
                            <div className="text-[10px] uppercase text-secondary-400 tracking-widest font-black px-2 mb-2">Resources & Living</div>
                            <div className="space-y-1">
                                <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">📰</span> Student Stories
                                </Link>
                                <Link href="/success-center" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🌟</span> Ambassadors & Success
                                </Link>
                                <Link href="/universities" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🎓</span> Alumni Network
                                </Link>
                                <Link href="/success-center" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🏠</span> Accommodations
                                </Link>
                                <Link href="/scholarships" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">💰</span> Cost of Living
                                </Link>
                                <Link href="/faq" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">🛡️</span> Safety & Wellness
                                </Link>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-white/10">
                            <div className="text-[10px] uppercase text-amber-400 tracking-widest font-black px-2 mb-2">Store & Advisory</div>
                            <div className="space-y-1.5">
                                <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">📚</span> Book Shop
                                </Link>
                                <Link href="/appointments" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 hover:bg-amber-400/25 transition font-black">
                                    <span className="text-base">💬</span> Ask Advisor (Book Now)
                                </Link>
                                <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    <span className="text-base">📞</span> Contact Admissions
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-white/10 space-y-3 mt-6">
                        {auth.user ? (
                            <Link
                                href="/dashboard"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block w-full text-center py-3 bg-primary-600 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <div className="space-y-2">
                                <Link
                                    href="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block w-full text-center py-2.5 text-xs font-black uppercase tracking-wider text-white border border-white/20 rounded-xl hover:bg-white/5 transition"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block w-full text-center py-2.5 bg-secondary-400 text-navy-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-lg hover:bg-secondary-300 transition"
                                >
                                    Join Now
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content Body */}
            <main className="flex-grow pt-24">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-[#0b1633] text-white pt-20 pb-10 border-t-[3px] border-secondary-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 shadow-2xl">
                                    <ApplicationLogo className="w-full h-full rounded-xl" />
                                </div>
                                <span className="text-2xl font-black tracking-[0.2em] text-white uppercase">LSA</span>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed font-medium">
                                Redefining global education through accredited partner institutions, scholarship access, and personalized admissions counseling.
                            </p>
                            <div className="flex space-x-3">
                                <a
                                    href="https://wa.me/255747003357"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-green-600 transition-colors text-slate-300 hover:text-white text-base"
                                    title="WhatsApp Support"
                                >
                                    💬
                                </a>
                                <Link
                                    href="/appointments"
                                    className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-indigo-600 transition-colors text-slate-300 hover:text-white text-base"
                                    title="Book Advisor"
                                >
                                    🗓️
                                </Link>
                                <Link
                                    href="/contact"
                                    className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-amber-600 transition-colors text-slate-300 hover:text-white text-base"
                                    title="Contact Admissions"
                                >
                                    ✉️
                                </Link>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">Platform</h4>
                            <ul className="space-y-3.5 text-slate-400 text-sm">
                                <li><Link href="/universities" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>🏛️</span> Universities</Link></li>
                                <li><Link href="/programs" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>🎓</span> Degree Programs</Link></li>
                                <li><Link href="/scholarships" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>💰</span> Scholarships & Grants</Link></li>
                                <li><Link href="/short-courses" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>📜</span> Short Courses</Link></li>
                                <li><Link href="/online-degrees" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>💻</span> Online Degrees</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">Resources</h4>
                            <ul className="space-y-3.5 text-slate-400 text-sm">
                                <li><Link href="/appointments" className="hover:text-amber-400 transition-colors flex items-center gap-2 text-amber-300 font-bold"><span>✨</span> Ask an Advisor</Link></li>
                                <li><Link href="/student-portal" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>👤</span> Student Portal</Link></li>
                                <li><Link href="/success-center" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>🌟</span> Success Center</Link></li>
                                <li><Link href="/blog" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>📰</span> Blog & Stories</Link></li>
                                <li><Link href="/faq" className="hover:text-primary-400 transition-colors flex items-center gap-2"><span>❓</span> Help Center & FAQs</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">Contact & Support</h4>
                            <ul className="space-y-4 text-slate-400 text-sm">
                                <li className="flex items-start gap-3">
                                    <span className="mt-1 block w-2 h-2 rounded-full bg-primary-500"></span>
                                    <span>Knowledge City & Global Admissions Center</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="block w-2 h-2 rounded-full bg-primary-500"></span>
                                    <a href="mailto:hello@libertystudyabroad.com" className="hover:text-white transition">hello@libertystudyabroad.com</a>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="block w-2 h-2 rounded-full bg-green-500"></span>
                                    <a href="https://wa.me/255747003357" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">+255 747 003 357</a>
                                </li>
                                <li>
                                    <Link href="/contact" className="inline-block mt-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/10 transition">
                                        Send Message Form →
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">© {new Date().getFullYear()} LIBERTY STUDY ABROAD. ALL RIGHTS RESERVED.</p>
                        <div className="flex space-x-6 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                            <Link href="/privacy" className="hover:text-white transition">Privacy Policy</Link>
                            <Link href="/terms" className="hover:text-white transition">Terms of Service</Link>
                            <Link href="/cookies" className="hover:text-white transition">Cookie Settings</Link>
                        </div>
                    </div>
                </div>
            </footer>
            <FloatingSidebar />
        </div>
    );
}
