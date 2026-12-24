import { router } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

// Jejak halaman yang dibuka di tab ini, supaya tombol Kembali tidak pernah keluar dari aplikasi
// dan daftar yang tadi disaring atau diurutkan terbuka lagi dengan keadaan yang sama.
const KUNCI = 'jejak-halaman';
const BATAS = 30;
const KOSONG: string[] = [];

let jejak: string[] = KOSONG;
let sedangKembali = false;
const pendengar = new Set<() => void>();

const alamat = (url: string) => url.split(/[?#]/)[0];

function simpan(baru: string[]) {
    jejak = baru.slice(-BATAS);
    try {
        sessionStorage.setItem(KUNCI, JSON.stringify(jejak));
    } catch {
        // abaikan kalau browser memblokir penyimpanan
    }
    pendengar.forEach((f) => f());
}

function catat(url: string, mundur: boolean) {
    if (alamat(url) === '/login') return simpan([]);

    if (jejak.length > 0 && alamat(jejak[jejak.length - 1]) === alamat(url)) {
        return simpan([...jejak.slice(0, -1), url]);
    }

    if (mundur) {
        const posisi = jejak.findLastIndex((j) => alamat(j) === alamat(url));
        if (posisi !== -1) return simpan([...jejak.slice(0, posisi), url]);
        if (sedangKembali) return simpan([...jejak.slice(0, -1), url]);
    }

    simpan([...jejak, url]);
}

export function pantauJejakHalaman() {
    if (typeof window === 'undefined') return;

    try {
        const tersimpan: unknown = JSON.parse(sessionStorage.getItem(KUNCI) ?? '[]');
        if (Array.isArray(tersimpan)) jejak = tersimpan.filter((j): j is string => typeof j === 'string');
    } catch {
        jejak = KOSONG;
    }

    router.on('navigate', (e) => {
        if (e.detail.page.component !== 'kesalahan') catat(e.detail.page.url, sedangKembali || e.detail.type === 'history');
        sedangKembali = false;
    });

    // Saringan mengganti URL tanpa memicu "navigate".
    router.on('success', (e) => {
        const { url } = e.detail.page;
        if (jejak.length > 0 && jejak[jejak.length - 1] !== url && alamat(jejak[jejak.length - 1]) === alamat(url)) catat(url, false);
    });
}

export function tandaiKembali(ya: boolean) {
    sedangKembali = ya;
}

const langgan = (f: () => void) => {
    pendengar.add(f);
    return () => pendengar.delete(f);
};

/** URL halaman sebelum `url`, atau null bila `url` halaman pertama yang dibuka. */
export function useHalamanSebelumnya(url: string): string | null {
    const daftar = useSyncExternalStore(
        langgan,
        () => jejak,
        () => KOSONG,
    );
    const terakhir = daftar.at(-1);
    if (!terakhir) return null;

    return alamat(terakhir) === alamat(url) ? (daftar.at(-2) ?? null) : terakhir;
}

export const samaHalaman = (a: string, b: string) => alamat(a) === alamat(b);
