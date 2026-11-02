import { Link, usePage } from '@inertiajs/react';
import {
    ChartColumn,
    LogOut,
    Monitor,
    PanelLeftClose,
    PanelLeftOpen,
    Settings,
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
            className={`relative flex h-11 items-center gap-3 rounded-lg text-[15px] transition-colors ${
                terlipat ? 'w-[52px] justify-center' : 'px-3'
            } ${aktif ? 'bg-brand-muda font-semibold text-brand-tua' : 'text-gray-700 hover:bg-gray-100'}`}
        >
            <Icon
                className={`size-5 shrink-0 ${aktif ? 'text-brand' : 'text-gray-600'}`}
            />
            {!terlipat && <span className="flex-1">{menu.label}</span>}
            {!!menu.lencana && (
                <span
                    className={`inline-flex items-center justify-center rounded-full border border-amber-200 bg-amber-100 font-semibold text-amber-800 tabular-nums ${
                        terlipat
                            ? 'absolute top-0 right-0 h-5 min-w-[22px] px-[5px] text-xs'
                            : 'h-6 min-w-6 px-2 text-[13px]'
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
}: {
    terlipat: boolean;
    onLipat: () => void;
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
            className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white py-5 transition-[width] ${
                terlipat ? 'w-[76px] items-center px-3' : 'w-[290px] px-4'
            }`}
        >
            {terlipat ? (
                <>
                    <div className="flex size-9 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white">
                        TI
                    </div>
                    <button
                        type="button"
                        onClick={onLipat}
                        title="Buka bilah samping"
                        aria-label="Buka bilah samping"
                        className="my-3 flex size-11 cursor-pointer items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                    >
                        <PanelLeftOpen className="size-5" />
                    </button>
                </>
            ) : (
                <div className="flex items-start gap-3 pr-1 pb-6 pl-2">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white">
                        TI
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-[17px] leading-[22px] font-semibold text-gray-800">
                            Layanan TI
                        </div>
                        <div className="text-sm leading-5 text-gray-600">
                            RS PKU Muhammadiyah Temanggung
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onLipat}
                        title="Lipat bilah samping"
                        aria-label="Lipat bilah samping"
                        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                    >
                        <PanelLeftClose className="size-5" />
                    </button>
                </div>
            )}

            <nav className="flex flex-col gap-1">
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
                className={`mt-auto flex flex-col gap-3 ${terlipat ? 'items-center' : ''}`}
            >
                <div className="border-t border-gray-200 pt-3">
                    <ItemMenu
                        menu={pengaturan}
                        aktif={aktif(pengaturan.href)}
                        terlipat={terlipat}
                    />
                </div>
                <div
                    className={`flex items-center gap-3 ${terlipat ? '' : 'pt-2 pr-1 pl-3'}`}
                >
                    {!terlipat && (
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-[15px] font-semibold text-gray-800">
                                {auth.user.name}
                            </div>
                            <div className="text-sm text-gray-600">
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
                        className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                    >
                        <LogOut className="size-5" />
                    </Link>
                </div>
            </div>
        </aside>
    );
}
