import { Head, Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, Package, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import AgendaHariIni, { type ItemAgenda } from '@/components/agenda-hari-ini';
import DialogTerima from '@/components/dialog-terima';
import { AvatarInisial } from '@/components/ui-layanan/avatar-inisial';
import { Input, Select } from '@/components/ui-layanan/input';
import { InputCari } from '@/components/ui-layanan/input-cari';
import KanalIkon from '@/components/ui-layanan/kanal-ikon';
import { KartuDaftar } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Paginasi } from '@/components/ui-layanan/paginasi';
import { Penanda } from '@/components/ui-layanan/penanda';
import { Pemberitahuan, PesanSukses } from '@/components/ui-layanan/pesan';
import { PilihUrut, type PilihanUrut } from '@/components/ui-layanan/pilih-urut';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { Tab } from '@/components/ui-layanan/tab';
import { Baris, IsiTabel, KepalaTabel, Tabel, Td, Th, ThUrut } from '@/components/ui-layanan/tabel';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { Urut } from '@/lib/urut';
import { cn } from '@/lib/utils';
import type { Kanal, Paginasi as DataPaginasi, Prioritas, SharedProps, StatusTiket } from '@/types/layanan';

type BarisTiket = {
    id: number;
    nomor: string;
    masuk: string;
    sejak: string | null;
    unit: string;
    keluhan: string;
    prioritas: Prioritas;
    prioritasDariJenis: boolean;
    kanal: Kanal | null;
    status: StatusTiket;
    jadwal: string | null;
    menungguSukuCadang: boolean;
    petugas: string | null;
    milikSaya: boolean;
    pemeliharaan: boolean;
};

type TabTiket = 'terbuka' | 'semua' | 'baru' | 'diproses' | 'selesai' | 'saya';

type Filter = {
    tab: TabTiket;
    q: string;
    darurat: boolean;
    status: StatusTiket | '';
    prioritas: Prioritas | '';
    dari: string;
    sampai: string;
} & Urut;

type Props = {
    tiket: DataPaginasi<BarisTiket>;
    filter: Filter;
    jumlah: Record<TabTiket, number>;
    darurat: { terbuka: number; tanpaPetugas: number };
    agenda: ItemAgenda[];
    tanggalKerjaBerikutnya: string;
};

const DAFTAR_TAB: { id: TabTiket; label: string }[] = [
    { id: 'terbuka', label: 'Terbuka' },
    { id: 'semua', label: 'Semua' },
    { id: 'baru', label: 'Baru' },
    { id: 'diproses', label: 'Diproses' },
    { id: 'selesai', label: 'Selesai belum dikonfirmasi' },
    { id: 'saya', label: 'Tiket saya' },
];

const PILIHAN_STATUS: { nilai: StatusTiket; label: string }[] = [
    { nilai: 'baru', label: 'Baru' },
    { nilai: 'diproses', label: 'Diproses' },
    { nilai: 'selesai', label: 'Selesai' },
    { nilai: 'ditutup', label: 'Ditutup' },
];

const PILIHAN_PRIORITAS: { nilai: Prioritas; label: string }[] = [
    { nilai: 'darurat', label: 'Darurat' },
    { nilai: 'tinggi', label: 'Tinggi' },
    { nilai: 'normal', label: 'Normal' },
    { nilai: 'rendah', label: 'Rendah' },
];

const PILIHAN_URUT: PilihanUrut[] = [
    { kolom: 'nomor', label: 'Nomor' },
    { kolom: 'masuk', label: 'Waktu masuk', arahAwal: 'turun' },
    { kolom: 'unit', label: 'Unit' },
    { kolom: 'keluhan', label: 'Keluhan' },
    { kolom: 'prioritas', label: 'Prioritas', arahAwal: 'turun' },
    { kolom: 'kanal', label: 'Kanal' },
    { kolom: 'status', label: 'Status' },
    { kolom: 'petugas', label: 'Petugas' },
];

const TANPA_SARINGAN = { q: '', darurat: false, status: '', prioritas: '', dari: '', sampai: '' } as const;

export default function DaftarTiket({ tiket, filter, jumlah, darurat, agenda, tanggalKerjaBerikutnya }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const [akanDiterima, setAkanDiterima] = useState<BarisTiket | null>(null);
    const [cari, setCari] = useState(filter.q);

    const urlDaftar = (ubah: Partial<Filter>) => {
        const nilai = { ...filter, ...ubah };
        const params = new URLSearchParams();
        if (nilai.tab !== 'terbuka') params.set('tab', nilai.tab);
        if (nilai.q) params.set('q', nilai.q);
        if (nilai.darurat) params.set('darurat', '1');
        if (nilai.status) params.set('status', nilai.status);
        if (nilai.prioritas) params.set('prioritas', nilai.prioritas);
        if (nilai.dari) params.set('dari', nilai.dari);
        if (nilai.sampai) params.set('sampai', nilai.sampai);
        if (nilai.urut) {
            params.set('urut', nilai.urut);
            params.set('arah', nilai.arah);
        }
        const qs = params.toString();
        return qs ? `/petugas/tiket?${qs}` : '/petugas/tiket';
    };

    const terapkan = (ubah: Partial<Filter>) => router.get(urlDaftar(ubah), {}, { preserveState: true, preserveScroll: true, replace: true });

    useEffect(() => {
        if (cari === filter.q) return;
        const jeda = setTimeout(() => terapkan({ q: cari.trim() }), 300);
        return () => clearTimeout(jeda);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cari]);

    const bukaTiket = (id: number) => router.visit(`/petugas/tiket/${id}`);
    const kepalaUrut = { urutan: { urut: filter.urut, arah: filter.arah }, onUrut: terapkan };
    const adaSaringan = !!(filter.q || filter.darurat || filter.status || filter.prioritas || filter.dari || filter.sampai);

    const hapusSaringan = () => {
        setCari('');
        terapkan(TANPA_SARINGAN);
    };

    return (
        <>
            <Head title="Tiket" />

            <div className="flex flex-col gap-4">
                <KepalaHalaman
                    judul="Tiket"
                    keterangan={jumlah.baru > 0 ? `${jumlah.baru} tiket baru menunggu petugas` : 'Tidak ada tiket baru yang menunggu'}
                    aksi={
                        <TautanTombol href="/petugas/tiket/catat" ikon={Plus}>
                            Catat tiket baru
                        </TautanTombol>
                    }
                />

                <PesanSukses pesan={sukses} />

                {darurat.terbuka > 0 && !filter.darurat && (
                    <Pemberitahuan
                        nada="bahaya"
                        role="alert"
                        aksi={
                            <TautanTombol href={urlDaftar({ ...TANPA_SARINGAN, tab: 'semua', darurat: true })} varian="bahaya" ukuran="sm">
                                Lihat
                            </TautanTombol>
                        }
                    >
                        <p className="font-semibold">
                            {darurat.terbuka} tiket darurat masih terbuka.
                            {darurat.tanpaPetugas > 0 && <span className="font-normal"> {darurat.tanpaPetugas} di antaranya belum ada petugas.</span>}
                        </p>
                    </Pemberitahuan>
                )}

                {filter.darurat && (
                    <Pemberitahuan
                        nada="netral"
                        ikon={false}
                        aksi={
                            <TautanTombol href={urlDaftar({ darurat: false })} varian="teks">
                                Tampilkan semua
                            </TautanTombol>
                        }
                    >
                        Menampilkan tiket darurat yang masih terbuka.
                    </Pemberitahuan>
                )}

                <AgendaHariIni item={agenda} />

                <div className="flex flex-col gap-3">
                    <Tab
                        label="Saringan tiket"
                        pertahankanGulir
                        item={DAFTAR_TAB.map((t) => ({ href: urlDaftar({ tab: t.id }), label: t.label, aktif: filter.tab === t.id, jumlah: jumlah[t.id] }))}
                    />

                    <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-end">
                        <InputCari
                            aria-label="Cari tiket"
                            placeholder="Cari nomor, unit, atau keluhan"
                            className="lg:w-64"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                        />
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
                            <Select varian="saring" aria-label="Saring status" value={filter.status} onChange={(e) => terapkan({ status: e.target.value as Filter['status'] })}>
                                <option value="">Semua status</option>
                                {PILIHAN_STATUS.map((p) => (
                                    <option key={p.nilai} value={p.nilai}>
                                        {p.label}
                                    </option>
                                ))}
                            </Select>
                            <Select
                                varian="saring"
                                aria-label="Saring prioritas"
                                value={filter.prioritas}
                                onChange={(e) => terapkan({ prioritas: e.target.value as Filter['prioritas'] })}
                            >
                                <option value="">Semua prioritas</option>
                                {PILIHAN_PRIORITAS.map((p) => (
                                    <option key={p.nilai} value={p.nilai}>
                                        {p.label}
                                    </option>
                                ))}
                            </Select>
                            <label className="flex flex-col gap-1 text-sm text-gray-500">
                                Masuk dari
                                <Input varian="saring" type="date" value={filter.dari} max={filter.sampai || undefined} onChange={(e) => terapkan({ dari: e.target.value })} />
                            </label>
                            <label className="flex flex-col gap-1 text-sm text-gray-500">
                                Sampai
                                <Input varian="saring" type="date" value={filter.sampai} min={filter.dari || undefined} onChange={(e) => terapkan({ sampai: e.target.value })} />
                            </label>
                        </div>
                        {adaSaringan && (
                            <Tombol varian="teks" ukuran="md" onClick={hapusSaringan}>
                                Hapus saringan
                            </Tombol>
                        )}
                    </div>

                    <KartuDaftar>
                        {tiket.data.length === 0 ? (
                            filter.q ? (
                                <KeadaanKosong
                                    aksi={
                                        <Tombol varian="kedua" onClick={hapusSaringan}>
                                            Hapus saringan
                                        </Tombol>
                                    }
                                >
                                    Tidak ada tiket yang cocok dengan “{filter.q}”. Coba kata lain, atau cari dengan nomor tiket.
                                </KeadaanKosong>
                            ) : jumlah.semua === 0 ? (
                                <KeadaanKosong
                                    judul="Belum ada tiket hari ini."
                                    aksi={
                                        <TautanTombol href="/petugas/tiket/catat" ikon={Plus}>
                                            Catat tiket baru
                                        </TautanTombol>
                                    }
                                >
                                    Laporan unit lewat web akan muncul di sini. Keluhan lewat telepon bisa dicatat langsung.
                                </KeadaanKosong>
                            ) : adaSaringan ? (
                                <KeadaanKosong
                                    aksi={
                                        <Tombol varian="kedua" onClick={hapusSaringan}>
                                            Hapus saringan
                                        </Tombol>
                                    }
                                >
                                    Tidak ada tiket di saringan ini.
                                </KeadaanKosong>
                            ) : (
                                <KeadaanKosong
                                    aksi={
                                        <TautanTombol href={urlDaftar({ tab: 'semua' })} varian="kedua">
                                            Tampilkan semua tiket
                                        </TautanTombol>
                                    }
                                >
                                    {filter.tab === 'terbuka' ? 'Tidak ada tiket terbuka saat ini.' : 'Tidak ada tiket di tab ini.'}
                                </KeadaanKosong>
                            )
                        ) : (
                            <>
                                <PilihUrut pilihan={PILIHAN_URUT} {...kepalaUrut} />
                                <Tabel>
                                    <KepalaTabel>
                                        <ThUrut kolom="nomor" {...kepalaUrut}>
                                            Nomor
                                        </ThUrut>
                                        <ThUrut kolom="masuk" arahAwal="turun" className="hidden md:table-cell" {...kepalaUrut}>
                                            Masuk
                                        </ThUrut>
                                        <ThUrut kolom="unit" className="hidden sm:table-cell" {...kepalaUrut}>
                                            Unit
                                        </ThUrut>
                                        <ThUrut kolom="keluhan" {...kepalaUrut}>
                                            Keluhan
                                        </ThUrut>
                                        <ThUrut kolom="prioritas" arahAwal="turun" className="hidden sm:table-cell" {...kepalaUrut}>
                                            Prioritas
                                        </ThUrut>
                                        <ThUrut kolom="kanal" className="hidden md:table-cell" {...kepalaUrut}>
                                            Kanal
                                        </ThUrut>
                                        <ThUrut kolom="status" className="hidden sm:table-cell" {...kepalaUrut}>
                                            Status
                                        </ThUrut>
                                        <ThUrut kolom="petugas" className="hidden lg:table-cell" {...kepalaUrut}>
                                            Petugas
                                        </ThUrut>
                                    </KepalaTabel>
                                    <IsiTabel>
                                        {tiket.data.map((t) => {
                                            // Tiket ditutup diredupkan supaya yang masih perlu ditangani lebih menonjol.
                                            const redup = t.status === 'ditutup';
                                            const tombolTerima = t.status === 'baru' && (
                                                <Tombol
                                                    varian="kedua"
                                                    ukuran="sm"
                                                    aria-label={`Terima tiket ${t.nomor}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setAkanDiterima(t);
                                                    }}
                                                >
                                                    Terima
                                                </Tombol>
                                            );
                                            const teks = (biasa: string) => (redup ? 'text-gray-500 group-hover:text-gray-800 group-focus-within:text-gray-800' : biasa);
                                            const lencanaPrioritas = <PrioritasBadge prioritas={t.prioritas} redup={redup} />;
                                            const isiStatus = (
                                                <>
                                                    <StatusTiketBadge status={t.status} />
                                                    {t.menungguSukuCadang && (
                                                        <div className="flex items-center gap-1 text-sm whitespace-nowrap text-gray-500 sm:mt-1">
                                                            <Package className="size-3.5" aria-hidden="true" />
                                                            Menunggu suku cadang
                                                        </div>
                                                    )}
                                                    {t.jadwal && (
                                                        <div className="flex items-center gap-1 text-sm whitespace-nowrap text-gray-500 sm:mt-1">
                                                            <CalendarDays className="size-3.5" aria-hidden="true" />
                                                            {t.jadwal}
                                                        </div>
                                                    )}
                                                </>
                                            );

                                            return (
                                                <Baris key={t.id} onClick={() => bukaTiket(t.id)} className="group">
                                                    <Td className={cn('whitespace-nowrap max-sm:align-top', t.status === 'baru' && 'shadow-[inset_3px_0_0_var(--color-blue-500)]')}>
                                                        <Link
                                                            href={`/petugas/tiket/${t.id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="font-semibold text-brand tabular-nums underline-offset-2 hover:text-brand-tua hover:underline"
                                                        >
                                                            {t.nomor}
                                                        </Link>
                                                        <div className={cn('text-sm whitespace-normal sm:hidden', teks('text-gray-700'))}>{t.unit}</div>
                                                        {/* Kolom Petugas, tempat tombol ini di layar lebar, disembunyikan di layar sempit. */}
                                                        {tombolTerima && <div className="mt-1.5 lg:hidden">{tombolTerima}</div>}
                                                    </Td>
                                                    <Td className={cn('hidden whitespace-nowrap md:table-cell', teks('text-gray-700'))}>
                                                        <div className="tabular-nums">{t.masuk}</div>
                                                        {t.sejak && <div className="text-sm text-amber-700">{t.sejak}</div>}
                                                    </Td>
                                                    <Td className={cn('hidden min-w-28 font-medium sm:table-cell', teks('text-gray-800'))}>{t.unit}</Td>
                                                    <Td className="max-sm:w-full max-sm:max-w-0 max-sm:align-top sm:max-w-48">
                                                        <div className="flex min-w-0 items-center gap-1.5 max-sm:flex-wrap">
                                                            {t.pemeliharaan && <Penanda ukuran="xs">Pemeliharaan</Penanda>}
                                                            <span className={cn('max-sm:line-clamp-2 sm:truncate', teks('text-gray-700'))} title={t.keluhan}>
                                                                {t.keluhan}
                                                            </span>
                                                        </div>
                                                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 sm:hidden">
                                                            {lencanaPrioritas}
                                                            {isiStatus}
                                                        </div>
                                                    </Td>
                                                    <Td className="hidden sm:table-cell">{lencanaPrioritas}</Td>
                                                    <Td className={cn('hidden md:table-cell', redup && 'text-gray-500')}>
                                                        <KanalIkon kanal={t.kanal} />
                                                    </Td>
                                                    <Td className="hidden sm:table-cell">{isiStatus}</Td>
                                                    <Td className="hidden whitespace-nowrap lg:table-cell">
                                                        {t.petugas ? (
                                                            <span className="inline-flex items-center gap-2">
                                                                <AvatarInisial nama={t.petugas} />
                                                                <span className={teks('text-gray-800')}>
                                                                    {t.petugas}
                                                                    {t.milikSaya && <span className="text-gray-500"> (saya)</span>}
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            (tombolTerima || <span className="text-gray-500">Belum ada</span>)
                                                        )}
                                                    </Td>
                                                </Baris>
                                            );
                                        })}
                                    </IsiTabel>
                                </Tabel>
                            </>
                        )}

                        <Paginasi data={tiket} satuan="tiket" />
                    </KartuDaftar>
                </div>
            </div>

            <DialogTerima tiket={akanDiterima} tanggalKerjaBerikutnya={tanggalKerjaBerikutnya} onTutup={() => setAkanDiterima(null)} />
        </>
    );
}
