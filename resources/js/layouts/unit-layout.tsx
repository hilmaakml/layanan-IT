import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { logout } from '@/routes';
import type { SharedProps } from '@/types/layanan';

export default function UnitLayout({ children }: PropsWithChildren) {
    const { url, props } = usePage<SharedProps>();

    const tab = (href: string, label: string) => {
        const aktif = url.startsWith(href);
        return (
            <Link
                href={href}
                aria-current={aktif ? 'page' : undefined}
                className={`-mb-px flex h-12 items-center border-b-2 transition-colors ${
                    aktif ? 'border-brand font-semibold text-gray-900' : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900'
                }`}
            >
                {label}
            </Link>
        );
    };

    return (
        <div data-kerapatan="lega" className="min-h-screen">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
                    <div className="flex-1 font-semibold text-gray-900">
                        Layanan TI
                    </div>
                    <span className="truncate text-gray-600">{props.namaUnit}</span>
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        className="flex h-11 cursor-pointer items-center font-semibold text-brand underline-offset-2 hover:text-brand-tua hover:underline"
                    >
                        Keluar
                    </Link>
                </div>
            </header>
            <div className="mx-auto max-w-5xl px-4">
                <nav className="mb-5 flex gap-6 border-b border-gray-200">
                    {tab('/unit/kirim', 'Kirim laporan')}
                    {tab('/unit/laporan', 'Laporan saya')}
                </nav>
                <main className="pb-10">{children}</main>
            </div>
        </div>
    );
}
