import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = { label: ReactNode; className?: string; type?: 'checkbox' | 'radio' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'>;

/** Seluruh baris, termasuk label, bisa diklik. */
export function Centang({ label, className, type = 'checkbox', ...props }: Props) {
    return (
        <label className={cn('flex cursor-pointer items-center gap-2', className)}>
            <input {...props} type={type} className="size-4 shrink-0 cursor-pointer accent-brand" />
            {label}
        </label>
    );
}
