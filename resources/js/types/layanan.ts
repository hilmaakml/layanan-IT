export type Prioritas = 'darurat' | 'tinggi' | 'normal' | 'rendah';
export type StatusAwam = { label: string; nada: 'baru' | 'diproses' | 'selesai' | 'ditutup' };
export type StatusTiket = 'baru' | 'diproses' | 'selesai' | 'ditutup';
export type Kanal = 'telepon' | 'whatsapp' | 'kunjungan' | 'web';
export type CaraPenanganan = 'langsung' | 'hari_berikutnya' | 'remote';

export type Paginasi<T> = {
    data: T[];
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type SharedProps = {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            peran: 'petugas' | 'unit';
        };
    };
    namaUnit: string | null;
    lencana: { tiketBaru: number; pemeliharaanTerlewat: number } | null;
    sukses: string | null;
    teleponTi: string | null;
};