import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, type FormEvent } from 'react';
import Combobox from '@/components/ui-layanan/combobox';
import { Input } from '@/components/ui-layanan/input';
import { Isian, Petunjuk } from '@/components/ui-layanan/isian';
import { KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { NilaiTerkunci } from '@/components/ui-layanan/nilai-terkunci';
import { DaftarProperti, Properti } from '@/components/ui-layanan/properti';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { StatusTiket } from '@/types/layanan';

type AsetPilihan = { id: number; kode: string; nama: string; unit: string | null; punyaJadwal: boolean };

type Jadwal = {
    id: number;
    asetId: number;
    asetKode: string | null;
    asetNama: string | null;
    kegiatan: string;
    interval: number;
    jatuhTempo: string;
};

type Props = {
    jadwal: Jadwal | null;
    daftarAset: AsetPilihan[];
    asetAwal: number | null;
    hariIni: string;
    konteks: {
        tiketTerakhir: { id: number; nomor: string; status: StatusTiket } | null;
        terakhirDikerjakan: string | null;
    } | null;
};

export default function FormJadwal({ jadwal, daftarAset, asetAwal, hariIni, konteks }: Props) {
    const ubah = jadwal !== null;
    const judul = ubah ? 'Ubah jadwal' : 'Jadwal baru';

    const form = useForm({
        aset_id: ubah ? jadwal.asetId : asetAwal,
        kegiatan: ubah ? jadwal.kegiatan : '',
        interval_hari: ubah ? jadwal.interval : 30,
        jatuh_tempo_berikutnya: ubah ? jadwal.jatuhTempo : hariIni,
    });

    const opsiAset = useMemo(
        () =>
            daftarAset
                .filter((a) => !a.punyaJadwal || a.id === form.data.aset_id)
                .map((a) => ({ id: a.id, label: `${a.kode}, ${a.nama}`, keterangan: a.unit ?? 'Tanpa unit' })),
        [daftarAset, form.data.aset_id],
    );

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        if (ubah) {
            form.put(`/petugas/pemeliharaan/jadwal/${jadwal.id}`);
        } else {
            form.post('/petugas/pemeliharaan/jadwal');
        }
    };

    return (
        <>
            <Head title={judul} />

            <div className="flex max-w-[640px] flex-col gap-4">
                <KepalaHalaman remah={[{ label: 'Pemeliharaan', href: '/petugas/pemeliharaan' }, { label: judul }]} judul={judul} />

                <KartuForm onSubmit={kirim}>
                    <Isian
                        label="Aset"
                        htmlFor="aset_id"
                        error={form.errors.aset_id}
                        petunjuk={ubah ? 'Untuk mengganti aset, hentikan jadwal ini lalu buat jadwal baru.' : undefined}
                    >
                        {ubah ? (
                            <NilaiTerkunci id="aset_id">
                                {jadwal.asetKode}, {jadwal.asetNama}
                            </NilaiTerkunci>
                        ) : (
                            <Combobox
                                id="aset_id"
                                opsi={opsiAset}
                                nilai={form.data.aset_id}
                                onChange={(id) => form.setData('aset_id', id)}
                                placeholder="Ketik kode atau nama aset"
                                autoFocus={!asetAwal}
                                invalid={!!form.errors.aset_id}
                                kosong="Tidak ada aset yang cocok, atau asetnya sudah punya jadwal aktif."
                            />
                        )}
                    </Isian>

                    <Isian label="Kegiatan" htmlFor="kegiatan" error={form.errors.kegiatan}>
                        <Input
                            id="kegiatan"
                            placeholder="Contoh: pembersihan head printer"
                            autoFocus={ubah || !!asetAwal}
                            value={form.data.kegiatan}
                            onChange={(e) => form.setData('kegiatan', e.target.value)}
                            aria-invalid={!!form.errors.kegiatan}
                        />
                    </Isian>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Isian label="Interval" htmlFor="interval_hari" error={form.errors.interval_hari}>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="interval_hari"
                                    type="number"
                                    min={1}
                                    max={730}
                                    className="w-24"
                                    value={form.data.interval_hari}
                                    onChange={(e) => form.setData('interval_hari', Number(e.target.value))}
                                    aria-invalid={!!form.errors.interval_hari}
                                />
                                <span className="text-gray-700">hari sekali</span>
                            </div>
                        </Isian>
                        <Isian label={ubah ? 'Jatuh tempo berikutnya' : 'Jatuh tempo pertama'} htmlFor="jatuh_tempo_berikutnya" error={form.errors.jatuh_tempo_berikutnya}>
                            <Input
                                id="jatuh_tempo_berikutnya"
                                type="date"
                                value={form.data.jatuh_tempo_berikutnya}
                                onChange={(e) => form.setData('jatuh_tempo_berikutnya', e.target.value)}
                                aria-invalid={!!form.errors.jatuh_tempo_berikutnya}
                            />
                        </Isian>
                    </div>

                    <Petunjuk>Saat jatuh tempo, sistem membuat tiket pemeliharaan. Setelah tiket itu diselesaikan, jatuh tempo berikutnya dihitung dari tanggal selesai.</Petunjuk>

                    <div className="flex flex-wrap gap-2">
                        <Tombol type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : 'Simpan jadwal'}
                        </Tombol>
                        <TautanTombol href="/petugas/pemeliharaan" varian="kedua">
                            Batal
                        </TautanTombol>
                    </div>
                </KartuForm>

                {konteks && (
                    <DaftarProperti judul="Riwayat jadwal ini">
                        <Properti label="Tiket terakhir">
                            {konteks.tiketTerakhir ? (
                                <span className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`/petugas/tiket/${konteks.tiketTerakhir.id}`}
                                        className="font-semibold text-brand tabular-nums underline-offset-2 hover:text-brand-tua hover:underline"
                                    >
                                        {konteks.tiketTerakhir.nomor}
                                    </Link>
                                    <StatusTiketBadge status={konteks.tiketTerakhir.status} />
                                </span>
                            ) : (
                                <span className="text-gray-500">Belum pernah dibuat</span>
                            )}
                        </Properti>
                        <Properti label="Terakhir dikerjakan">{konteks.terakhirDikerjakan ?? <span className="text-gray-500">Belum pernah</span>}</Properti>
                    </DaftarProperti>
                )}
            </div>
        </>
    );
}
