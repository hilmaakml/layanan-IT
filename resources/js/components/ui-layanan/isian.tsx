import { Info } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PesanGalat({ id, children }: { id?: string; children?: ReactNode }) {
    if (!children) return null;
    return (
        <p id={id} className="text-sm text-red-700">
            {children}
        </p>
    );
}

export function Petunjuk({ children, className }: { children?: ReactNode; className?: string }) {
    if (!children) return null;
    return <p className={cn('text-sm text-gray-500', className)}>{children}</p>;
}

/** Alasan tombol utama belum bisa dipakai, ditaruh di sebelah tombolnya; bukan pesan galat merah. */
export function AlasanNonaktif({ children }: { children?: ReactNode }) {
    if (!children) return null;
    return (
        <p className="flex items-center gap-1.5 text-sm text-gray-500">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            {children}
        </p>
    );
}

/** Penanda kecil di sebelah label: "Wajib", "Boleh dilewati", atau chip. */
export function TambahanLabel({ children }: { children: ReactNode }) {
    return <span className="font-normal text-gray-500">{children}</span>;
}

export const kelasLabel = 'text-sm font-semibold text-gray-800';

type PropsIsian = {
    label: ReactNode;
    htmlFor: string;
    error?: string;
    /** Di bawah isian, disembunyikan saat ada pesan galat. */
    petunjuk?: ReactNode;
    /** Di antara label dan isian. */
    keterangan?: ReactNode;
    /** Sebaris dengan label. */
    tambahan?: ReactNode;
    labelTersembunyi?: boolean;
    className?: string;
};

export function Isian({ label, htmlFor, error, petunjuk, keterangan, tambahan, labelTersembunyi, className, children }: PropsWithChildren<PropsIsian>) {
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            <label htmlFor={htmlFor} className={cn(kelasLabel, tambahan && 'flex flex-wrap items-center gap-2', labelTersembunyi && 'sr-only')}>
                {label}
                {tambahan}
            </label>
            {keterangan && <Petunjuk className="-mt-1">{keterangan}</Petunjuk>}
            {children}
            {!error && <Petunjuk>{petunjuk}</Petunjuk>}
            <PesanGalat>{error}</PesanGalat>
        </div>
    );
}

type PropsKelompok = {
    legend: ReactNode;
    error?: string;
    /** Di bawah pilihan; ditampilkan bersama pesan galat. */
    catatan?: ReactNode;
    className?: string;
};

/** fieldset untuk deretan tombol pilihan. */
export function KelompokPilihan({ legend, error, catatan, className, children }: PropsWithChildren<PropsKelompok>) {
    return (
        <fieldset className={cn('flex flex-col gap-1.5', className)}>
            <legend className={cn(kelasLabel, 'mb-1.5')}>{legend}</legend>
            {children}
            {catatan}
            <PesanGalat>{error}</PesanGalat>
        </fieldset>
    );
}
