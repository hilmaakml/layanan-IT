import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    judul?: ReactNode;
    children?: ReactNode;
    aksi?: ReactNode;
    /** blok: di dalam kartu/tabel. garis: kotak bergaris putus, untuk area grafik atau daftar kecil. */
    varian?: 'blok' | 'garis';
    className?: string;
};

/** design_ts bagian 6: judul menjelaskan keadaan, children memberi saran, aksi hanya bila ada tindakannya. */
export function KeadaanKosong({ judul, children, aksi, varian = 'blok', className }: Props) {
    return (
        <div
            className={cn(
                'flex flex-col items-center gap-2 text-center',
                varian === 'blok' ? 'px-6 py-10' : 'rounded-sm border border-dashed border-gray-300 px-4 py-6',
                className,
            )}
        >
            {judul && <p className="font-semibold text-gray-800">{judul}</p>}
            {children && <p className="max-w-md text-gray-500">{children}</p>}
            {aksi && <div className="mt-2">{aksi}</div>}
        </div>
    );
}
