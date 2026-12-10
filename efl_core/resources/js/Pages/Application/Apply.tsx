import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';
import OfficialStampSignature from '@/Components/OfficialStampSignature';

const COURSE_OPTIONS = [
    'Computer Science & IT',
    'Business & Management',
    'Engineering',
    'Health & Medicine',
    'Law & Legal Studies',
    'English Preparatory Program',
];

const DOCUMENT_LABEL_PRESETS = [
    'Academic Certificate',
    'Recommendation Letter',
    'CV / Resume',
    'Bank Statement / Financial Proof',
    'Birth Certificate',
    'Extra Transcript Page',
];

interface SavedAttachment {
    id: string;
    label: string;
    original_name?: string;
    path: string;
    size?: number;
    uploaded_at?: string;
}

interface PendingAttachment {
    key: string;
    file: File;
    label: string;
}

function formatFileSize(bytes?: number): string {
    if (!bytes || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Apply({ program, application, auth }: any) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const steps = ['Personal Details', 'Academic History', 'Documents', 'Review'];

    const resolveAssetUrl = (path?: string | null) => {
        if (!path) return '';
        if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) return path;
        const normalized = path.startsWith('/') ? path : '/' + path;
        return basePath && !normalized.startsWith(basePath + '/') ? basePath + normalized : normalized;
    };

    const existingCourse = application.data?.course || '';
    const isInitialCustomCourse =
        existingCourse !== '' && !COURSE_OPTIONS.includes(existingCourse) && existingCourse !== 'Other';

    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });

    const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
    const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>([]);
    const [passportPhotoPreview, setPassportPhotoPreview] = useState<string | null>(null);
    const multiFileInputRef = useRef<HTMLInputElement | null>(null);

    const savedAdditionalDocs: SavedAttachment[] = Array.isArray(application.data?.additional_documents)
        ? application.data.additional_documents
        : [];

    // Initial data setup
    const { data, setData, post, processing, errors, transform } = useForm({
        _method: 'PATCH',
        current_step: application.current_step || 1,
        submit: false,
        data: {
            first_name: application.data?.first_name || auth.user.name.split(' ')[0] || '',
            last_name:
                application.data?.last_name ||
                (auth.user.name.split(' ').length > 1 ? auth.user.name.split(' ').slice(1).join(' ') : ''),
            email: application.data?.email || auth.user.email || '',
            phone: application.data?.phone || '',
            dob: application.data?.dob || '',
            gender: application.data?.gender || '',
            nationality: application.data?.nationality || '',
            passport_no: application.data?.passport_no || '',
            address: application.data?.address || '',

            course: isInitialCustomCourse ? 'Other' : existingCourse,
            custom_course: isInitialCustomCourse ? existingCourse : application.data?.custom_course || '',

            prev_institution: application.data?.prev_institution || '',
            prev_qualification: application.data?.prev_qualification || '',
            completion_year: application.data?.completion_year || '',
            gpa: application.data?.gpa || '',
            grading_system: application.data?.grading_system || 'gpa_4',
            max_scale: application.data?.max_scale || '4.0',
            academic_rank: application.data?.academic_rank || '',

            statement: application.data?.statement || '',

            // Core files
            passport_file: null as File | null,
            transcript_file: null as File | null,
            english_test_file: null as File | null,
            passport_photo_file: null as File | null,
            remove_passport_photo: false,

            // Saved paths
            passport_path: application.data?.passport_path || application.data?.passport_file_path || '',
            transcript_path: application.data?.transcript_path || application.data?.transcript_file_path || '',
            english_test_path: application.data?.english_test_path || application.data?.english_test_file_path || '',
            passport_photo_path: application.data?.passport_photo_path || '',
        },
    });

    // Keep saved document paths synced after Save & Next refreshes server props
    useEffect(() => {
        setData((prev) => ({
            ...prev,
            data: {
                ...prev.data,
                passport_path: application.data?.passport_path || application.data?.passport_file_path || '',
                transcript_path: application.data?.transcript_path || application.data?.transcript_file_path || '',
                english_test_path: application.data?.english_test_path || application.data?.english_test_file_path || '',
                passport_photo_path: application.data?.passport_photo_path || '',
                passport_file: null,
                transcript_file: null,
                english_test_file: null,
                passport_photo_file: null,
                remove_passport_photo: false,
            },
        }));
        setPendingAttachments([]);
        setRemovedAttachmentIds([]);
        if (passportPhotoPreview) {
            URL.revokeObjectURL(passportPhotoPreview);
            setPassportPhotoPreview(null);
        }
    }, [application.updated_at]);

    const updateField = (field: string, value: any) => {
        setData('data', { ...data.data, [field]: value });
    };

    const handleFileChange = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (field === 'passport_photo_file') {
                if (passportPhotoPreview) {
                    URL.revokeObjectURL(passportPhotoPreview);
                }
                setPassportPhotoPreview(URL.createObjectURL(file));
                setData('data', {
                    ...data.data,
                    passport_photo_file: file,
                    remove_passport_photo: false,
                });
            } else {
                updateField(field, file);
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

    const updatePendingLabel = (key: string, label: string) => {
        setPendingAttachments((prev) => prev.map((item) => (item.key === key ? { ...item, label } : item)));
    };

    const removePendingAttachment = (key: string) => {
        setPendingAttachments((prev) => prev.filter((item) => item.key !== key));
    };

    const toggleRemoveSavedAttachment = (docKey: string) => {
        setRemovedAttachmentIds((prev) =>
            prev.includes(docKey) ? prev.filter((id) => id !== docKey) : [...prev, docKey]
        );
    };

    const buildPayload = (base: typeof data, isFinalSubmit: boolean) => ({
        ...base,
        submit: isFinalSubmit,
        data: {
            ...base.data,
            additional_files: pendingAttachments.map((item) => item.file),
            additional_file_labels: pendingAttachments.map((item) => item.label),
            removed_additional_documents: removedAttachmentIds,
        },
    });

    const nextStep = () => {
        if (data.current_step < steps.length) {
            transform((current) => buildPayload(current, false));
            post(route('application.update', application.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setData('current_step', data.current_step + 1);
                },
            });
        }
    };

    const prevStep = () => {
        if (data.current_step > 1) {
            setData('current_step', data.current_step - 1);
        }
    };

    const finalSubmit = () => {
        transform((current) => buildPayload(current, true));
        post(route('application.update', application.id), {
            forceFormData: true,
        });
    };

    const activeSavedAttachments = savedAdditionalDocs.filter(
        (doc) => !removedAttachmentIds.includes(doc.id || doc.path)
    );

    const effectivePhotoUrl = data.data.remove_passport_photo
        ? ''
        : passportPhotoPreview || resolveAssetUrl(data.data.passport_photo_path);

    const displayCourseTitle =
        application.program_id
            ? program.title
            : data.data.course === 'Other' && data.data.custom_course
                ? data.data.custom_course
                : data.data.course || program.title;

    const validationErrorMessages = Object.values(errors || {}).filter(Boolean);

    const renderStep = () => {
        switch (data.current_step) {
            case 1:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <InputLabel htmlFor="first_name" value="First Name" />
                            <TextInput
                                id="first_name"
                                value={data.data.first_name}
                                onChange={(e) => updateField('first_name', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="last_name" value="Last Name" />
                            <TextInput
                                id="last_name"
                                value={data.data.last_name}
                                onChange={(e) => updateField('last_name', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="email" value="Email" />
                            <TextInput id="email" value={data.data.email} readOnly className="mt-1 block w-full bg-gray-100" />
                        </div>
                        <div>
                            <InputLabel htmlFor="phone" value="Phone Number" />
                            <TextInput
                                id="phone"
                                value={data.data.phone}
                                onChange={(e) => updateField('phone', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="dob" value="Date of Birth" />
                            <TextInput
                                id="dob"
                                type="date"
                                value={data.data.dob}
                                onChange={(e) => updateField('dob', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="gender" value="Gender" />
                            <select
                                value={data.data.gender}
                                onChange={(e) => updateField('gender', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <InputLabel htmlFor="nationality" value="Nationality" />
                            <TextInput
                                id="nationality"
                                value={data.data.nationality}
                                onChange={(e) => updateField('nationality', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="passport_no" value="Passport Number" />
                            <TextInput
                                id="passport_no"
                                value={data.data.passport_no}
                                onChange={(e) => updateField('passport_no', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        {!application.program_id && (
                            <>
                                <div>
                                    <InputLabel htmlFor="course" value="Preferred Course / Program" />
                                    <select
                                        id="course"
                                        value={data.data.course}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setData('data', {
                                                ...data.data,
                                                course: val,
                                                custom_course: val === 'Other' ? data.data.custom_course : '',
                                            });
                                        }}
                                        className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                                    >
                                        <option value="">Select Course</option>
                                        {COURSE_OPTIONS.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                        <option value="Other">Other (Type custom course)</option>
                                    </select>
                                </div>

                                {data.data.course === 'Other' && (
                                    <div>
                                        <InputLabel htmlFor="custom_course" value="Custom Course Name *" />
                                        <TextInput
                                            id="custom_course"
                                            value={data.data.custom_course}
                                            onChange={(e) => updateField('custom_course', e.target.value)}
                                            className="mt-1 block w-full border-primary-400"
                                            placeholder="Type your preferred course / program"
                                            required
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        <div className="md:col-span-2">
                            <InputLabel htmlFor="address" value="Full Address" />
                            <textarea
                                value={data.data.address}
                                onChange={(e) => updateField('address', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm"
                            />
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="space-y-6">
                        <div className="border-b border-gray-200 pb-3">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                Previous Education &amp; Academic Records
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                                Enter your academic qualifications, grading system, and scores. You can enter letters (e.g. A*, Distinction), numbers (e.g. 3.85, 85%), or marks.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <InputLabel htmlFor="prev_institution" value="Previous Institution Name *" />
                                <TextInput
                                    id="prev_institution"
                                    value={data.data.prev_institution}
                                    onChange={(e) => updateField('prev_institution', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. High School Name / University"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="prev_qualification" value="Highest Qualification *" />
                                <TextInput
                                    id="prev_qualification"
                                    value={data.data.prev_qualification}
                                    onChange={(e) => updateField('prev_qualification', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. High School Diploma, A Levels, IB, Bachelor's"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="completion_year" value="Completion Year *" />
                                <TextInput
                                    id="completion_year"
                                    value={data.data.completion_year}
                                    onChange={(e) => updateField('completion_year', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. 2024"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="grading_system" value="Grading Scale / Format *" />
                                <select
                                    id="grading_system"
                                    value={data.data.grading_system || 'gpa_4'}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        let defaultMax = '4.0';
                                        if (val === 'gpa_5') defaultMax = '5.0';
                                        if (val === 'cgpa_10') defaultMax = '10.0';
                                        if (val === 'percentage') defaultMax = '100%';
                                        if (val === 'ib') defaultMax = '45';
                                        if (val === 'letter' || val === 'honours') defaultMax = 'N/A';

                                        setData('data', {
                                            ...data.data,
                                            grading_system: val,
                                            max_scale: defaultMax,
                                        });
                                    }}
                                    className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm text-sm"
                                >
                                    <option value="gpa_4">GPA 4.0 Scale (e.g. 3.8 / 4.0)</option>
                                    <option value="gpa_5">GPA 5.0 Scale (e.g. 4.5 / 5.0)</option>
                                    <option value="cgpa_10">10.0 CGPA Scale (e.g. 8.9 / 10.0)</option>
                                    <option value="percentage">Percentage &amp; Marks % (e.g. 88%)</option>
                                    <option value="letter">Letter Grade (e.g. A+, A*, Distinction)</option>
                                    <option value="honours">UK / Commonwealth Honours (e.g. 1st Class, 2:1)</option>
                                    <option value="ib">IB Points / A-Levels / Custom Marks (e.g. 38/45, A*AA)</option>
                                </select>
                            </div>

                            <div>
                                <InputLabel htmlFor="gpa" value="GPA / Grade / Marks / Score *" />
                                <TextInput
                                    id="gpa"
                                    value={data.data.gpa}
                                    onChange={(e) => updateField('gpa', e.target.value)}
                                    className="mt-1 block w-full font-bold"
                                    placeholder={
                                        data.data.grading_system === 'letter'
                                            ? 'e.g. A*, A+, Distinction'
                                            : data.data.grading_system === 'honours'
                                                ? 'e.g. First Class Honours (1st)'
                                                : data.data.grading_system === 'percentage'
                                                    ? 'e.g. 88.5%'
                                                    : 'e.g. 3.85'
                                    }
                                />

                                {data.data.grading_system === 'letter' && (
                                    <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                                        <span className="text-[10px] text-gray-500 font-bold mr-1">Quick Select:</span>
                                        {['A*', 'A+', 'A', 'A-', 'B+', 'B', 'Distinction', 'Merit', 'Pass'].map((badge) => (
                                            <button
                                                key={badge}
                                                type="button"
                                                onClick={() => updateField('gpa', badge)}
                                                className={`px-2 py-0.5 text-xs font-bold rounded-md border transition ${
                                                    data.data.gpa === badge
                                                        ? 'bg-primary-600 text-white border-primary-600'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'
                                                }`}
                                            >
                                                {badge}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {data.data.grading_system === 'honours' && (
                                    <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                                        <span className="text-[10px] text-gray-500 font-bold mr-1">Quick Select:</span>
                                        {['First Class (1st)', 'Upper Second (2:1)', 'Lower Second (2:2)', 'Third Class (3rd)', 'Distinction'].map(
                                            (badge) => (
                                                <button
                                                    key={badge}
                                                    type="button"
                                                    onClick={() => updateField('gpa', badge)}
                                                    className={`px-2 py-0.5 text-xs font-bold rounded-md border transition ${
                                                        data.data.gpa === badge
                                                            ? 'bg-primary-600 text-white border-primary-600'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'
                                                    }`}
                                                >
                                                    {badge}
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>

                            <div>
                                <InputLabel htmlFor="max_scale" value="Grading Scale Maximum / Out Of (Optional)" />
                                <TextInput
                                    id="max_scale"
                                    value={data.data.max_scale || ''}
                                    onChange={(e) => updateField('max_scale', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. 4.0, 100%, 5.0, 45"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <InputLabel htmlFor="academic_rank" value="Academic Standing / Honours / Distinction (Optional)" />
                                <TextInput
                                    id="academic_rank"
                                    value={data.data.academic_rank || ''}
                                    onChange={(e) => updateField('academic_rank', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. Top 5% of class, Dean's List, Valedictorian, Division 1 with Distinction"
                                />
                            </div>
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="space-y-6">
                        <div>
                            <InputLabel htmlFor="statement" value="Statement of Purpose" />
                            <textarea
                                value={data.data.statement}
                                onChange={(e) => updateField('statement', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm h-32"
                                placeholder="Why do you want to study this program?"
                            />
                        </div>

                        {/* Core Documents */}
                        <div className="border-t pt-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900">Documents Upload</h3>
                                    <p className="text-xs text-gray-500">
                                        Accepted formats: PDF, JPG, PNG, WEBP, DOC, DOCX (max 10 MB per document).
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {/* Passport Copy */}
                                <div className="border p-4 rounded-xl bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <InputLabel htmlFor="passport_file" value="Passport Copy" />
                                        <input
                                            type="file"
                                            id="passport_file"
                                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                            onChange={(e) => handleFileChange('passport_file', e)}
                                            className="mt-2 text-xs"
                                        />
                                        {data.data.passport_file && (
                                            <p className="text-xs text-primary-700 font-semibold mt-1">
                                                Selected: {data.data.passport_file.name}
                                            </p>
                                        )}
                                    </div>
                                    {data.data.passport_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'Passport Document', url: data.data.passport_path })}
                                            className="px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded-lg hover:bg-primary-100 transition cursor-pointer self-start sm:self-center"
                                        >
                                            Preview Document
                                        </button>
                                    )}
                                </div>

                                {/* Academic Transcripts */}
                                <div className="border p-4 rounded-xl bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <InputLabel htmlFor="transcript_file" value="Academic Transcripts" />
                                        <input
                                            type="file"
                                            id="transcript_file"
                                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                            onChange={(e) => handleFileChange('transcript_file', e)}
                                            className="mt-2 text-xs"
                                        />
                                        {data.data.transcript_file && (
                                            <p className="text-xs text-primary-700 font-semibold mt-1">
                                                Selected: {data.data.transcript_file.name}
                                            </p>
                                        )}
                                    </div>
                                    {data.data.transcript_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: data.data.transcript_path })}
                                            className="px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded-lg hover:bg-primary-100 transition cursor-pointer self-start sm:self-center"
                                        >
                                            Preview Document
                                        </button>
                                    )}
                                </div>

                                {/* English Test Result */}
                                <div className="border p-4 rounded-xl bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <InputLabel htmlFor="english_test_file" value="English Test Result (IELTS/TOEFL)" />
                                        <input
                                            type="file"
                                            id="english_test_file"
                                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                            onChange={(e) => handleFileChange('english_test_file', e)}
                                            className="mt-2 text-xs"
                                        />
                                        {data.data.english_test_file && (
                                            <p className="text-xs text-primary-700 font-semibold mt-1">
                                                Selected: {data.data.english_test_file.name}
                                            </p>
                                        )}
                                    </div>
                                    {data.data.english_test_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'English Test Result', url: data.data.english_test_path })}
                                            className="px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded-lg hover:bg-primary-100 transition cursor-pointer self-start sm:self-center"
                                        >
                                            Preview Document
                                        </button>
                                    )}
                                </div>

                                {/* Passport-Size Photo (Optional) */}
                                <div className="border border-primary-200/80 p-4 rounded-xl bg-primary-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        {effectivePhotoUrl ? (
                                            <img
                                                src={effectivePhotoUrl}
                                                alt="Passport-size photo preview"
                                                className="w-16 h-20 object-cover rounded-lg border-2 border-primary-300 bg-white shadow-sm flex-shrink-0"
                                            />
                                        ) : (
                                            <div className="w-16 h-20 rounded-lg border-2 border-dashed border-primary-300 bg-white flex flex-col items-center justify-center text-[10px] font-bold text-primary-700 text-center px-1 flex-shrink-0">
                                                <span>PHOTO</span>
                                                <span className="text-[9px] font-normal text-gray-400">35x45mm</span>
                                            </div>
                                        )}
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <InputLabel htmlFor="passport_photo_file" value="Passport-Size Photo" />
                                                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-secondary-100 text-amber-800 border border-secondary-300">
                                                    Optional
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 mt-0.5">
                                                Recent color photo (35x45mm or 2x2 in), plain light background. JPG, PNG, or WEBP (max 5 MB).
                                            </p>
                                            <input
                                                type="file"
                                                id="passport_photo_file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={(e) => handleFileChange('passport_photo_file', e)}
                                                className="mt-2 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 self-start sm:self-center">
                                        {effectivePhotoUrl && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDocModal({
                                                        show: true,
                                                        title: 'Passport-Size Photo',
                                                        url: passportPhotoPreview || data.data.passport_photo_path,
                                                    })
                                                }
                                                className="px-3 py-1.5 bg-white border border-primary-200 text-primary-700 font-bold text-xs rounded-lg hover:bg-primary-50 transition cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        )}
                                        {(data.data.passport_photo_path || data.data.passport_photo_file) && !data.data.remove_passport_photo && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (passportPhotoPreview) {
                                                        URL.revokeObjectURL(passportPhotoPreview);
                                                        setPassportPhotoPreview(null);
                                                    }
                                                    setData('data', {
                                                        ...data.data,
                                                        passport_photo_file: null,
                                                        remove_passport_photo: true,
                                                    });
                                                }}
                                                className="px-2.5 py-1.5 bg-red-50 border border-red-200 text-red-700 font-bold text-xs rounded-lg hover:bg-red-100 transition cursor-pointer"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Additional Supporting Documents (Multiple Attachments) */}
                        <div className="border-t pt-5 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg text-gray-900">Additional Document Attachments</h3>
                                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-primary-100 text-primary-800">
                                            Multiple Files Allowed
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Attach extra certificates, additional transcript pages, recommendation letters, CV/resume, or financial documents.
                                    </p>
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
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition cursor-pointer"
                                    >
                                        <span>+ Add Document(s)</span>
                                    </button>
                                </div>
                            </div>

                            {/* Already Saved Additional Documents */}
                            {savedAdditionalDocs.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                        Uploaded Attachments ({activeSavedAttachments.length})
                                    </p>
                                    {savedAdditionalDocs.map((doc) => {
                                        const docKey = doc.id || doc.path;
                                        const isMarkedRemoved = removedAttachmentIds.includes(docKey);
                                        return (
                                            <div
                                                key={docKey}
                                                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                                    isMarkedRemoved
                                                        ? 'bg-red-50/50 border-red-200 opacity-70'
                                                        : 'bg-white border-gray-200'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className={`text-sm font-bold text-gray-900 truncate ${isMarkedRemoved ? 'line-through' : ''}`}>
                                                        {doc.label || doc.original_name || 'Supporting Document'}
                                                    </div>
                                                    <div className="text-xs text-gray-500 truncate">
                                                        {doc.original_name || doc.path.split('/').pop()}
                                                        {doc.size ? ` • ${formatFileSize(doc.size)}` : ''}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {!isMarkedRemoved && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setDocModal({
                                                                    show: true,
                                                                    title: doc.label || 'Supporting Document',
                                                                    url: doc.path,
                                                                })
                                                            }
                                                            className="px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded-lg hover:bg-primary-100 transition cursor-pointer"
                                                        >
                                                            Preview
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleRemoveSavedAttachment(docKey)}
                                                        className={`px-3 py-1.5 font-bold text-xs rounded-lg border transition cursor-pointer ${
                                                            isMarkedRemoved
                                                                ? 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
                                                                : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                                                        }`}
                                                    >
                                                        {isMarkedRemoved ? 'Undo Remove' : 'Remove'}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Newly Selected Pending Attachments */}
                            {pendingAttachments.length > 0 && (
                                <div className="space-y-3">
                                    <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                                        Ready to Upload ({pendingAttachments.length}) — click Save &amp; Next to upload
                                    </p>
                                    {pendingAttachments.map((item) => (
                                        <div
                                            key={item.key}
                                            className="p-4 rounded-xl border border-primary-200 bg-primary-50/40 space-y-2.5"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                                <div className="flex-1">
                                                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                                        Document Title / Description
                                                    </label>
                                                    <TextInput
                                                        value={item.label}
                                                        onChange={(e) => updatePendingLabel(item.key, e.target.value)}
                                                        className="block w-full text-sm"
                                                        placeholder="e.g. Recommendation Letter, O-Level Certificate"
                                                    />
                                                </div>
                                                <div className="sm:text-right flex-shrink-0">
                                                    <div className="text-xs font-semibold text-gray-700 truncate max-w-[220px]">
                                                        {item.file.name}
                                                    </div>
                                                    <div className="text-[11px] text-gray-500">{formatFileSize(item.file.size)}</div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removePendingAttachment(item.key)}
                                                    className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 font-bold text-xs rounded-lg hover:bg-red-100 transition cursor-pointer self-start sm:self-center"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5 items-center">
                                                <span className="text-[10px] font-bold text-gray-500">Quick label:</span>
                                                {DOCUMENT_LABEL_PRESETS.map((preset) => (
                                                    <button
                                                        key={preset}
                                                        type="button"
                                                        onClick={() => updatePendingLabel(item.key, preset)}
                                                        className="px-2 py-0.5 text-[10px] font-semibold rounded bg-white border border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-700 transition cursor-pointer"
                                                    >
                                                        {preset}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {savedAdditionalDocs.length === 0 && pendingAttachments.length === 0 && (
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center bg-gray-50/70">
                                    <p className="text-sm font-semibold text-gray-700">No additional documents attached yet</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Click <span className="font-bold text-primary-700">+ Add Document(s)</span> above to select one or multiple supporting files at once.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                );

            case 4:
                return (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b-2 border-[#006828]">
                            <img
                                src={pageProps.documentBranding?.official_letterhead || `${basePath}/images/letterhead.png`}
                                alt="Liberty Study Abroad Consultancy Letterhead"
                                className="h-20 w-auto object-contain"
                            />
                            <div className="text-left sm:text-right">
                                <h3 className="text-lg font-bold text-gray-900">Application Review</h3>
                                <p className="text-xs text-gray-500">Ref: LSA-APP-{String(application.id).padStart(4, '0')}</p>
                            </div>
                        </div>
                        <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <span className="font-bold">Name:</span> {data.data.first_name} {data.data.last_name}
                                </div>
                                <div>
                                    <span className="font-bold">Email:</span> {data.data.email}
                                </div>
                                <div>
                                    <span className="font-bold">Program / Course:</span> {displayCourseTitle}
                                </div>
                                <div>
                                    <span className="font-bold">University:</span> {program.university?.name}
                                </div>
                            </div>
                            <hr />
                            <div className="space-y-2">
                                <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Previous Education &amp; Grades</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <span className="font-semibold text-gray-600">Institution:</span> {data.data.prev_institution || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-600">Qualification:</span> {data.data.prev_qualification || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-600">Graduation Year:</span> {data.data.completion_year || 'N/A'}
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-600">GPA / Grade / Marks:</span>{' '}
                                        <span className="font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded border border-primary-200">
                                            {data.data.gpa || 'N/A'}{' '}
                                            {data.data.max_scale && data.data.max_scale !== 'N/A' ? `(Scale: ${data.data.max_scale})` : ''}
                                        </span>
                                    </div>
                                    {data.data.academic_rank && (
                                        <div className="sm:col-span-2">
                                            <span className="font-semibold text-gray-600">Honours / Standing:</span> {data.data.academic_rank}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <hr />
                            <div>
                                <span className="font-bold">Statement:</span>
                                <p className="text-sm mt-1 whitespace-pre-wrap">{data.data.statement || 'N/A'}</p>
                            </div>
                            <div>
                                <span className="font-bold">Documents:</span>
                                <ul className="space-y-2 mt-2">
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span>Passport Copy</span>
                                        {data.data.passport_path ? (
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'Passport Document', url: data.data.passport_path })}
                                                className="px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        ) : (
                                            <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>
                                        )}
                                    </li>
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span>Academic Transcripts</span>
                                        {data.data.transcript_path ? (
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: data.data.transcript_path })}
                                                className="px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        ) : (
                                            <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>
                                        )}
                                    </li>
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span>English Test Result</span>
                                        {data.data.english_test_path ? (
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'English Test Result', url: data.data.english_test_path })}
                                                className="px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        ) : (
                                            <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>
                                        )}
                                    </li>
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span className="flex items-center gap-2">
                                            <span>Passport-Size Photo</span>
                                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Optional</span>
                                        </span>
                                        {effectivePhotoUrl ? (
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={effectivePhotoUrl}
                                                    alt="Passport Photo"
                                                    className="w-8 h-10 object-cover rounded border"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDocModal({
                                                            show: true,
                                                            title: 'Passport-Size Photo',
                                                            url: passportPhotoPreview || data.data.passport_photo_path,
                                                        })
                                                    }
                                                    className="px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded cursor-pointer"
                                                >
                                                    Preview
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-0.5 rounded">Not Uploaded</span>
                                        )}
                                    </li>

                                    {activeSavedAttachments.map((doc) => (
                                        <li key={doc.id || doc.path} className="flex items-center justify-between bg-white border p-3 rounded">
                                            <div>
                                                <span className="font-medium text-gray-900">{doc.label || doc.original_name || 'Additional Document'}</span>
                                                <span className="ml-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary-50 text-primary-700">
                                                    Attachment
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDocModal({
                                                        show: true,
                                                        title: doc.label || 'Supporting Document',
                                                        url: doc.path,
                                                    })
                                                }
                                                className="px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                Preview
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <hr />
                            <OfficialStampSignature
                                variant="compact"
                                applicationId={application.id}
                                status={application.status}
                                processor={application.processor}
                                signedDate={application.processed_at || application.updated_at || application.created_at}
                            />
                        </div>
                        <p className="text-sm text-gray-500">By clicking Submit, you confirm that all information is accurate.</p>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Apply for {displayCourseTitle}</h2>}>
            <Head title={`Apply - ${displayCourseTitle}`} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    {/* Progress Bar */}
                    <div className="mb-8">
                        <div className="flex justify-between mb-2">
                            {steps.map((step, index) => (
                                <div key={index} className={`text-sm font-medium ${index + 1 === data.current_step ? 'text-primary-600' : 'text-gray-500'}`}>
                                    {index + 1}. {step}
                                </div>
                            ))}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                                className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${(data.current_step / steps.length) * 100}%` }}
                            ></div>
                        </div>
                    </div>

                    {validationErrorMessages.length > 0 && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-1">
                            <div className="font-bold">Please fix the following before continuing:</div>
                            {validationErrorMessages.map((msg: any, idx: number) => (
                                <div key={idx}>• {String(msg)}</div>
                            ))}
                        </div>
                    )}

                    {/* Step Content */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 mb-6">{renderStep()}</div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between">
                        <SecondaryButton onClick={prevStep} disabled={data.current_step === 1 || processing}>
                            Previous
                        </SecondaryButton>

                        {data.current_step < steps.length ? (
                            <PrimaryButton onClick={nextStep} disabled={processing}>
                                {processing ? 'Saving...' : 'Save & Next'}
                            </PrimaryButton>
                        ) : (
                            <PrimaryButton onClick={finalSubmit} disabled={processing} className="bg-green-600 hover:bg-green-700">
                                {processing ? 'Submitting...' : 'Submit Application'}
                            </PrimaryButton>
                        )}
                    </div>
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
