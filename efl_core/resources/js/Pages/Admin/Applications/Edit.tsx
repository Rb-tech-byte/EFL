import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';

export default function Edit({ application, users, programs }: any) {
    const appData = application.data || {};

    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        status: application.status || 'submitted',
        notes: application.notes || '',
        program_id: application.program_id || '',
        data: {
            first_name: appData.first_name || '',
            last_name: appData.last_name || '',
            email: appData.email || application.user?.email || '',
            phone: appData.phone || '',
            dob: appData.dob || '',
            gender: appData.gender || '',
            nationality: appData.nationality || '',
            passport_no: appData.passport_no || '',
            address: appData.address || '',

            country_of_residence: appData.country_of_residence || '',
            entry_level: appData.entry_level || '',
            course: appData.course || '',
            intake_date: appData.intake_date || '',

            prev_institution: appData.prev_institution || '',
            prev_qualification: appData.prev_qualification || '',
            completion_year: appData.completion_year || '',
            gpa: appData.gpa || '',

            statement: appData.statement || '',

            passport_path: appData.passport_path || appData.passport_file_path || '',
            transcript_path: appData.transcript_path || appData.transcript_file_path || '',
            english_test_path: appData.english_test_path || appData.english_test_file_path || '',

            passport_file: null as File | null,
            transcript_file: null as File | null,
            english_test_file: null as File | null,
        }
    });

    const updateNestedField = (field: string, value: any) => {
        setData('data', {
            ...data.data,
            [field]: value
        });
    };

    const handleFileChange = (field: string, e: any) => {
        if (e.target.files && e.target.files[0]) {
            updateNestedField(field, e.target.files[0]);
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.applications.update', application.id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Application #{application.id}</h2>}>
            <Head title={`Edit Application #${application.id}`} />

            <div className="py-12">
                <div className="max-w-5xl mx-auto sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 sm:p-8 space-y-8">

                        {/* Top Card: Status & Program */}
                        <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 space-y-4">
                            <h3 className="font-bold text-lg text-indigo-900 border-b border-indigo-100 pb-2">1. Application Status & Program Assignment</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <InputLabel htmlFor="applicant" value="Applicant (User)" />
                                    <input
                                        type="text"
                                        disabled
                                        value={`${application.user?.name} (${application.user?.email})`}
                                        className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm bg-gray-100 text-gray-600 text-sm"
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="program_id" value="Program Assignment" />
                                    <select
                                        id="program_id"
                                        value={data.program_id}
                                        onChange={(e) => setData('program_id', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm"
                                    >
                                        <option value="">Direct / Quick Application (No specific program)</option>
                                        {programs.map((prog: any) => (
                                            <option key={prog.id} value={prog.id}>{prog.title} - {prog.university?.name}</option>
                                        ))}
                                    </select>
                                    <InputError message={errors.program_id} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="status" value="Application Status" />
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm font-semibold"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="submitted">Submitted</option>
                                        <option value="under_review">Under Review</option>
                                        <option value="accepted">Accepted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                    <InputError message={errors.status} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Applicant Personal Info */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg text-gray-900 border-b pb-2">2. Personal Details (Feed Missing Info)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <InputLabel value="First Name" />
                                    <TextInput value={data.data.first_name} onChange={e => updateNestedField('first_name', e.target.value)} className="mt-1 block w-full" placeholder="First Name" />
                                </div>
                                <div>
                                    <InputLabel value="Last Name" />
                                    <TextInput value={data.data.last_name} onChange={e => updateNestedField('last_name', e.target.value)} className="mt-1 block w-full" placeholder="Last Name" />
                                </div>
                                <div>
                                    <InputLabel value="Email Address" />
                                    <TextInput type="email" value={data.data.email} onChange={e => updateNestedField('email', e.target.value)} className="mt-1 block w-full" placeholder="email@example.com" />
                                </div>
                                <div>
                                    <InputLabel value="Phone Number" />
                                    <TextInput value={data.data.phone} onChange={e => updateNestedField('phone', e.target.value)} className="mt-1 block w-full" placeholder="+255 1234567" />
                                </div>
                                <div>
                                    <InputLabel value="Date of Birth" />
                                    <TextInput type="date" value={data.data.dob} onChange={e => updateNestedField('dob', e.target.value)} className="mt-1 block w-full" />
                                </div>
                                <div>
                                    <InputLabel value="Gender" />
                                    <select value={data.data.gender} onChange={e => updateNestedField('gender', e.target.value)} className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm">
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <InputLabel value="Nationality" />
                                    <TextInput value={data.data.nationality} onChange={e => updateNestedField('nationality', e.target.value)} className="mt-1 block w-full" placeholder="e.g. Tanzanian" />
                                </div>
                                <div>
                                    <InputLabel value="Passport Number" />
                                    <TextInput value={data.data.passport_no} onChange={e => updateNestedField('passport_no', e.target.value)} className="mt-1 block w-full" placeholder="Passport / IC No." />
                                </div>
                                <div>
                                    <InputLabel value="Country of Residence" />
                                    <TextInput value={data.data.country_of_residence} onChange={e => updateNestedField('country_of_residence', e.target.value)} className="mt-1 block w-full" placeholder="e.g. Tanzania" />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Course & Intake Selection */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg text-gray-900 border-b pb-2">3. Course & Intake Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <InputLabel value="Entry Level" />
                                    <TextInput value={data.data.entry_level} onChange={e => updateNestedField('entry_level', e.target.value)} className="mt-1 block w-full" placeholder="e.g. Undergraduate / Bachelor" />
                                </div>
                                <div>
                                    <InputLabel value="Course Interest" />
                                    <TextInput value={data.data.course} onChange={e => updateNestedField('course', e.target.value)} className="mt-1 block w-full" placeholder="e.g. Computer Science" />
                                </div>
                                <div>
                                    <InputLabel value="Intake Date" />
                                    <TextInput value={data.data.intake_date} onChange={e => updateNestedField('intake_date', e.target.value)} className="mt-1 block w-full" placeholder="e.g. September 2026" />
                                </div>
                            </div>
                        </div>

                        {/* Section 4: Academic Background */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg text-gray-900 border-b pb-2">4. Previous Academic Background</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div>
                                    <InputLabel value="Previous Institution" />
                                    <TextInput value={data.data.prev_institution} onChange={e => updateNestedField('prev_institution', e.target.value)} className="mt-1 block w-full" placeholder="School / University" />
                                </div>
                                <div>
                                    <InputLabel value="Qualification" />
                                    <TextInput value={data.data.prev_qualification} onChange={e => updateNestedField('prev_qualification', e.target.value)} className="mt-1 block w-full" placeholder="High School, Diploma, etc." />
                                </div>
                                <div>
                                    <InputLabel value="Completion Year" />
                                    <TextInput value={data.data.completion_year} onChange={e => updateNestedField('completion_year', e.target.value)} className="mt-1 block w-full" placeholder="2025" />
                                </div>
                                <div>
                                    <InputLabel value="GPA / Score" />
                                    <TextInput value={data.data.gpa} onChange={e => updateNestedField('gpa', e.target.value)} className="mt-1 block w-full" placeholder="e.g. 3.8 / 4.0" />
                                </div>
                            </div>
                        </div>

                        {/* Section 5: Statement of Purpose */}
                        <div>
                            <InputLabel value="Statement of Purpose" />
                            <textarea
                                value={data.data.statement}
                                onChange={e => updateNestedField('statement', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm h-32"
                                placeholder="Student's statement of purpose or counselor summary..."
                            />
                        </div>

                        {/* Section 6: Upload / Feed Missing Documents */}
                        <div className="space-y-4 border-t pt-4">
                            <h3 className="font-bold text-lg text-gray-900 border-b pb-2">5. Attached Documents (Upload & Preview Missing Attachments)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Passport */}
                                <div className="border p-4 rounded-xl bg-gray-50 space-y-2">
                                    <InputLabel value="Passport Copy" />
                                    <input type="file" onChange={e => handleFileChange('passport_file', e)} className="text-xs" />
                                    {data.data.passport_path ? (
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-green-700 font-semibold">✓ Attached</span>
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'Passport Document', url: data.data.passport_path })}
                                                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-amber-600 font-semibold">⚠️ Document missing</p>
                                    )}
                                </div>

                                {/* Transcripts */}
                                <div className="border p-4 rounded-xl bg-gray-50 space-y-2">
                                    <InputLabel value="Academic Transcripts" />
                                    <input type="file" onChange={e => handleFileChange('transcript_file', e)} className="text-xs" />
                                    {data.data.transcript_path ? (
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-green-700 font-semibold">✓ Attached</span>
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: data.data.transcript_path })}
                                                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-amber-600 font-semibold">⚠️ Document missing</p>
                                    )}
                                </div>

                                {/* English Test */}
                                <div className="border p-4 rounded-xl bg-gray-50 space-y-2">
                                    <InputLabel value="English Test Result" />
                                    <input type="file" onChange={e => handleFileChange('english_test_file', e)} className="text-xs" />
                                    {data.data.english_test_path ? (
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-green-700 font-semibold">✓ Attached</span>
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'English Test Result', url: data.data.english_test_path })}
                                                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-amber-600 font-semibold">⚠️ Document missing</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Section 7: Admin Notes */}
                        <div>
                            <InputLabel value="Admin Notes & Internal Remarks" />
                            <textarea
                                value={data.notes}
                                onChange={e => setData('notes', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm h-24 text-sm"
                                placeholder="Internal staff/admin review notes..."
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end pt-4 gap-4 border-t">
                            <Link href={route('admin.applications.show', application.id)} className="px-5 py-2.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 font-semibold text-sm">Cancel</Link>
                            <PrimaryButton disabled={processing} className="px-6 py-2.5">
                                {processing ? 'Saving...' : 'Save & Complete Application'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>

            {/* Document Format Preview Modal */}
            <DocumentPreviewModal
                show={docModal.show}
                title={docModal.title}
                fileUrl={docModal.url}
                onClose={() => setDocModal({ ...docModal, show: false })}
            />
        </AuthenticatedLayout>
    );
}
