import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import Badge from '@/Components/Badge';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import {
    AdminPagination,
    AdminTableToolbar,
    useAdminTable,
} from '@/Components/AdminTableControls';

export default function StaffAppointments({
    appointments,
    students = [],
    counsellors = [],
    universities = [],
}: {
    appointments: any;
    students?: { id: number; name: string; email: string }[];
    counsellors?: { id: number; name: string; role: string }[];
    universities?: { id: number; name: string }[];
}) {
    const pageProps = usePage().props as any;
    const flashSuccess = pageProps?.flash?.success;
    const authUser = pageProps?.auth?.user;

    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        consultant_id: authUser?.id ? String(authUser.id) : '',
        date: '',
        time: '',
        type: 'virtual',
        topic: 'University & Program Selection',
        phone: '',
        university_name: '',
        communication_channel: 'Zoom',
        meeting_link: '',
        status: 'confirmed',
        notes: '',
    });

    const closeBookModal = () => {
        setIsBookModalOpen(false);
        reset();
    };

    const submitBooking = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('staff.appointments.store'), {
            preserveScroll: true,
            onSuccess: () => closeBookModal(),
        });
    };

    const filters = useMemo(
        () => [
            {
                key: 'status',
                label: 'Statuses',
                options: [
                    { label: 'Pending', value: 'pending' },
                    { label: 'Confirmed', value: 'confirmed' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Cancelled', value: 'cancelled' },
                ],
                match: (a: any, val: string) => a.status === val,
            },
        ],
        []
    );

    const table = useAdminTable<any>({
        items: appointments,
        defaultPerPage: 5,
        searchText: (a: any) =>
            [a.user?.name, a.user?.email, a.topic, a.date, a.time, a.communication_channel, a.status]
                .filter(Boolean)
                .join(' '),
        filters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (a: any) => a.id },
        { header: 'Student', accessor: (a: any) => a.user?.name || 'N/A' },
        { header: 'Topic', accessor: (a: any) => a.topic || a.type || '' },
        { header: 'Date', accessor: (a: any) => a.date || '' },
        { header: 'Time', accessor: (a: any) => a.time || '' },
        { header: 'Channel', accessor: (a: any) => a.communication_channel || '' },
        { header: 'Status', accessor: (a: any) => (a.status || '').toUpperCase() },
    ];

    const statusVariant = (status: string): 'gray' | 'green' | 'red' | 'yellow' | 'blue' => {
        if (status === 'confirmed') return 'green';
        if (status === 'completed') return 'blue';
        if (status === 'cancelled') return 'red';
        if (status === 'pending') return 'yellow';
        return 'gray';
    };

    return (
        <AuthenticatedLayout header="Counsellor Appointments">
            <Head title="Appointments — Counsellor" />

            <div className="max-w-7xl mx-auto space-y-6">
                {flashSuccess && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
                        {flashSuccess}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Student Appointments</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                View upcoming consultations and book appointments directly on behalf of students.
                            </p>
                        </div>
                        <PrimaryButton onClick={() => setIsBookModalOpen(true)}>
                            + Book Appointment for Student
                        </PrimaryButton>
                    </div>

                    <AdminTableToolbar
                        search={table.search}
                        onSearchChange={table.setSearch}
                        searchPlaceholder="Search student, topic, channel, date..."
                        filters={filters}
                        filterValues={table.filterValues}
                        onFilterChange={table.setFilter}
                        hasActiveFilters={table.hasActiveFilters}
                        onResetFilters={table.resetFilters}
                        totalCount={table.rawItems.length}
                        filteredCount={table.totalItems}
                        exportFilename="counsellor-appointments"
                        exportTitle="Counsellor Appointments"
                        exportColumns={exportColumns}
                        exportItems={table.filteredItems}
                    />

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Student</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Topic &amp; Channel</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Schedule</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {table.paginatedItems.length > 0 ? (
                                    table.paginatedItems.map((row) => (
                                        <tr key={row.id} className="hover:bg-gray-50/70">
                                            <td className="px-4 py-3.5">
                                                <div className="font-semibold text-gray-900">{row.user?.name || 'N/A'}</div>
                                                <div className="text-xs text-gray-500">{row.user?.email || row.phone || ''}</div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium text-gray-800">{row.topic || row.type}</div>
                                                <div className="text-xs text-gray-500">
                                                    {row.communication_channel || 'Online'}
                                                    {row.university_name ? ` • ${row.university_name}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-700 font-semibold">
                                                {row.date} • {row.time}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    {row.meeting_link && (
                                                        <a
                                                            href={row.meeting_link}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="px-2.5 py-1.5 rounded-lg bg-[#006828] text-white text-xs font-bold hover:bg-[#005020]"
                                                        >
                                                            Join
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedAppointment(row)}
                                                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer"
                                                    >
                                                        Details
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                            No appointments scheduled yet.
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

            {/* Book Appointment for Student Modal */}
            <Modal show={isBookModalOpen} onClose={closeBookModal} maxWidth="2xl">
                <form onSubmit={submitBooking} className="p-6 max-h-[88vh] overflow-y-auto space-y-4">
                    <h2 className="text-lg font-bold text-gray-900">Book Appointment on Behalf of Student</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="user_id" value="Select Student *" />
                            <select
                                id="user_id"
                                value={data.user_id}
                                onChange={(e) => setData('user_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                required
                            >
                                <option value="">Choose a student...</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} ({s.email})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.user_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="date" value="Appointment Date *" />
                            <TextInput
                                id="date"
                                type="date"
                                value={data.date}
                                onChange={(e) => setData('date', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.date} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="time" value="Appointment Time *" />
                            <TextInput
                                id="time"
                                type="time"
                                value={data.time}
                                onChange={(e) => setData('time', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.time} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="topic" value="Consultation Topic *" />
                            <TextInput
                                id="topic"
                                value={data.topic}
                                onChange={(e) => setData('topic', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.topic} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="communication_channel" value="Channel" />
                            <select
                                id="communication_channel"
                                value={data.communication_channel}
                                onChange={(e) => setData('communication_channel', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                            >
                                <option value="Zoom">Zoom</option>
                                <option value="Google Meet">Google Meet</option>
                                <option value="WhatsApp Call">WhatsApp Call</option>
                                <option value="In-Person (Dar-es-salaam Office)">In-Person (Office)</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="consultant_id" value="Assigned Counsellor" />
                            <select
                                id="consultant_id"
                                value={data.consultant_id}
                                onChange={(e) => setData('consultant_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                            >
                                {counsellors.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.role === 'staff' ? 'Counsellor' : 'Admin'})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="university_name" value="Target University (Optional)" />
                            <select
                                id="university_name"
                                value={data.university_name}
                                onChange={(e) => setData('university_name', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                            >
                                <option value="">General / Undecided</option>
                                {universities.map((u) => (
                                    <option key={u.id} value={u.name}>
                                        {u.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="phone" value="Student Phone / WhatsApp" />
                            <TextInput
                                id="phone"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="+255 7XX XXX XXX"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="meeting_link" value="Meeting Link (Optional)" />
                            <TextInput
                                id="meeting_link"
                                value={data.meeting_link}
                                onChange={(e) => setData('meeting_link', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="https://meet.google.com/..."
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="notes" value="Session Notes" />
                            <textarea
                                id="notes"
                                rows={3}
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <SecondaryButton onClick={closeBookModal}>Cancel</SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Booking...' : 'Book Appointment'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Appointment Details Modal */}
            <Modal show={Boolean(selectedAppointment)} onClose={() => setSelectedAppointment(null)}>
                {selectedAppointment && (
                    <div className="p-6 space-y-4 text-sm">
                        <h3 className="text-lg font-bold text-gray-900">Appointment Details</h3>
                        <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs">
                            <div>
                                <div className="text-gray-500 font-semibold">Student</div>
                                <div className="font-bold text-gray-900">{selectedAppointment.user?.name || 'N/A'}</div>
                            </div>
                            <div>
                                <div className="text-gray-500 font-semibold">Status</div>
                                <div className="font-bold uppercase text-[#006828]">{selectedAppointment.status}</div>
                            </div>
                            <div>
                                <div className="text-gray-500 font-semibold">Date &amp; Time</div>
                                <div className="font-bold text-gray-900">{selectedAppointment.date} • {selectedAppointment.time}</div>
                            </div>
                            <div>
                                <div className="text-gray-500 font-semibold">Channel</div>
                                <div className="font-bold text-gray-900">{selectedAppointment.communication_channel || selectedAppointment.type}</div>
                            </div>
                            {selectedAppointment.topic && (
                                <div className="col-span-2">
                                    <div className="text-gray-500 font-semibold">Topic</div>
                                    <div className="font-bold text-gray-900">{selectedAppointment.topic}</div>
                                </div>
                            )}
                            {selectedAppointment.notes && (
                                <div className="col-span-2">
                                    <div className="text-gray-500 font-semibold">Notes</div>
                                    <div className="text-gray-800 whitespace-pre-line">{selectedAppointment.notes}</div>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-end">
                            <SecondaryButton onClick={() => setSelectedAppointment(null)}>Close</SecondaryButton>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
