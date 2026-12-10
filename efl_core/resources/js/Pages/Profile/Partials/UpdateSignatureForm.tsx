import React, { useEffect, useRef, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import OfficialStampSignature from '@/Components/OfficialStampSignature';

export default function UpdateSignatureForm({ className = '' }: { className?: string }) {
    const pageProps = usePage().props as any;
    const user = pageProps.auth?.user;
    const [mode, setMode] = useState<'upload' | 'draw'>('upload');
    const [inkColor, setInkColor] = useState<'#1034a6' | '#072614'>('#1034a6');
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [drawnPreview, setDrawnPreview] = useState<string | null>(null);
    const [hasDrawnStroke, setHasDrawnStroke] = useState(false);
    const [isDrawing, setIsDrawing] = useState(false);
    const [savedNotice, setSavedNotice] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        signature_title: string;
        signature_file: File | null;
        signature_data: string;
    }>({
        signature_title: user?.signature_title || '',
        signature_file: null,
        signature_data: '',
    });

    useEffect(() => {
        return () => {
            if (filePreview && filePreview.startsWith('blob:')) {
                URL.revokeObjectURL(filePreview);
            }
        };
    }, [filePreview]);

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.setPointerCapture(e.pointerId);
        const { x, y } = getCanvasPoint(e);
        ctx.strokeStyle = inkColor;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
        setHasDrawnStroke(true);
    };

    const continueDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { x, y } = getCanvasPoint(e);
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const endDraw = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas && hasDrawnStroke) {
            const dataUrl = canvas.toDataURL('image/png');
            setDrawnPreview(dataUrl);
            setData((prev) => ({
                ...prev,
                signature_file: null,
                signature_data: dataUrl,
            }));
        }
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
        setHasDrawnStroke(false);
        setDrawnPreview(null);
        setData('signature_data', '');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        if (filePreview && filePreview.startsWith('blob:')) {
            URL.revokeObjectURL(filePreview);
        }
        if (file) {
            setFilePreview(URL.createObjectURL(file));
            setDrawnPreview(null);
            setData((prev) => ({
                ...prev,
                signature_file: file,
                signature_data: '',
            }));
        } else {
            setFilePreview(null);
            setData('signature_file', null);
        }
    };

    const submitSignature = (e: React.FormEvent) => {
        e.preventDefault();
        setSavedNotice(false);
        post(route('profile.signature.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSavedNotice(true);
                setFilePreview(null);
                setDrawnPreview(null);
                setHasDrawnStroke(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
                clearCanvas();
                reset('signature_file', 'signature_data');
            },
        });
    };

    const removeSignature = () => {
        if (!confirm('Remove your uploaded personal signature? Applications you process will fall back to the default office signature until you upload a new one.')) {
            return;
        }
        router.delete(route('profile.signature.destroy'), {
            preserveScroll: true,
        });
    };

    const activePreviewUrl =
        (mode === 'upload' ? filePreview : drawnPreview) ||
        filePreview ||
        drawnPreview ||
        user?.signature_url ||
        null;

    const previewProcessor = {
        id: user?.id,
        name: user?.name,
        role: user?.role,
        signature_url: activePreviewUrl,
        signature_title: data.signature_title || user?.signature_title || null,
    };

    return (
        <section className={className}>
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-gray-900">
                        Official Officer Signature
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Upload or draw your personal signature. Whenever you create, review, or update a student
                        application, the system automatically records your name and stamps your signature on the
                        official application form.
                    </p>
                </div>
                <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        user?.signature_url
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-secondary-100 text-secondary-900 border border-secondary-200'
                    }`}
                >
                    {user?.signature_url ? 'Personal Signature Active' : 'No Personal Signature Yet'}
                </span>
            </header>

            <form onSubmit={submitSignature} className="mt-6 space-y-6">
                {/* Officer Designation / Title */}
                <div className="max-w-xl">
                    <InputLabel htmlFor="signature_title" value="Officer Designation / Title (Shown Under Your Name)" />
                    <TextInput
                        id="signature_title"
                        type="text"
                        value={data.signature_title}
                        onChange={(e) => setData('signature_title', e.target.value)}
                        placeholder={
                            user?.role === 'staff'
                                ? 'e.g. Senior Admissions Counsellor'
                                : 'e.g. Head of Admissions & Compliance'
                        }
                        className="mt-1 block w-full"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Leave blank to use the default role title ({user?.role === 'staff' ? 'Admissions Counsellor' : 'Admissions Administrator'}).
                    </p>
                    <InputError message={errors.signature_title} className="mt-2" />
                </div>

                {/* Mode Switcher: Upload vs Draw */}
                <div>
                    <div className="inline-flex rounded-xl bg-gray-100 p-1 border border-gray-200">
                        <button
                            type="button"
                            onClick={() => setMode('upload')}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                                mode === 'upload'
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'text-gray-700 hover:text-gray-900'
                            }`}
                        >
                            Upload Signature Image
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('draw')}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                                mode === 'draw'
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'text-gray-700 hover:text-gray-900'
                            }`}
                        >
                            Draw Signature Pad
                        </button>
                    </div>
                </div>

                {mode === 'upload' ? (
                    <div className="max-w-xl space-y-3 p-5 rounded-xl border border-dashed border-gray-300 bg-gray-50/70">
                        <InputLabel htmlFor="signature_file" value="Signature File (PNG with transparent background recommended)" />
                        <input
                            ref={fileInputRef}
                            id="signature_file"
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
                            onChange={handleFileChange}
                            className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                        />
                        <p className="text-xs text-gray-500">
                            Max 2 MB. Accepted formats: PNG, JPG, WEBP, SVG. Signatures are rendered with multiply blending so clean white-background scans also blend seamlessly onto documents.
                        </p>
                        <InputError message={errors.signature_file} className="mt-1" />
                    </div>
                ) : (
                    <div className="max-w-xl space-y-3 p-5 rounded-xl border border-gray-200 bg-gray-50/70">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-gray-700">
                                Sign inside the box below using mouse, trackpad, or touch
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setInkColor('#1034a6')}
                                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                                        inkColor === '#1034a6'
                                            ? 'bg-[#1034a6] text-white border-[#1034a6]'
                                            : 'bg-white text-gray-700 border-gray-300'
                                    }`}
                                >
                                    Blue Pen Ink
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setInkColor('#072614')}
                                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                                        inkColor === '#072614'
                                            ? 'bg-[#072614] text-white border-[#072614]'
                                            : 'bg-white text-gray-700 border-gray-300'
                                    }`}
                                >
                                    Dark Ink
                                </button>
                                <button
                                    type="button"
                                    onClick={clearCanvas}
                                    className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white text-red-700 border border-red-200 hover:bg-red-50 cursor-pointer"
                                >
                                    Clear Pad
                                </button>
                            </div>
                        </div>
                        <canvas
                            ref={canvasRef}
                            width={560}
                            height={160}
                            onPointerDown={startDraw}
                            onPointerMove={continueDraw}
                            onPointerUp={endDraw}
                            onPointerLeave={endDraw}
                            className="w-full h-40 bg-white border-2 border-dashed border-gray-300 rounded-xl touch-none cursor-crosshair shadow-inner"
                        />
                        <InputError message={errors.signature_data} className="mt-1" />
                    </div>
                )}

                {/* Live Document Signature Block Preview */}
                <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Live Preview on Application Form
                    </p>
                    <OfficialStampSignature
                        variant="compact"
                        applicationId="0042"
                        status="under_review"
                        processor={previewProcessor}
                    />
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                    <PrimaryButton disabled={processing}>
                        {processing ? 'Saving Signature...' : 'Save Signature Settings'}
                    </PrimaryButton>

                    {user?.signature_url && (
                        <SecondaryButton type="button" onClick={removeSignature} disabled={processing}>
                            Remove Signature
                        </SecondaryButton>
                    )}

                    {savedNotice && (
                        <span className="text-sm font-semibold text-primary-700">
                            Saved! Your signature is now active on applications you process.
                        </span>
                    )}
                </div>
            </form>
        </section>
    );
}

