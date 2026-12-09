import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

interface BrandingData {
    official_letterhead: string;
    official_stamp: string;
    official_signature: string;
    signatory_name: string;
    signatory_title: string;
    office_address: string;
}

export default function DocumentsSettings({
    branding,
    defaults,
}: {
    branding: BrandingData;
    defaults: BrandingData;
}) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');
    const flash = pageProps.flash || {};

    const resolvePreviewUrl = (url?: string | null) => {
        if (!url) return '';
        if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) return url;
        const normalized = url.startsWith('/') ? url : '/' + url;
        return basePath && !normalized.startsWith(basePath + '/') ? basePath + normalized : normalized;
    };

    const [letterheadPreview, setLetterheadPreview] = useState<string | null>(null);
    const [stampPreview, setStampPreview] = useState<string | null>(null);
    const [signaturePreview, setSignaturePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors } = useForm({
        official_letterhead: branding.official_letterhead || defaults.official_letterhead,
        official_letterhead_file: null as File | null,
        reset_letterhead: false,

        official_stamp: branding.official_stamp || defaults.official_stamp,
        official_stamp_file: null as File | null,
        reset_stamp: false,

        official_signature: branding.official_signature || '',
        official_signature_file: null as File | null,
        clear_signature: false,

        signatory_name: branding.signatory_name || defaults.signatory_name,
        signatory_title: branding.signatory_title || defaults.signatory_title,
        office_address: branding.office_address || defaults.office_address,
    });

    // Sync saved values back when server responds
    useEffect(() => {
        setData((prev) => ({
            ...prev,
            official_letterhead: branding.official_letterhead || defaults.official_letterhead,
            official_letterhead_file: null,
            reset_letterhead: false,
            official_stamp: branding.official_stamp || defaults.official_stamp,
            official_stamp_file: null,
            reset_stamp: false,
            official_signature: branding.official_signature || '',
            official_signature_file: null,
            clear_signature: false,
            signatory_name: branding.signatory_name || defaults.signatory_name,
            signatory_title: branding.signatory_title || defaults.signatory_title,
            office_address: branding.office_address || defaults.office_address,
        }));
        setLetterheadPreview(null);
        setStampPreview(null);
        setSignaturePreview(null);
    }, [branding]);

    const handleFileSelect = (
        field: 'official_letterhead_file' | 'official_stamp_file' | 'official_signature_file',
        file: File | null
    ) => {
        const previewUrl = file ? URL.createObjectURL(file) : null;
        if (field === 'official_letterhead_file') {
            setLetterheadPreview(previewUrl);
            setData((prev) => ({ ...prev, official_letterhead_file: file, reset_letterhead: false }));
        } else if (field === 'official_stamp_file') {
            setStampPreview(previewUrl);
            setData((prev) => ({ ...prev, official_stamp_file: file, reset_stamp: false }));
        } else {
            setSignaturePreview(previewUrl);
            setData((prev) => ({ ...prev, official_signature_file: file, clear_signature: false }));
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.documents.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const activeLetterhead = data.reset_letterhead
        ? resolvePreviewUrl(defaults.official_letterhead)
        : letterheadPreview || resolvePreviewUrl(data.official_letterhead);

    const activeStamp = data.reset_stamp
        ? resolvePreviewUrl(defaults.official_stamp)
        : stampPreview || resolvePreviewUrl(data.official_stamp);

    const activeSignature = data.clear_signature
        ? ''
        : signaturePreview || resolvePreviewUrl(data.official_signature);

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Official Letterhead, Stamp &amp; Signature
                </h2>
            }
        >
            <Head title="Official Letterhead, Stamp & Signature" />

            <div className="py-10">
                <div className="max-w-5xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {flash.success && (
                        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-semibold">
                            {flash.success}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-6">
                        {/* 1. Official Letterhead */}
                        <div className="bg-white shadow-sm sm:rounded-xl p-6 border border-gray-200 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">1. Official Letterhead (Top of Application Form)</h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Displayed at the top of printed and reviewed application documents. Recommended: wide PNG/WEBP with transparent or white background (max 5 MB).
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setLetterheadPreview(null);
                                        setData((prev) => ({
                                            ...prev,
                                            official_letterhead: defaults.official_letterhead,
                                            official_letterhead_file: null,
                                            reset_letterhead: true,
                                        }));
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
                                >
                                    Reset to Default
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <InputLabel htmlFor="official_letterhead_file" value="Upload Letterhead Image" />
                                    <input
                                        id="official_letterhead_file"
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.webp,.svg"
                                        onChange={(e) => handleFileSelect('official_letterhead_file', e.target.files?.[0] || null)}
                                        className="mt-2 block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                    <InputError message={errors.official_letterhead_file} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="official_letterhead" value="Or Letterhead Path / URL" />
                                    <TextInput
                                        id="official_letterhead"
                                        value={data.official_letterhead}
                                        onChange={(e) =>
                                            setData((prev) => ({
                                                ...prev,
                                                official_letterhead: e.target.value,
                                                reset_letterhead: false,
                                            }))
                                        }
                                        className="mt-1 block w-full text-sm"
                                        placeholder="/images/letterhead.png"
                                    />
                                    <InputError message={errors.official_letterhead} className="mt-2" />
                                </div>
                            </div>

                            {activeLetterhead && (
                                <div className="pt-2">
                                    <p className="text-xs font-semibold text-gray-500 mb-2">Current Letterhead Preview:</p>
                                    <div className="p-4 rounded-xl border border-gray-200 bg-white inline-block">
                                        <img
                                            src={activeLetterhead}
                                            alt="Official Letterhead Preview"
                                            className="h-24 w-auto max-w-full object-contain"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Official Company Stamp */}
                        <div className="bg-white shadow-sm sm:rounded-xl p-6 border border-gray-200 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">2. Official Company Stamp (Bottom of Application Form)</h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Displayed on the bottom verification block of application documents. Recommended: transparent PNG (max 5 MB).
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStampPreview(null);
                                        setData((prev) => ({
                                            ...prev,
                                            official_stamp: defaults.official_stamp,
                                            official_stamp_file: null,
                                            reset_stamp: true,
                                        }));
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer"
                                >
                                    Reset to Default
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <InputLabel htmlFor="official_stamp_file" value="Upload Stamp Image" />
                                    <input
                                        id="official_stamp_file"
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.webp,.svg"
                                        onChange={(e) => handleFileSelect('official_stamp_file', e.target.files?.[0] || null)}
                                        className="mt-2 block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                    <InputError message={errors.official_stamp_file} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="official_stamp" value="Or Stamp Path / URL" />
                                    <TextInput
                                        id="official_stamp"
                                        value={data.official_stamp}
                                        onChange={(e) =>
                                            setData((prev) => ({
                                                ...prev,
                                                official_stamp: e.target.value,
                                                reset_stamp: false,
                                            }))
                                        }
                                        className="mt-1 block w-full text-sm"
                                        placeholder="/images/company-stamp.png"
                                    />
                                    <InputError message={errors.official_stamp} className="mt-2" />
                                </div>
                            </div>

                            {activeStamp && (
                                <div className="pt-2">
                                    <p className="text-xs font-semibold text-gray-500 mb-2">Current Stamp Preview:</p>
                                    <div className="p-4 rounded-xl border border-gray-200 bg-white inline-block">
                                        <img
                                            src={activeStamp}
                                            alt="Official Company Stamp Preview"
                                            className="w-52 h-auto object-contain -rotate-3 mix-blend-multiply"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Official Signature & Signatory Details */}
                        <div className="bg-white shadow-sm sm:rounded-xl p-6 border border-gray-200 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">3. Official Signature &amp; Signatory Details</h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Upload a custom scanned signature (transparent PNG recommended) or leave empty to use the built-in signature.
                                    </p>
                                </div>
                                {activeSignature && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSignaturePreview(null);
                                            setData((prev) => ({
                                                ...prev,
                                                official_signature: '',
                                                official_signature_file: null,
                                                clear_signature: true,
                                            }));
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                                    >
                                        Use Built-In Signature
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <InputLabel htmlFor="official_signature_file" value="Upload Custom Signature Image (Optional)" />
                                    <input
                                        id="official_signature_file"
                                        type="file"
                                        accept=".png,.jpg,.jpeg,.webp,.svg"
                                        onChange={(e) => handleFileSelect('official_signature_file', e.target.files?.[0] || null)}
                                        className="mt-2 block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                    />
                                    <InputError message={errors.official_signature_file} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="official_signature" value="Or Signature Image URL (Optional)" />
                                    <TextInput
                                        id="official_signature"
                                        value={data.official_signature}
                                        onChange={(e) =>
                                            setData((prev) => ({
                                                ...prev,
                                                official_signature: e.target.value,
                                                clear_signature: false,
                                            }))
                                        }
                                        className="mt-1 block w-full text-sm"
                                        placeholder="Leave blank for built-in signature"
                                    />
                                    <InputError message={errors.official_signature} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="signatory_name" value="Signatory Name" />
                                    <TextInput
                                        id="signatory_name"
                                        value={data.signatory_name}
                                        onChange={(e) => setData('signatory_name', e.target.value)}
                                        className="mt-1 block w-full text-sm"
                                        placeholder="e.g. Admissions Officer"
                                    />
                                    <InputError message={errors.signatory_name} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="signatory_title" value="Signatory Title" />
                                    <TextInput
                                        id="signatory_title"
                                        value={data.signatory_title}
                                        onChange={(e) => setData('signatory_title', e.target.value)}
                                        className="mt-1 block w-full text-sm"
                                        placeholder="Authorized Representative • Admissions Office"
                                    />
                                    <InputError message={errors.signatory_title} className="mt-2" />
                                </div>

                                <div className="md:col-span-2">
                                    <InputLabel htmlFor="office_address" value="Office Footer / Contact Line" />
                                    <TextInput
                                        id="office_address"
                                        value={data.office_address}
                                        onChange={(e) => setData('office_address', e.target.value)}
                                        className="mt-1 block w-full text-sm"
                                        placeholder="Liberty Study Abroad Consultancy • P.O. Box 20833, Dar-es-salaam, Tanzania • T: +255 774 059981 • E: info@libertystudyabroad.com"
                                    />
                                    <InputError message={errors.office_address} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* Live Preview of Document Top & Bottom */}
                        <div className="bg-white shadow-sm sm:rounded-xl p-6 border border-gray-200 space-y-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Live Application Print Preview</h3>

                            <div className="rounded-2xl border border-slate-300 bg-white p-6 space-y-6">
                                {/* Top Letterhead Preview */}
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b-2 border-[#006828]">
                                    {activeLetterhead && (
                                        <img
                                            src={activeLetterhead}
                                            alt="Letterhead Preview"
                                            className="h-20 w-auto object-contain"
                                        />
                                    )}
                                    <div className="text-left sm:text-right">
                                        <span className="inline-block px-3 py-1 rounded-md bg-[#006828] text-white font-bold text-xs uppercase tracking-wider">
                                            SUBMITTED
                                        </span>
                                        <p className="text-xs font-mono text-gray-600 mt-1">Ref: LSA-APP-0017</p>
                                    </div>
                                </div>

                                <div className="py-4 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg">
                                    Applicant details, academic history, statement of purpose, and attached documents appear here
                                </div>

                                {/* Bottom Stamp & Signature Preview */}
                                <div className="border-t border-slate-200 pt-5">
                                    <p className="text-[11px] text-slate-500 mb-4">{data.office_address}</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                                        <div>
                                            <p className="font-bold text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                                                Admissions Officer Signature
                                            </p>
                                            {activeSignature ? (
                                                <img
                                                    src={activeSignature}
                                                    alt="Signature Preview"
                                                    className="h-14 w-auto object-contain mix-blend-multiply my-1"
                                                />
                                            ) : (
                                                <svg viewBox="0 0 260 70" className="h-14 w-auto text-[#1034a6] my-1" fill="none">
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
                                            )}
                                            <div className="border-t border-slate-400 max-w-xs pt-1.5">
                                                <p className="text-sm font-bold text-slate-900">{data.signatory_name}</p>
                                                <p className="text-xs text-slate-600">{data.signatory_title}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-start md:items-end">
                                            <p className="font-bold text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                                                Official Stamp
                                            </p>
                                            {activeStamp && (
                                                <img
                                                    src={activeStamp}
                                                    alt="Stamp Preview"
                                                    className="w-52 h-auto object-contain -rotate-3 mix-blend-multiply"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <PrimaryButton disabled={processing} className="px-6 py-3">
                                {processing ? 'Saving...' : 'Save Official Letterhead, Stamp & Signature'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

