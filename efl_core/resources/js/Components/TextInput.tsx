import {
    InputHTMLAttributes,
    Ref,
    useEffect,
    useRef,
} from 'react';

export default function TextInput({
    type = 'text',
    className = '',
    isFocused = false,
    ref,
    ...props
}: InputHTMLAttributes<HTMLInputElement> & {
    isFocused?: boolean;
    ref?: Ref<HTMLInputElement>;
}) {
    const localRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    const setRefs = (node: HTMLInputElement | null) => {
        localRef.current = node;
        if (typeof ref === 'function') {
            ref(node);
        } else if (ref && 'current' in ref) {
            (ref as { current: HTMLInputElement | null }).current = node;
        }
    };

    return (
        <input
            {...props}
            type={type}
            className={
                'rounded-md border-slate-300 shadow-sm focus:border-primary-600 focus:ring-primary-600 dark:border-slate-700 dark:bg-navy-950 dark:text-slate-200 dark:focus:border-secondary-400 dark:focus:ring-secondary-400 ' +
                className
            }
            ref={setRefs}
        />
    );
}
