import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Remah, type ItemRemah } from './remah';
import { TombolKembali } from './tombol-kembali';

type Props = {
    judul: ReactNode;
    /** Satu kalimat keadaan, misalnya jumlah tiket baru. Jangan mengulang judul. */
    keterangan?: ReactNode;
    /** Label di sebelah judul (status, prioritas). */
    sisip?: ReactNode;
    /** Tombol di kanan. */
    aksi?: ReactNode;
    remah?: ItemRemah[];
    angka?: boolean;
    children?: ReactNode;
};

export function KepalaHalaman({ judul, keterangan, sisip, aksi, remah, angka, children }: Props) {
    return (
        <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-4 empty:hidden">
                <TombolKembali induk={remah?.findLast((i) => i.href)?.href} />
                {remah && <Remah item={remah} />}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <h1 className={cn('judul-halaman', angka && 'tabular-nums')}>{judul}</h1>
                    {sisip}
                    {keterangan && <p className="text-gray-500">{keterangan}</p>}
                </div>
                {aksi && <div className="flex flex-wrap items-center gap-2 max-sm:w-full">{aksi}</div>}
            </div>
            {children}
        </header>
    );
}
