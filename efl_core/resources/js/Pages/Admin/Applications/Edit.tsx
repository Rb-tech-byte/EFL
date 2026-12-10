import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';

interface SavedAttachment {
    id: string;
    label: string;
    original_name?: string;
    path: string;
    size?: number;
}

interface PendingAttachment {
    key: string;
    file: File;
    label: string;
}

export default function Edit({ application, users, programs }: any) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const appData = application.data || {};
    const savedAdditionalDocs: SavedAttachment[] = Array.isArray(appData.additional_documents)
        ? appData.additional_documents
        : [];

    const resolveAssetUrl = (path?: string | null) => {
        if (!path) return '';
        if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) return path;
        const normalized = path.startsWith('/') ? path : '/' + path;
        return basePath && !normalized.startsWith(basePath + '/') ? basePath + normalized : normalized;
    };

    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });
    const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
    const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>([]);
    const [passportPhotoPreview, setPassportPhotoPreview] = useState<string | null>(null);
    const multiFileInputRef = useRef<HTMLInputElement | null>(null);

    const { data, setData, post, processing, errors, transform } = useForm({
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
            passport_photo_path: appData.passport_photo_path || '',

            passport_file: null as File | null,
            transcript_file: null as File | null,
            english_test_file: null as File | null,
            passport_photo_file: null as File | null,
            remove_passport_photo: false,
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
            const file = e.target.files[0];
            if (field === 'passport_photo_file') {
                if (passportPhotoPreview) URL.revokeObjectURL(passportPhotoPreview);
                setPassportPhotoPreview(URL.createObjectURL(file));
                setData('data', {
                    ...data.data,
                    passport_photo_file: file,
                    remove_passport_photo: false,
                });
            } else {
                updateNestedField(field, file);
            }
        }
    };

    const handleAddMultipleDocuments = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const added: PendingAttachment[] = Array.from(files).map((file, idx) => {
            const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
            return {
                key: `${Date.now()}-${idx}-${file.name}`,
                file,
                label: baseName || 'Supporting Document',
            };
        });
        setPendingAttachments((prev) => [...prev, ...added]);
        e.target.value = '';
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((current) => ({
            ...current,
            data: {
                ...current.data,
                additional_files: pendingAttachments.map((item) => item.file),
                additional_file_labels: pendingAttachments.map((item) => item.label),
                removed_additional_documents: removedAttachmentIds,
            },
        }));
        post(route('admin.applications.update', application.id), { forceFormData: true });
    };

    const effectivePhotoUrl = data.data.remove_passport_photo
        ? ''
        : passportPhotoPreview || resolveAssetUrl(data.data.passport_photo_path);

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Application #{application.id}</h2>}>
            <Head title={`Edit Application #${application.id}`} />

            <div className="py-12">
                <div className="max-w-5xl mx-auto sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 sm:p-8 space-y-8">

                        {/* Top Card: Status & Program */}
                        <div className="bg-primary-50/50 p-6 rounded-2xl border border-primary-100 space-y-4">
                            <h3 className="font-bold text-lg text-primary-900 border-b border-primary-100 pb-2">1. Application Status & Program Assignment</h3>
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
                                        className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm"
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
                                        className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm text-sm font-semibold"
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
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm h-32"
                                placeholder="Student's statement of purpose or counselor summary..."
                            />
                        </div>

                        {/* Section 6: Upload / Feed Missing Documents */}
                        <div className="space-y-5 border-t pt-4">
                            <h3 className="font-bold text-lg text-gray-900 border-b pb-2">5. Attached Documents (Upload &amp; Preview Attachments)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                                className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        </div>
                                    ) : (
                                       <p className="text-xs text-amber-600 font-semibold">Document missing</p>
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
                                                className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        </div>
                                    ) : (
                                       <p className="text-xs text-amber-600 font-semibold">Document missing</p>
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
                                                className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        </div>
                                    ) : (
                                       <p className="text-xs text-amber-600 font-semibold">Document missing</p>
                                    )}
                                </div>

                                {/* Passport-Size Photo (Optional) */}
                                <div className="border border-primary-200 p-4 rounded-xl bg-primary-50/30 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <InputLabel value="Passport-Size Photo (Optional)" />
                                        {effectivePhotoUrl && (
                                            <img src={effectivePhotoUrl} alt="Passport Photo" className="w-10 h-12 object-cover rounded border" />
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={e => handleFileChange('passport_photo_file', e)}
                                        className="text-xs"
                                    />
                                    {effectivePhotoUrl ? (
                                        <div className="flex items-center justify-between pt-1">
                                            <span className="text-xs text-green-700 font-semibold">✓ Attached</span>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setDocModal({ show: true, title: 'Passport-Size Photo', url: passportPhotoPreview || data.data.passport_photo_path })}
                                                    className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                                                >
                                                    Preview
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (passportPhotoPreview) {
                                                            URL.revokeObjectURL(passportPhotoPreview);
                                                            setPassportPhotoPreview(null);
                                                        }
                                                        setData('data', { ...data.data, passport_photo_file: null, remove_passport_photo: true });
                                                    }}
                                                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                       <p className="text-xs text-gray-500 font-medium">Optional — not uploaded</p>
                                    )}
                                </div>
                            </div>

                            {/* Additional Supporting Documents (Multiple Attachments) */}
                            <div className="border rounded-xl p-4 bg-gray-50/70 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h4 className="font-bold text-sm text-gray-900">Additional Document Attachments</h4>
                                        <p className="text-xs text-gray-500">Attach multiple supporting files (certificates, recommendation letters, financial statements, etc.).</p>
                                    </div>
                                    <div>
                                        <input
                                            ref={multiFileInputRef}
                                            type="file"
                                            multiple
                                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                            onChange={handleAddMultipleDocuments}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => multiFileInputRef.current?.click()}
                                            className="px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                                        >
                                            + Add Document(s)
                                        </button>
                                    </div>
                                </div>

                                {savedAdditionalDocs.map((doc) => {
                                    const docKey = doc.id || doc.path;
                                    const removed = removedAttachmentIds.includes(docKey);
                                    return (
                                        <div key={docKey} className={`flex items-center justify-between gap-3 p-3 bg-white rounded-lg border ${removed ? 'opacity-60 border-red-200' : 'border-gray-200'}`}>
                                            <div className="min-w-0">
                                                <div className={`text-xs font-bold text-gray-900 truncate ${removed ? 'line-through' : ''}`}>{doc.label || doc.original_name}</div>
                                                <div className="text-[11px] text-gray-500 truncate">{doc.original_name || doc.path.split('/').pop()}</div>
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                {!removed && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setDocModal({ show: true, title: doc.label || 'Additional Document', url: doc.path })}
                                                        className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                                                    >
                                                        Preview
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setRemovedAttachmentIds((prev) =>
                                                            prev.includes(docKey) ? prev.filter((id) => id !== docKey) : [...prev, docKey]
                                                        )
                                                    }
                                                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                                >
                                                    {removed ? 'Undo' : 'Remove'}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                                {pendingAttachments.map((item) => (
                                    <div key={item.key} className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-primary-50/50 rounded-lg border border-primary-200">
                                        <TextInput
                                            value={item.label}
                                            onChange={(e) =>
                                                setPendingAttachments((prev) =>
                                                    prev.map((p) => (p.key === item.key ? { ...p, label: e.target.value } : p))
                                                )
                                            }
                                            className="flex-1 text-xs"
                                            placeholder="Document title"
                                        />
                                        <span className="text-xs text-gray-600 truncate max-w-[180px]">{item.file.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => setPendingAttachments((prev) => prev.filter((p) => p.key !== item.key))}
                                            className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Section 7: Admin Notes */}
                        <div>
                            <InputLabel value="Admin Notes & Internal Remarks" />
                            <textarea
                                value={data.notes}
                                onChange={e => setData('notes', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-lg shadow-sm h-24 text-sm"
                                placeholder="Internal counsellor/admin review notes..."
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
