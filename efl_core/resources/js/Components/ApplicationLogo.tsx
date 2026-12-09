import { ImgHTMLAttributes } from 'react';

interface ApplicationLogoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    variant?: 'mark' | 'full';
}

export default function ApplicationLogo({
    variant = 'mark',
    className = 'w-10 h-10 rounded-xl',
    alt = 'Liberty Study Abroad Consultancy',
    ...props
}: ApplicationLogoProps) {
    const src = variant === 'full' ? '/images/logo.png' : '/images/logo-mark.png';

    return (
        <img
            src={src}
            alt={alt}
            className={`object-contain bg-white shadow-sm ring-1 ring-black/10 ${className}`}
            {...props}
        />
    );
}
