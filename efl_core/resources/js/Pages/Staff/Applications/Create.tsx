import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function StaffApplicationCreate({
    students,
    programs,
}: {
    students: { id: number; name: string; email: string }[];
    programs: { id: number; title: string; level?: string; university?: { name: string } }[];
}) {
    const { data, setData, post, processing, errors } = useForm<{
        student_mode: 'existing' | 'new';
        user_id: string;
        new_student_name: string;
        new_student_email: string;
        program_id: string;
        custom_course: string;
        entry_level: string;
        intake_date: string;
        phone: string;
        nationality: string;
        statement: string;
        notes: string;
        passport_file: File | null;
        transcript_file: File | null;
        english_test_file: File | null;
        passport_photo_file: File | null;
        additional_documents: File[];
    }>({
        student_mode: 'existing',
        user_id: '',
        new_student_name: '',
        new_student_email: '',
        program_id: '',
        custom_course: '',
        entry_level: '',
        intake_date: '',
        phone: '',
        nationality: '',
        statement: '',
        notes: '',
        passport_file: null,
        transcript_file: null,
        english_test_file: null,
        passport_photo_file: null,
        additional_documents: [],
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('staff.applications.store'), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout header="Add New Application">
            <Head title="Add Application — Counsellor" />

            <div className="max-w-4xl mx-auto space-y-6">
                <div>
                    <Link
                        href={route('staff.applications')}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 hover:text-[#006828]"
                    >
                        <ArrowLeftIcon className="w-4 h-4" /> Back to Applications
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
                    <div className="mb-6 pb-4 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900">Submit Application on Behalf of Student</h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Select an existing student or create a new student account, attach documents, and submit directly into the admissions queue.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-6">
                        {/* Student Selection Mode */}
                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => setData('student_mode', 'existing')}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        data.student_mode === 'existing'
                                            ? 'bg-[#006828] text-white shadow-sm'
                                            : 'bg-white text-gray-700 border border-gray-300'
                                    }`}
                                >
                                    Existing Student
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setData('student_mode', 'new')}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                                        data.student_mode === 'new'
                                            ? 'bg-[#006828] text-white shadow-sm'
                                            : 'bg-white text-gray-700 border border-gray-300'
                                    }`}
                                >
                                    + New Student Account
                                </button>
                            </div>

                            {data.student_mode === 'existing' ? (
                                <div>
                                    <InputLabel htmlFor="user_id" value="Select Student *" />
                                    <select
                                        id="user_id"
                                        value={data.user_id}
                                        onChange={(e) => setData('user_id', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm bg-white"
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
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="new_student_name" value="Student Full Name *" />
                                        <TextInput
                                            id="new_student_name"
                                            value={data.new_student_name}
                                            onChange={(e) => setData('new_student_name', e.target.value)}
                                            className="mt-1 block w-full bg-white"
                                            placeholder="Full Name as per Passport"
                                            required
                                        />
                                        <InputError message={errors.new_student_name} className="mt-1" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="new_student_email" value="Student Email *" />
                                        <TextInput
                                            id="new_student_email"
                                            type="email"
                                            value={data.new_student_email}
                                            onChange={(e) => setData('new_student_email', e.target.value)}
                                            className="mt-1 block w-full bg-white"
                                            placeholder="student@email.com"
                                            required
                                        />
                                        <InputError message={errors.new_student_email} className="mt-1" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Program / Custom Course */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="program_id" value="Partner University Program" />
                                <select
                                    id="program_id"
                                    value={data.program_id}
                                    onChange={(e) => setData('program_id', e.target.value)}
                                    className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                >
                                    <option value="">-- Select Partner Program (or type custom below) --</option>
                                    {programs.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.title} {p.university?.name ? `— ${p.university.name}` : ''}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.program_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="custom_course" value="Or Custom Course Name" />
                                <TextInput
                                    id="custom_course"
                                    value={data.custom_course}
                                    onChange={(e) => setData('custom_course', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. Architecture, Nursing, Data Science"
                                />
                                <InputError message={errors.custom_course} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="entry_level" value="Study Level" />
                                <select
                                    id="entry_level"
                                    value={data.entry_level}
                                    onChange={(e) => setData('entry_level', e.target.value)}
                                    className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
                                >
                                    <option value="">Select Level</option>
                                    <option value="Pre-University / Foundation">Pre-University / Foundation</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Undergraduate">Undergraduate</option>
                                    <option value="Postgraduate">Postgraduate / Master</option>
                                    <option value="PhD">PhD / Doctorate</option>
                                    <option value="Short Courses">Short Courses</option>
                                </select>
                            </div>

                            <div>
                                <InputLabel htmlFor="intake_date" value="Preferred Intake" />
                                <TextInput
                                    id="intake_date"
                                    value={data.intake_date}
                                    onChange={(e) => setData('intake_date', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. Jan / Feb / April 2027"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="phone" value="Phone / WhatsApp" />
                                <TextInput
                                    id="phone"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="+255 7XX XXX XXX"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="nationality" value="Nationality" />
                                <TextInput
                                    id="nationality"
                                    value={data.nationality}
                                    onChange={(e) => setData('nationality', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. Tanzanian"
                                />
                            </div>
                        </div>

                        {/* Supporting Documents */}
                        <div className="pt-4 border-t border-gray-100 space-y-4">
                            <h4 className="text-sm font-bold text-gray-900">Upload Documents (Optional)</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                    <InputLabel htmlFor="passport_file" value="Passport Copy (PDF/Image)" />
                                    <input
                                        id="passport_file"
                                        type="file"
                                        onChange={(e) => setData('passport_file', e.target.files?.[0] || null)}
                                        className="mt-1 block w-full text-xs text-gray-700"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="transcript_file" value="Academic Transcripts (PDF/Image)" />
                                    <input
                                        id="transcript_file"
                                        type="file"
                                        onChange={(e) => setData('transcript_file', e.target.files?.[0] || null)}
                                        className="mt-1 block w-full text-xs text-gray-700"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="english_test_file" value="English Test Result (IELTS/TOEFL/MOI)" />
                                    <input
                                        id="english_test_file"
                                        type="file"
                                        onChange={(e) => setData('english_test_file', e.target.files?.[0] || null)}
                                        className="mt-1 block w-full text-xs text-gray-700"
                                    />
                                </div>
                                <div>
                                    <InputLabel htmlFor="passport_photo_file" value="Passport-Size Photo (Optional)" />
                                    <input
                                        id="passport_photo_file"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setData('passport_photo_file', e.target.files?.[0] || null)}
                                        className="mt-1 block w-full text-xs text-gray-700"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="additional_documents" value="Additional Supporting Documents (Multiple Allowed)" />
                                    <input
                                        id="additional_documents"
                                        type="file"
                                        multiple
                                        onChange={(e) =>
                                            setData('additional_documents', e.target.files ? Array.from(e.target.files) : [])
                                        }
                                        className="mt-1 block w-full text-xs text-gray-700"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Statement & Counsellor Notes */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="statement" value="Statement of Purpose" />
                                <textarea
                                    id="statement"
                                    rows={3}
                                    value={data.statement}
                                    onChange={(e) => setData('statement', e.target.value)}
                                    className="mt-1 block w-full text-sm border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm"
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="notes" value="Counsellor Remarks" />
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
                            <Link
                                href={route('staff.applications')}
                                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                            >
                                Cancel
                            </Link>
                            <PrimaryButton disabled={processing}>
                                {processing ? 'Submitting...' : 'Submit Application'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

