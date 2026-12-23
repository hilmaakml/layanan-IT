import type { FormHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const kelasKartu = 'rounded-md border border-gray-200 bg-white';

type KepalaProps = { judul?: ReactNode; catatan?: ReactNode; aksi?: ReactNode; keterangan?: ReactNode };

function KepalaBagian({ judul, catatan, aksi, keterangan }: KepalaProps) {
    if (!judul && !aksi) return null;
    return (
        <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                {judul && <h2 className="judul-bagian">{judul}</h2>}
                {catatan && <span className="text-sm text-gray-500">{catatan}</span>}
                {aksi}
            </div>
            {keterangan && <p className="text-sm text-gray-600">{keterangan}</p>}
        </div>
    );
}

type KartuProps = KepalaProps & {
    /** Garis tepi brand untuk panel yang sedang dikerjakan (form ubah, isian terima tiket). */
    sorot?: boolean;
    className?: string;
    children?: ReactNode;
};

/** Kelompok yang memang terpisah: form, panel, ringkasan. */
export function Kartu({ judul, catatan, aksi, keterangan, sorot, className, children }: KartuProps) {
    return (
        <section className={cn(kelasKartu, 'p-kartu flex flex-col gap-3', sorot && 'border-brand', className)}>
            <KepalaBagian judul={judul} catatan={catatan} aksi={aksi} keterangan={keterangan} />
            {children}
        </section>
    );
}

export function KartuForm({
    judul,
    catatan,
    aksi,
    keterangan,
    sorot,
    className,
    children,
    ...props
}: KartuProps & Omit<FormHTMLAttributes<HTMLFormElement>, 'className' | 'children'>) {
    return (
        <form {...props} className={cn(kelasKartu, 'p-kartu flex flex-col gap-4', sorot && 'border-brand', className)}>
            <KepalaBagian judul={judul} catatan={catatan} aksi={aksi} keterangan={keterangan} />
            {children}
        </form>
    );
}

/** Pembungkus tabel atau daftar: tanpa padding, satu kartu untuk seluruh tabel. */
export function KartuDaftar({ judul, aksi, className, children }: { judul?: ReactNode; aksi?: ReactNode; className?: string; children: ReactNode }) {
    return (
        <section className={cn(kelasKartu, 'overflow-hidden', className)}>
            {(judul || aksi) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-3 py-2">
                    {judul && <h2 className="font-semibold text-gray-900">{judul}</h2>}
                    {aksi}
                </div>
            )}
            {children}
        </section>
    );
}

/** Bagian di dalam halaman tanpa kartu: cukup judul dan jarak, seperti Notion. */
export function Bagian({ judul, catatan, aksi, keterangan, className, children }: KepalaProps & { className?: string; children?: ReactNode }) {
    return (
        <section className={cn('flex flex-col gap-3', className)}>
            <KepalaBagian judul={judul} catatan={catatan} aksi={aksi} keterangan={keterangan} />
            {children}
        </section>
    );
}
