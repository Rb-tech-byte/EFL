import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';
import { sanitizeHtml } from '@/utils/sanitize';

const IconMail = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const IconCalendar = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const IconShare = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>;
const IconFacebook = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>;
const IconTwitter = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" /></svg>;
const IconLinkedin = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554V14.86c0-1.333-.024-3.05-1.859-3.05-1.859 0-2.145 1.455-2.145 2.955v5.688h-3.556V9h3.413v1.561h.049c.475-.9 1.636-1.848 3.366-1.848 3.597 0 4.264 2.368 4.264 5.455v6.284zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.981 0 1.771-.773 1.771-1.729V1.729C24 .774 23.207 0 22.225 0z" /></svg>;

export default function PostShow({ post }: { post: any }) {
    return (
        <PublicLayout>
            <Head title={post.title} />

            <article className="bg-white min-h-screen">
                {/* Hero Section */}
                <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden">
                    {post.image ? (
                        <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-slate-900 flex items-center justify-center text-8xl">
                            
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

                    <div className="absolute bottom-0 left-0 w-full p-8 md:p-16">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex items-center gap-4 mb-6">
                                <span className="px-4 py-1.5 bg-primary-600/90 backdrop-blur text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                                    {post.category || 'Insights'}
                                </span>
                                <div className="flex items-center text-primary-100 gap-2 text-sm font-medium">
                                    <IconCalendar />
                                    {new Date(post.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-display font-bold text-white leading-tight">
                                {post.title}
                            </h1>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
                        {/* Sidebar / Info */}
                        <div className="lg:col-span-1 space-y-10 order-2 lg:order-1">
                            {/* Author */}
                            <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Published by</h3>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-bold text-xl">
                                        {post.author?.name?.charAt(0) || 'L'}
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-900">{post.author?.name || 'Liberty Study Abroad'}</div>
                                        <div className="text-xs text-slate-500 font-medium">Editorial Team</div>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                                    Providing the latest updates and expert advice on global education opportunities.
                                </p>
                                <Link
                                    href="/contact"
                                    className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold text-sm hover:border-primary-600 hover:text-primary-600 transition-all flex items-center justify-center gap-2"
                                >
                                    <IconMail />
                                    Contact Team
                                </Link>
                            </div>

                            {/* Social Share */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-4">Share this story</h3>
                                <div className="flex gap-2">
                                    <a
                                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Share on Facebook"
                                        className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all"
                                    >
                                        <IconFacebook />
                                    </a>
                                    <a
                                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Share on Twitter"
                                        className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:bg-primary-50 hover:text-primary-400 hover:border-primary-200 transition-all"
                                    >
                                        <IconTwitter />
                                    </a>
                                    <a
                                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Share on LinkedIn"
                                        className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 transition-all"
                                    >
                                        <IconLinkedin />
                                    </a>
                                    <button
                                        type="button"
                                        aria-label="Copy link"
                                        onClick={() => typeof navigator !== 'undefined' && navigator.clipboard?.writeText(window.location.href)}
                                        className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all"
                                    >
                                        <IconShare />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <div className="prose prose-xl prose-slate max-w-none 
                                prose-headings:font-display prose-headings:font-bold prose-headings:text-slate-900
                                prose-p:text-slate-600 prose-p:leading-relaxed
                                prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline
                                prose-img:rounded-[2rem] prose-img:shadow-2xl prose-img:shadow-slate-200/50"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
                            />

                            {/* Tags or Footer */}
                            <div className="mt-16 pt-8 border-t border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-slate-400">Tags:</span>
                                    <div className="flex gap-2">
                                        <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-medium border border-slate-100 cursor-default">#Education</span>
                                        <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-medium border border-slate-100 cursor-default">#GlobalStudy</span>
                                    </div>
                                </div>
                                <Link
                                    href="/blog"
                                    className="text-slate-900 font-bold flex items-center gap-2 hover:text-primary-600 transition-all"
                                >
                                    ← Back to Blog
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            {/* Newsletter CTA */}
            <div className="bg-slate-900 py-24">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">Never miss a story.</h2>
                    <p className="text-xl text-slate-400 mb-10">Get the best education tips and university insights delivered to your inbox.</p>
                    <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                        <input
                            type="email"
                            placeholder="Your email address"
                            className="flex-grow bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                        />
                        <button className="bg-primary-600 text-white font-bold px-8 py-4 rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-500/20 active:scale-95">
                            Subscribe
                        </button>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
