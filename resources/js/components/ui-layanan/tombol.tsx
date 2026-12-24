import { Link, type InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type VarianTombol = 'utama' | 'kedua' | 'teks' | 'teks-redup' | 'bahaya' | 'teks-bahaya';
export type UkuranTombol = 'sm' | 'md';

type GayaTombol = {
    varian?: VarianTombol;
    /** Varian teks tanpa ukuran tampil sebaris dengan kalimat. */
    ukuran?: UkuranTombol;
    ikon?: LucideIcon;
};

const berbentukTombol = (varian: VarianTombol) => varian === 'utama' || varian === 'kedua' || varian === 'bahaya';

const kelasVarian: Record<VarianTombol, string> = {
    utama: 'bg-brand text-white hover:bg-brand-tua active:bg-brand-tua disabled:bg-gray-200 disabled:text-gray-600 disabled:opacity-100',
    kedua: 'border border-gray-300 bg-white text-gray-800 hover:border-gray-400 hover:bg-gray-50 active:bg-gray-100',
    bahaya: 'border border-red-300 bg-white text-red-700 hover:border-red-400 hover:bg-red-50 active:bg-red-100',
    teks: 'text-brand underline-offset-2 hover:text-brand-tua hover:underline',
    'teks-redup': 'text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline',
    'teks-bahaya': 'text-red-700 underline-offset-2 hover:text-red-800 hover:underline',
};

export function kelasTombol({ varian = 'utama', ukuran }: Omit<GayaTombol, 'ikon'>, className?: string) {
    const bentuk = berbentukTombol(varian);
    const ukuranAkhir = ukuran ?? (bentuk ? 'md' : undefined);

    return cn(
        'cursor-pointer font-semibold transition-colors disabled:cursor-not-allowed',
        bentuk && 'inline-flex items-center justify-center gap-1.5 rounded-sm whitespace-nowrap disabled:opacity-70',
        !bentuk && 'disabled:opacity-60',
        !ukuranAkhir && 'area-sentuh relative',
        !bentuk && ukuranAkhir && 'inline-flex items-center gap-1.5',
        ukuranAkhir === 'md' && 'tinggi-kontrol',
        ukuranAkhir === 'sm' && 'tinggi-kontrol-kecil text-sm',
        bentuk && ukuranAkhir === 'md' && 'px-3.5',
        bentuk && ukuranAkhir === 'sm' && 'px-2.5',
        kelasVarian[varian],
        className,
    );
}

function IsiTombol({ ikon: Ikon, children }: { ikon?: LucideIcon; children?: ReactNode }) {
    return (
        <>
            {Ikon && <Ikon className="size-4 shrink-0" aria-hidden="true" />}
            {children}
        </>
    );
}

export function Tombol({
    varian,
    ukuran,
    ikon,
    className,
    type = 'button',
    children,
    ...props
}: GayaTombol & ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button {...props} type={type} className={kelasTombol({ varian, ukuran }, className)}>
            <IsiTombol ikon={ikon}>{children}</IsiTombol>
        </button>
    );
}

export function TautanTombol({ varian, ukuran, ikon, className, children, ...props }: GayaTombol & InertiaLinkProps) {
    return (
        <Link {...props} className={kelasTombol({ varian, ukuran }, className)}>
            <IsiTombol ikon={ikon}>{children as ReactNode}</IsiTombol>
        </Link>
    );
}
