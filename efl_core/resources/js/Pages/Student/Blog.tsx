import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function StudentBlog({ posts }: { posts: any }) {
    const items = posts?.data || [];

    return (
        <AuthenticatedLayout header="Blog & Student Stories">
            <Head title="Blog & Stories" />

            <div className="max-w-7xl mx-auto space-y-6">
                {items.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map((post: any) => (
                            <div
                                key={post.id}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col"
                            >
                                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                                    {post.image ? (
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-secondary-600/10 flex items-center justify-center text-5xl">
                                            ✍️
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex-grow flex flex-col">
                                    <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                        <span className="px-2.5 py-0.5 bg-primary-50 text-primary-700 rounded-full font-semibold uppercase tracking-wider">
                                            {post.category || 'Article'}
                                        </span>
                                        <span>
                                            {post.created_at ? new Date(post.created_at).toLocaleDateString() : ''}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-grow">
                                        {post.content?.replace(/<[^>]*>/g, '').substring(0, 140)}
                                    </p>
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="text-primary-600 hover:text-primary-800 font-bold text-sm inline-flex items-center gap-1"
                                    >
                                        Read Article <span>→</span>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                        <div className="text-5xl mb-4">✍️</div>
                        <h3 className="text-lg font-bold text-gray-600">No published articles yet</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Check back soon for new study abroad guides and student stories.
                        </p>
                    </div>
                )}

                {posts?.links && posts.links.length > 3 && (
                    <div className="flex flex-wrap justify-center gap-2 pt-4">
                        {posts.links.map((link: any, idx: number) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveScroll
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                                    link.active
                                        ? 'bg-primary-600 text-white border-primary-600'
                                        : link.url
                                        ? 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                        : 'bg-gray-50 text-gray-400 border-gray-200 pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

