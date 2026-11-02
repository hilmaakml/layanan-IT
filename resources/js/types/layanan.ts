export type Prioritas = 'darurat' | 'tinggi' | 'normal' | 'rendah';
export type StatusAwam = { label: string; nada: 'baru' | 'diproses' | 'selesai' | 'ditutup' };

export type SharedProps = {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            peran: 'petugas' | 'unit';
            sukses: string | null;
        };
    };
    namaUnit: string | null;
    lencana: { tiketBaru: number; pemeliharaanTerlewat: number } | null;
};
