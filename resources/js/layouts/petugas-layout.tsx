import { usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import SidebarPetugas from '@/components/sidebar-petugas';

const KUNCI = 'sidebar-terlipat';

export default function PetugasLayout({ children }: PropsWithChildren) {
    const { url } = usePage();
    const [menuSeluler, setMenuSeluler] = useState(false);
    const laci = useRef<HTMLDivElement>(null);
    const tombolMenu = useRef<HTMLButtonElement>(null);
    const [terlipat, setTerlipat] = useState(() => {
        try {
            return localStorage.getItem(KUNCI) === '1';
        } catch {
            return false;
        }
    });

    useEffect(() => setMenuSeluler(false), [url]);

    // Fokus pindah ke laci saat dibuka dan kembali ke tombol menu saat ditutup.
    useEffect(() => {
        if (!menuSeluler) return;
        laci.current?.focus();
        const tombol = tombolMenu.current;
        const tutup = (e: KeyboardEvent) => e.key === 'Escape' && setMenuSeluler(false);
        window.addEventListener('keydown', tutup);
        return () => {
            window.removeEventListener('keydown', tutup);
            tombol?.focus();
        };
    }, [menuSeluler]);

    const lipat = () => {
        const baru = !terlipat;
        setTerlipat(baru);
        try {
            localStorage.setItem(KUNCI, baru ? '1' : '0');
        } catch {
            // abaikan kalau browser memblokir penyimpanan
        }
    };

    return (
        <div data-kerapatan="rapat" className="flex min-h-screen">
            <div className="hidden md:block">
                <SidebarPetugas terlipat={terlipat} onLipat={lipat} />
            </div>

            {menuSeluler && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div className="absolute inset-0 bg-gray-900/30" onClick={() => setMenuSeluler(false)} aria-hidden="true" />
                    <div ref={laci} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Menu" className="relative h-full w-60 shadow-lg outline-none">
                        <SidebarPetugas terlipat={false} onLipat={() => setMenuSeluler(false)} seluler />
                    </div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-gray-200 bg-white px-2 md:hidden">
                    <button
                        ref={tombolMenu}
                        type="button"
                        onClick={() => setMenuSeluler(true)}
                        aria-label="Buka menu"
                        aria-expanded={menuSeluler}
                        className="flex size-11 cursor-pointer items-center justify-center rounded-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <Menu className="size-5" />
                    </button>
                    <span className="font-semibold text-gray-900">Layanan TI</span>
                </header>
                <main className="min-w-0 flex-1 px-4 pt-5 pb-8 lg:px-6">{children}</main>
            </div>
        </div>
    );
}
