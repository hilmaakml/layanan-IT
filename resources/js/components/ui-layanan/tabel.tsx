import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Tabel({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className={cn('w-full text-left', className)}>{children}</table>
        </div>
    );
}

export function KepalaTabel({ children }: { children: ReactNode }) {
    return (
        <thead className="border-b border-gray-200 bg-gray-50 text-sm text-gray-500">
            <tr>{children}</tr>
        </thead>
    );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
    return <th {...props} className={cn('px-3 py-2 font-semibold whitespace-nowrap', className)} />;
}

export function IsiTabel({ children }: { children: ReactNode }) {
    return <tbody className="divide-y divide-gray-100">{children}</tbody>;
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
    return <td {...props} className={cn('px-3 py-2', className)} />;
}

/** Baris yang bisa diklik memberi umpan balik hover; tautan di dalamnya tetap jalur papan ketik. */
export function Baris({ onClick, className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
    return <tr {...props} onClick={onClick} className={cn(onClick && 'cursor-pointer hover:bg-gray-50', className)} />;
}

export function BarisKosong({ kolom, children }: { kolom: number; children: ReactNode }) {
    return (
        <tr>
            <td colSpan={kolom} className="px-3 py-8 text-center text-gray-500">
                {children}
            </td>
        </tr>
    );
}
