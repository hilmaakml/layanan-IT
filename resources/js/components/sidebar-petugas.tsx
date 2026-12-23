import { Link, usePage } from '@inertiajs/react';
import {
    ChartColumn,
    LogOut,
    Monitor,
    PanelLeftClose,
    PanelLeftOpen,
    Settings,
    X,
    Ticket,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import { logout } from '@/routes';
import type { SharedProps } from '@/types/layanan';

type Menu = { href: string; label: string; icon: LucideIcon; lencana?: number };

function ItemMenu({
    menu,
    aktif,
    terlipat,
}: {
    menu: Menu;
    aktif: boolean;
    terlipat: boolean;
}) {
    const Icon = menu.icon;
    const judul = menu.lencana ? `${menu.label} (${menu.lencana})` : menu.label;

    return (
        <Link
            href={menu.href}
            title={terlipat ? judul : undefined}
            aria-current={aktif ? 'page' : undefined}
            className={`relative flex h-9 items-center gap-2.5 rounded-sm transition-colors ${
                terlipat ? 'w-10 justify-center' : 'px-2.5'
            } ${aktif ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
            <Icon
                className={`size-[18px] shrink-0 ${aktif ? 'text-brand' : 'text-gray-500'}`}
            />
            {!terlipat && <span className="flex-1">{menu.label}</span>}
            {!!menu.lencana && (
                <span
                    className={`inline-flex items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-700 tabular-nums ${
                        terlipat
                            ? 'absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px]'
                            : 'h-5 min-w-5 px-1.5 text-xs'
                    }`}
                >
                    {menu.lencana}
                </span>
            )}
        </Link>
    );
}

export default function SidebarPetugas({
    terlipat,
    onLipat,
    seluler = false,
}: {
    terlipat: boolean;
    onLipat: () => void;
    /** Laci di layar sempit: tombol lipat berubah jadi tombol tutup. */
    seluler?: boolean;
}) {
    const { url, props } = usePage<SharedProps>();
    const { auth, lencana } = props;

    const utama: Menu[] = [
        {
            href: '/petugas/tiket',
            label: 'Tiket',
            icon: Ticket,
            lencana: lencana?.tiketBaru,
        },
        { href: '/petugas/inventaris', label: 'Inventaris', icon: Monitor },
        {
            href: '/petugas/pemeliharaan',
            label: 'Pemeliharaan',
            icon: Wrench,
            lencana: lencana?.pemeliharaanTerlewat,
        },
        { href: '/petugas/dasbor', label: 'Dasbor', icon: ChartColumn },
    ];
    const pengaturan: Menu = {
        href: '/petugas/pengaturan',
        label: 'Pengaturan',
        icon: Settings,
    };

    const aktif = (href: string) =>
        url === href ||
        url.startsWith(href + '/') ||
        url.startsWith(href + '?');

    return (
        <aside
            className={`${seluler ? '' : 'sticky top-0'} flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white py-3 transition-[width] ${
                terlipat ? 'w-16 items-center px-3' : 'w-60 px-3'
            }`}
        >
            {terlipat ? (
                <>
                    <div className="flex size-8 items-center justify-center rounded-sm bg-gray-900 text-xs font-semibold text-white">
                        TI
                    </div>
                    <button
                        type="button"
                        onClick={onLipat}
                        title="Buka bilah samping"
                        aria-label="Buka bilah samping"
                        className="my-2 flex size-9 cursor-pointer items-center justify-center rounded-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <PanelLeftOpen className="size-[18px]" />
                    </button>
                </>
            ) : (
                <div className="flex items-start gap-2.5 pb-4 pl-1">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-gray-900 text-xs font-semibold text-white">
                        TI
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="leading-5 font-semibold text-gray-900">
                            Layanan TI
                        </div>
                        <div
                            className="truncate text-xs leading-4 text-gray-500"
                            title="RS PKU Muhammadiyah Temanggung"
                        >
                            RS PKU Muhammadiyah Temanggung
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onLipat}
                        title={seluler ? 'Tutup menu' : 'Lipat bilah samping'}
                        aria-label={seluler ? 'Tutup menu' : 'Lipat bilah samping'}
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                        {seluler ? <X className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
                    </button>
                </div>
            )}

            <nav aria-label="Menu utama" className="flex flex-col gap-0.5">
                {utama.map((m) => (
                    <ItemMenu
                        key={m.href}
                        menu={m}
                        aktif={aktif(m.href)}
                        terlipat={terlipat}
                    />
                ))}
            </nav>

            <div
                className={`mt-auto flex flex-col gap-2 ${terlipat ? 'items-center' : ''}`}
            >
                <div className="border-t border-gray-200 pt-2">
                    <ItemMenu
                        menu={pengaturan}
                        aktif={aktif(pengaturan.href)}
                        terlipat={terlipat}
                    />
                </div>
                <div
                    className={`flex items-center gap-2 ${terlipat ? '' : 'pt-1 pl-2.5'}`}
                >
                    {!terlipat && (
                        <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold text-gray-800">
                                {auth.user.name}
                            </div>
                            <div className="text-xs text-gray-500">
                                Petugas TI
                            </div>
                        </div>
                    )}
                    <Link
                        href={logout()}
                        method="post"
                        as="button"
                        title="Keluar"
                        aria-label="Keluar"
                        className="flex size-9 cursor-pointer items-center justify-center rounded-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <LogOut className="size-[18px]" />
                    </Link>
                </div>
            </div>
        </aside>
    );
}
