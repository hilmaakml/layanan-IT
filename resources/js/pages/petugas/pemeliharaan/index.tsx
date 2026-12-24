import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { MoreHorizontal, Plus, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import Combobox from '@/components/ui-layanan/combobox';
import { Input, Select, Textarea } from '@/components/ui-layanan/input';
import { Isian } from '@/components/ui-layanan/isian';
import { KartuDaftar, KartuForm } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Paginasi as BarisPaginasi } from '@/components/ui-layanan/paginasi';
import { Penanda } from '@/components/ui-layanan/penanda';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import { PilihUrut, type PilihanUrut } from '@/components/ui-layanan/pilih-urut';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { Tab } from '@/components/ui-layanan/tab';
import { Baris, IsiTabel, KepalaTabel, Tabel, Td, Th, ThUrut } from '@/components/ui-layanan/tabel';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import { useUrut, type Urut } from '@/lib/urut';
import { cn } from '@/lib/utils';
import type { Paginasi, SharedProps, StatusTiket } from '@/types/layanan';

type BarisJadwal = {
    id: number;
    asetId: number;
    asetKode: string | null;
    asetNama: string | null;
    unit: string | null;
    kegiatan: string;
    jatuhTempo: string;
    jatuhTempoMentah: string;
    terlambatHari: number | null;
    interval: number;
    tiket: { id: number; nomor: string; status: StatusTiket } | null;
};

type KunciKelompok = 'terlewat' | 'tujuhHari' | 'tigaPuluhHari' | 'berikutnya';

type BarisRiwayat = {
    id: number;
    nomor: string;
    tanggal: string;
    asetId: number | null;
    asetKode: string | null;
    asetNama: string | null;
    unit: string | null;
    kegiatan: string;
    petugas: string | null;
};

type Filter = { tab: 'jadwal' | 'riwayat'; dari: string; sampai: string; unit: number | null; kategori: string } & Urut;

type AsetPilihan = { id: number; kode: string; nama: string; unit: string | null; punyaJadwal: boolean };

type Props = {
    jadwal: Record<KunciKelompok, BarisJadwal[]>;
    riwayat: Paginasi<BarisRiwayat> | null;
    filter: Filter;
    daftarAset: AsetPilihan[];
    daftarUnit: { id: number; nama: string }[];
    kategoriAset: string[];
    hariIni: string;
    sorot: number | null;
};

const KELOMPOK: { kunci: KunciKelompok; judul: string }[] = [
    { kunci: 'terlewat', judul: 'Terlewat' },
    { kunci: 'tujuhHari', judul: '7 hari ke depan' },
    { kunci: 'tigaPuluhHari', judul: '30 hari ke depan' },
    { kunci: 'berikutnya', judul: 'Berikutnya' },
];

const kelasTautanKode = 'font-semibold text-brand tabular-nums underline-offset-2 hover:text-brand-tua hover:underline';

const JUMLAH_KOLOM = 7;

const NILAI_URUT_JADWAL: Record<string, (b: BarisJadwal) => string | number | null> = {
    aset: (b) => b.asetKode,
    unit: (b) => b.unit,
    kegiatan: (b) => b.kegiatan,
    jatuhTempo: (b) => b.jatuhTempoMentah,
    interval: (b) => b.interval,
    tiket: (b) => b.tiket?.nomor ?? null,
};

const PILIHAN_URUT_JADWAL: PilihanUrut[] = [
    { kolom: 'aset', label: 'Aset' },
    { kolom: 'unit', label: 'Unit' },
    { kolom: 'kegiatan', label: 'Kegiatan' },
    { kolom: 'jatuhTempo', label: 'Jatuh tempo' },
    { kolom: 'interval', label: 'Interval' },
    { kolom: 'tiket', label: 'Tiket' },
];

function DialogHentikan({ baris, onTutup }: { baris: BarisJadwal | null; onTutup: () => void }) {
    const [mengirim, setMengirim] = useState(false);

    const hentikan = () => {
        if (!baris) return;
        router.post(`/petugas/pemeliharaan/jadwal/${baris.id}/hentikan`, {}, {
            preserveScroll: true,
            onStart: () => setMengirim(true),
            onFinish: () => {
                setMengirim(false);
                onTutup();
            },
        });
    };

    return (
        <Dialog open={baris !== null} onOpenChange={(buka) => !buka && onTutup()}>
            {/* Portal dirender di luar layout, jadi kerapatannya dipasang ulang di sini. */}
            <DialogContent data-kerapatan="rapat" className="bg-white sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="judul-bagian">Hentikan jadwal?</DialogTitle>
                    <DialogDescription className="text-gray-700">
                        {baris && (
                            <>
                                Hentikan jadwal &ldquo;{baris.kegiatan}&rdquo; untuk <span className="font-semibold tabular-nums">{baris.asetKode}</span>? Tiket
                                pemeliharaan baru tidak akan dibuat lagi.
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <Tombol varian="kedua" onClick={onTutup} disabled={mengirim}>
                        Batal
                    </Tombol>
                    <Tombol varian="bahaya" onClick={hentikan} disabled={mengirim}>
                        {mengirim ? 'Menghentikan…' : 'Hentikan jadwal'}
                    </Tombol>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function TabJadwal({ jadwal, sorot }: Pick<Props, 'jadwal' | 'sorot'>) {
    const semua = useMemo(() => KELOMPOK.flatMap((k) => jadwal[k.kunci]), [jadwal]);
    const { hasil, urutan, setUrutan } = useUrut(semua, NILAI_URUT_JADWAL);
    const kepalaUrut = { urutan, onUrut: setUrutan };
    // Pengelompokan waktu akan memecah urutan yang dipilih, jadi dilepas.
    const kelompok = urutan.urut ? [{ kunci: 'terurut', judul: null, baris: hasil }] : KELOMPOK.map((k) => ({ ...k, baris: jadwal[k.kunci] }));
    const [akanDihentikan, setAkanDihentikan] = useState<BarisJadwal | null>(null);
    const [disorot, setDisorot] = useState(sorot);

    // Baris yang baru disimpan disorot sebentar, lalu kembali normal.
    useEffect(() => {
        if (!sorot) return;
        document.getElementById(`jadwal-${sorot}`)?.scrollIntoView({ block: 'center' });
        const jeda = setTimeout(() => setDisorot(null), 2500);
        return () => clearTimeout(jeda);
    }, [sorot]);

    if (semua.length === 0) {
        return (
            <KartuDaftar>
                <KeadaanKosong
                    judul="Belum ada jadwal pemeliharaan."
                    aksi={
                        <TautanTombol href="/petugas/pemeliharaan/jadwal/baru" ikon={Plus}>
                            Jadwal baru
                        </TautanTombol>
                    }
                >
                    Atur jadwal untuk perangkat yang perlu dirawat berkala, misalnya printer atau server.
                </KeadaanKosong>
            </KartuDaftar>
        );
    }

    return (
        <KartuDaftar>
            <PilihUrut pilihan={PILIHAN_URUT_JADWAL} {...kepalaUrut} />
            <Tabel>
                <KepalaTabel>
                    <ThUrut kolom="aset" {...kepalaUrut}>
                        Aset
                    </ThUrut>
                    <ThUrut kolom="unit" className="hidden sm:table-cell" {...kepalaUrut}>
                        Unit
                    </ThUrut>
                    <ThUrut kolom="kegiatan" className="sm:min-w-56" {...kepalaUrut}>
                        Kegiatan
                    </ThUrut>
                    <ThUrut kolom="jatuhTempo" className="hidden sm:table-cell" {...kepalaUrut}>
                        Jatuh tempo
                    </ThUrut>
                    <ThUrut kolom="interval" className="hidden sm:table-cell" {...kepalaUrut}>
                        Interval
                    </ThUrut>
                    <ThUrut kolom="tiket" className="hidden sm:table-cell" {...kepalaUrut}>
                        Tiket
                    </ThUrut>
                    <Th>
                        <span className="sr-only">Aksi</span>
                    </Th>
                </KepalaTabel>
                {kelompok.filter((k) => k.baris.length > 0).map((k) => {
                    return (
                        <IsiTabel key={k.kunci}>
                            {k.judul && (
                                <tr className="bg-gray-50">
                                    <th
                                        scope="colgroup"
                                        colSpan={JUMLAH_KOLOM}
                                        className={cn('px-3 py-1.5 text-left text-sm font-semibold', k.kunci === 'terlewat' ? 'text-amber-800' : 'text-gray-700')}
                                    >
                                        {k.judul} <span className="font-normal text-gray-500 tabular-nums">({k.baris.length})</span>
                                    </th>
                                </tr>
                            )}
                            {k.baris.map((b) => {
                                const isiTempo = (
                                    <>
                                        <span className={b.terlambatHari !== null ? 'font-semibold text-amber-800' : 'text-gray-800'}>{b.jatuhTempo}</span>
                                        {b.terlambatHari !== null && <span className="block text-sm text-amber-800">terlambat {b.terlambatHari} hari</span>}
                                    </>
                                );
                                const isiTiket = b.tiket ? (
                                    <span className="flex flex-col items-start gap-1">
                                        <Link href={`/petugas/tiket/${b.tiket.id}`} className={kelasTautanKode}>
                                            {b.tiket.nomor}
                                        </Link>
                                        <StatusTiketBadge status={b.tiket.status} />
                                    </span>
                                ) : b.terlambatHari !== null ? (
                                    <Penanda ikon={TriangleAlert} className="border-amber-200 bg-amber-50 text-amber-800">
                                        Tiket belum dibuat
                                    </Penanda>
                                ) : null;

                                return (
                                    <Baris
                                        key={b.id}
                                        id={`jadwal-${b.id}`}
                                        className={cn('transition-colors duration-700', disorot === b.id && 'bg-brand-pudar')}
                                    >
                                        <Td className="max-sm:align-top">
                                            <Link href={`/petugas/inventaris/${b.asetId}`} className={cn(kelasTautanKode, 'whitespace-nowrap')}>
                                                {b.asetKode}
                                            </Link>
                                            <span className="block text-sm text-gray-500 sm:whitespace-nowrap">{b.asetNama}</span>
                                            <span className="block text-sm text-gray-700 sm:hidden">{b.unit ?? 'Tanpa unit'}</span>
                                        </Td>
                                        <Td className="hidden whitespace-nowrap sm:table-cell">{b.unit ?? <span className="text-gray-500">Tanpa unit</span>}</Td>
                                        <Td className="text-gray-800 max-sm:w-full max-sm:align-top sm:min-w-56">
                                            {b.kegiatan}
                                            <div className="mt-1.5 flex flex-col items-start gap-1.5 sm:hidden">
                                                <div>
                                                    <span className="block text-sm text-gray-500">Jatuh tempo</span>
                                                    {isiTempo}
                                                    <span className="block text-sm text-gray-500">tiap {b.interval} hari</span>
                                                </div>
                                                {isiTiket}
                                            </div>
                                        </Td>
                                        <Td className="hidden whitespace-nowrap sm:table-cell">{isiTempo}</Td>
                                        <Td className="hidden whitespace-nowrap sm:table-cell">{b.interval} hari</Td>
                                        <Td className="hidden whitespace-nowrap sm:table-cell">{isiTiket ?? <span className="text-gray-500">–</span>}</Td>
                                        <Td className="text-right whitespace-nowrap max-sm:px-1 max-sm:align-top">
                                            <span className="inline-flex items-center gap-1">
                                                <TautanTombol href={`/petugas/pemeliharaan/jadwal/${b.id}/ubah`} varian="teks" ukuran="sm" className="px-2 max-sm:hidden">
                                                    Ubah jadwal
                                                </TautanTombol>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type="button"
                                                            aria-label={`Aksi lain untuk ${b.asetKode}`}
                                                            className="tinggi-kontrol-kecil flex w-11 cursor-pointer items-center justify-center rounded-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900 sm:w-8"
                                                        >
                                                            <MoreHorizontal className="size-4" aria-hidden="true" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="bg-white">
                                                        <DropdownMenuItem asChild className="min-h-11 cursor-pointer sm:hidden">
                                                            <Link href={`/petugas/pemeliharaan/jadwal/${b.id}/ubah`}>Ubah jadwal</Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onSelect={() => setAkanDihentikan(b)} className="cursor-pointer text-red-700 focus:text-red-800 max-sm:min-h-11">
                                                            Hentikan jadwal…
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </span>
                                        </Td>
                                    </Baris>
                                );
                            })}
                        </IsiTabel>
                    );
                })}
            </Tabel>

            <DialogHentikan baris={akanDihentikan} onTutup={() => setAkanDihentikan(null)} />
        </KartuDaftar>
    );
}

function FormCatatPemeliharaan({ daftarAset, hariIni }: { daftarAset: AsetPilihan[]; hariIni: string }) {
    const form = useForm({
        aset_id: null as number | null,
        kegiatan: '',
        tanggal: hariIni,
        tindakan: '',
        catatan_teknis: '',
    });

    const opsiAset = useMemo(() => daftarAset.map((a) => ({ id: a.id, label: `${a.kode}, ${a.nama}`, keterangan: a.unit ?? 'Tanpa unit' })), [daftarAset]);

    const kosongkan = () => {
        form.reset();
        form.clearErrors();
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post('/petugas/pemeliharaan/catat', { preserveScroll: true, onSuccess: kosongkan });
    };

    return (
        <KartuForm
            onSubmit={kirim}
            judul="Catat pemeliharaan"
            keterangan="Untuk perawatan yang dikerjakan di luar jadwal. Jadwal berkala aset tidak ikut bergeser."
        >
            <Isian label="Aset" htmlFor="aset_catat" error={form.errors.aset_id}>
                <Combobox
                    id="aset_catat"
                    opsi={opsiAset}
                    nilai={form.data.aset_id}
                    onChange={(id) => form.setData('aset_id', id)}
                    placeholder="Ketik kode atau nama aset"
                    invalid={!!form.errors.aset_id}
                />
            </Isian>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-1">
                <Isian label="Kegiatan" htmlFor="kegiatan_catat" error={form.errors.kegiatan}>
                    <Input
                        id="kegiatan_catat"
                        placeholder="Contoh: pembersihan roller karena kertas sering macet"
                        value={form.data.kegiatan}
                        onChange={(e) => form.setData('kegiatan', e.target.value)}
                        aria-invalid={!!form.errors.kegiatan}
                    />
                </Isian>
                <Isian label="Tanggal dikerjakan" htmlFor="tanggal_catat" error={form.errors.tanggal}>
                    <Input
                        id="tanggal_catat"
                        type="date"
                        max={hariIni}
                        value={form.data.tanggal}
                        onChange={(e) => form.setData('tanggal', e.target.value)}
                        aria-invalid={!!form.errors.tanggal}
                    />
                </Isian>
            </div>
            <Isian label="Yang dikerjakan" htmlFor="tindakan_catat" error={form.errors.tindakan}>
                <Textarea
                    id="tindakan_catat"
                    rows={3}
                    value={form.data.tindakan}
                    onChange={(e) => form.setData('tindakan', e.target.value)}
                    aria-invalid={!!form.errors.tindakan}
                />
            </Isian>
            <Isian label="Catatan teknis" htmlFor="catatan_catat" error={form.errors.catatan_teknis} petunjuk="Boleh dilewati. Hanya untuk petugas TI.">
                <Textarea id="catatan_catat" rows={2} value={form.data.catatan_teknis} onChange={(e) => form.setData('catatan_teknis', e.target.value)} />
            </Isian>
            <div className="flex gap-2">
                <Tombol type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Simpan pemeliharaan'}
                </Tombol>
                <Tombol varian="kedua" onClick={kosongkan}>
                    Batal
                </Tombol>
            </div>
        </KartuForm>
    );
}

function TabRiwayat({ riwayat, filter, daftarUnit, kategoriAset, daftarAset, hariIni }: Pick<Props, 'riwayat' | 'filter' | 'daftarUnit' | 'kategoriAset' | 'daftarAset' | 'hariIni'>) {
    const terapkan = (ubah: Partial<Filter>) => {
        const nilai = { ...filter, ...ubah, tab: 'riwayat' };
        const params = Object.fromEntries(Object.entries(nilai).filter(([k, v]) => v !== '' && v !== null && (k !== 'arah' || nilai.urut)));
        router.get('/petugas/pemeliharaan', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const kepalaUrut = { urutan: { urut: filter.urut, arah: filter.arah }, onUrut: terapkan };
    const adaSaringan = !!(filter.dari || filter.sampai || filter.unit || filter.kategori);
    const hapusSaringan = () => router.get('/petugas/pemeliharaan', { tab: 'riwayat' }, { preserveScroll: true, replace: true });

    return (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-wrap items-end gap-2">
                    <label className="flex flex-col gap-1 text-sm text-gray-500">
                        Dari
                        <Input varian="saring" type="date" value={filter.dari} onChange={(e) => terapkan({ dari: e.target.value })} />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-gray-500">
                        Sampai
                        <Input varian="saring" type="date" value={filter.sampai} onChange={(e) => terapkan({ sampai: e.target.value })} />
                    </label>
                    <Select varian="saring" aria-label="Saring unit" value={filter.unit ?? ''} onChange={(e) => terapkan({ unit: e.target.value ? Number(e.target.value) : null })}>
                        <option value="">Semua unit</option>
                        {daftarUnit.map((u) => (
                            <option key={u.id} value={u.id}>
                                {u.nama}
                            </option>
                        ))}
                    </Select>
                    <Select varian="saring" aria-label="Saring kategori aset" value={filter.kategori} onChange={(e) => terapkan({ kategori: e.target.value })}>
                        <option value="">Semua kategori</option>
                        {kategoriAset.map((k) => (
                            <option key={k} value={k}>
                                {k}
                            </option>
                        ))}
                    </Select>
                    {adaSaringan && (
                        <Tombol varian="teks" ukuran="md" className="px-2" onClick={hapusSaringan}>
                            Hapus saringan
                        </Tombol>
                    )}
                </div>

                <KartuDaftar>
                    {!riwayat || riwayat.data.length === 0 ? (
                        <KeadaanKosong
                            aksi={
                                adaSaringan && (
                                    <Tombol varian="kedua" onClick={hapusSaringan}>
                                        Hapus saringan
                                    </Tombol>
                                )
                            }
                        >
                            {adaSaringan ? 'Tidak ada pemeliharaan yang cocok dengan saringan ini.' : 'Belum ada pemeliharaan yang selesai.'}
                        </KeadaanKosong>
                    ) : (
                        <Tabel>
                            <KepalaTabel>
                                <ThUrut kolom="tanggal" arahAwal="turun" {...kepalaUrut}>
                                    Tanggal
                                </ThUrut>
                                <ThUrut kolom="aset" {...kepalaUrut}>
                                    Aset
                                </ThUrut>
                                <ThUrut kolom="unit" className="hidden md:table-cell" {...kepalaUrut}>
                                    Unit
                                </ThUrut>
                                <ThUrut kolom="kegiatan" {...kepalaUrut}>
                                    Kegiatan
                                </ThUrut>
                                <ThUrut kolom="petugas" className="hidden sm:table-cell" {...kepalaUrut}>
                                    Petugas
                                </ThUrut>
                            </KepalaTabel>
                            <IsiTabel>
                                {riwayat.data.map((r) => (
                                    <Baris key={r.id} onClick={() => router.visit(`/petugas/tiket/${r.id}`)}>
                                        <Td className="whitespace-nowrap tabular-nums">{r.tanggal}</Td>
                                        <Td>
                                            <span className="font-semibold whitespace-nowrap text-gray-900 tabular-nums">{r.asetKode ?? '–'}</span>
                                            {r.asetNama && <span className="block text-sm text-gray-500">{r.asetNama}</span>}
                                        </Td>
                                        <Td className="hidden md:table-cell">{r.unit ?? '–'}</Td>
                                        <Td className="text-gray-800">{r.kegiatan}</Td>
                                        <Td className="hidden sm:table-cell">{r.petugas ?? '–'}</Td>
                                    </Baris>
                                ))}
                            </IsiTabel>
                        </Tabel>
                    )}

                    {riwayat && <BarisPaginasi data={riwayat} hanyaBilaBerhalaman />}
                </KartuDaftar>
            </div>

            <div className="lg:sticky lg:top-4">
                <FormCatatPemeliharaan daftarAset={daftarAset} hariIni={hariIni} />
            </div>
        </div>
    );
}

export default function Pemeliharaan(props: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const { filter, jadwal } = props;

    return (
        <>
            <Head title="Pemeliharaan" />

            <div className="flex flex-col gap-4">
                <KepalaHalaman
                    judul="Pemeliharaan"
                    keterangan={jadwal.terlewat.length > 0 ? `${jadwal.terlewat.length} jadwal terlewat` : 'Tidak ada jadwal yang terlewat'}
                    aksi={
                        <TautanTombol href="/petugas/pemeliharaan/jadwal/baru" ikon={Plus}>
                            Jadwal baru
                        </TautanTombol>
                    }
                />

                <PesanSukses pesan={sukses} />

                <Tab
                    label="Tab pemeliharaan"
                    item={[
                        { href: '/petugas/pemeliharaan', label: 'Jadwal', aktif: filter.tab === 'jadwal' },
                        { href: '/petugas/pemeliharaan?tab=riwayat', label: 'Riwayat', aktif: filter.tab === 'riwayat' },
                    ]}
                />

                {filter.tab === 'jadwal' ? (
                    <TabJadwal jadwal={props.jadwal} sorot={props.sorot} />
                ) : (
                    <TabRiwayat
                        riwayat={props.riwayat}
                        filter={filter}
                        daftarUnit={props.daftarUnit}
                        kategoriAset={props.kategoriAset}
                        daftarAset={props.daftarAset}
                        hariIni={props.hariIni}
                    />
                )}
            </div>
        </>
    );
}
