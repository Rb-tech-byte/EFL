import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import Card from '@/Components/Card';
import Table from '@/Components/Table';
import Badge from '@/Components/Badge';

export default function StaffTasks({ tasks }: { tasks: any }) {
    const toggleStatus = (taskId: number) => {
        router.patch(route('staff.tasks.toggle', taskId), {}, { preserveScroll: true });
    };

    const columns = [
        { header: 'Task', accessor: 'title', className: 'font-semibold text-gray-900' },
        {
            header: 'Description',
            render: (row: any) => (
                <span className="text-sm text-gray-600">{row.description || '-'}</span>
            ),
        },
        {
            header: 'Due Date',
            render: (row: any) =>
                row.due_date ? new Date(row.due_date).toLocaleDateString() : 'No deadline',
        },
        {
            header: 'Status',
            render: (row: any) => (
                <Badge variant={row.status === 'completed' ? 'green' : 'yellow'}>
                    {row.status || 'pending'}
                </Badge>
            ),
        },
        {
            header: 'Action',
            render: (row: any) => (
                <button
                    type="button"
                    onClick={() => toggleStatus(row.id)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700 transition"
                >
                    {row.status === 'completed' ? 'Reopen' : 'Mark Complete'}
                </button>
            ),
        },
    ];

    return (
        <AuthenticatedLayout header="My Tasks">
            <Head title="Tasks" />

            <div className="max-w-7xl mx-auto space-y-6">
                <Card>
                    <div className="p-0">
                        <Table
                            columns={columns}
                            data={tasks?.data || []}
                            pagination={tasks}
                        />
                    </div>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
