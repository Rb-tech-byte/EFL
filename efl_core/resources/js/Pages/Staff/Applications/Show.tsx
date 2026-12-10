import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import DocumentPreviewModal from '@/Components/DocumentPreviewModal';
import OfficialStampSignature from '@/Components/OfficialStampSignature';
import {
    PrinterIcon,
    ArrowDownTrayIcon,
    ArrowLeftIcon,
    EyeIcon,
} from '@heroicons/react/24/outline';

export default function StaffApplicationShow({ application }: { application: any }) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const branding = pageProps.documentBranding || {};
    const flashSuccess = pageProps?.flash?.success;

    const appData = application.data || {};
    const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string | null }>({
        title: '',
        url: null,
    });

    const resolveAsset = (path?: string | null) => {
        if (!path) return '';
        if (/^(https?:\/\/|data:|blob:)/i.test(path)) return path;
        const normalized = path.startsWith('/') ? path : `/${path}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const letterheadSrc = branding.official_letterhead || `${basePath}/images/letterhead.png`;
    const reference = `LSA-${String(application.id).padStart(5, '0')}`;

    const coreDocs = [
        { label: 'Passport Copy', path: appData.passport_path || appData.passport_file_path || null },
        { label: 'Academic Transcripts', path: appData.transcript_path || appData.transcript_file_path || null },
        { label: 'English Test Result', path: appData.english_test_path || appData.english_test_file_path || null },
        { label: 'Passport-Size Photo', path: appData.passport_photo_path || null },
    ];

    const extraDocs: { name: string; path: string }[] = Array.isArray(appData.additional_documents)
        ? appData.additional_documents
        : [];

    const handlePrintOrSavePdf = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout header={`Application Preview — ${reference}`}>
            <Head title={`Application ${reference} — Counsellor Preview`} />

            <div className="max-w-5xl mx-auto space-y-6">
                {/* Action Bar (Hidden when printing/saving PDF) */}
                <div className="print:hidden flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <Link
                        href={route('staff.applications')}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 hover:text-[#006828] transition"
                    >
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Applications
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handlePrintOrSavePdf}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#006828] hover:bg-[#005020] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition cursor-pointer"
                        >
                            <PrinterIcon className="w-4 h-4" />
                            Print Application
                        </button>
                        <button
                            type="button"
                            onClick={handlePrintOrSavePdf}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#e09800] hover:bg-[#c98700] text-[#072614] text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition cursor-pointer"
                        >
                            <ArrowDownTrayIcon className="w-4 h-4" />
                            Save as PDF
                        </button>
                    </div>
                </div>

                {flashSuccess && (
                    <div className="print:hidden p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
                        {flashSuccess}
                    </div>
                )}

                {/* Printable Official Application Dossier */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden print:shadow-none print:border-0">
                    {/* Official Letterhead at Top */}
                    <div className="border-b-2 border-[#006828] px-8 py-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <img
                            src={letterheadSrc}
                            alt="Liberty Study Abroad Consultancy"
                            className="h-20 w-auto object-contain object-left"
                        />
                        <div className="text-left sm:text-right">
                            <div className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
                                Official Application Dossier
                            </div>
                            <div className="text-lg font-extrabold text-[#072614]">{reference}</div>
                            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#d8f8e0] text-[#005020] border border-[#006828]/20">
                                {(application.status || 'draft').replace('_', ' ')}
                            </span>
                        </div>
                    </div>

                    <div className="p-8 space-y-8">
                        {/* Applicant & Program Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-5 rounded-xl border border-gray-200 text-sm">
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Applicant Name</div>
                                    <div className="font-bold text-gray-900 mt-0.5">
                                        {application.user?.name || `${appData.first_name || ''} ${appData.last_name || ''}`.trim() || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Email Address</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {application.user?.email || appData.email || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Phone / WhatsApp</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {appData.phone || 'Not provided'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Nationality</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {appData.nationality || 'Not provided'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Program / Course</div>
                                    <div className="font-bold text-[#006828] mt-0.5">
                                        {application.program?.title || appData.custom_course || appData.course || 'Direct Application'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">University</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {application.program?.university?.name || 'Liberty Study Abroad Partner Network'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Study Level</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {application.program?.level || appData.entry_level || 'Not specified'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold uppercase text-gray-500">Preferred Intake</div>
                                    <div className="font-semibold text-gray-800 mt-0.5">
                                        {appData.intake_date || application.program?.intake_date || 'Next Available'}
                                    </div>
                                </div>
                                {application.processor && (
                                    <div className="sm:col-span-2 pt-2 border-t border-gray-200">
                                        <div className="text-[11px] font-bold uppercase text-gray-500">Processed By</div>
                                        <div className="font-bold text-gray-900 mt-0.5 flex items-center gap-2">
                                            <span>{application.processor.name}</span>
                                            <span className="px-2 py-0.5 rounded bg-primary-50 text-primary-700 border border-primary-200 text-[10px] font-bold uppercase">
                                                {application.processor.role === 'staff' ? 'Counsellor' : application.processor.role}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Optional Passport Photo */}
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 flex flex-col items-center justify-center text-center">
                                <div className="text-[11px] font-bold uppercase text-gray-500 mb-3">Passport Photo</div>
                                {appData.passport_photo_path ? (
                                    <img
                                        src={resolveAsset(appData.passport_photo_path)}
                                        alt="Applicant Passport Photo"
                                        className="w-32 h-40 object-cover rounded-lg border-2 border-[#006828]/30 shadow-sm"
                                    />
                                ) : (
                                    <div className="w-32 h-40 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-xs text-gray-400 px-3">
                                        No photo uploaded
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Statement of Purpose & Notes */}
                        {(appData.statement || application.notes) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {appData.statement && (
                                    <div className="p-5 rounded-xl border border-gray-200 bg-white">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#006828] mb-2">
                                            Personal Statement
                                        </h4>
                                        <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                                            {appData.statement}
                                        </p>
                                    </div>
                                )}
                                {application.notes && (
                                    <div className="p-5 rounded-xl border border-gray-200 bg-amber-50/40">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">
                                            Admissions Remarks
                                        </h4>
                                        <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                                            {application.notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Attached Documents */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-gray-900 border-b border-gray-200 pb-2">
                                Attached Supporting Documents
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {coreDocs.map((doc) => (
                                    <div
                                        key={doc.label}
                                        className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 bg-gray-50/70"
                                    >
                                        <div>
                                            <div className="text-xs font-bold text-gray-900">{doc.label}</div>
                                            <div className={`text-[11px] font-semibold mt-0.5 ${doc.path ? 'text-emerald-700' : 'text-gray-400'}`}>
                                                {doc.path ? 'Attached' : 'Not Provided'}
                                            </div>
                                        </div>
                                        {doc.path && (
                                            <div className="flex items-center gap-2 print:hidden">
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewDoc({ title: doc.label, url: doc.path })}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-300 hover:border-[#006828] text-xs font-semibold text-gray-700 cursor-pointer"
                                                >
                                                    <EyeIcon className="w-3.5 h-3.5" /> Preview
                                                </button>
                                                <a
                                                    href={resolveAsset(doc.path)}
                                                    download
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#006828] text-white text-xs font-semibold hover:bg-[#005020]"
                                                >
                                                    <ArrowDownTrayIcon className="w-3.5 h-3.5" /> Save
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {extraDocs.map((doc, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 bg-gray-50/70"
                                    >
                                        <div className="min-w-0 pr-2">
                                            <div className="text-xs font-bold text-gray-900 truncate">{doc.name}</div>
                                            <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                                                Additional Attachment
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 print:hidden shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewDoc({ title: doc.name, url: doc.path })}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-300 hover:border-[#006828] text-xs font-semibold text-gray-700 cursor-pointer"
                                            >
                                                <EyeIcon className="w-3.5 h-3.5" /> Preview
                                            </button>
                                            <a
                                                href={resolveAsset(doc.path)}
                                                download
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#006828] text-white text-xs font-semibold hover:bg-[#005020]"
                                            >
                                                <ArrowDownTrayIcon className="w-3.5 h-3.5" /> Save
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Official Stamp & Signature at Bottom */}
                        <OfficialStampSignature
                            applicationId={application.id}
                            status={application.status}
                            processor={application.processor}
                            signedDate={application.processed_at || application.submitted_at || application.updated_at || application.created_at}
                            variant="full"
                        />
                    </div>
                </div>
            </div>

            <DocumentPreviewModal
                show={Boolean(previewDoc.url)}
                onClose={() => setPreviewDoc({ title: '', url: null })}
                title={previewDoc.title}
                fileUrl={previewDoc.url}
            />
        </AuthenticatedLayout>
    );
}

