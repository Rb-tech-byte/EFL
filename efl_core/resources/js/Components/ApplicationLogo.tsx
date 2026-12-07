import { SVGAttributes } from 'react';

export default function ApplicationLogo(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient id="lsa-logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#002d7a" />
                    <stop offset="55%" stopColor="#003da5" />
                    <stop offset="100%" stopColor="#1e3a8a" />
                </linearGradient>
                <linearGradient id="lsa-logo-gold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
            </defs>
            <rect width="128" height="128" rx="28" fill="url(#lsa-logo-bg)" />
            <rect
                x="6"
                y="6"
                width="116"
                height="116"
                rx="23"
                stroke="white"
                strokeOpacity="0.16"
                strokeWidth="2"
            />
            <path d="M64 20L96 33L64 46L32 33L64 20Z" fill="url(#lsa-logo-gold)" />
            <path
                d="M46 41V50C46 53.5 54 57 64 57C74 57 82 53.5 82 50V41L64 48.5L46 41Z"
                fill="#fde68a"
                fillOpacity="0.92"
            />
            <path
                d="M92 35V48"
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <circle cx="92" cy="50" r="3" fill="#fbbf24" />
            <text
                x="64"
                y="96"
                fill="white"
                fontSize="38"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
                style={{ letterSpacing: '0.04em' }}
            >
                LSA
            </text>
            <rect x="36" y="106" width="56" height="4" rx="2" fill="url(#lsa-logo-gold)" />
        </svg>
    );
}
