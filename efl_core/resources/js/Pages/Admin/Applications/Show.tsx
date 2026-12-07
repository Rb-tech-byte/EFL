import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import ApplicationLogo from '@/Components/ApplicationLogo';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';

export default function Show({ application }: any) {
    const { data, setData, put, processing } = useForm({
        status: application.status,
        notes: application.notes || '',
    });

    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });

    const updateStatus = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('admin.applications.update', application.id));
    };

    const handlePrint = () => {
        window.print();
    };

    const appData = application.data || {};

    const renderAttachment = (title: string, path: string | null, icon: string) => {
        if (!path) {
            return (
                <div className="p-4 border border-dashed rounded-xl text-center bg-amber-50/50">
                    <div className="text-2xl mb-1">⚠️</div>
                    <div className="text-xs font-semibold text-amber-700">{title} Missing</div>
                </div>
            );
        }

        const cleanUrl = path.split('?')[0].toLowerCase();
        const ext = cleanUrl.split('.').pop() || '';
        const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);

        return (
            <div className="p-4 border rounded-xl bg-gray-50/50 space-y-2 print-document-item border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">{icon}</span>
                        <div>
                            <div className="text-sm font-bold text-gray-900">{title}</div>
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                                {ext.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDocModal({ show: true, title, url: path })}
                        className="no-print px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-200 transition cursor-pointer flex items-center gap-1"
                    >
                        👁️ Preview Document
                    </button>
                </div>

                {/* Render file preview & printable content */}
                {isImage ? (
                    <div className="pt-2">
                        <img
                            src={path}
                            alt={title}
                            className="print-document-img max-h-56 max-w-full rounded-lg border border-gray-300 object-contain bg-white shadow-sm"
                        />
                    </div>
                ) : (
                    <div className="pt-2 border-t border-gray-200 text-xs text-gray-700">
                        <p className="font-semibold text-indigo-900">Attached File Path:</p>
                        <p className="font-mono text-[11px] text-gray-600 break-all bg-white p-2 rounded border border-gray-200 mt-1">{path}</p>
                    </div>
                )}
            </div>
        );
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex justify-between items-center">
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">Application Details</h2>
                <div className="flex items-center gap-3">
                    <Link href={route('admin.applications.edit', application.id)} className="no-print bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 transition">
                        ✏️ Edit / Feed Missing Details
                    </Link>
                    <button onClick={handlePrint} className="no-print bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-700">
                        🖨️ Print Application
                    </button>
                </div>
            </div>
        }>
            <Head title={`Application #${application.id}`} />

            {/* Print Stylesheet for High Quality Branded Printing */}
            <style>{`
                @media print {
                    nav, header, aside, .no-print { display: none !important; }
                    body { background: white !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color: #0f172a !important; font-family: 'Inter', system-ui, -apple-system, sans-serif !important; }
                    .max-w-7xl { max-width: none !important; width: 100% !important; padding: 0 !important; margin: 0 !important; }
                    .bg-white { box-shadow: none !important; border: 1px solid #cbd5e1 !important; break-inside: avoid; page-break-inside: avoid; border-radius: 12px !important; }
                    .py-12 { padding: 0 !important; }
                    .grid { display: block !important; }
                    .grid > * { margin-bottom: 1rem !important; }
                    .print-document-item { break-inside: avoid; page-break-inside: avoid; display: block !important; border: 1px solid #cbd5e1 !important; margin-bottom: 1rem !important; padding: 12px !important; border-radius: 8px !important; }
                    .print-document-img { max-width: 100% !important; max-height: 450px !important; display: block !important; margin-top: 8px !important; border: 1px solid #94a3b8 !important; border-radius: 6px !important; }
                    .print-header-banner { display: flex !important; }
                    .print-signature-block { display: block !important; }
                }

                @media screen {
                    .print-header-banner { display: none; }
                    .print-signature-block { display: none; }
                }
            `}</style>

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Official Branded Print Banner (Appears on Print Output) */}
                    <div className="print-header-banner flex justify-between items-center pb-4 mb-2 border-b-2 border-[#003da5] bg-white p-6 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-4">
                            <ApplicationLogo className="w-14 h-14" />
                            <div>
                                <h1 className="text-2xl font-black tracking-tight text-[#003da5]">LIBERTY STUDY ABROAD</h1>
                                <p className="text-xs font-bold text-red-600 uppercase tracking-widest">Official Student Application File</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="inline-block px-4 py-1.5 rounded-lg bg-red-600 text-white font-black text-xs uppercase tracking-widest mb-1 shadow-sm">
                                {application.status?.replace('_', ' ')}
                            </div>
                            <p className="text-xs text-gray-500 font-semibold">Ref ID: #{application.id}</p>
                            <p className="text-[11px] text-gray-400">Date: {application.submitted_at ? new Date(application.submitted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Header Card: Status & Actions (Screen View) */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 no-print">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold">Application #{application.id}</h3>
                                <p className="text-sm text-gray-500">Submitted: {application.submitted_at ? new Date(application.submitted_at).toLocaleString() : 'Draft'}</p>
                            </div>
                            <form onSubmit={updateStatus} className="flex items-end gap-4">
                                <div>
                                    <InputLabel htmlFor="status" value="Status" />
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
                                </div>
                                <PrimaryButton disabled={processing}>Update Status</PrimaryButton>
                            </form>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Column 1: Applicant & Program Info */}
                        <div className="md:col-span-1 space-y-6">
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-[#003da5]">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-[#003da5] border-b pb-2 mb-4">Applicant Profile</h4>
                                <div className="space-y-2 text-sm">
                                    <p><span className="font-semibold text-gray-700">Full Name:</span> {appData.first_name || appData.last_name ? `${appData.first_name || ''} ${appData.last_name || ''}` : application.user?.name}</p>
                                    <p><span className="font-semibold text-gray-700">User Account:</span> {application.user?.name}</p>
                                    <p><span className="font-semibold text-gray-700">Email:</span> {appData.email || application.user?.email}</p>
                                    <p><span className="font-semibold text-gray-700">Phone:</span> {appData.phone ? `${appData.dial_code || ''} ${appData.phone}` : 'N/A'}</p>
                                    <p><span className="font-semibold text-gray-700">DOB:</span> {appData.dob || 'N/A'}</p>
                                    <p><span className="font-semibold text-gray-700">Gender:</span> {appData.gender || 'N/A'}</p>
                                    <p><span className="font-semibold text-gray-700">Passport / IC:</span> {appData.passport_no || 'N/A'}</p>
                                    <p><span className="font-semibold text-gray-700">Nationality:</span> {appData.nationality || 'N/A'}</p>
                                    <p><span className="font-semibold text-gray-700">Residence:</span> {appData.country_of_residence || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-red-600">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-red-600 border-b pb-2 mb-4">Program & University</h4>
                                <div className="space-y-2 text-sm">
                                    <p><span className="font-semibold text-gray-700">Program:</span> {application.program?.title ?? (appData.course ?? appData.entry_level ?? 'Quick Application')}</p>
                                    <p><span className="font-semibold text-gray-700">University:</span> {application.program?.university?.name ?? (appData.country_of_residence ? 'LSA Direct (' + appData.country_of_residence + ')' : 'Direct Application')}</p>
                                    {application.program?.level && <p><span className="font-semibold text-gray-700">Level:</span> {application.program.level}</p>}
                                    {appData.entry_level && <p><span className="font-semibold text-gray-700">Entry Level:</span> {appData.entry_level}</p>}
                                    {appData.intake_date && <p><span className="font-semibold text-gray-700">Intake Date:</span> {appData.intake_date}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Column 2: Application Data & Attachments */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-indigo-600">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-indigo-700 border-b pb-2 mb-4">Academic History</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div><span className="font-semibold text-gray-700">Institution:</span> {appData.prev_institution || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-700">Qualification:</span> {appData.prev_qualification || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-700">Completion Year:</span> {appData.completion_year || 'N/A'}</div>
                                    <div>
                                        <span className="font-semibold text-gray-700">GPA / Grade / Marks:</span>{' '}
                                        <span className="font-bold text-indigo-900 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-200">
                                            {appData.gpa || 'N/A'} {appData.max_scale && appData.max_scale !== 'N/A' ? `(Scale: ${appData.max_scale})` : ''}
                                        </span>
                                    </div>
                                    {appData.grading_system && (
                                        <div><span className="font-semibold text-gray-700">Grading Scale:</span> <span className="uppercase text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">{appData.grading_system.replace('_', ' ')}</span></div>
                                    )}
                                    {appData.academic_rank && (
                                        <div><span className="font-semibold text-gray-700">Academic Standing:</span> {appData.academic_rank}</div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2 mb-4">Statement of Purpose</h4>
                                <div className="p-4 bg-blue-50/40 rounded-r-xl border-l-4 border-[#003da5]">
                                    <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{appData.statement || 'No statement provided.'}</p>
                                </div>
                            </div>

                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2 mb-4">Attached Documents</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {renderAttachment('Passport Copy', appData.passport_path || appData.passport_file_path, '🛂')}
                                    {renderAttachment('Academic Transcripts', appData.transcript_path || appData.transcript_file_path, '📜')}
                                    {renderAttachment('English Test Result', appData.english_test_path || appData.english_test_file_path, '🗣️')}
                                </div>
                            </div>

                            {/* Admin Notes */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2 mb-4">Admin Notes & Remarks</h4>
                                <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    {application.notes || 'No internal admin notes recorded.'}
                                </div>
                            </div>

                            {/* Printable Signature & Verification Block */}
                            <div className="print-signature-block pt-8 mt-8 border-t border-gray-300">
                                <div className="grid grid-cols-2 gap-12 text-sm">
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-8">Admissions Officer Signature</p>
                                        <div className="border-b border-gray-400 w-4/5"></div>
                                        <p className="text-xs text-gray-600 mt-1">Authorized Representative</p>
                                    </div>
                                    <div>
                                        <p className="font-bold text-xs uppercase tracking-wider text-gray-500 mb-8">Official Verification Seal</p>
                                        <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center p-2">
                                            LSA SEAL STAMP
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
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
