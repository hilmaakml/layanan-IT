import { Head, Link, router } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { Select } from '@/components/ui-layanan/input';
import { KartuDaftar, kelasKartu } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import StatusAwamBadge from '@/components/ui-layanan/status-awam-badge';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { StatusAwam } from '@/types/layanan';

type Laporan = {
    id: number;
    nomor: string;
    ringkasan: string;
    tanggal: string;
    status: StatusAwam;
    petugas: string | null;
};

type Props = {
    perluKonfirmasi: Laporan[];
    laporan: Laporan[];
    adaLagi: boolean;
    jumlah: number;
    urut: string;
    jumlahBerjalan: number;
};

const PILIHAN_URUT = [
    { nilai: 'terbaru', label: 'Terbaru dulu' },
    { nilai: 'terlama', label: 'Terlama dulu' },
    { nilai: 'status', label: 'Menurut status' },
    { nilai: 'keluhan', label: 'Menurut keluhan' },
];

export default function LaporanSaya({ perluKonfirmasi, laporan, adaLagi, jumlah, urut, jumlahBerjalan }: Props) {
    const kosong = perluKonfirmasi.length === 0 && laporan.length === 0;
    const keduanya = perluKonfirmasi.length > 0 && laporan.length > 0;

    const muat = (ubah: { jumlah?: number; urut?: string }) => {
        router.get(
            '/unit/laporan',
            { jumlah, urut, ...ubah },
            { preserveScroll: true, preserveState: true, replace: true, only: ['laporan', 'adaLagi', 'jumlah', 'urut'] },
        );
    };

    return (
        <>
            <Head title="Laporan saya" />

            <div className="flex flex-col gap-5">
                <KepalaHalaman
                    judul="Laporan saya"
                    keterangan={!kosong && `${jumlahBerjalan} laporan sedang berjalan`}
                    aksi={
                        <TautanTombol href="/unit/kirim" ikon={Plus}>
                            Kirim laporan
                        </TautanTombol>
                    }
                />

                {kosong && (
                    <div className={kelasKartu}>
                        <KeadaanKosong
                            judul="Belum ada laporan dari unit ini."
                            aksi={
                                <TautanTombol href="/unit/kirim" ikon={Plus}>
                                    Kirim laporan
                                </TautanTombol>
                            }
                        >
                            Laporan yang dikirim lewat web akan tampil di sini, lengkap dengan siapa yang menangani dan perkembangannya.
                        </KeadaanKosong>
                    </div>
                )}

                <div className={`grid items-start gap-5 ${keduanya ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : ''}`}>
                    {perluKonfirmasi.length > 0 && (
                        <section className="overflow-hidden rounded-md border border-brand bg-white">
                            <div className="bg-brand-muda px-4 py-3">
                                <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                                    Perlu dikonfirmasi
                                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand text-sm text-white tabular-nums">
                                        {perluKonfirmasi.length}
                                    </span>
                                </h2>
                                <p className="text-gray-700">Petugas sudah selesai mengerjakan. Mohon cek apakah masalahnya sudah teratasi.</p>
                            </div>
                            <ul className="divide-y divide-gray-100">
                                {perluKonfirmasi.map((l) => (
                                    <li key={l.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-gray-900">{l.ringkasan}</p>
                                            <p className="flex flex-wrap gap-x-3 text-sm text-gray-500">
                                                <span className="tabular-nums">{l.nomor}</span>
                                                {l.petugas && <span>Selesai dikerjakan {l.petugas}</span>}
                                            </p>
                                        </div>
                                        <TautanTombol href={`/unit/laporan/${l.id}`}>Konfirmasi</TautanTombol>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {laporan.length > 0 && (
                        <KartuDaftar
                            judul={perluKonfirmasi.length > 0 ? 'Laporan lainnya' : 'Semua laporan'}
                            aksi={
                                <Select varian="saring" aria-label="Urutkan laporan" value={urut} onChange={(e) => muat({ urut: e.target.value })}>
                                    {PILIHAN_URUT.map((p) => (
                                        <option key={p.nilai} value={p.nilai}>
                                            {p.label}
                                        </option>
                                    ))}
                                </Select>
                            }
                        >
                            <ul className="divide-y divide-gray-100">
                                {laporan.map((l) => (
                                    <li key={l.id}>
                                        <Link href={`/unit/laporan/${l.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50">
                                            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-gray-900">{l.ringkasan}</p>
                                                    <p className="flex flex-wrap gap-x-3 text-sm text-gray-500">
                                                        <span className="tabular-nums">{l.nomor}</span>
                                                        <span>{l.tanggal}</span>
                                                    </p>
                                                </div>
                                                <div>
                                                    <StatusAwamBadge status={l.status} />
                                                </div>
                                            </div>
                                            <ChevronRight className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            {adaLagi && (
                                <div className="border-t border-gray-200 p-3 text-center">
                                    <Tombol varian="kedua" ikon={ChevronDown} onClick={() => muat({ jumlah: jumlah + 10 })}>
                                        Muat lebih banyak
                                    </Tombol>
                                </div>
                            )}
                        </KartuDaftar>
                    )}
                </div>
            </div>
        </>
    );
}
