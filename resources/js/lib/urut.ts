import { useMemo, useState } from 'react';

export type Arah = 'naik' | 'turun';
/** kolom kosong berarti urutan bawaan halaman. */
export type Urut = { urut: string; arah: Arah };

/** Klik pertama memakai arah awal, klik kedua membalik, klik ketiga kembali ke urutan bawaan. */
export function urutBerikut(sekarang: Urut, kolom: string, arahAwal: Arah = 'naik'): Urut {
    if (sekarang.urut !== kolom) return { urut: kolom, arah: arahAwal };
    if (sekarang.arah === arahAwal) return { urut: kolom, arah: arahAwal === 'naik' ? 'turun' : 'naik' };
    return { urut: '', arah: 'naik' };
}

type Nilai = string | number | null;

/** Untuk tabel yang seluruh datanya sudah ada di halaman. Nilai kosong selalu di akhir. */
export function urutkan<T>(data: T[], { urut, arah }: Urut, nilai: Record<string, (baris: T) => Nilai>): T[] {
    const ambil = nilai[urut];
    if (!ambil) return data;

    return [...data].sort((a, b) => {
        const x = ambil(a);
        const y = ambil(b);
        if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
        const beda = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true });
        return arah === 'turun' ? -beda : beda;
    });
}

/** `nilai` harus konstanta di luar komponen, kalau tidak data diurutkan ulang tiap render. */
export function useUrut<T>(data: T[], nilai: Record<string, (baris: T) => Nilai>) {
    const [urutan, setUrutan] = useState<Urut>({ urut: '', arah: 'naik' });
    const hasil = useMemo(() => urutkan(data, urutan, nilai), [data, urutan, nilai]);

    return { hasil, urutan, setUrutan };
}
