import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';
import OfficialStampSignature from '@/Components/OfficialStampSignature';

export default function Show({ application }: any) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const resolveAssetUrl = (path?: string | null) => {
        if (!path) return '';
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        const normalized = path.startsWith('/') ? path : '/' + path;
        return basePath && !normalized.startsWith(basePath + '/') ? basePath + normalized : normalized;
    };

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

    // Auto-open print dialog when opened via ?print=1 from /admin/applications
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('print') === '1') {
            const timer = setTimeout(() => {
                window.print();
            }, 450);
            return () => clearTimeout(timer);
        }
    }, []);

    const appData = application.data || {};
    const additionalDocuments: any[] = Array.isArray(appData.additional_documents) ? appData.additional_documents : [];

    const renderAttachment = (title: string, path: string | null, icon: string, isOptional = false) => {
        if (!path) {
            return (
                <div className={`p-4 border border-dashed rounded-xl text-center ${isOptional ? 'bg-gray-50 border-gray-200' : 'bg-amber-50/50'}`}>
                    <div className={`text-xs font-semibold ${isOptional ? 'text-gray-500' : 'text-amber-700'}`}>
                        {title} {isOptional ? '(Optional — Not Provided)' : 'Missing'}
                    </div>
                </div>
            );
        }

        const resolvedUrl = resolveAssetUrl(path);
        const cleanUrl = resolvedUrl.split('?')[0].toLowerCase();
        const ext = cleanUrl.split('.').pop() || '';
        const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);

        return (
            <div className="p-4 border rounded-xl bg-gray-50/50 space-y-2 print-document-item border-gray-200">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-black px-2 py-1 rounded bg-primary-100 text-primary-800">{icon}</span>
                        <div className="min-w-0">
                            <div className="text-sm font-bold text-gray-900 truncate">{title}</div>
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                                {ext.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDocModal({ show: true, title, url: path })}
                        className="no-print px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-lg border border-primary-200 transition cursor-pointer flex items-center gap-1 flex-shrink-0"
                    >
                        Preview
                    </button>
                </div>

                {/* Render file preview & printable content */}
                {isImage ? (
                    <div className="pt-2">
                        <img
                            src={resolvedUrl}
                            alt={title}
                            className="print-document-img max-h-56 max-w-full rounded-lg border border-gray-300 object-contain bg-white shadow-sm"
                        />
                    </div>
                ) : (
                    <div className="pt-2 border-t border-gray-200 text-xs text-gray-700">
                        <p className="font-semibold text-primary-900">Attached File:</p>
                        <p className="font-mono text-[11px] text-gray-600 break-all bg-white p-2 rounded border border-gray-200 mt-1">{path.split('/').pop()}</p>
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
                    <Link href={route('admin.applications.edit', application.id)} className="no-print bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary-700 transition">
                        Edit / Feed Missing Details
                    </Link>
                    <button onClick={handlePrint} className="no-print bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-700">
                        Print Application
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
                    .print-header-banner { display: flex; }
                    .print-signature-block { display: block; }
                }
            `}</style>

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Official Company Letterhead (Top of Application Form — Screen & Print) */}
                    <div className="print-header-banner flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 mb-2 border-b-2 border-[#006828] bg-white p-6 rounded-2xl shadow-sm">
                        <div className="flex items-center">
                            <img
                                src={pageProps.documentBranding?.official_letterhead || `${basePath}/images/letterhead.png`}
                                alt="Liberty Study Abroad Consultancy Letterhead"
                                className="h-24 sm:h-28 w-auto max-w-full object-contain"
                            />
                        </div>
                        <div className="text-left sm:text-right flex-shrink-0">
                            <div className="inline-block px-3.5 py-1.5 rounded-lg bg-[#006828] text-white font-black text-xs uppercase tracking-widest shadow-sm mb-1.5">
                                {(data.status || application.status)?.replace('_', ' ')}
                            </div>
                            <p className="text-xs font-bold text-gray-700">
                                Ref: <span className="font-mono">LSA-APP-{String(application.id).padStart(4, '0')}</span>
                            </p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                                Date: {application.submitted_at ? new Date(application.submitted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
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
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-[#006828]">
                                <div className="flex items-start justify-between gap-3 border-b pb-2 mb-4">
                                    <h4 className="font-bold text-sm uppercase tracking-wider text-[#006828]">Applicant Profile</h4>
                                    {appData.passport_photo_path && (
                                        <button
                                            type="button"
                                            onClick={() => setDocModal({ show: true, title: 'Passport-Size Photo', url: appData.passport_photo_path })}
                                            className="cursor-pointer flex-shrink-0"
                                            title="Click to preview passport-size photo"
                                        >
                                            <img
                                                src={resolveAssetUrl(appData.passport_photo_path)}
                                                alt="Applicant Passport Photo"
                                                className="w-16 h-20 object-cover rounded-lg border-2 border-[#006828]/40 shadow-sm"
                                            />
                                        </button>
                                    )}
                                </div>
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
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-primary-600">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-primary-700 border-b pb-2 mb-4">Academic History</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div><span className="font-semibold text-gray-700">Institution:</span> {appData.prev_institution || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-700">Qualification:</span> {appData.prev_qualification || 'N/A'}</div>
                                    <div><span className="font-semibold text-gray-700">Completion Year:</span> {appData.completion_year || 'N/A'}</div>
                                    <div>
                                        <span className="font-semibold text-gray-700">GPA / Grade / Marks:</span>{' '}
                                        <span className="font-bold text-primary-900 bg-primary-50 px-2.5 py-0.5 rounded border border-primary-200">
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
                                <div className="p-4 bg-primary-50/40 rounded-r-xl border-l-4 border-[#006828]">
                                    <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{appData.statement || 'No statement provided.'}</p>
                                </div>
                            </div>

                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 space-y-5 relative">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2">Attached Documents</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {renderAttachment('Passport Copy', appData.passport_path || appData.passport_file_path, 'ID')}
                                    {renderAttachment('Academic Transcripts', appData.transcript_path || appData.transcript_file_path, 'TR')}
                                    {renderAttachment('English Test Result', appData.english_test_path || appData.english_test_file_path, 'EN')}
                                    {renderAttachment('Passport-Size Photo', appData.passport_photo_path || null, 'PH', true)}
                                </div>

                                {additionalDocuments.length > 0 && (
                                    <div className="pt-4 border-t border-gray-200 space-y-3">
                                        <h5 className="font-bold text-xs uppercase tracking-wider text-primary-700">
                                            Additional Supporting Attachments ({additionalDocuments.length})
                                        </h5>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {additionalDocuments.map((doc: any, idx: number) => (
                                                <div key={doc.id || doc.path || idx}>
                                                    {renderAttachment(
                                                        doc.label || doc.original_name || `Supporting Document #${idx + 1}`,
                                                        doc.path || null,
                                                        `#${idx + 1}`
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Admin Notes */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2 mb-4">Admin Notes & Remarks</h4>
                                <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    {application.notes || 'No internal admin notes recorded.'}
                                </div>
                            </div>

                            {/* Processing Accountability & Audit Trail */}
                            {(application.processor || (Array.isArray(appData.processing_history) && appData.processing_history.length > 0)) && (
                                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                                    <h4 className="font-bold text-sm uppercase tracking-wider text-gray-800 border-b pb-2 mb-4">
                                        Processing Accountability &amp; Audit Trail
                                    </h4>
                                    {application.processor && (
                                        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-primary-50/70 border border-primary-200 mb-4">
                                            <div>
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-primary-700">
                                                    Last Processed By
                                                </div>
                                                <div className="text-sm font-bold text-gray-900 mt-0.5 flex items-center gap-2">
                                                    <span>{application.processor.name}</span>
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white text-primary-800 border border-primary-200">
                                                        {application.processor.role === 'staff' ? 'Counsellor' : application.processor.role}
                                                    </span>
                                                </div>
                                                {application.processor.email && (
                                                    <div className="text-xs text-gray-600">{application.processor.email}</div>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                                    Signature Status
                                                </div>
                                                <span className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${application.processor.signature_url ? 'bg-emerald-100 text-emerald-800' : 'bg-secondary-100 text-secondary-900'}`}>
                                                    {application.processor.signature_url ? 'Personal Signature Applied' : 'Default Office Signature'}
                                                </span>
                                                {application.processed_at && (
                                                    <div className="text-[11px] text-gray-500 mt-1">
                                                        {new Date(application.processed_at).toLocaleString()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {Array.isArray(appData.processing_history) && appData.processing_history.length > 0 && (
                                        <div className="space-y-2 no-print">
                                            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                                Activity History
                                            </div>
                                            <ul className="divide-y divide-gray-100 border border-gray-200 rounded-xl bg-gray-50/60">
                                                {[...appData.processing_history].reverse().map((entry: any, idx: number) => (
                                                    <li key={idx} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                                                        <div>
                                                            <span className="font-bold text-gray-900">{entry.name}</span>{' '}
                                                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary-100 text-primary-800">
                                                                {entry.role_label || (entry.role === 'staff' ? 'Counsellor' : entry.role)}
                                                            </span>
                                                            <span className="text-gray-600"> — {entry.action}</span>
                                                        </div>
                                                        <span className="text-[11px] text-gray-500 font-mono">
                                                            {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : ''}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Official Stamp & Signature at the Bottom of the Application Form (Full Width — Screen & Print) */}
                    <div className="print-signature-block">
                        <OfficialStampSignature
                            variant="full"
                            applicationId={application.id}
                            status={data.status || application.status}
                            processor={application.processor}
                            signedDate={application.processed_at || application.updated_at || application.submitted_at}
                        />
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
