import { useState, type PropsWithChildren } from 'react';
import SidebarPetugas from '@/components/sidebar-petugas';

const KUNCI = 'sidebar-terlipat';

export default function PetugasLayout({ children }: PropsWithChildren) {
    const [terlipat, setTerlipat] = useState(() => {
        try {
            return localStorage.getItem(KUNCI) === '1';
        } catch {
            return false;
        }
    });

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
        <div className="flex min-h-screen bg-gray-50 text-[15px] leading-6 text-gray-700">
            <SidebarPetugas terlipat={terlipat} onLipat={lipat} />
            <main className="min-w-0 flex-1 px-7 pt-7 pb-10">{children}</main>
        </div>
    );
}
