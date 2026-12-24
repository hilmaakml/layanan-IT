import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { urutBerikut, type Arah, type Urut } from '@/lib/urut';
import { cn } from '@/lib/utils';

export function Tabel({ className, children }: { className?: string; children: ReactNode }) {
    return (
        // relative: teks sr-only di dalam tabel ikut terpotong, tidak melebarkan halaman.
        <div className="relative overflow-x-auto">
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

type PropsThUrut = {
    kolom: string;
    urutan: Urut;
    onUrut: (urutan: Urut) => void;
    /** turun untuk tanggal, jumlah, dan prioritas: yang terbaru, terbanyak, atau termendesak lebih dulu. */
    arahAwal?: Arah;
    className?: string;
    children: ReactNode;
};

export function ThUrut({ kolom, urutan, onUrut, arahAwal, className, children }: PropsThUrut) {
    const aktif = urutan.urut === kolom;
    const Ikon = !aktif ? ArrowUpDown : urutan.arah === 'naik' ? ArrowUp : ArrowDown;

    return (
        <Th className={cn('py-0', className)} aria-sort={!aktif ? 'none' : urutan.arah === 'naik' ? 'ascending' : 'descending'}>
            <button
                type="button"
                onClick={() => onUrut(urutBerikut(urutan, kolom, arahAwal))}
                className={cn('tinggi-kontrol -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-sm px-1.5 -outline-offset-2', aktif ? 'text-gray-900' : 'hover:text-gray-900')}
            >
                {children}
                <Ikon className={cn('size-3.5 shrink-0', aktif ? 'text-brand' : 'text-gray-400')} aria-hidden="true" />
            </button>
        </Th>
    );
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
