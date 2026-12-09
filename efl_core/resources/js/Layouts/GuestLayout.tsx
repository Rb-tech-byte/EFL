import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-[#04170c] via-[#072614] to-[#005020] border-t-4 border-t-secondary-500 relative overflow-hidden font-sans">
            {/* Abstract Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary-600/35 blur-[120px] animate-pulse"></div>
                <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-secondary-500/20 blur-[100px] animate-bounce duration-[10s]"></div>
                <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] rounded-full bg-primary-500/25 blur-[110px] animate-pulse delay-1000"></div>
            </div>

            {/* Back to Home Button */}
            <div className="absolute top-8 left-8 z-50">
                <Link
                    href="/"
                    className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-2xl text-white/80 hover:text-secondary-400 transition-all text-sm font-black uppercase tracking-widest border border-white/10 shadow-2xl"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Home
                </Link>
            </div>

            <div className="mb-10 relative z-10">
                <Link href="/" className="flex flex-col items-center group">
                    <div className="w-24 h-24 group-hover:scale-105 transition-all duration-300 ease-out">
                        <ApplicationLogo variant="full" className="w-full h-full p-1.5 shadow-[0_20px_50px_rgba(0,104,40,0.45)] rounded-3xl" />
                    </div>
                    <span className="mt-4 text-3xl font-black text-white tracking-[0.18em] uppercase">LIBERTY</span>
                    <span className="mt-1 text-[11px] font-bold text-secondary-400 tracking-[0.22em] uppercase">Dream • Plan • Study • Achieve</span>
                </Link>
            </div>

            <div className="w-full sm:max-w-md px-10 py-12 bg-[#072614]/80 backdrop-blur-3xl border border-white/15 shadow-[0_30px_100px_rgba(0,0,0,0.55)] rounded-[2.5rem] relative z-10">
                {children}
            </div>

            <div className="mt-12 text-center text-xs font-bold text-slate-400 uppercase tracking-[0.3em] relative z-10">
                &copy; {new Date().getFullYear()} LIBERTY STUDY ABROAD. GLOBAL EDUCATION REDEFINED.
            </div>
        </div>
    );
}
