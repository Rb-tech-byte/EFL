import React from 'react';
import { usePage } from '@inertiajs/react';

interface DocumentPreviewModalProps {
    show: boolean;
    onClose: () => void;
    title: string;
    fileUrl: string | null;
}

export default function DocumentPreviewModal({ show, onClose, title, fileUrl }: DocumentPreviewModalProps) {
    const pageProps = usePage().props as any;
    const basePath = (pageProps.basePath || '').replace(/\/$/, '');

    if (!show || !fileUrl) return null;

    const resolveUrl = (path: string) => {
        if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:') || path.startsWith('data:')) {
            return path;
        }
        const normalized = path.startsWith('/') ? path : '/' + path;
        if (basePath && !normalized.startsWith(basePath + '/')) {
            return basePath + normalized;
        }
        return normalized;
    };

    const resolvedUrl = resolveUrl(fileUrl);

    // Detect format from URL extension
    const cleanUrl = resolvedUrl.split('?')[0].toLowerCase();
    const extension = cleanUrl.split('.').pop() || '';

    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension) || fileUrl.startsWith('blob:');
    const isPdf = extension === 'pdf';
    const isOfficeDoc = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'].includes(extension);

    // Full absolute URL for Google Docs viewer fallback if relative path
    const absoluteUrl = resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://')
        ? resolvedUrl
        : window.location.origin + resolvedUrl;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/80">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/50 flex items-center justify-center text-primary-700 dark:text-primary-300 font-black text-[11px] uppercase tracking-wider">
                            {isImage ? 'IMG' : isPdf ? 'PDF' : isOfficeDoc ? 'DOC' : 'FILE'}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                {title}
                                {!fileUrl.startsWith('blob:') && extension && (
                                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                        {extension.toUpperCase()}
                                    </span>
                                )}
                            </h3>
                            <p className="text-xs text-gray-500 truncate max-w-md">{resolvedUrl.split('/').pop()}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={resolvedUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                        >
                            <span>Download</span>
                        </a>
                        <a
                            href={resolvedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-bold transition"
                        >
                            <span>Open New Tab</span>
                        </a>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-200 font-bold transition"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Modal Body / Document Render Container */}
                <div className="flex-1 overflow-auto p-4 bg-slate-950/5 dark:bg-gray-950 flex items-center justify-center min-h-[400px]">
                    {isImage ? (
                        <div className="max-w-full max-h-[75vh] flex items-center justify-center overflow-auto p-2">
                            <img
                                src={resolvedUrl}
                                alt={title}
                                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-md border border-gray-200 dark:border-gray-800"
                            />
                        </div>
                    ) : isPdf ? (
                        <iframe
                            src={resolvedUrl}
                            title={title}
                            className="w-full h-[72vh] rounded-lg border border-gray-200 dark:border-gray-800 bg-white"
                        />
                    ) : isOfficeDoc ? (
                        <iframe
                            src={`https://docs.google.com/viewer?url=${encodeURIComponent(absoluteUrl)}&embedded=true`}
                            title={title}
                            className="w-full h-[72vh] rounded-lg border border-gray-200 dark:border-gray-800 bg-white"
                        />
                    ) : (
                        /* Fallback for other file types */
                        <div className="text-center p-12 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 max-w-md shadow-lg">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-black text-xs uppercase tracking-wider">FILE</div>
                            <h4 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{title}</h4>
                            <p className="text-xs text-gray-500 mb-6">Preview is not available directly in browser for this file type.</p>
                            <a
                                href={resolvedUrl}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-lg transition"
                            >
                                Download &amp; View File
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
