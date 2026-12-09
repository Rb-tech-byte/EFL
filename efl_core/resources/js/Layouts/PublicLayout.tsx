import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useState, useEffect, useRef } from 'react';
import MegaMenu from '@/Components/MegaMenu';
import ApplicationLogo from '@/Components/ApplicationLogo';
import FloatingSidebar from '@/Components/FloatingSidebar';

export default function PublicLayout({ children }: PropsWithChildren) {
    const { auth, menuItems, settings, footer, basePath = '' } = usePage().props as any;
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [resourcesOpen, setResourcesOpen] = useState(false);
    const [academicsOpen, setAcademicsOpen] = useState(false);

    const resourcesTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const academicsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const systemSettings = settings?.system || {};
    const siteName = systemSettings.site_name || 'LIBERTY STUDY ABROAD';
    const siteLogo = systemSettings.site_logo;

    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        if (basePath && !normalized.startsWith(`${basePath}/`) && normalized !== basePath) {
            return `${basePath}${normalized}`;
        }
        return normalized;
    };

    const isExternalHref = (href?: string) => /^(https?:\/\/|mailto:|tel:)/i.test((href || '').trim());

    const footerData = {
        brand_name: footer?.brand_name || 'Liberty',
        brand_subtitle: footer?.brand_subtitle || 'Study Abroad',
        brand_description:
            footer?.brand_description ||
            'Redefining global education through accredited partner institutions, scholarship access, and personalized admissions counseling.',
        platform_title: footer?.platform_title || 'Platform',
        platform_links:
            Array.isArray(footer?.platform_links) && footer.platform_links.length > 0
                ? footer.platform_links
                : [
                      { label: 'Universities', href: '/universities' },
                      { label: 'Degree Programs', href: '/programs' },
                      { label: 'Scholarships & Grants', href: '/scholarships' },
                      { label: 'Short Courses', href: '/short-courses' },
                      { label: 'Online Degrees', href: '/online-degrees' },
                  ],
        resources_title: footer?.resources_title || 'Resources',
        resources_links:
            Array.isArray(footer?.resources_links) && footer.resources_links.length > 0
                ? footer.resources_links
                : [
                      { label: 'Ask an Advisor', href: '/appointments', highlight: true },
                      { label: 'Student Portal', href: '/student-portal', highlight: false },
                      { label: 'Success Center', href: '/success-center', highlight: false },
                      { label: 'Blog & Stories', href: '/blog', highlight: false },
                      { label: 'Help Center & FAQs', href: '/faq', highlight: false },
                  ],
        contact_title: footer?.contact_title || 'Contact & Support',
        office_address: footer?.office_address || 'Knowledge City & Global Admissions Center',
        contact_email: footer?.contact_email || 'hello@libertystudyabroad.com',
        whatsapp_number: footer?.whatsapp_number || '+255 747 003 357',
        whatsapp_prefill:
            footer?.whatsapp_prefill || 'Hello Liberty Study Abroad, I would like admissions guidance.',
        whatsapp_widget_enabled: footer?.whatsapp_widget_enabled ?? true,
        whatsapp_widget_label: footer?.whatsapp_widget_label || 'WhatsApp Support',
        cta_label: footer?.cta_label || 'Send Message Form →',
        cta_href: footer?.cta_href || '/contact',
        social_links: footer?.social_links || {},
        copyright_text: (
            footer?.copyright_text || '© {year} LIBERTY STUDY ABROAD. ALL RIGHTS RESERVED.'
        ).replace('{year}', String(new Date().getFullYear())),
        legal_links:
            Array.isArray(footer?.legal_links) && footer.legal_links.length > 0
                ? footer.legal_links
                : [
                      { label: 'Privacy Policy', href: '/privacy' },
                      { label: 'Terms of Service', href: '/terms' },
                      { label: 'Cookie Settings', href: '/cookies' },
                  ],
    };

    const whatsappDigits = (footerData.whatsapp_number || '').replace(/[^0-9]/g, '');
    const whatsappUrl = whatsappDigits
        ? `https://wa.me/${whatsappDigits}${footerData.whatsapp_prefill ? `?text=${encodeURIComponent(footerData.whatsapp_prefill)}` : ''}`
        : '';

    const WhatsAppIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
        <svg className={className} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <path d="M16.002 3C8.82 3 3 8.82 3 16c0 2.303.602 4.55 1.745 6.53L3 29l6.65-1.74A12.94 12.94 0 0016.002 29C23.18 29 29 23.18 29 16S23.18 3 16.002 3zm0 23.72c-2.01 0-3.98-.54-5.7-1.56l-.41-.24-3.95 1.03 1.05-3.85-.27-.42a10.67 10.67 0 01-1.64-5.68c0-5.91 4.81-10.72 10.72-10.72 2.86 0 5.55 1.12 7.58 3.14a10.65 10.65 0 013.14 7.58c0 5.91-4.81 10.72-10.72 10.72zm5.88-8.03c-.32-.16-1.9-.94-2.2-1.05-.29-.11-.51-.16-.72.16-.21.32-.83 1.05-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.59-1.6-.96-.85-1.6-1.91-1.79-2.23-.19-.32-.02-.49.14-.65.15-.15.32-.38.48-.57.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.53-.54-.72-.55h-.62c-.21 0-.56.08-.86.4-.29.32-1.13 1.1-1.13 2.68s1.16 3.11 1.32 3.32c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.48.21 2.04.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.62-.37z" />
        </svg>
    );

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
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 bg-[#072614] border-t-[3px] border-t-secondary-500 border-b border-white/15 shadow-[0_20px_50px_rgba(4,23,12,0.45)] ${scrolled ? 'h-20' : 'h-22'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
                    <div className="flex justify-between items-center h-full gap-4">
                        
                        {/* Brand Logo */}
                        <div className="flex-shrink-0 flex items-center">
                            <Link href={resolveHref('/')} className="flex items-center gap-3 group">
                                <div className="w-11 h-11 shadow-xl group-hover:scale-105 transition-transform flex-shrink-0">
                                    {siteLogo ? (
                                        <img src={siteLogo} alt={siteName} className="w-full h-full object-contain rounded-xl bg-white p-0.5 ring-1 ring-white/20" />
                                    ) : (
                                        <ApplicationLogo className="w-full h-full rounded-xl" />
                                    )}
                                </div>
                                <div className="leading-tight">
                                    <span className="block text-lg font-black tracking-[0.14em] text-white uppercase">
                                        Liberty
                                    </span>
                                    <span className="block text-[9px] font-bold tracking-[0.2em] text-secondary-400 uppercase">
                                        Study Abroad
                                    </span>
                                </div>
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
                                    <div className="absolute top-[85%] left-0 w-72 bg-[#072614] rounded-2xl shadow-[0_25px_70px_rgba(4,23,12,0.9)] border border-white/15 border-t-2 border-t-secondary-400 p-3 z-50 animate-fade-in space-y-1">
                                        <Link
                                            href={resolveHref('/universities')}
                                            className="flex flex-col p-3 rounded-xl hover:bg-[#114a29] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <div className="text-white">Universities</div>
                                            <div className="text-[11px] text-slate-300 font-normal mt-0.5">Global Partner Institutions</div>
                                        </Link>

                                        <Link
                                            href={resolveHref('/programs')}
                                            className="flex flex-col p-3 rounded-xl hover:bg-[#114a29] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <div className="text-white">Degree Programs</div>
                                            <div className="text-[11px] text-slate-300 font-normal mt-0.5">Bachelor, Masters &amp; PhDs</div>
                                        </Link>

                                        <Link
                                            href={resolveHref('/scholarships')}
                                            className="flex flex-col p-3 rounded-xl hover:bg-[#114a29] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <div className="text-white">Scholarships</div>
                                            <div className="text-[11px] text-slate-300 font-normal mt-0.5">Tuition Grants &amp; Funding</div>
                                        </Link>

                                        <Link
                                            href={resolveHref('/short-courses')}
                                            className="flex flex-col p-3 rounded-xl hover:bg-[#114a29] text-slate-100 hover:text-white transition-all text-xs font-bold"
                                        >
                                            <div className="text-white">Short Courses</div>
                                            <div className="text-[11px] text-slate-300 font-normal mt-0.5">Fast Certifications</div>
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
                                    <div className="absolute top-[85%] left-1/2 -translate-x-1/2 w-[620px] xl:w-[680px] bg-[#072614] rounded-3xl shadow-[0_30px_90px_rgba(4,23,12,0.9)] p-8 border border-white/15 border-t-2 border-t-secondary-400 z-50 animate-fade-in">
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
                                            <div className="p-5 rounded-2xl bg-[#0d3b21] border border-primary-500/40 flex flex-col justify-between items-start group hover:bg-[#13522e] transition-all">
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
                                href={resolveHref('/shop')}
                                className="px-3 py-2 text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white transition-colors rounded-xl hover:bg-white/5"
                            >
                                Shop
                            </Link>

                            {/* Ask an Advisor Highlight Button */}
                            <Link
                                href={resolveHref('/appointments')}
                                className="px-3.5 py-1.5 text-xs font-bold text-secondary-400 hover:text-secondary-300 bg-secondary-400/10 hover:bg-secondary-400/20 border border-secondary-400/30 rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
                            >
                                <span>Ask Advisor</span>
                            </Link>
                        </div>

                        {/* Right: Cart & Auth Buttons */}
                        <div className="hidden md:flex items-center space-x-3 xl:space-x-4">
                            {/* Shopping Cart */}
                            <Link
                                href={resolveHref('/cart')}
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
                                    href={resolveHref('/dashboard')}
                                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-primary-500/20 transition-all active:scale-95"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <Link
                                        href={resolveHref('/login')}
                                        className="text-xs font-black uppercase tracking-wider text-gray-300 hover:text-white px-2.5 py-1.5 transition-colors"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        href={resolveHref('/register')}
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
            <div className={`lg:hidden fixed inset-y-0 right-0 h-[100dvh] w-[320px] max-w-[88vw] bg-[#072614] z-[9999] shadow-[-25px_0_60px_rgba(4,23,12,0.9)] transition-transform duration-300 ease-in-out transform border-l border-white/15 border-t-[3px] border-t-secondary-500 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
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
                            <div className="text-[10px] uppercase text-secondary-400 tracking-widest font-black px-2 mb-2">Academics &amp; Admissions</div>
                            <div className="space-y-1">
                                <Link href="/universities" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Partner Universities
                                </Link>
                                <Link href="/programs" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Degree Programs
                                </Link>
                                <Link href="/scholarships" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Scholarships &amp; Grants
                                </Link>
                                <Link href="/short-courses" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Short Courses
                                </Link>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-white/10">
                            <div className="text-[10px] uppercase text-secondary-400 tracking-widest font-black px-2 mb-2">Resources &amp; Living</div>
                            <div className="space-y-1">
                                <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Student Stories
                                </Link>
                                <Link href="/success-center" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Ambassadors &amp; Success
                                </Link>
                                <Link href="/universities" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Alumni Network
                                </Link>
                                <Link href="/housing" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Accommodations
                                </Link>
                                <Link href="/cost-of-living" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Cost of Living
                                </Link>
                                <Link href="/safety" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Safety &amp; Wellness
                                </Link>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-white/10">
                            <div className="text-[10px] uppercase text-secondary-400 tracking-widest font-black px-2 mb-2">Store &amp; Advisory</div>
                            <div className="space-y-1.5">
                                <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Book Shop
                                </Link>
                                <Link href="/appointments" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl bg-secondary-400/15 border border-secondary-400/30 text-secondary-300 hover:bg-secondary-400/25 transition font-black">
                                    Ask Advisor (Book Now)
                                </Link>
                                <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition">
                                    Contact Admissions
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

            {/* Dynamic CMS Footer */}
            <footer className="bg-[#072614] text-white pt-20 pb-10 border-t-[3px] border-secondary-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {/* Column 0: Brand Identity & Social Channels */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 shadow-2xl flex-shrink-0">
                                    <ApplicationLogo className="w-full h-full rounded-xl" />
                                </div>
                                <div className="leading-tight">
                                    <span className="block text-xl font-black tracking-[0.16em] text-white uppercase">
                                        {footerData.brand_name}
                                    </span>
                                    {footerData.brand_subtitle && (
                                        <span className="block text-[10px] font-bold tracking-[0.2em] text-secondary-400 uppercase mt-0.5">
                                            {footerData.brand_subtitle}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed font-medium">
                                {footerData.brand_description}
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                {whatsappUrl && (
                                    <a
                                        href={whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-full bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center hover:bg-[#25D366] transition-colors text-[#25D366] hover:text-white"
                                        title={footerData.whatsapp_widget_label}
                                        aria-label={footerData.whatsapp_widget_label}
                                    >
                                        <WhatsAppIcon className="w-5 h-5" />
                                    </a>
                                )}
                                <Link
                                    href={resolveHref('/appointments')}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white"
                                    title="Book Advisor"
                                    aria-label="Book Advisor"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </Link>
                                <Link
                                    href={resolveHref(footerData.cta_href)}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-secondary-500 transition-colors text-slate-200 hover:text-navy-950"
                                    title="Contact Admissions"
                                    aria-label="Contact Admissions"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </Link>
                                {footerData.social_links?.facebook && (
                                    <a href={footerData.social_links.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white text-xs font-black" title="Facebook" aria-label="Facebook">f</a>
                                )}
                                {footerData.social_links?.instagram && (
                                    <a href={footerData.social_links.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white text-xs font-black" title="Instagram" aria-label="Instagram">IG</a>
                                )}
                                {footerData.social_links?.linkedin && (
                                    <a href={footerData.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white text-xs font-black" title="LinkedIn" aria-label="LinkedIn">in</a>
                                )}
                                {footerData.social_links?.twitter && (
                                    <a href={footerData.social_links.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white text-xs font-black" title="X / Twitter" aria-label="X">X</a>
                                )}
                                {footerData.social_links?.youtube && (
                                    <a href={footerData.social_links.youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary-600 transition-colors text-slate-200 hover:text-white text-xs font-black" title="YouTube" aria-label="YouTube">YT</a>
                                )}
                            </div>
                        </div>

                        {/* Column 1: Platform */}
                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">{footerData.platform_title}</h4>
                            <ul className="space-y-3.5 text-slate-300 text-sm">
                                {footerData.platform_links.map((item: any, idx: number) => (
                                    <li key={idx}>
                                        {isExternalHref(item.href) ? (
                                            <a href={item.href} target="_blank" rel="noopener noreferrer" className="hover:text-secondary-300 transition-colors">
                                                {item.label}
                                            </a>
                                        ) : (
                                            <Link href={resolveHref(item.href)} className="hover:text-secondary-300 transition-colors">
                                                {item.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Column 2: Resources */}
                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">{footerData.resources_title}</h4>
                            <ul className="space-y-3.5 text-slate-300 text-sm">
                                {footerData.resources_links.map((item: any, idx: number) => {
                                    const linkClass = item.highlight
                                        ? 'hover:text-secondary-300 transition-colors text-secondary-400 font-semibold'
                                        : 'hover:text-secondary-300 transition-colors';
                                    return (
                                        <li key={idx}>
                                            {isExternalHref(item.href) ? (
                                                <a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                                                    {item.label}
                                                </a>
                                            ) : (
                                                <Link href={resolveHref(item.href)} className={linkClass}>
                                                    {item.label}
                                                </Link>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        {/* Column 3: Contact & Support */}
                        <div>
                            <h4 className="font-display font-bold text-lg mb-6 text-white">{footerData.contact_title}</h4>
                            <ul className="space-y-4 text-slate-300 text-sm">
                                {footerData.office_address && (
                                    <li className="flex items-start gap-3">
                                        <span className="mt-1.5 block w-2 h-2 rounded-full bg-secondary-400 flex-shrink-0"></span>
                                        <span>{footerData.office_address}</span>
                                    </li>
                                )}
                                {footerData.contact_email && (
                                    <li className="flex items-center gap-3">
                                        <span className="block w-2 h-2 rounded-full bg-primary-400 flex-shrink-0"></span>
                                        <a href={`mailto:${footerData.contact_email}`} className="hover:text-white transition">
                                            {footerData.contact_email}
                                        </a>
                                    </li>
                                )}
                                {whatsappUrl && (
                                    <li className="flex items-center gap-2.5">
                                        <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
                                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white transition font-medium">
                                            {footerData.whatsapp_number}
                                        </a>
                                    </li>
                                )}
                                {footerData.cta_label && (
                                    <li>
                                        <Link href={resolveHref(footerData.cta_href)} className="inline-block mt-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/15 transition">
                                            {footerData.cta_label}
                                        </Link>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            {footerData.copyright_text}
                        </p>
                        <div className="flex flex-wrap justify-center gap-6 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            {footerData.legal_links.map((item: any, idx: number) => (
                                isExternalHref(item.href) ? (
                                    <a key={idx} href={item.href} target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                                        {item.label}
                                    </a>
                                ) : (
                                    <Link key={idx} href={resolveHref(item.href)} className="hover:text-white transition">
                                        {item.label}
                                    </Link>
                                )
                            ))}
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating WhatsApp Support Widget (CMS-Managed) */}
            {footerData.whatsapp_widget_enabled && whatsappUrl && (
                <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={footerData.whatsapp_widget_label}
                    aria-label={footerData.whatsapp_widget_label}
                    className="fixed bottom-6 left-6 z-[60] group inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_12px_35px_rgba(37,211,102,0.45)] hover:shadow-[0_16px_45px_rgba(37,211,102,0.6)] hover:-translate-y-0.5 transition-all duration-300"
                >
                    <WhatsAppIcon className="w-6 h-6 flex-shrink-0" />
                    <span className="hidden sm:inline text-xs font-black uppercase tracking-wider pr-1">
                        {footerData.whatsapp_widget_label}
                    </span>
                </a>
            )}

            <FloatingSidebar />
        </div>
    );
}
