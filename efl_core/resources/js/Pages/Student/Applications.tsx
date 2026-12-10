import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';
import OfficialStampSignature from '@/Components/OfficialStampSignature';

export default function Applications({ applications }: any) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const [previewApp, setPreviewApp] = useState<any>(null);
    const [docModal, setDocModal] = useState<{ show: boolean; title: string; url: string | null }>({
        show: false,
        title: '',
        url: null,
    });

    const openPreview = (app: any) => {
        setPreviewApp(app);
    };

    const closePreview = () => {
        setPreviewApp(null);
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">My Applications</h2>}>
            <Head title="My Applications" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900">All Applications</h3>
                            <Link href={route('programs.index')} className="px-4 py-2 bg-primary-600 text-white text-sm font-bold rounded hover:bg-primary-700 transition">
                                New Application
                            </Link>
                        </div>

                        {applications.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">

                                <p className="text-lg">You haven't applied to any programs yet.</p>
                                <p className="text-sm mb-6">Start your journey today!</p>
                                <Link href={route('programs.index')} className="text-primary-600 hover:underline">Browse Programs</Link>
                            </div>
                        ) : (
                            <div className="bg-white border rounded-lg overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program / University</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {applications.map((app: any) => (
                                            <tr key={app.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        {app.university_logo ? (
                                                            <img className="h-10 w-10 rounded-full border mr-4 object-contain bg-white" src={app.university_logo} alt="" />
                                                        ) : (
                                                            <div className="h-10 w-10 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center mr-4 text-[10px] font-black">UNIV</div>
                                                        )}
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{app.program}</div>
                                                            <div className="text-sm text-gray-500">{app.university}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">{app.date}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                        ${app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                app.status === 'submitted' ? 'bg-primary-100 text-primary-800' :
                                                                    app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                        'bg-gray-100 text-gray-800'}`}>
                                                        {app.status_label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    <Link
                                                        href={app.program_id ? route('application.create', { program_id: app.program_id }) : route('application.edit', app.id)}
                                                        className="inline-flex items-center px-3 py-1.5 bg-primary-50 border border-primary-200 text-primary-700 hover:bg-primary-100 rounded-md text-xs font-bold transition shadow-sm"
                                                    >
                                                        Edit / Continue
                                                    </Link>
                                                    <button
                                                        onClick={() => openPreview(app)}
                                                        className="inline-flex items-center px-3 py-1.5 bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 rounded-md text-xs font-bold transition shadow-sm cursor-pointer"
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Preview Modal */}
            <Modal show={!!previewApp} onClose={closePreview}>
                <div className="p-6">
                    {previewApp && (
                        <>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 border-b-2 border-[#006828] pb-3">
                                <img
                                    src={pageProps.documentBranding?.official_letterhead || `${basePath}/images/letterhead.png`}
                                    alt="Liberty Study Abroad Consultancy Letterhead"
                                    className="h-16 w-auto object-contain"
                                />
                                <div className="text-left sm:text-right">
                                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${previewApp.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-primary-100 text-primary-800'}`}>{previewApp.status_label}</span>
                                    <p className="text-xs text-gray-500 mt-1">Ref: LSA-APP-{String(previewApp.id).padStart(4, '0')}</p>
                                </div>
                            </div>

                            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div><span className="font-semibold block text-gray-700">Program:</span> {previewApp.program}</div>
                                    <div><span className="font-semibold block text-gray-700">Submitted:</span> {previewApp.date}</div>
                                </div>

                                {previewApp.data && (
                                    <>
                                        <div className="bg-gray-50 p-4 rounded">
                                            <h3 className="font-bold text-sm mb-2 text-gray-800">Statement of Purpose</h3>
                                            <p className="text-sm text-gray-600 whitespace-pre-wrap max-h-32 overflow-y-auto">{previewApp.data.statement || "No statement."}</p>
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-sm mb-2 text-gray-800">Attached Documents</h3>
                                            <ul className="space-y-2">
                                                <li className="flex items-center justify-between bg-white border p-3 rounded-lg text-sm">
                                                   <span className="flex items-center gap-2 font-semibold text-gray-800">Passport Copy</span>
                                                    {(previewApp.data.passport_path || previewApp.data.passport_file_path) ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDocModal({ show: true, title: 'Passport Document', url: previewApp.data.passport_path || previewApp.data.passport_file_path })}
                                                            className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-md border border-primary-200 transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            Preview Document
                                                        </button>
                                                    ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded">Missing</span>}
                                                </li>

                                                <li className="flex items-center justify-between bg-white border p-3 rounded-lg text-sm">
                                                   <span className="flex items-center gap-2 font-semibold text-gray-800">Academic Transcripts</span>
                                                    {(previewApp.data.transcript_path || previewApp.data.transcript_file_path) ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDocModal({ show: true, title: 'Academic Transcripts', url: previewApp.data.transcript_path || previewApp.data.transcript_file_path })}
                                                            className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-md border border-primary-200 transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            Preview Document
                                                        </button>
                                                    ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded">Missing</span>}
                                                </li>

                                                <li className="flex items-center justify-between bg-white border p-3 rounded-lg text-sm">
                                                   <span className="flex items-center gap-2 font-semibold text-gray-800">English Test Result</span>
                                                    {(previewApp.data.english_test_path || previewApp.data.english_test_file_path) ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDocModal({ show: true, title: 'English Test Result', url: previewApp.data.english_test_path || previewApp.data.english_test_file_path })}
                                                            className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-md border border-primary-200 transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            Preview Document
                                                        </button>
                                                    ) : <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded">Missing</span>}
                                                </li>

                                                <li className="flex items-center justify-between bg-white border p-3 rounded-lg text-sm">
                                                    <span className="flex items-center gap-2 font-semibold text-gray-800">
                                                        Passport-Size Photo
                                                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Optional</span>
                                                    </span>
                                                    {previewApp.data.passport_photo_path ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDocModal({ show: true, title: 'Passport-Size Photo', url: previewApp.data.passport_photo_path })}
                                                            className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-md border border-primary-200 transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            Preview Photo
                                                        </button>
                                                    ) : <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded">Not Uploaded</span>}
                                                </li>

                                                {Array.isArray(previewApp.data.additional_documents) && previewApp.data.additional_documents.map((doc: any, idx: number) => (
                                                    <li key={doc.id || doc.path || idx} className="flex items-center justify-between bg-white border p-3 rounded-lg text-sm">
                                                        <span className="flex items-center gap-2 font-semibold text-gray-800">
                                                            {doc.label || doc.original_name || `Additional Document #${idx + 1}`}
                                                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary-50 text-primary-700">Extra</span>
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDocModal({ show: true, title: doc.label || 'Supporting Document', url: doc.path })}
                                                            className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 font-bold text-xs rounded-md border border-primary-200 transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            Preview Document
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </>
                                )}

                                <OfficialStampSignature
                                    variant="compact"
                                    applicationId={previewApp.id}
                                    status={previewApp.status}
                                    processor={previewApp.processor}
                                    signedDate={previewApp.processed_at || previewApp.date}
                                />
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold uppercase tracking-wider rounded-md transition cursor-pointer"
                                >
                                    Print
                                </button>
                                <SecondaryButton onClick={closePreview}>Close</SecondaryButton>
                            </div>
                        </>
                    )}
                </div>
            </Modal>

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
