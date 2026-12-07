import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';

export default function Apply({ program, application, auth }: any) {
    const steps = ['Personal Details', 'Academic History', 'Documents', 'Review'];

    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });

    // Initial data setup
    const { data, setData, post, processing, errors, transform } = useForm({
        _method: 'PATCH',
        current_step: application.current_step || 1,
        submit: false,
        data: {
            first_name: application.data?.first_name || auth.user.name.split(' ')[0] || '',
            last_name: application.data?.last_name || (auth.user.name.split(' ').length > 1 ? auth.user.name.split(' ').slice(1).join(' ') : ''),
            email: application.data?.email || auth.user.email || '',
            phone: application.data?.phone || '',
            dob: application.data?.dob || '',
            gender: application.data?.gender || '',
            nationality: application.data?.nationality || '',
            passport_no: application.data?.passport_no || '',
            address: application.data?.address || '',

            prev_institution: application.data?.prev_institution || '',
            prev_qualification: application.data?.prev_qualification || '',
            completion_year: application.data?.completion_year || '',
            gpa: application.data?.gpa || '',
            grading_system: application.data?.grading_system || 'gpa_4',
            max_scale: application.data?.max_scale || '4.0',
            academic_rank: application.data?.academic_rank || '',

            statement: application.data?.statement || '',

            // Files
            passport_file: null as File | null,
            transcript_file: null as File | null,
            english_test_file: null as File | null,

            // Saved paths
            passport_path: application.data?.passport_path || application.data?.passport_file_path || '',
            transcript_path: application.data?.transcript_path || application.data?.transcript_file_path || '',
            english_test_path: application.data?.english_test_path || application.data?.english_test_file_path || '',
        }
    });

    const updateField = (field: string, value: any) => {
        setData('data', { ...data.data, [field]: value });
    };

    const handleFileChange = (field: string, e: any) => {
        if (e.target.files && e.target.files[0]) {
            updateField(field, e.target.files[0]);
        }
    };

    const nextStep = () => {
        if (data.current_step < steps.length) {
            // Save progress
            post(route('application.update', application.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setData('current_step', data.current_step + 1);
                }
            });
        }
    };

    const prevStep = () => {
        if (data.current_step > 1) {
            setData('current_step', data.current_step - 1);
        }
    };

    const finalSubmit = () => {
        transform((data) => ({
            ...data,
            submit: true
        }));

        post(route('application.update', application.id));
    };

    const renderStep = () => {
        switch (data.current_step) {
            case 1:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <InputLabel htmlFor="first_name" value="First Name" />
                            <TextInput id="first_name" value={data.data.first_name} onChange={e => updateField('first_name', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div>
                            <InputLabel htmlFor="last_name" value="Last Name" />
                            <TextInput id="last_name" value={data.data.last_name} onChange={e => updateField('last_name', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div>
                            <InputLabel htmlFor="email" value="Email" />
                            <TextInput id="email" value={data.data.email} readOnly className="mt-1 block w-full bg-gray-100" />
                        </div>
                        <div>
                            <InputLabel htmlFor="phone" value="Phone Number" />
                            <TextInput id="phone" value={data.data.phone} onChange={e => updateField('phone', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div>
                            <InputLabel htmlFor="dob" value="Date of Birth" />
                            <TextInput id="dob" type="date" value={data.data.dob} onChange={e => updateField('dob', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div>
                            <InputLabel htmlFor="gender" value="Gender" />
                            <select
                                value={data.data.gender}
                                onChange={e => updateField('gender', e.target.value)}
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
                            <TextInput id="nationality" value={data.data.nationality} onChange={e => updateField('nationality', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div>
                            <InputLabel htmlFor="passport_no" value="Passport Number" />
                            <TextInput id="passport_no" value={data.data.passport_no} onChange={e => updateField('passport_no', e.target.value)} className="mt-1 block w-full" />
                        </div>
                        <div className="col-span-2">
                            <InputLabel htmlFor="address" value="Full Address" />
                            <textarea
                                value={data.data.address}
                                onChange={e => updateField('address', e.target.value)}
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
                                <span>🎓</span> Previous Education & Academic Records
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
                                    onChange={e => updateField('prev_institution', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. High School Name / University"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="prev_qualification" value="Highest Qualification *" />
                                <TextInput
                                    id="prev_qualification"
                                    value={data.data.prev_qualification}
                                    onChange={e => updateField('prev_qualification', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. High School Diploma, A Levels, IB, Bachelor's"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="completion_year" value="Completion Year *" />
                                <TextInput
                                    id="completion_year"
                                    value={data.data.completion_year}
                                    onChange={e => updateField('completion_year', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. 2024"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="grading_system" value="Grading Scale / Format *" />
                                <select
                                    id="grading_system"
                                    value={data.data.grading_system || 'gpa_4'}
                                    onChange={e => {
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
                                            max_scale: defaultMax
                                        });
                                    }}
                                    className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm text-sm"
                                >
                                    <option value="gpa_4">GPA 4.0 Scale (e.g. 3.8 / 4.0)</option>
                                    <option value="gpa_5">GPA 5.0 Scale (e.g. 4.5 / 5.0)</option>
                                    <option value="cgpa_10">10.0 CGPA Scale (e.g. 8.9 / 10.0)</option>
                                    <option value="percentage">Percentage & Marks % (e.g. 88%)</option>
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
                                    onChange={e => updateField('gpa', e.target.value)}
                                    className="mt-1 block w-full font-bold"
                                    placeholder={
                                        data.data.grading_system === 'letter'
                                            ? 'e.g. A*, A+, Distinction'
                                            : (data.data.grading_system === 'honours'
                                                ? 'e.g. First Class Honours (1st)'
                                                : (data.data.grading_system === 'percentage'
                                                    ? 'e.g. 88.5%'
                                                    : 'e.g. 3.85'))
                                    }
                                />

                                {/* Quick Selection Pills for Letter Grades */}
                                {data.data.grading_system === 'letter' && (
                                    <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                                        <span className="text-[10px] text-gray-500 font-bold mr-1">Quick Select:</span>
                                        {['A*', 'A+', 'A', 'A-', 'B+', 'B', 'Distinction', 'Merit', 'Pass'].map((badge) => (
                                            <button
                                                key={badge}
                                                type="button"
                                                onClick={() => updateField('gpa', badge)}
                                                className={`px-2 py-0.5 text-xs font-bold rounded-md border transition ${data.data.gpa === badge ? 'bg-primary-600 text-white border-primary-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'}`}
                                            >
                                                {badge}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Quick Selection Pills for Honours */}
                                {data.data.grading_system === 'honours' && (
                                    <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                                        <span className="text-[10px] text-gray-500 font-bold mr-1">Quick Select:</span>
                                        {['First Class (1st)', 'Upper Second (2:1)', 'Lower Second (2:2)', 'Third Class (3rd)', 'Distinction'].map((badge) => (
                                            <button
                                                key={badge}
                                                type="button"
                                                onClick={() => updateField('gpa', badge)}
                                                className={`px-2 py-0.5 text-xs font-bold rounded-md border transition ${data.data.gpa === badge ? 'bg-primary-600 text-white border-primary-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'}`}
                                            >
                                                {badge}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <InputLabel htmlFor="max_scale" value="Grading Scale Maximum / Out Of (Optional)" />
                                <TextInput
                                    id="max_scale"
                                    value={data.data.max_scale || ''}
                                    onChange={e => updateField('max_scale', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. 4.0, 100%, 5.0, 45"
                                />
                            </div>

                            <div className="col-span-2">
                                <InputLabel htmlFor="academic_rank" value="Academic Standing / Honours / Distinction (Optional)" />
                                <TextInput
                                    id="academic_rank"
                                    value={data.data.academic_rank || ''}
                                    onChange={e => updateField('academic_rank', e.target.value)}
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
                                onChange={e => updateField('statement', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-primary-500 focus:ring-primary-500 rounded-md shadow-sm h-32"
                                placeholder="Why do you want to study this program?"
                            />
                        </div>

                        <div className="border-t pt-4">
                            <h3 className="font-semibold text-lg mb-4">Documents Upload</h3>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="border p-4 rounded bg-gray-50 flex items-center justify-between">
                                    <div>
                                        <InputLabel htmlFor="passport_file" value="Passport Copy" />
                                        <input type="file" id="passport_file" onChange={e => handleFileChange('passport_file', e)} className="mt-2 text-xs" />
                                    </div>
                                    {data.data.passport_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'Passport Document', url: data.data.passport_path })}
                                            className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded hover:bg-indigo-100 transition cursor-pointer"
                                        >
                                            👁️ Preview Document
                                        </button>
                                    )}
                                </div>

                                <div className="border p-4 rounded bg-gray-50 flex items-center justify-between">
                                    <div>
                                        <InputLabel htmlFor="transcript_file" value="Academic Transcripts" />
                                        <input type="file" id="transcript_file" onChange={e => handleFileChange('transcript_file', e)} className="mt-2 text-xs" />
                                    </div>
                                    {data.data.transcript_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: data.data.transcript_path })}
                                            className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded hover:bg-indigo-100 transition cursor-pointer"
                                        >
                                            👁️ Preview Document
                                        </button>
                                    )}
                                </div>

                                <div className="border p-4 rounded bg-gray-50 flex items-center justify-between">
                                    <div>
                                        <InputLabel htmlFor="english_test_file" value="English Test Result (IELTS/TOEFL)" />
                                        <input type="file" id="english_test_file" onChange={e => handleFileChange('english_test_file', e)} className="mt-2 text-xs" />
                                    </div>
                                    {data.data.english_test_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'English Test Result', url: data.data.english_test_path })}
                                            className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded hover:bg-indigo-100 transition cursor-pointer"
                                        >
                                            👁️ Preview Document
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold">Review Application</h3>
                        <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><span className="font-bold">Name:</span> {data.data.first_name} {data.data.last_name}</div>
                                <div><span className="font-bold">Email:</span> {data.data.email}</div>
                                <div><span className="font-bold">Program:</span> {program.title}</div>
                                <div><span className="font-bold">University:</span> {program.university?.name}</div>
                            </div>
                            <hr />
                            <div className="space-y-2">
                                <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Previous Education & Grades</h4>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div><span className="font-semibold text-gray-600">Institution:</span> {data.data.prev_institution || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-600">Qualification:</span> {data.data.prev_qualification || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-600">Graduation Year:</span> {data.data.completion_year || 'N/A'}</div>
                                    <div>
                                        <span className="font-semibold text-gray-600">GPA / Grade / Marks:</span>{' '}
                                        <span className="font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded border border-primary-200">
                                            {data.data.gpa || 'N/A'} {data.data.max_scale && data.data.max_scale !== 'N/A' ? `(Scale: ${data.data.max_scale})` : ''}
                                        </span>
                                    </div>
                                    {data.data.academic_rank && (
                                        <div className="col-span-2"><span className="font-semibold text-gray-600">Honours / Standing:</span> {data.data.academic_rank}</div>
                                    )}
                                </div>
                            </div>
                            <hr />
                            <div>
                                <span className="font-bold">Statement:</span>
                                <p className="text-sm mt-1">{data.data.statement || 'N/A'}</p>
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
                                                className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>}
                                    </li>
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span>Academic Transcripts</span>
                                        {data.data.transcript_path ? (
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: data.data.transcript_path })}
                                                className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>}
                                    </li>
                                    <li className="flex items-center justify-between bg-white border p-3 rounded">
                                        <span>English Test Result</span>
                                        {data.data.english_test_path ? (
                                            <button
                                                type="button"
                                                onClick={() => setDocModal({ show: true, title: 'English Test Result', url: data.data.english_test_path })}
                                                className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded cursor-pointer"
                                            >
                                                👁️ Preview
                                            </button>
                                        ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded">Pending</span>}
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500">By clicking Submit, you confirm that all information is accurate.</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Apply for {program.title}</h2>}>
            <Head title={`Apply - ${program.title}`} />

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
                            <div className="bg-primary-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${(data.current_step / steps.length) * 100}%` }}></div>
                        </div>
                    </div>

                    {/* Step Content */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 mb-6">
                        {renderStep()}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between">
                        <SecondaryButton onClick={prevStep} disabled={data.current_step === 1 || processing}>
                            Previous
                        </SecondaryButton>

                        {data.current_step < steps.length ? (
                            <PrimaryButton onClick={nextStep} disabled={processing}>
                                Save & Next
                            </PrimaryButton>
                        ) : (
                            <PrimaryButton onClick={finalSubmit} disabled={processing} className="bg-green-600 hover:bg-green-700">
                                Submit Application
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
