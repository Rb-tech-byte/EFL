import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import DangerButton from '@/Components/DangerButton';
import OfficialStampSignature from '@/Components/OfficialStampSignature';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';
import { useMemo } from 'react';

export default function Applications({ applications }: { applications: any[] }) {
    const authUser = (usePage().props as any)?.auth?.user;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingApp, setEditingApp] = useState<any>(null);
    const [appToDelete, setAppToDelete] = useState<any>(null);

    const { data, setData, put, delete: destroy, processing, errors, reset } = useForm({
        status: '',
        notes: '',
    });

    const openEditModal = (app: any) => {
        setEditingApp(app);
        setData({
            status: app.status,
            notes: app.notes || '',
        });
        setIsModalOpen(true);
    };

    const openDeleteModal = (app: any) => {
        setAppToDelete(app);
        setIsDeleteModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setAppToDelete(null);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingApp) {
            put(route('admin.applications.update', editingApp.id), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteApp = () => {
        if (appToDelete) {
            destroy(route('admin.applications.destroy', appToDelete.id), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'accepted': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            case 'under_review': return 'bg-yellow-100 text-yellow-800';
            case 'submitted': return 'bg-primary-100 text-primary-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const universityOptions = useMemo(() => {
        const names = new Set<string>();
        applications.forEach((a) => names.add(a.program?.university?.name || 'LSA Direct'));
        return Array.from(names).sort().map((n) => ({ label: n, value: n }));
    }, [applications]);

    const processorOptions = useMemo(() => {
        const names = new Set<string>();
        applications.forEach((a) => names.add(a.processor?.name || 'Unprocessed'));
        return Array.from(names).sort().map((n) => ({ label: n, value: n }));
    }, [applications]);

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
            {
                key: 'university',
                label: 'Universities',
                options: universityOptions,
                match: (row: any, val: string) => (row.program?.university?.name || 'LSA Direct') === val,
            },
            {
                key: 'processor',
                label: 'Processed By',
                options: processorOptions,
                match: (row: any, val: string) => (row.processor?.name || 'Unprocessed') === val,
            },
        ],
        [universityOptions, processorOptions]
    );

    const table = useAdminTable({
        items: applications,
        defaultPerPage: 5,
        searchText: (app: any) =>
            [
                app.id,
                app.user?.name,
                app.user?.email,
                app.program?.title,
                app.program?.university?.name,
                app.data?.course,
                app.data?.entry_level,
                app.status,
                app.processor?.name,
                app.processor?.role === 'staff' ? 'counsellor' : app.processor?.role,
            ].join(' '),
        filters: appFilters,
    });

    const exportColumns = [
        { header: 'Ref ID', accessor: (a: any) => `LSA-APP-${String(a.id).padStart(4, '0')}` },
        { header: 'Applicant', accessor: (a: any) => a.user?.name || '' },
        { header: 'Email', accessor: (a: any) => a.user?.email || '' },
        { header: 'Program / Course', accessor: (a: any) => a.program?.title || a.data?.course || a.data?.entry_level || 'Direct Application' },
        { header: 'University', accessor: (a: any) => a.program?.university?.name || 'LSA Direct' },
        { header: 'Status', accessor: (a: any) => (a.status || '').replace('_', ' ').toUpperCase() },
        {
            header: 'Processed By',
            accessor: (a: any) =>
                a.processor
                    ? `${a.processor.name} (${a.processor.role === 'staff' ? 'Counsellor' : a.processor.role})`
                    : 'Not Processed',
        },
        { header: 'Submitted', accessor: (a: any) => a.submitted_at || a.created_at || '' },
    ];

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Manage Applications</h2>}>
            <Head title="Manage Applications" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold">Student Applications</h3>
                                <Link href={route('admin.applications.create')} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition whitespace-nowrap">
                                    Add Application
                                </Link>
                            </div>

                            <AdminTableToolbar
                                search={table.search}
                                onSearchChange={table.setSearch}
                                searchPlaceholder="Search applicant, email, program, university..."
                                filters={appFilters}
                                filterValues={table.filterValues}
                                onFilterChange={table.setFilter}
                                hasActiveFilters={table.hasActiveFilters}
                                onResetFilters={table.resetFilters}
                                totalCount={table.rawItems.length}
                                filteredCount={table.totalItems}
                                exportFilename="lsa-applications"
                                exportTitle="Student Applications"
                                exportColumns={exportColumns}
                                exportItems={table.filteredItems}
                            />

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Processed By</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {table.paginatedItems.length > 0 ? table.paginatedItems.map((app) => (
                                            <tr key={app.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{app.user?.name}</div>
                                                    <div className="text-xs text-gray-500">{app.user?.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{app.program?.title || app.data?.course || app.data?.entry_level || 'Direct Application'}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{app.program?.university?.name || 'LSA Direct'}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(app.status)}`}>
                                                        {app.status.replace('_', ' ').toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {app.processor ? (
                                                        <div>
                                                            <div className="text-xs font-bold text-gray-900">{app.processor.name}</div>
                                                            <div className="text-[11px] text-gray-500 capitalize">
                                                                {app.processor.role === 'staff' ? 'Counsellor' : app.processor.role}
                                                                {app.processor.signature_url ? ' • Signed' : ''}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">Not assigned</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                                    <Link href={route('admin.applications.show', app.id)} className="text-primary-600 hover:text-primary-900 font-semibold">View</Link>
                                                    <a href={`${route('admin.applications.show', app.id)}?print=1`} target="_blank" rel="noopener noreferrer" className="text-slate-700 hover:text-slate-950 font-semibold">Print</a>
                                                    <Link href={route('admin.applications.edit', app.id)} className="text-green-600 hover:text-green-900">Edit</Link>
                                                    <button onClick={() => openEditModal(app)} className="text-primary-600 hover:text-primary-900">Review</button>
                                                    <button onClick={() => openDeleteModal(app)} className="text-red-600 hover:text-red-900">Delete</button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                                                    No applications match your search or filter.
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
                </div>
            </div>

            {/* Review/Edit Modal */}
            <Modal show={isModalOpen} onClose={closeModal}>
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        Review Application
                    </h2>

                    <div className="mb-4">
                        <InputLabel htmlFor="status" value="Application Status" />
                        <select
                            id="status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                        >
                            <option value="draft">Draft</option>
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <InputError message={errors.status} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="notes" value="Admin Notes (Visible to Staff/Admin only)" />
                        <textarea
                            id="notes"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                            rows={4}
                        />
                        <InputError message={errors.notes} className="mt-2" />
                    </div>

                    {editingApp && (
                        <div className="mb-5 space-y-2">
                            <OfficialStampSignature
                                variant="compact"
                                applicationId={editingApp.id}
                                status={data.status || editingApp.status}
                                processor={authUser || editingApp.processor}
                                signedDate={editingApp.processed_at || editingApp.updated_at || editingApp.submitted_at}
                            />
                            {authUser && (
                                <p className="text-[11px] text-gray-500">
                                    Updating this application will record <strong className="text-gray-800">{authUser.name}</strong> as the processing officer
                                    {authUser.signature_url ? ' using your personal uploaded signature.' : ' (upload your personal signature in Profile to personalize it).'}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="flex justify-end gap-4">
                        <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
                        {editingApp && (
                            <a
                                href={`${route('admin.applications.show', editingApp.id)}?print=1`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold uppercase tracking-wider rounded-md transition"
                            >
                                Print
                            </a>
                        )}
                        <PrimaryButton disabled={processing}>Update Status</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={isDeleteModalOpen} onClose={closeDeleteModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">Confirm Deletion</h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Are you sure you want to delete this application?
                    </p>
                    <div className="mt-6 flex justify-end gap-4">
                        <SecondaryButton onClick={closeDeleteModal}>Cancel</SecondaryButton>
                        <DangerButton onClick={deleteApp} disabled={processing}>Delete Application</DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
