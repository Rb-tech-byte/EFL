import { Link, usePage } from '@inertiajs/react';
import { useState, useRef } from 'react';

interface MenuLink {
    id: number;
    name: string;
    href: string;
    order: number;
}

interface MenuColumn {
    id: number;
    title: string;
    order: number;
    links: MenuLink[];
}

interface MenuItem {
    id: number;
    name: string;
    order: number;
    is_active: boolean;
    columns: MenuColumn[];
}

interface MegaMenuProps {
    scrolled: boolean;
    menuItems?: MenuItem[];
    dark?: boolean;
}

export default function MegaMenu({ scrolled, menuItems = [], dark = false }: MegaMenuProps) {
    const { basePath = '', expertAdvice = {} } = usePage().props as any;
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const resolveHref = (href?: string) => {
        const clean = (href || '/').trim();
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(clean)) return clean;
        const normalized = clean.startsWith('/') ? clean : `/${clean}`;
        return basePath && !normalized.startsWith(`${basePath}/`) && normalized !== basePath
            ? `${basePath}${normalized}`
            : normalized;
    };

    const handleMouseEnter = (name: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setActiveMenu(name);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setActiveMenu(null);
        }, 100);
    };

    // Filter active menu items
    const activeMenuItems = menuItems.filter(item => item.is_active);

    return (
        <div className="flex items-center h-full">
            {activeMenuItems.map((item) => (
                <div
                    key={item.id}
                    className="relative h-full flex items-center"
                    onMouseEnter={() => handleMouseEnter(item.name)}
                    onMouseLeave={handleMouseLeave}
                >
                    <button
                        className={`px-4 py-2 text-sm font-black uppercase tracking-widest transition-all duration-300 ${dark || scrolled
                                ? 'text-gray-300 hover:text-white'
                                : 'text-gray-900 hover:text-primary-600'
                            } ${activeMenu === item.name ? (dark || scrolled ? 'text-white' : 'text-primary-600') : ''}`}
                    >
                        {item.name}
                        {/* Underline animation */}
                        <span className={`absolute bottom-6 left-4 right-4 h-0.5 bg-secondary-400 transition-all duration-300 origin-center ${activeMenu === item.name ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></span>
                    </button>

                    {/* Mega Menu Dropdown */}
                    {item.columns && item.columns.length > 0 && (
                        <div
                            className={`absolute top-[85%] left-0 w-[650px] bg-[#072614] rounded-3xl shadow-[0_30px_90px_rgba(4,23,12,0.9)] mt-2 p-10 border border-white/15 border-t-2 border-t-secondary-400 transition-all duration-300 origin-top z-50 transform ${activeMenu === item.name
                                    ? 'opacity-100 translate-y-0 visible scale-100'
                                    : 'opacity-0 translate-y-4 invisible scale-95'
                                }`}
                            style={{ marginLeft: '-150px' }}
                        >
                            <div className={`grid gap-10 ${item.columns.length === 1 ? 'grid-cols-1' : item.columns.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                                {item.columns.map((col) => (
                                    <div key={col.id}>
                                        <h4 className="text-[11px] font-black text-secondary-400 uppercase tracking-[0.2em] mb-6 px-1">{col.title}</h4>
                                        <ul className="space-y-4">
                                            {col.links && col.links.map((link) => (
                                                <li key={link.id}>
                                                    <Link
                                                        href={resolveHref(link.href)}
                                                        className="text-slate-100 hover:text-secondary-300 text-sm font-bold transition-all flex items-center group gap-3"
                                                    >
                                                        <span className="w-1.5 h-1.5 rounded-full bg-secondary-400/50 group-hover:bg-secondary-400 group-hover:scale-150 transition-all"></span>
                                                        {link.name}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}

                                {item.columns.length >= 2 && (
                                    <div className="col-span-1 p-6 rounded-2xl bg-[#0d3b21] border border-primary-500/40 flex flex-col justify-between items-start group hover:bg-[#13522e] transition-all">
                                        <div>
                                            <span className="text-[10px] font-black text-secondary-400 uppercase tracking-widest mb-3 block">
                                                {expertAdvice?.badge || 'Expert Advice'}
                                            </span>
                                            <h5 className="font-black text-white text-lg leading-tight mb-2">
                                                {expertAdvice?.title || 'Academic Excellence awaits.'}
                                            </h5>
                                            <p className="text-xs text-slate-200 leading-relaxed">
                                                {expertAdvice?.subtitle || 'Book a free consultation session with our senior counsellors.'}
                                            </p>
                                        </div>
                                        <Link href={resolveHref(expertAdvice?.button_href || '/appointments')} className="mt-6 px-4 py-2 bg-secondary-400 hover:bg-secondary-300 text-navy-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-md flex items-center gap-2 transition-all">
                                            {expertAdvice?.button_label || 'Book Now'} <span>→</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
