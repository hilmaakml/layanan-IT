import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Label kecil netral, misalnya jenis tiket (Perbaikan, Pemeliharaan) atau siapa yang bisa melihat isian. */
export function Penanda({ ikon: Ikon, ukuran = 'sm', className, children }: { ikon?: LucideIcon; ukuran?: 'xs' | 'sm'; className?: string; children: ReactNode }) {
    return (
        <span
            className={cn(
                'inline-flex w-fit items-center gap-1 rounded-sm border border-gray-200 bg-gray-50 font-normal whitespace-nowrap text-gray-700',
                ukuran === 'xs' ? 'px-1.5 text-xs leading-4' : 'px-1.5 py-0.5 text-sm',
                className,
            )}
        >
            {Ikon && <Ikon className="size-3 shrink-0" aria-hidden="true" />}
            {children}
        </span>
    );
}
