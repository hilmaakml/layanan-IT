import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Select } from '@/components/ui-layanan/input';
import { InputCari } from '@/components/ui-layanan/input-cari';
import { KartuDaftar } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import KondisiBadge, { type KondisiAset } from '@/components/ui-layanan/kondisi-badge';
import { Paginasi } from '@/components/ui-layanan/paginasi';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import StatusAsetTeks, { type StatusAset } from '@/components/ui-layanan/status-aset';
import { Baris, IsiTabel, KepalaTabel, Tabel, Td, ThUrut } from '@/components/ui-layanan/tabel';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { Urut } from '@/lib/urut';
import { cn } from '@/lib/utils';
import type { Paginasi as DataPaginasi, SharedProps } from '@/types/layanan';

type BarisAset = {
    id: number;
    kode: string;
    nama: string;
    merekTipe: string | null;
    unit: string | null;
    lokasi: string | null;
    kondisi: string;
    kondisiNilai: KondisiAset;
    status: string;
    statusNilai: StatusAset;
    tidakDipakai: boolean;
    tiketEnamBulan: number;
};

type Pilihan = { nilai: string; label: string };

type Filter = { q: string; kategori: string; unit: number | null; kondisi: string; status: string } & Urut;

type Props = {
    aset: DataPaginasi<BarisAset>;
    filter: Filter;
    adaAset: boolean;
    jumlahSemua: number;
    daftarUnit: { id: number; nama: string }[];
    kategoriTerpakai: string[];
    pilihanKondisi: Pilihan[];
    pilihanStatus: Pilihan[];
};

// Batas jumlah tiket 6 bulan yang dianggap tanda aset bermasalah.
const BATAS_TIKET_BANYAK = 5;

export default function DaftarInventaris({ aset, filter, adaAset, jumlahSemua, daftarUnit, kategoriTerpakai, pilihanKondisi, pilihanStatus }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const [cari, setCari] = useState(filter.q);

    const terapkan = (ubah: Partial<Filter>) => {
        const nilai = { ...filter, ...ubah };
        const params = Object.fromEntries(Object.entries(nilai).filter(([k, v]) => v !== '' && v !== null && (k !== 'arah' || nilai.urut)));
        router.get('/petugas/inventaris', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    useEffect(() => {
        if (cari === filter.q) return;
        const jeda = setTimeout(() => terapkan({ q: cari.trim() }), 300);
        return () => clearTimeout(jeda);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cari]);

    const kepalaUrut = { urutan: { urut: filter.urut, arah: filter.arah }, onUrut: terapkan };
    const adaSaringan = !!(filter.q || filter.kategori || filter.unit || filter.kondisi || filter.status);

    const hapusSaringan = () => {
        setCari('');
        router.get('/petugas/inventaris', filter.urut ? { urut: filter.urut, arah: filter.arah } : {}, { preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Inventaris" />

            <div className="flex flex-col gap-4">
                <KepalaHalaman
                    judul="Inventaris"
                    keterangan={adaSaringan ? `${aset.total} dari ${jumlahSemua} aset` : `${aset.total} aset tercatat`}
                    aksi={
                        <TautanTombol href="/petugas/inventaris/tambah" ikon={Plus}>
                            Tambah aset
                        </TautanTombol>
                    }
                />

                <PesanSukses pesan={sukses} />

                {adaAset && (
                    <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
                        <InputCari
                            aria-label="Cari aset"
                            placeholder="Cari kode, nama, merek, unit, atau lokasi"
                            className="lg:w-72"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                        />
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                            <Select varian="saring" aria-label="Saring kategori" value={filter.kategori} onChange={(e) => terapkan({ kategori: e.target.value })}>
                                <option value="">Semua kategori</option>
                                {kategoriTerpakai.map((k) => (
                                    <option key={k} value={k}>
                                        {k}
                                    </option>
                                ))}
                            </Select>
                            <Select
                                varian="saring"
                                aria-label="Saring unit"
                                value={filter.unit ?? ''}
                                onChange={(e) => terapkan({ unit: e.target.value ? Number(e.target.value) : null })}
                            >
                                <option value="">Semua unit</option>
                                {daftarUnit.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.nama}
                                    </option>
                                ))}
                            </Select>
                            <Select varian="saring" aria-label="Saring kondisi" value={filter.kondisi} onChange={(e) => terapkan({ kondisi: e.target.value })}>
                                <option value="">Semua kondisi</option>
                                {pilihanKondisi.map((p) => (
                                    <option key={p.nilai} value={p.nilai}>
                                        {p.label}
                                    </option>
                                ))}
                            </Select>
                            <Select varian="saring" aria-label="Saring status" value={filter.status} onChange={(e) => terapkan({ status: e.target.value })}>
                                <option value="">Semua status</option>
                                {pilihanStatus.map((p) => (
                                    <option key={p.nilai} value={p.nilai}>
                                        {p.label}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        {adaSaringan && (
                            <Tombol varian="teks" ukuran="md" onClick={hapusSaringan}>
                                Hapus saringan
                            </Tombol>
                        )}
                    </div>
                )}

                <KartuDaftar>
                    {!adaAset ? (
                        <KeadaanKosong
                            judul="Belum ada aset tercatat."
                            aksi={
                                <TautanTombol href="/petugas/inventaris/tambah" ikon={Plus}>
                                    Tambah aset
                                </TautanTombol>
                            }
                        >
                            Tambahkan aset supaya riwayat perbaikan dan pemeliharaannya bisa dilacak.
                        </KeadaanKosong>
                    ) : aset.data.length === 0 ? (
                        <KeadaanKosong
                            aksi={
                                <Tombol varian="kedua" onClick={hapusSaringan}>
                                    Hapus saringan
                                </Tombol>
                            }
                        >
                            Tidak ada aset yang cocok.
                        </KeadaanKosong>
                    ) : (
                        <Tabel>
                            <KepalaTabel>
                                <ThUrut kolom="kode" {...kepalaUrut}>
                                    Kode inventaris
                                </ThUrut>
                                <ThUrut kolom="nama" {...kepalaUrut}>
                                    Nama
                                </ThUrut>
                                <ThUrut kolom="merek" className="hidden md:table-cell" {...kepalaUrut}>
                                    Merek dan tipe
                                </ThUrut>
                                <ThUrut kolom="unit" {...kepalaUrut}>
                                    Unit atau lokasi
                                </ThUrut>
                                <ThUrut kolom="kondisi" className="hidden sm:table-cell" {...kepalaUrut}>
                                    Kondisi
                                </ThUrut>
                                <ThUrut kolom="status" className="hidden sm:table-cell" {...kepalaUrut}>
                                    Status
                                </ThUrut>
                                <ThUrut kolom="tiket" arahAwal="turun" className="text-right" {...kepalaUrut}>
                                    Tiket 6 bulan
                                </ThUrut>
                            </KepalaTabel>
                            <IsiTabel>
                                {aset.data.map((a) => (
                                    <Baris
                                        key={a.id}
                                        onClick={() => router.visit(`/petugas/inventaris/${a.id}`)}
                                        className={cn('group', a.tidakDipakai ? 'text-gray-500' : 'text-gray-800')}
                                    >
                                        <Td className="whitespace-nowrap">
                                            <Link
                                                href={`/petugas/inventaris/${a.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className={`font-semibold tabular-nums underline-offset-2 hover:underline ${a.tidakDipakai ? 'text-gray-500' : 'text-brand hover:text-brand-tua'}`}
                                            >
                                                {a.kode}
                                            </Link>
                                        </Td>
                                        <Td>{a.nama}</Td>
                                        <Td className="hidden md:table-cell">{a.merekTipe ?? '–'}</Td>
                                        <Td>
                                            {a.unit ?? <span className="text-gray-500">Tanpa unit</span>}
                                            {a.lokasi && <span className="block text-sm text-gray-500">{a.lokasi}</span>}
                                        </Td>
                                        <Td className="hidden sm:table-cell">
                                            <KondisiBadge kondisi={a.kondisiNilai} label={a.kondisi} redup={a.tidakDipakai} />
                                        </Td>
                                        <Td className="hidden sm:table-cell">
                                            <StatusAsetTeks status={a.statusNilai} label={a.status} />
                                        </Td>
                                        <Td
                                            className={cn(
                                                'text-right tabular-nums',
                                                a.tiketEnamBulan === 0 && 'text-gray-500',
                                                a.tiketEnamBulan >= BATAS_TIKET_BANYAK && !a.tidakDipakai && 'font-semibold text-orange-700',
                                            )}
                                        >
                                            {a.tiketEnamBulan}
                                        </Td>
                                    </Baris>
                                ))}
                            </IsiTabel>
                        </Tabel>
                    )}

                    <Paginasi data={aset} satuan="aset" hanyaBilaBerhalaman />
                </KartuDaftar>
            </div>
        </>
    );
}
