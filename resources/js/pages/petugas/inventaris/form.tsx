import { Head, useForm, usePage } from '@inertiajs/react';
import { useMemo, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import Combobox from '@/components/ui-layanan/combobox';
import { Input, Textarea } from '@/components/ui-layanan/input';
import { Isian, KelompokPilihan, Petunjuk, TambahanLabel } from '@/components/ui-layanan/isian';
import { Bagian, KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import KondisiBadge, { type KondisiAset } from '@/components/ui-layanan/kondisi-badge';
import { Pemberitahuan, PesanSukses } from '@/components/ui-layanan/pesan';
import StatusAsetTeks, { type StatusAset } from '@/components/ui-layanan/status-aset';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import { DaftarRadio } from '@/components/ui-layanan/tombol-pilihan';
import type { SharedProps } from '@/types/layanan';

type Pilihan = { nilai: string; label: string };

type DataAset = {
    id: number;
    kode_inventaris: string;
    nama: string;
    kategori: string;
    merek_tipe: string;
    nomor_seri: string;
    unit_id: number | null;
    lokasi: string;
    kondisi: string;
    status: string;
    tanggal_perolehan: string;
    keterangan: string;
};

type Props = {
    aset: DataAset | null;
    daftarUnit: { id: number; nama: string }[];
    daftarKategori: string[];
    pilihanKondisi: Pilihan[];
    pilihanStatus: Pilihan[];
};

/** Penanda "Tanpa unit" di sisi form; dikirim ke server sebagai null. null berarti unit belum dipilih. */
const TANPA_UNIT = 0;

/** Urutan di layar, dipakai untuk menggulir ke galat yang paling atas. */
const URUTAN_BIDANG = [
    'kode_inventaris',
    'nomor_seri',
    'nama',
    'kategori',
    'merek_tipe',
    'unit_id',
    'lokasi',
    'kondisi',
    'status',
    'tanggal_perolehan',
    'keterangan',
];

const normal = (teks: string) => teks.toLowerCase().replace(/\s+/g, '');

export default function FormAset({ aset, daftarUnit, daftarKategori, pilihanKondisi, pilihanStatus }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const ubah = aset !== null;

    const form = useForm({
        kode_inventaris: aset?.kode_inventaris ?? '',
        nama: aset?.nama ?? '',
        kategori: aset?.kategori ?? '',
        merek_tipe: aset?.merek_tipe ?? '',
        nomor_seri: aset?.nomor_seri ?? '',
        unit_id: aset ? (aset.unit_id ?? TANPA_UNIT) : (null as number | null),
        lokasi: aset?.lokasi ?? '',
        kondisi: aset?.kondisi ?? 'baik',
        status: aset?.status ?? 'dipakai',
        tanggal_perolehan: aset?.tanggal_perolehan ?? '',
        keterangan: aset?.keterangan ?? '',
    });

    const opsiUnit = useMemo(
        () => [{ id: TANPA_UNIT, label: 'Tanpa unit (gudang TI)' }, ...daftarUnit.map((u) => ({ id: u.id, label: u.nama }))],
        [daftarUnit],
    );
    const opsiKategori = useMemo(() => daftarKategori.map((k, i) => ({ id: i, label: k })), [daftarKategori]);

    // Kategori yang sama setelah huruf besar/kecil dan spasi diabaikan, tetapi bukan persis yang diketik.
    const kategoriSerupa =
        form.data.kategori.trim() !== '' && !daftarKategori.includes(form.data.kategori)
            ? daftarKategori.find((k) => normal(k) === normal(form.data.kategori))
            : undefined;

    // Peringatan ringan: backend tidak memvalidasi kombinasi ini, dan penyimpanan tidak diblokir.
    const peringatan: string[] = [];
    if (form.data.status === 'dipakai' && form.data.unit_id === TANPA_UNIT) {
        peringatan.push('Status Dipakai tetapi aset ini tanpa unit. Tetap bisa disimpan, pastikan sudah benar.');
    }
    if (form.data.status === 'dalam_perbaikan' && form.data.kondisi === 'baik') {
        peringatan.push('Status Dalam perbaikan tetapi kondisinya Baik. Tetap bisa disimpan, pastikan sudah benar.');
    }

    const gulirKeGalat = (galat: Record<string, string>) => {
        const bidang = URUTAN_BIDANG.find((k) => galat[k]);
        if (!bidang) return;

        const kotak = document.getElementById(`bidang-${bidang}`);
        kotak?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        kotak?.querySelector<HTMLElement>('input, textarea, select, button')?.focus({ preventScroll: true });
    };

    const simpan = (tambahLagi: boolean) => {
        if (form.data.unit_id === null) {
            const galat = 'Pilih unit, atau “Tanpa unit” untuk aset di gudang.';
            form.setError('unit_id', galat);
            gulirKeGalat({ unit_id: galat });
            return;
        }

        form.transform((d) => ({ ...d, unit_id: d.unit_id === TANPA_UNIT ? null : d.unit_id, tambah_lagi: tambahLagi }));

        if (ubah) {
            form.put(`/petugas/inventaris/${aset.id}`, { onError: gulirKeGalat });
            return;
        }

        // Unit, Kategori, Kondisi, dan Status dipertahankan untuk mendata banyak aset sekaligus.
        const { unit_id, kategori, kondisi, status } = form.data;
        form.post('/petugas/inventaris', {
            onError: gulirKeGalat,
            ...(tambahLagi && {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    form.setData({
                        kode_inventaris: '',
                        nama: '',
                        kategori,
                        merek_tipe: '',
                        nomor_seri: '',
                        unit_id,
                        lokasi: '',
                        kondisi,
                        status,
                        tanggal_perolehan: '',
                        keterangan: '',
                    });
                    form.clearErrors();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    document.getElementById('kode_inventaris')?.focus({ preventScroll: true });
                },
            }),
        });
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        simpan(false);
    };

    // Capture, supaya Ctrl+Enter tidak lebih dulu dipakai combobox yang sedang terbuka.
    const tekanDiForm = (e: KeyboardEvent<HTMLFormElement>) => {
        if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        e.stopPropagation();
        if (!form.processing) simpan(false);
    };

    // Huruf besar otomatis saat diketik; posisi kursor dijaga supaya mengedit di tengah kode tidak melompat.
    const ketikKode = (e: ChangeEvent<HTMLInputElement>) => {
        const kolom = e.target;
        const posisi = kolom.selectionStart;
        form.setData('kode_inventaris', kolom.value.toUpperCase());
        requestAnimationFrame(() => kolom.setSelectionRange(posisi, posisi));
    };

    const teks = (kunci: 'nama' | 'merek_tipe' | 'nomor_seri' | 'lokasi', extra: { placeholder?: string } = {}) => (
        <Input id={kunci} value={form.data[kunci]} onChange={(e) => form.setData(kunci, e.target.value)} aria-invalid={!!form.errors[kunci]} {...extra} />
    );

    const judul = ubah ? `Ubah aset ${aset.kode_inventaris}` : 'Tambah aset';

    return (
        <>
            <Head title={judul} />

            <div className="flex max-w-180 flex-col gap-4">
                <KepalaHalaman remah={[{ label: 'Inventaris', href: '/petugas/inventaris' }, { label: ubah ? 'Ubah aset' : 'Tambah aset' }]} judul={judul} />

                <PesanSukses pesan={sukses} />

                <KartuForm onSubmit={kirim} onKeyDownCapture={tekanDiForm} className="gap-5">
                    <Bagian judul="Identitas">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div id="bidang-kode_inventaris">
                                <Isian label="Kode inventaris" htmlFor="kode_inventaris" error={form.errors.kode_inventaris} petunjuk="Sesuai label inventaris di perangkat.">
                                    <Input
                                        id="kode_inventaris"
                                        autoFocus={!ubah}
                                        placeholder="Contoh: PRN-FAR-01"
                                        value={form.data.kode_inventaris}
                                        onChange={ketikKode}
                                        aria-invalid={!!form.errors.kode_inventaris}
                                    />
                                </Isian>
                            </div>
                            <div id="bidang-nomor_seri">
                                <Isian label="Nomor seri" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="nomor_seri" error={form.errors.nomor_seri}>
                                    {teks('nomor_seri')}
                                </Isian>
                            </div>
                        </div>

                        <div id="bidang-nama">
                            <Isian label="Nama" htmlFor="nama" error={form.errors.nama}>
                                {teks('nama', { placeholder: 'Contoh: Printer resep' })}
                            </Isian>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div id="bidang-kategori">
                                <Isian
                                    label="Kategori"
                                    htmlFor="kategori"
                                    error={form.errors.kategori}
                                    petunjuk={
                                        kategoriSerupa ? (
                                            <>
                                                Sudah ada kategori “{kategoriSerupa}”.{' '}
                                                <Tombol varian="teks" onClick={() => form.setData('kategori', kategoriSerupa)}>
                                                    Pakai “{kategoriSerupa}”
                                                </Tombol>
                                            </>
                                        ) : (
                                            'Pilih dari saran atau ketik baru.'
                                        )
                                    }
                                >
                                    <Combobox
                                        id="kategori"
                                        opsi={opsiKategori}
                                        bebas={{ teks: form.data.kategori, onChange: (t) => form.setData('kategori', t) }}
                                        invalid={!!form.errors.kategori}
                                    />
                                </Isian>
                            </div>
                            <div id="bidang-merek_tipe">
                                <Isian label="Merek dan tipe" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="merek_tipe" error={form.errors.merek_tipe}>
                                    {teks('merek_tipe', { placeholder: 'Contoh: Epson LX-310' })}
                                </Isian>
                            </div>
                        </div>
                    </Bagian>

                    <Bagian judul="Penempatan" className="border-t border-gray-200 pt-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div id="bidang-unit_id">
                                <Isian label="Unit" htmlFor="unit_id" error={form.errors.unit_id}>
                                    <Combobox
                                        id="unit_id"
                                        opsi={opsiUnit}
                                        nilai={form.data.unit_id}
                                        onChange={(id) => {
                                            form.setData('unit_id', id);
                                            form.clearErrors('unit_id');
                                        }}
                                        placeholder="Ketik untuk mencari unit"
                                        invalid={!!form.errors.unit_id}
                                    />
                                </Isian>
                            </div>
                            <div id="bidang-lokasi">
                                <Isian
                                    label="Lokasi"
                                    tambahan={<TambahanLabel>(opsional)</TambahanLabel>}
                                    htmlFor="lokasi"
                                    error={form.errors.lokasi}
                                    petunjuk="Posisi persisnya, supaya mudah dicari."
                                >
                                    {teks('lokasi', { placeholder: 'Contoh: meja resep rawat jalan' })}
                                </Isian>
                            </div>
                        </div>
                    </Bagian>

                    <Bagian judul="Keadaan" className="border-t border-gray-200 pt-4">
                        <div id="bidang-kondisi">
                            <KelompokPilihan legend="Kondisi" error={form.errors.kondisi}>
                                <Petunjuk className="-mt-1">Keadaan fisik perangkat.</Petunjuk>
                                <DaftarRadio
                                    label="Kondisi"
                                    nilai={form.data.kondisi}
                                    opsi={pilihanKondisi.map((p) => ({ kunci: p.nilai, label: <KondisiBadge kondisi={p.nilai as KondisiAset} label={p.label} /> }))}
                                    onChange={(k) => form.setData('kondisi', k)}
                                    className="flex flex-wrap gap-2"
                                />
                            </KelompokPilihan>
                        </div>

                        <div id="bidang-status">
                            <KelompokPilihan legend="Status" error={form.errors.status}>
                                <Petunjuk className="-mt-1">Sedang dipakai atau tidak. Aset yang tidak dipakai lagi cukup diberi status Tidak dipakai.</Petunjuk>
                                <DaftarRadio
                                    label="Status"
                                    nilai={form.data.status}
                                    opsi={pilihanStatus.map((p) => ({ kunci: p.nilai, label: <StatusAsetTeks status={p.nilai as StatusAset} label={p.label} /> }))}
                                    onChange={(k) => form.setData('status', k)}
                                    className="flex flex-wrap gap-2"
                                />
                            </KelompokPilihan>
                        </div>

                        {peringatan.length > 0 && (
                            <Pemberitahuan nada="info" role="status">
                                {peringatan.map((p) => (
                                    <p key={p}>{p}</p>
                                ))}
                            </Pemberitahuan>
                        )}

                        <div id="bidang-tanggal_perolehan" className="max-w-xs">
                            <Isian label="Tanggal perolehan" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="tanggal_perolehan" error={form.errors.tanggal_perolehan}>
                                <Input
                                    id="tanggal_perolehan"
                                    type="date"
                                    value={form.data.tanggal_perolehan}
                                    onChange={(e) => form.setData('tanggal_perolehan', e.target.value)}
                                    aria-invalid={!!form.errors.tanggal_perolehan}
                                />
                            </Isian>
                        </div>

                        <div id="bidang-keterangan">
                            <Isian label="Keterangan" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="keterangan" error={form.errors.keterangan}>
                                <Textarea
                                    id="keterangan"
                                    rows={2}
                                    value={form.data.keterangan}
                                    onChange={(e) => form.setData('keterangan', e.target.value)}
                                    aria-invalid={!!form.errors.keterangan}
                                />
                            </Isian>
                        </div>
                    </Bagian>

                    <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-4">
                        <Tombol type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : ubah ? 'Simpan perubahan' : 'Simpan aset'}
                        </Tombol>
                        {!ubah && (
                            <Tombol varian="kedua" onClick={() => simpan(true)} disabled={form.processing}>
                                Simpan dan tambah lagi
                            </Tombol>
                        )}
                        <TautanTombol href={ubah ? `/petugas/inventaris/${aset.id}` : '/petugas/inventaris'} varian="kedua">
                            Batal
                        </TautanTombol>
                        <Petunjuk className="max-sm:hidden sm:ml-auto">Ctrl + Enter untuk menyimpan</Petunjuk>
                    </div>
                </KartuForm>
            </div>
        </>
    );
}
