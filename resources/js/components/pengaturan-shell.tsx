import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

const menu = [
    { href: '/petugas/pengaturan/keluhan', label: 'Daftar keluhan' },
    { href: '/petugas/pengaturan/unit', label: 'Unit' },
    { href: '/petugas/pengaturan/akun', label: 'Akun' },
    { href: '/petugas/pengaturan/umum', label: 'Umum' },
];

export default function PengaturanShell({ children }: PropsWithChildren) {
    const { url } = usePage();

    return (
        <div className="flex gap-6">
            <nav className="flex flex-col gap-1 w-44 shrink-0">
                {menu.map((m) => {
                    const aktif = url.startsWith(m.href);
                    return (
                        <Link
                            key={m.href}
                            href={m.href}
                            aria-current={aktif ? 'page' : undefined}
                            className={`flex h-10 items-center rounded-lg px-3 ${
                                aktif ? 'bg-brand-muda font-semibold text-brand-tua' : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            {m.label}
                        </Link>
                    );
                })}
            </nav>
            <div className="flex flex-col flex-1 min-w-0 gap-5">{children}</div>
        </div>
    );
}