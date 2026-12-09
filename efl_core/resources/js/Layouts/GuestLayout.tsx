import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';

interface GuestProps extends PropsWithChildren {
    wide?: boolean;
}

export default function Guest({ children, wide = false }: GuestProps) {
    const { basePath = '' } = usePage().props as any;
    const homeHref = basePath ? `${basePath}/` : '/';

    return (
        <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-center items-center bg-gradient-to-br from-slate-50 via-white to-[#eef7f1] border-t-4 border-t-[#e09800] px-4 py-4 sm:py-6 font-sans relative">
            {/* Subtle decorative glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#006828]/[0.05] blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#e09800]/[0.07] blur-3xl" />
            </div>

            {/* Balanced Two-Column Split Card */}
            <div
                className={`w-full ${
                    wide ? 'max-w-5xl' : 'max-w-4xl'
                } bg-white rounded-3xl shadow-[0_20px_60px_rgba(7,38,20,0.10)] border border-gray-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10`}
            >
                {/* Left Brand Panel (Balanced Forest Green & White Logo Card) */}
                <div className="lg:col-span-5 bg-gradient-to-br from-[#006828] via-[#005a23] to-[#06381a] text-white p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-[#e09800]/15 blur-2xl pointer-events-none" />

                    {/* Top Row: Back Home + Compact Mobile Logo */}
                    <div className="flex items-center justify-between relative z-10">
                        <Link
                            href={homeHref}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wide transition border border-white/15"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Home
                        </Link>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f5b82e]">
                            Student Portal
                        </span>
                    </div>

                    {/* Center Brand Identity */}
                    <div className="my-5 lg:my-6 relative z-10">
                        <Link href={homeHref} className="inline-flex items-center gap-3.5 group">
                            <div className="w-14 h-14 bg-white rounded-2xl p-1.5 shadow-lg shrink-0 group-hover:scale-105 transition">
                                <ApplicationLogo variant="full" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <div className="text-xl font-black tracking-wide leading-tight text-white">
                                    Liberty Study Abroad
                                </div>
                                <div className="text-[10px] font-bold tracking-[0.2em] text-[#f5b82e] uppercase mt-0.5">
                                    Dream &bull; Plan &bull; Study &bull; Achieve
                                </div>
                            </div>
                        </Link>

                        <p className="mt-4 text-xs sm:text-sm text-emerald-50/90 leading-relaxed hidden lg:block">
                            Your gateway to accredited international universities, merit scholarships, and seamless student visa support.
                        </p>

                        <ul className="mt-5 space-y-2.5 text-xs text-emerald-50 hidden lg:block">
                            <li className="flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-[#e09800]/25 text-[#f5b82e] flex items-center justify-center font-bold text-[11px] shrink-0">
                                    &#10003;
                                </span>
                                <span>Direct applications to global partner universities</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-[#e09800]/25 text-[#f5b82e] flex items-center justify-center font-bold text-[11px] shrink-0">
                                    &#10003;
                                </span>
                                <span>Real-time application tracking &amp; offer updates</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-[#e09800]/25 text-[#f5b82e] flex items-center justify-center font-bold text-[11px] shrink-0">
                                    &#10003;
                                </span>
                                <span>Dedicated admissions &amp; visa counselors</span>
                            </li>
                        </ul>
                    </div>

                    {/* Footer Contact */}
                    <div className="pt-4 border-t border-white/15 text-[11px] text-emerald-100/80 hidden lg:flex items-center justify-between relative z-10">
                        <span>Dar-es-salaam, Tanzania</span>
                        <span>&copy; {new Date().getFullYear()} LSA</span>
                    </div>
                </div>

                {/* Right Form Panel (Crisp White Background) */}
                <div className="lg:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-center">
                    {children}
                </div>
            </div>
        </div>
    );
}
