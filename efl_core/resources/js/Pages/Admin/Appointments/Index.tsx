import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import Card from '@/Components/Card';
import Table from '@/Components/Table';
import Badge from '@/Components/Badge';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AdminPagination, AdminTableToolbar, useAdminTable } from '@/Components/AdminTableControls';
import { useMemo, useState } from 'react';

export default function AppointmentIndex({ appointments, students, consultants }: { appointments: any, students: any[], consultants: any[] }) {
    const [showModal, setShowModal] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<any>(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm({
        user_id: '',
        consultant_id: '',
        date: '',
        time: '',
        status: 'pending',
        type: 'virtual',
        topic: 'University & Program Selection',
        phone: '',
        university_name: '',
        communication_channel: 'Zoom',
        notes: '',
        meeting_link: '',
    });

    const openCreateModal = () => {
        setEditingAppointment(null);
        reset();
        setShowModal(true);
    };

    const openEditModal = (appointment: any) => {
        setEditingAppointment(appointment);
        setData({
            user_id: appointment.user_id,
            consultant_id: appointment.consultant_id || '',
            date: appointment.date,
            time: appointment.time,
            status: appointment.status,
            type: appointment.type || 'virtual',
            topic: appointment.topic || 'University & Program Selection',
            phone: appointment.phone || '',
            university_name: appointment.university_name || '',
            communication_channel: appointment.communication_channel || 'Zoom',
            notes: appointment.notes || '',
            meeting_link: appointment.meeting_link || '',
        });
        setShowModal(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingAppointment) {
            put(route('admin.appointments.update', editingAppointment.id), {
                onSuccess: () => setShowModal(false)
            });
        } else {
            post(route('admin.appointments.store'), {
                onSuccess: () => setShowModal(false)
            });
        }
    };

    const deleteAppointment = (id: number) => {
        if (confirm('Are you sure you want to delete this appointment?')) {
            destroy(route('admin.appointments.destroy', id));
        }
    };

    const columns = [
        {
            header: 'Applicant / Student',
            accessor: 'user.name',
            render: (row: any) => (
                <div>
                    <div className="font-bold text-gray-900">{row.user?.name || 'Guest Student'}</div>
                    <div className="text-xs text-gray-500">{row.user?.email}</div>
                    {row.phone && <div className="text-[11px] text-primary-600 font-semibold">{row.phone}</div>}
                </div>
            )
        },
        {
            header: 'Topic & University',
            accessor: 'topic',
            render: (row: any) => (
                <div>
                    <div className="font-semibold text-xs text-gray-800">{row.topic || 'General Advising'}</div>
                    <span className="text-[11px] text-gray-500">{row.university_name || 'General Guidance'}</span>
                </div>
            )
        },
        {
            header: 'Schedule',
            accessor: 'date',
            render: (row: any) => (
                <div>
                    <div className="font-medium text-xs text-gray-900">{row.date}</div>
                    <div className="text-xs text-primary-600 font-bold">{row.time}</div>
                    <span className="text-[10px] uppercase font-bold text-gray-400">{row.communication_channel || row.type}</span>
                </div>
            )
        },
        {
            header: 'Status',
            render: (row: any) => {
                let variant: any = 'gray';
                if (row.status === 'confirmed') variant = 'green';
                if (row.status === 'completed') variant = 'blue';
                if (row.status === 'cancelled') variant = 'red';
                if (row.status === 'pending') variant = 'yellow';
                return <Badge variant={variant}>{row.status.toUpperCase()}</Badge>;
            }
        },
        {
            header: 'Consultant / Advisor',
            accessor: 'consultant.name',
            render: (row: any) => row.consultant?.name ? (
               <div className="text-xs font-semibold text-gray-800">{row.consultant.name}</div>
            ) : (
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-medium">Unassigned</span>
            )
        },
        {
            header: 'Meeting Link',
            render: (row: any) => row.meeting_link ? (
                <a
                    href={row.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:underline"
                >
                    Join ↗
                </a>
            ) : (
                <span className="text-xs text-gray-400 italic">No link</span>
            )
        },
    ];

    const appointmentFilters = useMemo(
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
                match: (row: any, val: string) => row.status === val,
            },
            {
                key: 'channel',
                label: 'Channels',
                options: [
                    { label: 'Zoom', value: 'Zoom' },
                    { label: 'Google Meet', value: 'Google Meet' },
                    { label: 'WhatsApp', value: 'WhatsApp' },
                    { label: 'Phone Call', value: 'Phone Call' },
                    { label: 'In-Person', value: 'In-Person' },
                ],
                match: (row: any, val: string) => (row.communication_channel || '') === val,
            },
        ],
        []
    );

    const table = useAdminTable({
        items: appointments,
        defaultPerPage: 5,
        searchText: (row: any) =>
            [
                row.user?.name,
                row.user?.email,
                row.phone,
                row.topic,
                row.university_name,
                row.consultant?.name,
                row.date,
                row.time,
                row.status,
                row.communication_channel,
            ].join(' '),
        filters: appointmentFilters,
    });

    const exportColumns = [
        { header: 'ID', accessor: (r: any) => r.id },
        { header: 'Applicant', accessor: (r: any) => r.user?.name || 'Guest Student' },
        { header: 'Email', accessor: (r: any) => r.user?.email || '' },
        { header: 'Phone', accessor: (r: any) => r.phone || '' },
        { header: 'Topic', accessor: (r: any) => r.topic || '' },
        { header: 'University', accessor: (r: any) => r.university_name || '' },
        { header: 'Date', accessor: (r: any) => r.date || '' },
        { header: 'Time', accessor: (r: any) => r.time || '' },
        { header: 'Channel', accessor: (r: any) => r.communication_channel || r.type || '' },
        { header: 'Consultant', accessor: (r: any) => r.consultant?.name || 'Unassigned' },
        { header: 'Status', accessor: (r: any) => (r.status || '').toUpperCase() },
    ];

    return (
        <AuthenticatedLayout header="Appointments & Counselor Bookings">
            <Head title="Appointments Management" />

            <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Advisor Consultation Management</h2>
                        <p className="text-sm text-gray-500">Track and assign student counseling sessions, set meeting links, and manage appointments.</p>
                    </div>
                    <PrimaryButton onClick={openCreateModal}>
                        + New Appointment
                    </PrimaryButton>
                </div>

                <Card>
                    <div className="p-4 sm:p-6">
                        <AdminTableToolbar
                            search={table.search}
                            onSearchChange={table.setSearch}
                            searchPlaceholder="Search student, topic, university, consultant..."
                            filters={appointmentFilters}
                            filterValues={table.filterValues}
                            onFilterChange={table.setFilter}
                            hasActiveFilters={table.hasActiveFilters}
                            onResetFilters={table.resetFilters}
                            totalCount={table.rawItems.length}
                            filteredCount={table.totalItems}
                            exportFilename="lsa-appointments"
                            exportTitle="Appointments & Consultations"
                            exportColumns={exportColumns}
                            exportItems={table.filteredItems}
                        />
                        <Table
                            columns={columns}
                            data={table.paginatedItems}
                            actions={(row) => (
                                <div className="flex gap-3 justify-end text-sm">
                                    <button
                                        onClick={() => openEditModal(row)}
                                        className="text-primary-600 hover:text-primary-900 font-semibold cursor-pointer"
                                    >
                                        Edit / Assign
                                    </button>
                                    <button
                                        onClick={() => deleteAppointment(row.id)}
                                        className="text-rose-600 hover:text-rose-900 font-semibold cursor-pointer"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        />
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
                </Card>
            </div>

            {/* Create / Edit Appointment Modal */}
            <Modal show={showModal} onClose={() => setShowModal(false)}>
                <form onSubmit={submit} className="p-6 sm:p-8 space-y-6">
                    <div className="flex justify-between items-center border-b pb-4">
                        <h3 className="text-xl font-bold text-gray-900">
                            {editingAppointment ?'Edit / Assign Counselor Session' :'New Advisor Appointment'}
                        </h3>
                        <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 font-bold">
                            ✕
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <InputLabel htmlFor="user_id" value="Student / User" />
                            <select
                                id="user_id"
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                value={data.user_id}
                                onChange={(e) => setData('user_id', e.target.value)}
                                required
                            >
                                <option value="">Select Student</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                                ))}
                            </select>
                            <InputError message={errors.user_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="consultant_id" value="Assigned Advisor / Counselor" />
                            <select
                                id="consultant_id"
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm font-semibold"
                                value={data.consultant_id}
                                onChange={(e) => setData('consultant_id', e.target.value)}
                            >
                                <option value="">-- Unassigned (Auto Pool) --</option>
                                {consultants.map((c) => (
                                   <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                            <InputError message={errors.consultant_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="topic" value="Consultation Topic" />
                            <select
                                id="topic"
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                value={data.topic}
                                onChange={(e) => setData('topic', e.target.value)}
                            >
                               <option value="University & Program Selection">University & Program Selection</option>
                               <option value="Visa & Immigration Guidance">Visa & Immigration Guidance</option>
                               <option value="Scholarship & Financial Aid">Scholarship & Financial Aid</option>
                               <option value="Application & Document Review">Application & Document Review</option>
                               <option value="General Career Counseling">General Career Counseling</option>
                            </select>
                            <InputError message={errors.topic} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="university_name" value="Target University" />
                            <TextInput
                                id="university_name"
                                className="mt-1 block w-full"
                                value={data.university_name}
                                onChange={(e) => setData('university_name', e.target.value)}
                                placeholder="e.g. University of Hull, London"
                            />
                            <InputError message={errors.university_name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="date" value="Session Date" />
                            <TextInput
                                id="date"
                                type="date"
                                className="mt-1 block w-full"
                                value={data.date}
                                onChange={(e) => setData('date', e.target.value)}
                                required
                            />
                            <InputError message={errors.date} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="time" value="Session Time Slot" />
                            <TextInput
                                id="time"
                                className="mt-1 block w-full"
                                value={data.time}
                                onChange={(e) => setData('time', e.target.value)}
                                placeholder="e.g. 11:00 AM"
                                required
                            />
                            <InputError message={errors.time} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="communication_channel" value="Mode / Channel" />
                            <select
                                id="communication_channel"
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                value={data.communication_channel}
                                onChange={(e) => setData('communication_channel', e.target.value)}
                            >
                               <option value="Zoom">Zoom Video Call</option>
                               <option value="Google Meet">Google Meet</option>
                               <option value="WhatsApp">WhatsApp Call / Chat</option>
                               <option value="Phone Call">Phone Call</option>
                               <option value="In-Person">In-Person Office Session</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="status" value="Appointment Status" />
                            <select
                                id="status"
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm font-semibold"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                required
                            >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                            <InputError message={errors.status} className="mt-2" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="meeting_link" value="Meeting Link (Zoom / Google Meet URL)" />
                        <TextInput
                            id="meeting_link"
                            type="text"
                            className="mt-1 block w-full"
                            value={data.meeting_link}
                            onChange={(e) => setData('meeting_link', e.target.value)}
                            placeholder="https://zoom.us/j/123456789 or https://meet.google.com/abc-defg-hij"
                        />
                        <InputError message={errors.meeting_link} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="notes" value="Counselor Notes & Student Questions" />
                        <textarea
                            id="notes"
                            rows={3}
                            className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Internal guidance notes or applicant questions..."
                        />
                        <InputError message={errors.notes} className="mt-2" />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <SecondaryButton onClick={() => setShowModal(false)}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Saving...' : (editingAppointment ? 'Update Appointment' : 'Create Appointment')}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
