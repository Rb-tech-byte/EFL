import { InputHTMLAttributes } from 'react';

export default function Checkbox({
    className = '',
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-slate-300 text-primary-600 shadow-sm focus:ring-primary-600 dark:border-slate-700 dark:bg-navy-950 dark:focus:ring-secondary-400 dark:focus:ring-offset-navy-900 ' +
                className
            }
        />
    );
}
