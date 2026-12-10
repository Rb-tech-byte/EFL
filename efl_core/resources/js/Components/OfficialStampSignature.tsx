import React from 'react';
import { usePage } from '@inertiajs/react';

export interface SignatoryProcessor {
    id?: number;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    signature_url?: string | null;
    signature_path?: string | null;
    signature_title?: string | null;
}

interface OfficialStampSignatureProps {
    applicationId?: number | string;
    status?: string;
    signedBy?: string;
    officerTitle?: string;
    signatureUrl?: string | null;
    processor?: SignatoryProcessor | null;
    signedDate?: string | null;
    variant?: 'full' | 'compact' | 'stamp-only';
    className?: string;
}

export default function OfficialStampSignature({
    applicationId,
    status,
    signedBy,
    officerTitle: officerTitleProp,
    signatureUrl: signatureUrlProp,
    processor,
    signedDate,
    variant = 'full',
    className = '',
}: OfficialStampSignatureProps) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const branding = pageProps.documentBranding || {};

    const resolveAsset = (path?: string | null) => {
        if (!path) return '';
        if (/^(https?:\/\/|data:|blob:)/i.test(path)) return path;
        const normalized = path.startsWith('/') ? path : `/${path}`;
        return basePath && !normalized.startsWith(`${basePath}/`) ? `${basePath}${normalized}` : normalized;
    };

    const stampSrc = branding.official_stamp || `${basePath}/images/company-stamp.png`;

    const processorSignatureSrc = resolveAsset(processor?.signature_url || processor?.signature_path || '');
    const signatureSrc =
        resolveAsset(signatureUrlProp || '') ||
        processorSignatureSrc ||
        branding.official_signature ||
        '';

    const formattedDate = signedDate
        ? new Date(signedDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
          })
        : new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
          });

    const processorRoleLabel =
        processor?.role === 'staff'
            ? 'Counsellor'
            : processor?.role === 'admin'
              ? 'Administrator'
              : null;

    const derivedProcessorTitle = processor?.signature_title
        ? processor.signature_title
        : processor?.role === 'staff'
          ? 'Admissions Counsellor • Liberty Study Abroad'
          : processor?.role === 'admin'
            ? 'Admissions Administrator • Liberty Study Abroad'
            : '';

    const officerName =
        signedBy ||
        processor?.name ||
        branding.signatory_name ||
        'Admissions Officer';

    const officerTitle =
        officerTitleProp ||
        derivedProcessorTitle ||
        branding.signatory_title ||
        'Authorized Representative • Admissions Office';

    const officeAddress =
        branding.office_address ||
        'Liberty Study Abroad Consultancy • P.O. Box 20833, Dar-es-salaam, Tanzania • T: +255 774 059981 • E: info@libertystudyabroad.com';

    const refCode = applicationId
        ? `LSA-APP-${String(applicationId).padStart(4, '0')}`
        : 'LSA-OFFICIAL';

    const statusLabel = (status || 'verified').replace('_', ' ').toUpperCase();

    const renderSignatureGraphic = (heightClass: string) => {
        if (signatureSrc) {
            return (
                <img
                    src={signatureSrc}
                    alt={`${officerName} Signature`}
                    className={`${heightClass} w-auto max-w-[220px] object-contain mix-blend-multiply`}
                />
            );
        }

        return (
            <svg
                viewBox="0 0 260 70"
                className={`${heightClass} w-auto text-[#1034a6]`}
                fill="none"
                aria-label={`${officerName} Signature`}
            >
                <path
                    d="M12 52 C 20 14, 35 6, 39 30 C 42 46, 28 52, 50 41 C 63 34, 72 19, 79 27 C 85 34, 74 47, 92 38 C 104 31, 112 18, 119 29 C 124 37, 131 41, 145 32 C 158 24, 165 16, 170 29 C 175 40, 186 38, 199 28 C 210 20, 221 31, 238 25 C 244 23, 250 22, 255 24"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M26 58 C 92 48, 168 47, 246 50"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.78"
                />
            </svg>
        );
    };

    if (variant === 'stamp-only') {
        return (
            <div className={`inline-flex flex-col items-center select-none ${className}`}>
                <img
                    src={stampSrc}
                    alt="Liberty Study Abroad Consultancy"
                    className="w-40 sm:w-44 h-auto object-contain -rotate-3 mix-blend-multiply opacity-95 pointer-events-none"
                />
            </div>
        );
    }

    if (variant === 'compact') {
        return (
            <div
                className={`rounded-xl border border-slate-200 bg-white p-4 print:border-slate-300 ${className}`}
                style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
            >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                            {processor ? 'Processed & Signed By' : 'Authorized Signature'}
                        </p>
                        <div className="my-1 inline-block">{renderSignatureGraphic('h-11')}</div>
                        <div className="border-t border-slate-300 pt-1 text-xs font-bold text-slate-800 flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                            <span>{officerName}</span>
                            {processorRoleLabel && (
                                <span className="inline-block px-1.5 py-0.5 rounded bg-primary-50 text-primary-700 border border-primary-200 text-[9px] font-bold uppercase tracking-wider">
                                    {processorRoleLabel}
                                </span>
                            )}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                            Ref: <span className="font-mono font-semibold text-slate-700">{refCode}</span> &bull; {formattedDate} &bull;{' '}
                            <span className="font-bold text-[#006828]">{statusLabel}</span>
                        </div>
                    </div>

                    <div className="flex-shrink-0 flex flex-col items-center">
                        <img
                            src={stampSrc}
                            alt="Liberty Study Abroad Consultancy"
                            className="w-40 h-auto object-contain -rotate-3 mix-blend-multiply opacity-95"
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`bg-white border border-slate-200 rounded-2xl p-6 shadow-sm print:shadow-none print:border-slate-300 break-inside-avoid ${className}`}
            style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 mb-5">
                <div>
                    <h4 className="text-xs font-black uppercase tracking-[0.18em] text-[#006828]">
                        Admissions Office Verification
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{officeAddress}</p>
                </div>
                <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">
                        {refCode} &bull; {statusLabel}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-1.5">
                    <p className="font-bold text-[11px] uppercase tracking-wider text-slate-500">
                        {processor ? 'Processed By — Officer Signature' : 'Admissions Officer Signature'}
                    </p>

                    <div className="relative pt-1 pb-1">{renderSignatureGraphic('h-14')}</div>

                    <div className="border-t border-slate-400 w-full max-w-xs pt-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-slate-900">{officerName}</p>
                            {processorRoleLabel && (
                                <span className="inline-block px-2 py-0.5 rounded bg-primary-50 text-primary-700 border border-primary-200 text-[10px] font-bold uppercase tracking-wider">
                                    {processorRoleLabel}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-600">{officerTitle}</p>
                        <p className="text-[11px] text-slate-500 mt-1">
                            Date: <span className="font-semibold text-slate-700">{formattedDate}</span>
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-start md:items-end justify-center">
                    <p className="font-bold text-[11px] uppercase tracking-wider text-slate-500 mb-2 md:text-right">
                        Official Stamp
                    </p>
                    <div className="relative inline-flex items-center justify-center p-2">
                        <img
                            src={stampSrc}
                            alt="Official Stamp"
                            className="w-56 sm:w-64 h-auto object-contain -rotate-3 mix-blend-multiply opacity-95"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
