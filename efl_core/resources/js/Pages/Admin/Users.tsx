import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import DangerButton from '@/Components/DangerButton';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';

export default function Users({ users }: { users: any[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [userToDelete, setUserToDelete] = useState<any>(null);

    const { data, setData, post, delete: destroy, processing, errors, reset } = useForm<{
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
        role: string;
        signature_title: string;
        signature_file: File | null;
        clear_signature: boolean;
    }>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'student',
        signature_title: '',
        signature_file: null,
        clear_signature: false,
    });
    const [submittingEdit, setSubmittingEdit] = useState(false);

    const openCreateModal = () => {
        setEditingUser(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (user: any) => {
        setEditingUser(user);
        setData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            role: user.role,
            signature_title: user.signature_title || '',
            signature_file: null,
            clear_signature: false,
        });
        setIsModalOpen(true);
    };

    const openDeleteModal = (user: any) => {
        setUserToDelete(user);
        setIsDeleteModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            setSubmittingEdit(true);
            router.post(
                route('admin.users.update', editingUser.id),
                {
                    _method: 'put',
                    name: data.name,
                    email: data.email,
                    role: data.role,
                    password: data.password,
                    password_confirmation: data.password_confirmation,
                    signature_title: data.signature_title,
                    signature_file: data.signature_file,
                    clear_signature: data.clear_signature ? 1 : 0,
                },
                {
                    forceFormData: true,
                    onSuccess: () => closeModal(),
                    onFinish: () => setSubmittingEdit(false),
                }
            );
        } else {
            post(route('admin.users.store'), {
                forceFormData: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteUser = () => {
        if (userToDelete) {
            destroy(route('admin.users.destroy', userToDelete.id), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    const userFilters = useMemo(
        () => [
            {
                key: 'role',
                label: 'Roles',
                options: [
                    { label: 'Admin', value: 'admin' },
                    { label: 'Counsellor', value: 'staff' },
                    { label: 'Student', value: 'student' },
                    { label: 'Author', value: 'author' },
                ],
                match: (u: any, val: string) => u.role === val,
            },
        ],
        []
    );

    const table = useAdminTable({
        items: users,
        defaultPerPage: 5,
        searchText: (u: any) => [u.id, u.name, u.email, u.role === 'staff' ? 'counsellor staff' : u.role].join(' '),
        filters: userFilters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (u: any) => u.id },
        { header: 'Name', accessor: (u: any) => u.name },
        { header: 'Email', accessor: (u: any) => u.email },
        { header: 'Role', accessor: (u: any) => (u.role === 'staff' ? 'COUNSELLOR' : (u.role || '').toUpperCase()) },
        {
            header: 'Officer Signature',
            accessor: (u: any) =>
                u.role === 'admin' || u.role === 'staff'
                    ? u.signature_url
                        ? 'Uploaded'
                        : 'Not Uploaded'
                    : 'N/A',
        },
        { header: 'Joined', accessor: (u: any) => u.created_at || '' },
    ];

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Manage Users</h2>}>
            <Head title="Manage Users" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold">All Users</h3>
                                <PrimaryButton onClick={openCreateModal}>Add User</PrimaryButton>
                            </div>

                            <AdminTableToolbar
                                search={table.search}
                                onSearchChange={table.setSearch}
                                searchPlaceholder="Search user name, email, role..."
                                filters={userFilters}
                                filterValues={table.filterValues}
                                onFilterChange={table.setFilter}
                                hasActiveFilters={table.hasActiveFilters}
                                onResetFilters={table.resetFilters}
                                totalCount={table.rawItems.length}
                                filteredCount={table.totalItems}
                                exportFilename="lsa-users"
                                exportTitle="System Users"
                                exportColumns={exportColumns}
                                exportItems={table.filteredItems}
                            />

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Signature</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {table.paginatedItems.length > 0 ? table.paginatedItems.map((user) => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                                    {user.signature_title && (
                                                        <div className="text-[11px] text-gray-500">{user.signature_title}</div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{user.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize 
                                                        ${user.role === 'admin' ? 'bg-secondary-100 text-secondary-800' :
                                                            user.role === 'staff' ? 'bg-primary-100 text-primary-800' :
                                                                user.role === 'author' ? 'bg-orange-100 text-orange-800' :
                                                                    'bg-green-100 text-green-800'}`}>
                                                        {user.role === 'staff' ? 'Counsellor' : user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {user.role === 'admin' || user.role === 'staff' ? (
                                                        user.signature_url ? (
                                                            <div className="flex items-center gap-2">
                                                                <img
                                                                    src={user.signature_url}
                                                                    alt={`${user.name} signature`}
                                                                    className="h-7 max-w-[90px] object-contain border border-gray-200 rounded bg-white px-1 mix-blend-multiply"
                                                                />
                                                                <span className="text-[11px] font-bold text-emerald-700">On File</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-gray-400">Not uploaded</span>
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-gray-300">—</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button onClick={() => openEditModal(user)} className="text-primary-600 hover:text-primary-900 mr-4">Edit</button>
                                                    <button onClick={() => openDeleteModal(user)} className="text-red-600 hover:text-red-900">Delete</button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                                                    No users match your search or filter.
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

            {/* Create/Edit Modal */}
            <Modal show={isModalOpen} onClose={closeModal}>
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        {editingUser ? 'Edit User' : 'Create New User'}
                    </h2>

                    <div className="mb-4">
                        <InputLabel htmlFor="name" value="Name" />
                        <TextInput
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 block w-full"
                            isFocused
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="email" value="Email" />
                        <TextInput
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="mt-1 block w-full"
                        />
                        <InputError message={errors.email} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="role" value="Role" />
                        <select
                            id="role"
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                        >
                            <option value="student">Student</option>
                            <option value="staff">Counsellor</option>
                            <option value="author">Author</option>
                            <option value="admin">Admin</option>
                        </select>
                        <InputError message={errors.role} className="mt-2" />
                    </div>

                    {(data.role === 'admin' || data.role === 'staff') && (
                        <div className="mb-4 p-4 rounded-xl bg-primary-50/50 border border-primary-200 space-y-3">
                            <div className="text-xs font-bold uppercase tracking-wider text-primary-800">
                                Officer Signature &amp; Designation (For Processed Applications)
                            </div>

                            <div>
                                <InputLabel htmlFor="signature_title" value="Designation / Title (Optional)" />
                                <TextInput
                                    id="signature_title"
                                    type="text"
                                    value={data.signature_title}
                                    onChange={(e) => setData('signature_title', e.target.value)}
                                    placeholder={data.role === 'staff' ? 'e.g. Senior Admissions Counsellor' : 'e.g. Admissions Director'}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.signature_title} className="mt-1" />
                            </div>

                            {editingUser?.signature_url && !data.clear_signature && (
                                <div className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-lg border border-gray-200">
                                    <img
                                        src={editingUser.signature_url}
                                        alt="Current Signature"
                                        className="h-10 max-w-[160px] object-contain mix-blend-multiply"
                                    />
                                    <label className="inline-flex items-center gap-1.5 text-xs text-red-700 font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.clear_signature}
                                            onChange={(e) => setData('clear_signature', e.target.checked)}
                                            className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                        />
                                        Remove signature
                                    </label>
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="user_signature_file" value="Upload Signature Image (PNG/JPG/WEBP/SVG, max 2MB)" />
                                <input
                                    id="user_signature_file"
                                    type="file"
                                    accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                                    onChange={(e) => setData('signature_file', e.target.files?.[0] || null)}
                                    className="mt-1 block w-full text-xs text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                                />
                                <InputError message={errors.signature_file} className="mt-1" />
                            </div>
                        </div>
                    )}

                    <div className="mb-4">
                        <InputLabel htmlFor="password" value={editingUser ? "Password (Leave blank to keep current)" : "Password"} />
                        <TextInput
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="mt-1 block w-full"
                        />
                        <InputError message={errors.password} className="mt-2" />
                    </div>

                    <div className="mb-6">
                        <InputLabel htmlFor="password_confirmation" value="Confirm Password" />
                        <TextInput
                            id="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>

                    <div className="flex justify-end gap-4">
                        <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={processing || submittingEdit}>{editingUser ? 'Update' : 'Create'}</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={isDeleteModalOpen} onClose={closeDeleteModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        Are you sure you want to delete this user?
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Once this account is deleted, all of its resources and data will be permanently deleted.
                    </p>
                    <div className="mt-6 flex justify-end gap-4">
                        <SecondaryButton onClick={closeDeleteModal}>Cancel</SecondaryButton>
                        <DangerButton onClick={deleteUser} disabled={processing}>Delete Account</DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
