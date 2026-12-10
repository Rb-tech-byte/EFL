import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import Badge from '@/Components/Badge';
import {
    AdminPagination,
    AdminTableToolbar,
    useAdminTable,
} from '@/Components/AdminTableControls';
import { useMemo } from 'react';
import {
    EyeIcon,
    PlusIcon,
    ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';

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
    const pageProps = usePage().props as any;
    const flashSuccess = pageProps?.flash?.success;

    const appFilters = useMemo(
        () => [
            {
                key: 'status',
                label: 'Statuses',
                options: [
                    { label: 'Draft', value: 'draft' },
                    { label: 'Submitted', value: 'submitted' },
                    { label: 'Under Review', value: 'under_review' },
                    { label: 'Accepted', value: 'accepted' },
                    { label: 'Rejected', value: 'rejected' },
                ],
                match: (row: any, val: string) => row.status === val,
            },
        ],
        []
    );

    const table = useAdminTable<any>({
        items: applications,
        defaultPerPage: 5,
        searchText: (row: any) =>
            [
                row.id,
                row.user?.name,
                row.user?.email,
                row.program?.title,
                row.program?.university?.name,
                row.data?.course,
                row.data?.custom_course,
                row.status,
                row.processor?.name,
            ]
                .filter(Boolean)
                .join(' '),
        filters: appFilters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (r: any) => `#${r.id}` },
        { header: 'Applicant', accessor: (r: any) => r.user?.name || 'Unknown' },
        { header: 'Email', accessor: (r: any) => r.user?.email || '' },
        {
            header: 'Program / Course',
            accessor: (r: any) => r.program?.title || r.data?.custom_course || r.data?.course || 'Quick Application',
        },
        { header: 'University', accessor: (r: any) => r.program?.university?.name || 'Direct Application' },
        { header: 'Status', accessor: (r: any) => (r.status || 'draft').toUpperCase() },
        {
            header: 'Processed By',
            accessor: (r: any) =>
                r.processor
                    ? `${r.processor.name} (${r.processor.role === 'staff' ? 'Counsellor' : r.processor.role})`
                    : 'Not Processed',
        },
        {
            header: 'Submitted',
            accessor: (r: any) =>
                r.submitted_at
                    ? new Date(r.submitted_at).toLocaleDateString()
                    : r.created_at
                      ? new Date(r.created_at).toLocaleDateString()
                      : '',
        },
    ];

    return (
        <AuthenticatedLayout header="Student Applications">
            <Head title="Student Applications — Counsellor" />

            <div className="max-w-7xl mx-auto space-y-6">
                {flashSuccess && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
                        {flashSuccess}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Student Applications</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Preview, print, or save student application dossiers, or submit a new application on behalf of a student.
                            </p>
                        </div>
                        <Link
                            href={route('staff.applications.create')}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#006828] hover:bg-[#005020] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition"
                        >
                            <PlusIcon className="w-4 h-4" />
                            Add Application
                        </Link>
                    </div>

                    <AdminTableToolbar
                        search={table.search}
                        onSearchChange={table.setSearch}
                        searchPlaceholder="Search applicant, email, course, university, or status..."
                        filters={appFilters}
                        filterValues={table.filterValues}
                        onFilterChange={table.setFilter}
                        hasActiveFilters={table.hasActiveFilters}
                        onResetFilters={table.resetFilters}
                        totalCount={table.rawItems.length}
                        filteredCount={table.totalItems}
                        exportFilename="counsellor-applications"
                        exportTitle="Student Applications"
                        exportColumns={exportColumns}
                        exportItems={table.filteredItems}
                    />

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Applicant</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Program &amp; University</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Processed By</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Submitted</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 text-sm">
                                {table.paginatedItems.length > 0 ? (
                                    table.paginatedItems.map((row) => (
                                        <tr key={row.id} className="hover:bg-gray-50/70">
                                            <td className="px-4 py-3.5 whitespace-nowrap font-bold text-gray-700">#{row.id}</td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-semibold text-gray-900">{row.user?.name || 'Unknown'}</div>
                                                <div className="text-xs text-gray-500">{row.user?.email || ''}</div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium text-gray-800">
                                                    {row.program?.title || row.data?.custom_course || row.data?.course || row.data?.entry_level || 'Quick Application'}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {row.program?.university?.name || 'Direct Application'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <Badge variant={statusVariant(row.status)}>
                                                    {(row.status || 'draft').replace('_', ' ')}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                {row.processor ? (
                                                    <div>
                                                        <div className="text-xs font-bold text-gray-900">{row.processor.name}</div>
                                                        <div className="text-[11px] text-gray-500 capitalize">
                                                            {row.processor.role === 'staff' ? 'Counsellor' : row.processor.role}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-600">
                                                {row.submitted_at
                                                    ? new Date(row.submitted_at).toLocaleDateString()
                                                    : row.created_at
                                                      ? new Date(row.created_at).toLocaleDateString()
                                                      : '-'}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Link
                                                        href={route('staff.applications.show', row.id)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#006828] hover:bg-[#005020] text-white text-xs font-bold transition"
                                                    >
                                                        <EyeIcon className="w-3.5 h-3.5" />
                                                        Preview / Print
                                                    </Link>
                                                    <Link
                                                        href={route('staff.messages')}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition"
                                                    >
                                                        <ChatBubbleLeftRightIcon className="w-3.5 h-3.5" />
                                                        Message
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-500">
                                            No student applications found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <AdminPagination
                        currentPage={table.currentPage}
                        totalPages={table.totalPages}
                        totalItems={table.totalItems}
                        startIndex={table.startIndex}
                        endIndex={table.endIndex}
                        perPage={table.perPage}
                        onPageChange={table.setPage}
                        onPerPageChange={table.setPerPage}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
