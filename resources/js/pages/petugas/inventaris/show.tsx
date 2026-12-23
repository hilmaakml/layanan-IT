import { Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Data } from '@/components/ui-layanan/data';
import { Kartu, KartuDaftar } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Kutipan } from '@/components/ui-layanan/kutipan';
import { Penanda } from '@/components/ui-layanan/penanda';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import { DaftarProperti, Properti } from '@/components/ui-layanan/properti';
import { SaringSegmen } from '@/components/ui-layanan/saring-segmen';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { TautanTombol } from '@/components/ui-layanan/tombol';
import type { SharedProps, StatusTiket } from '@/types/layanan';

type Props = {
    aset: {
        id: number;
        kode: string;
        nama: string;
        kategori: string;
        merekTipe: string | null;
        nomorSeri: string | null;
        unit: string | null;
        punyaUnit: boolean;
        lokasi: string | null;
        kondisi: string;
        status: string;
        tanggalPerolehan: string | null;
        keterangan: string | null;
    };
    ringkasan: { tiketEnamBulan: number; tiketTerbuka: number; pemeliharaanTerakhir: string | null };
    jadwal: { kegiatan: string; tanggal: string; interval: number; terlewat: boolean } | null;
    riwayat: {
        id: number;
        nomor: string;
        jenis: 'perbaikan' | 'pemeliharaan';
        ringkasan: string;
        pelapor: string | null;
        petugas: string | null;
        tanggal: string;
        status: StatusTiket;
    }[];
};

type Saringan = 'semua' | 'perbaikan' | 'pemeliharaan';

const LABEL_SARINGAN: Record<Saringan, string> = { semua: 'Semua', perbaikan: 'Perbaikan', pemeliharaan: 'Pemeliharaan' };

export default function DetailAset({ aset, ringkasan, jadwal, riwayat }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const [saringan, setSaringan] = useState<Saringan>('semua');

    const riwayatTampil = saringan === 'semua' ? riwayat : riwayat.filter((r) => r.jenis === saringan);
    const jumlah = {
        semua: riwayat.length,
        perbaikan: riwayat.filter((r) => r.jenis === 'perbaikan').length,
        pemeliharaan: riwayat.filter((r) => r.jenis === 'pemeliharaan').length,
    };

    return (
        <>
            <Head title={aset.kode} />

            <div className="flex flex-col gap-5">
                <KepalaHalaman
                    remah={[{ label: 'Inventaris', href: '/petugas/inventaris' }, { label: aset.kode, angka: true }]}
                    judul={aset.nama}
                    aksi={
                        <>
                            <TautanTombol href={`/petugas/inventaris/${aset.id}/ubah`} varian="kedua" ikon={Pencil}>
                                Ubah data
                            </TautanTombol>
                            {aset.punyaUnit && (
                                <TautanTombol href={`/petugas/tiket/catat?aset=${aset.id}`} ikon={Plus}>
                                    Catat tiket untuk aset ini
                                </TautanTombol>
                            )}
                        </>
                    }
                >
                    <p className="text-sm font-semibold text-gray-700 tabular-nums">{aset.kode}</p>
                    {!aset.punyaUnit && (
                        <p className="text-sm text-gray-500">Aset ini belum terikat ke unit, jadi belum bisa ditautkan ke tiket. Isi unitnya lewat Ubah data.</p>
                    )}
                </KepalaHalaman>

                <PesanSukses pesan={sukses} />

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                    <aside className="border-b border-gray-200 pb-4 lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-5">
                        <DaftarProperti>
                            <Properti label="Kategori">{aset.kategori}</Properti>
                            <Properti label="Unit atau lokasi">
                                {aset.unit ?? <span className="text-gray-500">Tanpa unit</span>}
                                {aset.lokasi && <span className="block text-sm text-gray-500">{aset.lokasi}</span>}
                            </Properti>
                            <Properti label="Kondisi">{aset.kondisi}</Properti>
                            <Properti label="Status">{aset.status}</Properti>
                            <Properti label="Merek dan tipe">{aset.merekTipe ?? '–'}</Properti>
                            <Properti label="Nomor seri">
                                <span className="tabular-nums">{aset.nomorSeri ?? '–'}</span>
                            </Properti>
                            <Properti label="Tanggal perolehan">{aset.tanggalPerolehan ?? '–'}</Properti>
                        </DaftarProperti>
                    </aside>

                    <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
                        {aset.keterangan && <Kutipan label="Keterangan">{aset.keterangan}</Kutipan>}

                        <dl className="grid grid-cols-3 divide-x divide-gray-200 border-y border-gray-200 py-3">
                            <div className="px-3 first:pl-0">
                                <dt className="text-sm text-gray-500">Tiket 6 bulan terakhir</dt>
                                <dd className="text-xl font-semibold text-gray-900 tabular-nums">{ringkasan.tiketEnamBulan}</dd>
                            </div>
                            <div className="px-3">
                                <dt className="text-sm text-gray-500">Pemeliharaan terakhir</dt>
                                <dd className={ringkasan.pemeliharaanTerakhir ? 'text-xl font-semibold text-gray-900' : 'pt-1 text-gray-500'}>
                                    {ringkasan.pemeliharaanTerakhir ?? 'Belum pernah'}
                                </dd>
                            </div>
                            <div className="px-3">
                                <dt className="text-sm text-gray-500">Tiket terbuka</dt>
                                <dd className="text-xl font-semibold text-gray-900 tabular-nums">{ringkasan.tiketTerbuka}</dd>
                            </div>
                        </dl>

                        <Kartu
                            judul="Pemeliharaan berikutnya"
                            aksi={
                                <TautanTombol href={`/petugas/pemeliharaan?aset=${aset.id}`} varian="teks">
                                    Atur jadwal
                                </TautanTombol>
                            }
                        >
                            {jadwal ? (
                                <dl className="grid gap-3 sm:grid-cols-3">
                                    <Data label="Kegiatan">{jadwal.kegiatan}</Data>
                                    <Data label="Jatuh tempo">
                                        <span className={jadwal.terlewat ? 'font-semibold text-amber-700' : ''}>
                                            {jadwal.tanggal}
                                            {jadwal.terlewat && ' (terlewat)'}
                                        </span>
                                    </Data>
                                    <Data label="Interval">Setiap {jadwal.interval} hari</Data>
                                </dl>
                            ) : (
                                <p className="text-gray-500">Belum ada jadwal pemeliharaan untuk aset ini.</p>
                            )}
                        </Kartu>

                        <KartuDaftar
                            judul="Riwayat"
                            aksi={
                                <SaringSegmen
                                    label="Saring riwayat"
                                    nilai={saringan}
                                    onChange={setSaringan}
                                    pilihan={(['semua', 'perbaikan', 'pemeliharaan'] as Saringan[]).map((s) => ({ nilai: s, label: LABEL_SARINGAN[s], jumlah: jumlah[s] }))}
                                />
                            }
                        >
                            {riwayatTampil.length === 0 ? (
                                <KeadaanKosong>{riwayat.length === 0 ? 'Belum ada tiket untuk aset ini.' : 'Tidak ada tiket jenis ini.'}</KeadaanKosong>
                            ) : (
                                <ul className="divide-y divide-gray-100">
                                    {riwayatTampil.map((r) => (
                                        <li key={r.id}>
                                            <Link
                                                href={`/petugas/tiket/${r.id}`}
                                                className="flex flex-col gap-1.5 px-3 py-2 transition-colors hover:bg-gray-50 sm:flex-row sm:items-center sm:gap-4"
                                            >
                                                <Penanda className="capitalize">{r.jenis}</Penanda>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-gray-900">{r.ringkasan}</p>
                                                    <p className="flex flex-wrap gap-x-3 text-sm text-gray-500">
                                                        <span className="tabular-nums">{r.nomor}</span>
                                                        <span>{r.tanggal}</span>
                                                        {r.pelapor && <span>Pelapor: {r.pelapor}</span>}
                                                        {r.petugas && <span>Petugas: {r.petugas}</span>}
                                                    </p>
                                                </div>
                                                <StatusTiketBadge status={r.status} />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </KartuDaftar>
                    </div>
                </div>
            </div>
        </>
    );
}
