import React, { useEffect, useState } from 'react';

interface SafeImageProps {
    src?: string | null;
    alt: string;
    label?: string;
    variant?: 'university-logo' | 'university-hero' | 'story' | 'generic';
    className?: string;
    fallbackClassName?: string;
}

function isInvalidImageUrl(url?: string | null): boolean {
    if (!url) return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    // Reject YouTube/Vimeo watch links accidentally stored in image columns
    if (/(?:youtube\.com|youtu\.be|vimeo\.com)/i.test(trimmed)) return true;
    return false;
}

function getInitials(text: string): string {
    const words = (text || 'LSA')
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (words.length === 0) return 'LSA';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
}

export default function SafeImage({
    src,
    alt,
    label,
    variant = 'generic',
    className = '',
    fallbackClassName,
}: SafeImageProps) {
    const [failed, setFailed] = useState<boolean>(() => isInvalidImageUrl(src));

    useEffect(() => {
        setFailed(isInvalidImageUrl(src));
    }, [src]);

    if (!failed && src) {
        return (
            <img
                src={src}
                alt={alt}
                className={className}
                onError={() => setFailed(true)}
                loading="lazy"
            />
        );
    }

    const displayLabel = label || alt || 'Liberty Study Abroad';
    const initials = getInitials(displayLabel);
    const wrapperClass = fallbackClassName || className;

    if (variant === 'university-logo') {
        return (
            <div
                className={`inline-flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#006828] to-[#072614] text-white select-none ${wrapperClass}`}
                role="img"
                aria-label={alt}
            >
                <svg viewBox="0 0 64 64" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="lsaLogoGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#006828" />
                            <stop offset="100%" stopColor="#04170c" />
                        </linearGradient>
                    </defs>
                    <rect width="64" height="64" fill="url(#lsaLogoGrad)" />
                    <path
                        d="M32 10 L50 18 L32 26 L14 18 Z"
                        fill="#f5b82e"
                        opacity="0.92"
                    />
                    <path
                        d="M20 23 V32 C20 35 25 38 32 38 C39 38 44 35 44 32 V23"
                        fill="none"
                        stroke="#d8f8e0"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <text
                        x="32"
                        y="53"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontFamily="system-ui, -apple-system, sans-serif"
                        fontWeight="800"
                        fontSize="13"
                        letterSpacing="1"
                    >
                        {initials}
                    </text>
                </svg>
            </div>
        );
    }

    if (variant === 'university-hero' || variant === 'story') {
        return (
            <div
                className={`relative overflow-hidden bg-[#072614] select-none ${wrapperClass}`}
                role="img"
                aria-label={alt}
            >
                <svg
                    viewBox="0 0 800 450"
                    preserveAspectRatio="xMidYMid slice"
                    className="w-full h-full"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="campusBg" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#006828" />
                            <stop offset="55%" stopColor="#072614" />
                            <stop offset="100%" stopColor="#04170c" />
                        </linearGradient>
                        <linearGradient id="goldArc" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#e09800" />
                            <stop offset="100%" stopColor="#f5b82e" />
                        </linearGradient>
                    </defs>
                    <rect width="800" height="450" fill="url(#campusBg)" />
                    <circle cx="670" cy="95" r="140" fill="#d8f8e0" opacity="0.06" />
                    <circle cx="140" cy="370" r="180" fill="#f5b82e" opacity="0.06" />

                    {/* Architectural University Silhouette */}
                    <g fill="#ffffff" opacity="0.14">
                        <polygon points="400,115 245,185 555,185" />
                        <rect x="260" y="185" width="280" height="14" />
                        <rect x="285" y="199" width="24" height="135" />
                        <rect x="345" y="199" width="24" height="135" />
                        <rect x="431" y="199" width="24" height="135" />
                        <rect x="491" y="199" width="24" height="135" />
                        <rect x="240" y="334" width="320" height="18" />
                        <rect x="210" y="352" width="380" height="16" />
                    </g>

                    {/* Gold Accent Arc */}
                    <path
                        d="M150 315 Q400 265 650 315"
                        fill="none"
                        stroke="url(#goldArc)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        opacity="0.7"
                    />

                    {/* Monogram Crest */}
                    <circle cx="400" cy="215" r="46" fill="#04170c" fillOpacity="0.65" stroke="#f5b82e" strokeWidth="2.5" />
                    <text
                        x="400"
                        y="225"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontFamily="system-ui, -apple-system, sans-serif"
                        fontWeight="800"
                        fontSize="28"
                        letterSpacing="2"
                    >
                        {initials}
                    </text>
                </svg>
            </div>
        );
    }

    return (
        <div
            className={`inline-flex items-center justify-center overflow-hidden bg-primary-50 text-primary-700 select-none ${wrapperClass}`}
            role="img"
            aria-label={alt}
        >
            <svg viewBox="0 0 64 64" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <rect width="64" height="64" fill="#d8f8e0" />
                <text
                    x="32"
                    y="38"
                    textAnchor="middle"
                    fill="#005020"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    fontWeight="800"
                    fontSize="18"
                >
                    {initials}
                </text>
            </svg>
        </div>
    );
}

