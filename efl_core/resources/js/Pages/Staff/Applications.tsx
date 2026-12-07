import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import Card from '@/Components/Card';
import Table from '@/Components/Table';
import Badge from '@/Components/Badge';

const statusVariant = (status: string): 'gray' | 'blue' | 'yellow' | 'green' | 'red' => {
    switch (status) {
        case 'accepted':
            return 'green';
        case 'rejected':
            return 'red';
        case 'under_review':
            return 'yellow';
        case 'submitted':
            return 'blue';
        default:
            return 'gray';
    }
};

export default function StaffApplications({ applications }: { applications: any }) {
    const columns = [
        { header: 'ID', render: (row: any) => `#${row.id}` },
        {
            header: 'Applicant',
            render: (row: any) => (
                <div>
                    <div className="font-semibold text-gray-900">{row.user?.name || 'Unknown'}</div>
                    <div className="text-xs text-gray-500">{row.user?.email || ''}</div>
                </div>
            ),
        },
        {
            header: 'Program & University',
            render: (row: any) => (
                <div>
                    <div className="font-medium text-gray-800">
                        {row.program?.title || row.data?.course || row.data?.entry_level || 'Quick Application'}
                    </div>
                    <div className="text-xs text-gray-500">
                        {row.program?.university?.name || 'Direct Application'}
                    </div>
                </div>
            ),
        },
        {
            header: 'Status',
            render: (row: any) => (
                <Badge variant={statusVariant(row.status)}>
                    {(row.status || 'draft').replace('_', ' ')}
                </Badge>
            ),
        },
        {
            header: 'Submitted',
            render: (row: any) =>
                row.submitted_at
                    ? new Date(row.submitted_at).toLocaleDateString()
                    : row.created_at
                    ? new Date(row.created_at).toLocaleDateString()
                    : '-',
        },
        {
            header: 'Action',
            render: (row: any) => (
                <Link
                    href={`/messages`}
                    className="text-primary-600 hover:text-primary-800 font-semibold text-sm"
                >
                    Message Student →
                </Link>
            ),
        },
    ];

    return (
        <AuthenticatedLayout header="Student Applications">
            <Head title="Applications" />

            <div className="max-w-7xl mx-auto space-y-6">
                <Card>
                    <div className="p-0">
                        <Table
                            columns={columns}
                            data={applications?.data || []}
                            pagination={applications}
                        />
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
