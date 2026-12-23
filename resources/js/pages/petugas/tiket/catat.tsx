import { Head, useForm } from '@inertiajs/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import Combobox from '@/components/ui-layanan/combobox';
import { Input, Textarea } from '@/components/ui-layanan/input';
import { Isian, KelompokPilihan, PesanGalat, Petunjuk, TambahanLabel } from '@/components/ui-layanan/isian';
import { KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Pemberitahuan } from '@/components/ui-layanan/pesan';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import { SaringSegmen } from '@/components/ui-layanan/saring-segmen';
import { kelasTombol, TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import { DaftarRadio } from '@/components/ui-layanan/tombol-pilihan';
import UnggahFoto from '@/components/ui-layanan/unggah-foto';
import type { Kanal, Prioritas } from '@/types/layanan';

type JenisKeluhan = { id: number; kategori_id: number; nama: string; prioritas_bawaan: Prioritas };
type Kategori = { id: number; nama_petugas: string; jenis_keluhan: JenisKeluhan[] };
type Aset = { id: number; kode_inventaris: string; nama: string; unit_id: number | null };
type TiketSerupa = { id: number; nomor: string };

type Props = {
    daftarUnit: { id: number; nama: string; lokasi: string | null }[];
    daftarKategori: Kategori[];
    daftarAset: Aset[];
    tercatat: { id: number; nomor: string } | null;
    awal: { unit_id: number; aset_id: number } | null;
};

const PILIHAN_KANAL: { nilai: Kanal; label: string }[] = [
    { nilai: 'telepon', label: 'Telepon' },
    { nilai: 'whatsapp', label: 'WhatsApp' },
    { nilai: 'kunjungan', label: 'Kunjungan' },
];

const DAFTAR_PRIORITAS: Prioritas[] = ['darurat', 'tinggi', 'normal', 'rendah'];

const LABEL_PRIORITAS: Record<Prioritas, string> = { darurat: 'Darurat', tinggi: 'Tinggi', normal: 'Normal', rendah: 'Rendah' };

/** Urutan di layar, dipakai untuk menggulir ke galat yang paling atas. */
const URUTAN_BIDANG = ['kanal', 'unit_id', 'nama_pelapor', 'kategori_id', 'jenis_keluhan_id', 'prioritas', 'alasan_prioritas', 'deskripsi', 'aset_id', 'lampiran'];

const TIDAK_ADA = 'tidak-ada';

export default function CatatTiket({ daftarUnit, daftarKategori, daftarAset, tercatat, awal }: Props) {
    const [pesanTerlihat, setPesanTerlihat] = useState(!!tercatat);
    const [tambahanTerbuka, setTambahanTerbuka] = useState(!!awal);
    const [tidakAdaDiDaftar, setTidakAdaDiDaftar] = useState(false);
    const [pilihPrioritasTerbuka, setPilihPrioritasTerbuka] = useState(false);
    const [serupa, setSerupa] = useState<TiketSerupa[]>([]);

    const form = useForm({
        unit_id: awal?.unit_id ?? (null as number | null),
        nama_pelapor: '',
        kategori_id: null as number | null,
        jenis_keluhan_id: null as number | null,
        deskripsi: '',
        kanal: 'telepon' as Kanal,
        aset_id: awal?.aset_id ?? (null as number | null),
        prioritas: null as Prioritas | null,
        alasan_prioritas: '',
        lampiran: null as File | null,
    });

    const kategori = daftarKategori.find((k) => k.id === form.data.kategori_id);
    const jenis = kategori?.jenis_keluhan.find((j) => j.id === form.data.jenis_keluhan_id);
    const prioritasBawaan: Prioritas = jenis?.prioritas_bawaan ?? 'normal';
    const prioritasBerlaku: Prioritas = form.data.prioritas ?? prioritasBawaan;
    const prioritasDiubah = form.data.prioritas !== null && form.data.prioritas !== prioritasBawaan;

    const opsiUnit = useMemo(() => daftarUnit.map((u) => ({ id: u.id, label: u.nama, keterangan: u.lokasi ?? undefined })), [daftarUnit]);
    const opsiAset = useMemo(
        () =>
            daftarAset
                .filter((a) => a.unit_id === form.data.unit_id)
                .map((a) => ({ id: a.id, label: `${a.kode_inventaris}, ${a.nama}` })),
        [daftarAset, form.data.unit_id],
    );

    // Peringatan ringan saja: tidak memblokir penyimpanan, dan gagal diam-diam bila permintaannya gagal.
    useEffect(() => {
        const { unit_id, kategori_id } = form.data;
        setSerupa([]);
        if (unit_id === null || kategori_id === null) return;

        const batal = new AbortController();
        fetch(`/petugas/tiket/serupa?unit_id=${unit_id}&kategori_id=${kategori_id}`, {
            headers: { Accept: 'application/json' },
            signal: batal.signal,
        })
            .then((r) => (r.ok ? (r.json() as Promise<TiketSerupa[]>) : []))
            .then(setSerupa)
            .catch(() => {});

        return () => batal.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.data.unit_id, form.data.kategori_id]);

    const pilihUnit = (id: number | null) => form.setData((d) => ({ ...d, unit_id: id, aset_id: null }));

    // Prioritas bawaan ikut jenis keluhan, jadi ubahan prioritas sebelumnya dilepas supaya "Bawaan: ..." tidak menyesatkan.
    const lepasUbahanPrioritas = (d: typeof form.data) => ({ ...d, prioritas: null, alasan_prioritas: '' });

    const pilihKategori = (id: number) => {
        form.setData((d) => ({ ...lepasUbahanPrioritas(d), kategori_id: id, jenis_keluhan_id: null }));
        setTidakAdaDiDaftar(false);
        setPilihPrioritasTerbuka(false);
    };

    const pilihJenis = (id: number | null) => {
        form.setData((d) => ({ ...lepasUbahanPrioritas(d), jenis_keluhan_id: id }));
        setTidakAdaDiDaftar(id === null);
        setPilihPrioritasTerbuka(false);
    };

    const pilihPrioritas = (p: Prioritas) => {
        const kembaliKeBawaan = p === prioritasBawaan;
        form.setData((d) => ({ ...d, prioritas: kembaliKeBawaan ? null : p, alasan_prioritas: kembaliKeBawaan ? '' : d.alasan_prioritas }));
    };

    const catatLagi = () => {
        setPesanTerlihat(false);
        document.getElementById('unit_id')?.focus();
    };

    const gulirKeGalat = (galat: Record<string, string>) => {
        const bidang = URUTAN_BIDANG.find((k) => galat[k]);
        if (!bidang) return;

        // Aset dan lampiran ada di dalam isian tambahan yang bisa sedang tertutup.
        if (bidang === 'aset_id' || bidang === 'lampiran') flushSync(() => setTambahanTerbuka(true));

        const kotak = document.getElementById(`bidang-${bidang}`);
        kotak?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        kotak?.querySelector<HTMLElement>('input, textarea, select, button')?.focus({ preventScroll: true });
    };

    const kirim = (e?: FormEvent) => {
        e?.preventDefault();
        form.post('/petugas/tiket', { preserveScroll: true, onError: gulirKeGalat });
    };

    // Isi form dikosongkan, Kanal dipertahankan untuk telepon yang datang beruntun.
    const kirimDanCatatLagi = () => {
        const kanal = form.data.kanal;
        form.post('/petugas/tiket', {
            preserveScroll: true,
            preserveState: true,
            onError: gulirKeGalat,
            onSuccess: () => {
                form.setData({
                    unit_id: null,
                    nama_pelapor: '',
                    kategori_id: null,
                    jenis_keluhan_id: null,
                    deskripsi: '',
                    kanal,
                    aset_id: null,
                    prioritas: null,
                    alasan_prioritas: '',
                    lampiran: null,
                });
                form.clearErrors();
                setTidakAdaDiDaftar(false);
                setPilihPrioritasTerbuka(false);
                setTambahanTerbuka(false);
                setPesanTerlihat(true);
                document.getElementById('unit_id')?.focus();
            },
        });
    };

    // Capture, supaya Ctrl+Enter tidak lebih dulu dipakai combobox yang sedang terbuka.
    const tekanDiForm = (e: KeyboardEvent<HTMLFormElement>) => {
        if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        e.stopPropagation();
        if (!form.processing) kirim();
    };

    const opsiJenis = kategori
        ? [
              ...kategori.jenis_keluhan.map((j) => ({ kunci: j.id as number | typeof TIDAK_ADA, label: j.nama })),
              { kunci: TIDAK_ADA as number | typeof TIDAK_ADA, label: 'Tidak ada di daftar' },
          ]
        : [];

    return (
        <>
            <Head title="Catat tiket baru" />

            <div className="flex max-w-180 flex-col gap-4">
                <KepalaHalaman remah={[{ label: 'Tiket', href: '/petugas/tiket' }, { label: 'Catat tiket baru' }]} judul="Catat tiket baru" />

                {pesanTerlihat && tercatat && (
                    <Pemberitahuan
                        nada="sukses"
                        role="status"
                        aksi={
                            <>
                                <TautanTombol href={`/petugas/tiket/${tercatat.id}?terima=1`}>Terima sekarang</TautanTombol>
                                <Tombol varian="kedua" onClick={catatLagi}>
                                    Catat tiket lain
                                </Tombol>
                            </>
                        }
                    >
                        Tiket <strong className="tabular-nums">{tercatat.nomor}</strong> tersimpan.
                    </Pemberitahuan>
                )}

                <KartuForm onSubmit={kirim} onKeyDownCapture={tekanDiForm}>
                    <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
                        <div id="bidang-kanal">
                            <KelompokPilihan legend="Kanal" error={form.errors.kanal}>
                                <SaringSegmen radio label="Kanal" nilai={form.data.kanal} onChange={(k) => form.setData('kanal', k)} pilihan={PILIHAN_KANAL} />
                            </KelompokPilihan>
                        </div>

                        <div id="bidang-unit_id">
                            <Isian label="Unit" htmlFor="unit_id" error={form.errors.unit_id}>
                                <Combobox
                                    id="unit_id"
                                    opsi={opsiUnit}
                                    nilai={form.data.unit_id}
                                    onChange={pilihUnit}
                                    placeholder="Ketik untuk mencari unit"
                                    autoFocus={!tercatat}
                                    invalid={!!form.errors.unit_id}
                                    kosong="Unit tidak ditemukan. Tambahkan dulu di Pengaturan > Unit."
                                />
                            </Isian>
                        </div>
                    </div>

                    <div id="bidang-nama_pelapor">
                        <Isian label="Nama pelapor" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="nama_pelapor" error={form.errors.nama_pelapor}>
                            <Input
                                id="nama_pelapor"
                                value={form.data.nama_pelapor}
                                onChange={(e) => form.setData('nama_pelapor', e.target.value)}
                                aria-invalid={!!form.errors.nama_pelapor}
                            />
                        </Isian>
                    </div>

                    <div id="bidang-kategori_id">
                        <KelompokPilihan legend="Kategori" error={form.errors.kategori_id}>
                            <DaftarRadio
                                label="Kategori"
                                nilai={form.data.kategori_id}
                                opsi={daftarKategori.map((k) => ({ kunci: k.id, label: k.nama_petugas }))}
                                onChange={pilihKategori}
                                centang
                                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                            />
                        </KelompokPilihan>
                    </div>

                    {serupa.length > 0 && (
                        <Pemberitahuan nada="info" role="status">
                            Ada tiket terbuka serupa dari unit ini:{' '}
                            {serupa.map((t, i) => (
                                <span key={t.id}>
                                    {i > 0 && ', '}
                                    <a
                                        href={`/petugas/tiket/${t.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={kelasTombol({ varian: 'teks' }, 'tabular-nums')}
                                    >
                                        {t.nomor}
                                        <span className="sr-only"> (buka di tab baru)</span>
                                    </a>
                                </span>
                            ))}
                        </Pemberitahuan>
                    )}

                    {kategori && (
                        <div id="bidang-jenis_keluhan_id">
                            <KelompokPilihan legend="Jenis keluhan" error={form.errors.jenis_keluhan_id}>
                                <DaftarRadio
                                    label="Jenis keluhan"
                                    nilai={form.data.jenis_keluhan_id ?? (tidakAdaDiDaftar ? TIDAK_ADA : null)}
                                    opsi={opsiJenis}
                                    onChange={(k) => pilihJenis(k === TIDAK_ADA ? null : (k as number))}
                                    centang
                                    className="flex flex-wrap gap-2"
                                />
                            </KelompokPilihan>
                        </div>
                    )}

                    {(jenis || tidakAdaDiDaftar) && (
                        <div id="bidang-prioritas" className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-gray-800">Prioritas:</span>
                                <PrioritasBadge prioritas={prioritasBerlaku} />
                                {prioritasDiubah && (
                                    <>
                                        <Petunjuk>Bawaan: {LABEL_PRIORITAS[prioritasBawaan]}</Petunjuk>
                                        <Tombol varian="teks" onClick={() => form.setData((d) => lepasUbahanPrioritas(d))}>
                                            Kembalikan
                                        </Tombol>
                                    </>
                                )}
                                <span aria-hidden="true" className="text-gray-400">
                                    ·
                                </span>
                                <Tombol varian="teks" onClick={() => setPilihPrioritasTerbuka((v) => !v)} aria-expanded={pilihPrioritasTerbuka}>
                                    {pilihPrioritasTerbuka ? 'Tutup' : 'Ubah'}
                                </Tombol>
                            </div>

                            {pilihPrioritasTerbuka && (
                                <DaftarRadio
                                    label="Prioritas"
                                    nilai={prioritasBerlaku}
                                    opsi={DAFTAR_PRIORITAS.map((p) => ({ kunci: p, label: <PrioritasBadge prioritas={p} /> }))}
                                    onChange={pilihPrioritas}
                                    className="flex flex-wrap gap-2"
                                />
                            )}
                            <PesanGalat>{form.errors.prioritas}</PesanGalat>

                            {prioritasDiubah && (
                                <div id="bidang-alasan_prioritas">
                                    <Isian label="Alasan mengubah prioritas" htmlFor="alasan_prioritas" error={form.errors.alasan_prioritas}>
                                        <Textarea
                                            id="alasan_prioritas"
                                            rows={2}
                                            value={form.data.alasan_prioritas}
                                            onChange={(e) => form.setData('alasan_prioritas', e.target.value)}
                                            aria-invalid={!!form.errors.alasan_prioritas}
                                        />
                                    </Isian>
                                </div>
                            )}
                        </div>
                    )}

                    <div id="bidang-deskripsi">
                        <Isian label="Deskripsi keluhan" htmlFor="deskripsi" error={form.errors.deskripsi}>
                            <Textarea
                                id="deskripsi"
                                rows={3}
                                placeholder="Tulis apa adanya seperti yang disampaikan pelapor."
                                value={form.data.deskripsi}
                                onChange={(e) => form.setData('deskripsi', e.target.value)}
                                aria-invalid={!!form.errors.deskripsi}
                            />
                        </Isian>
                    </div>

                    <div className="border-t border-gray-200 pt-2">
                        <Tombol
                            varian="teks"
                            ukuran="md"
                            ikon={tambahanTerbuka ? ChevronUp : ChevronDown}
                            onClick={() => setTambahanTerbuka((v) => !v)}
                            aria-expanded={tambahanTerbuka}
                        >
                            Isian tambahan
                        </Tombol>

                        {tambahanTerbuka && (
                            <div className="mt-2 flex flex-col gap-4">
                                <div id="bidang-aset_id">
                                    <Isian label="Aset terkait" tambahan={<TambahanLabel>(opsional)</TambahanLabel>} htmlFor="aset_id" error={form.errors.aset_id}>
                                        {form.data.unit_id === null ? (
                                            <Petunjuk>Pilih unit dulu untuk melihat asetnya.</Petunjuk>
                                        ) : opsiAset.length === 0 ? (
                                            <Petunjuk>Belum ada aset tercatat untuk unit ini.</Petunjuk>
                                        ) : (
                                            <Combobox
                                                id="aset_id"
                                                opsi={opsiAset}
                                                nilai={form.data.aset_id}
                                                onChange={(id) => form.setData('aset_id', id)}
                                                placeholder="Ketik kode atau nama aset"
                                                invalid={!!form.errors.aset_id}
                                            />
                                        )}
                                    </Isian>
                                </div>

                                <div id="bidang-lampiran">
                                    <UnggahFoto
                                        label="Lampiran"
                                        keterangan="Misalnya foto yang dikirim pelapor lewat WhatsApp."
                                        file={form.data.lampiran}
                                        onChange={(file) => form.setData('lampiran', file)}
                                        progres={form.processing && form.data.lampiran ? (form.progress?.percentage ?? 0) : null}
                                        onBatal={() => form.cancel()}
                                        error={form.errors.lampiran}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Menempel di dasar layar, jadi tidak bergeser saat isian tambahan dibuka atau ditutup. */}
                    <div className="sticky bottom-0 z-10 -mb-1 flex flex-wrap items-center gap-2 border-t border-gray-200 bg-white pt-3 pb-1">
                        <Tombol type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : 'Simpan tiket'}
                        </Tombol>
                        <Tombol varian="kedua" onClick={kirimDanCatatLagi} disabled={form.processing}>
                            Simpan dan catat lagi
                        </Tombol>
                        <Petunjuk className="max-sm:hidden sm:ml-auto">Ctrl + Enter untuk menyimpan</Petunjuk>
                    </div>
                </KartuForm>
            </div>
        </>
    );
}
