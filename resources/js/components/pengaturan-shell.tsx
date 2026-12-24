import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

// Akun belum punya halaman; ditampilkan sebagai "Segera hadir" supaya tidak jadi tautan mati.
const menu: { href: string; label: string; segera?: boolean }[] = [
    { href: '/petugas/pengaturan/keluhan', label: 'Daftar keluhan' },
    { href: '/petugas/pengaturan/unit', label: 'Unit' },
    { href: '/petugas/pengaturan/akun', label: 'Akun', segera: true },
    { href: '/petugas/pengaturan/umum', label: 'Umum' },
];

const kelasItem = 'tinggi-kontrol flex shrink-0 items-center gap-2 rounded-sm px-2.5 whitespace-nowrap -outline-offset-2 transition-colors';

export default function PengaturanShell({ children }: PropsWithChildren) {
    const { url } = usePage();

    return (
        <div className="flex flex-col gap-4 md:flex-row md:gap-6">
            <nav aria-label="Bagian pengaturan" className="flex shrink-0 gap-1 overflow-x-auto md:w-44 md:flex-col">
                {menu.map((m) => {
                    if (m.segera) {
                        return (
                            <span key={m.href} aria-disabled="true" className={`${kelasItem} cursor-not-allowed text-gray-500`}>
                                {m.label}
                                <span className="text-xs">Segera hadir</span>
                            </span>
                        );
                    }

                    const aktif = url.startsWith(m.href);
                    return (
                        <Link
                            key={m.href}
                            href={m.href}
                            aria-current={aktif ? 'page' : undefined}
                            className={`${kelasItem} ${aktif ? 'bg-gray-200/70 font-semibold text-gray-900' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
                        >
                            {m.label}
                        </Link>
                    );
                })}
            </nav>
            <div className="flex flex-col flex-1 min-w-0 gap-4">{children}</div>
        </div>
    );
}
