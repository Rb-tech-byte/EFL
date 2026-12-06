import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/Card';
import Table from '@/Components/Table';
import Badge from '@/Components/Badge';

export default function StaffBlog({ posts }: { posts: any }) {
    const columns = [
        { header: 'Title', accessor: 'title', className: 'font-bold' },
        {
            header: 'Author',
            render: (row: any) => row.author?.name || 'Liberty Study Abroad',
        },
        {
            header: 'Status',
            render: (row: any) => (
                <Badge variant={row.status === 'published' ? 'green' : 'yellow'}>
                    {row.status || 'draft'}
                </Badge>
            ),
        },
        {
            header: 'Published',
            render: (row: any) => (row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'),
        },
        {
            header: 'Action',
            render: (row: any) =>
                row.slug ? (
                    <Link
                        href={`/blog/${row.slug}`}
                        className="text-primary-600 hover:text-primary-800 font-semibold text-sm"
                    >
                        View Post →
                    </Link>
                ) : null,
        },
    ];

    return (
        <AuthenticatedLayout header="Blog Posts">
            <Head title="Blog Posts" />

            <div className="max-w-7xl mx-auto space-y-6">
                <Card>
                    <div className="p-0">
                        <Table
                            columns={columns}
                            data={posts?.data || []}
                            pagination={posts}
                        />
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

