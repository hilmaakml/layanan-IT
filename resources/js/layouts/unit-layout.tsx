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
                className={`flex h-12 items-center ${
                    aktif
                        ? 'font-semibold text-brand-tua shadow-[inset_0_-2px_0_var(--color-brand)]'
                        : 'text-gray-700 hover:text-gray-900'
                }`}
            >
                {label}
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 text-[15px] leading-6 text-gray-700">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-14 max-w-[720px] items-center gap-4 px-4 sm:px-6">
                    <div className="flex-1 text-[17px] font-semibold text-gray-800">
                        Layanan TI
                    </div>
                    <span>{props.namaUnit}</span>
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        className="flex h-11 cursor-pointer items-center font-semibold text-brand"
                    >
                        Keluar
                    </Link>
                </div>
            </header>
            <div className="mx-auto max-w-[720px] px-4 sm:px-6">
                <nav className="mb-5 flex gap-6 border-b border-gray-200">
                    {tab('/unit/kirim', 'Kirim laporan')}
                    {tab('/unit/laporan', 'Laporan saya')}
                </nav>
                <main className="pb-10">{children}</main>
            </div>
        </div>
    );
}
