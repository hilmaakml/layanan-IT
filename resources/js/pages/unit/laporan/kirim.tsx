import { Head, useForm, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Input, Textarea } from '@/components/ui-layanan/input';
import { InputCari } from '@/components/ui-layanan/input-cari';
import { Isian, KelompokPilihan, kelasLabel, Petunjuk } from '@/components/ui-layanan/isian';
import { KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { KotakSaran } from '@/components/ui-layanan/kotak-saran';
import { NilaiTerkunci } from '@/components/ui-layanan/nilai-terkunci';
import { Pemberitahuan } from '@/components/ui-layanan/pesan';
import { Tombol } from '@/components/ui-layanan/tombol';
import { TombolPilihan } from '@/components/ui-layanan/tombol-pilihan';
import UnggahFoto from '@/components/ui-layanan/unggah-foto';
import type { Prioritas, SharedProps } from '@/types/layanan';

type JenisKeluhan = {
    id: number;
    kategori_id: number;
    nama: string;
    prioritas_bawaan: Prioritas;
    saran_pelapor: string | null;
};

type Kategori = { id: number; nama_unit: string; jenis_keluhan: JenisKeluhan[] };

type Props = {
    daftarKategori: Kategori[];
    perkiraan: Record<Prioritas, string>;
    diLuarJamKerja: boolean;
    jamMulai: string;
    teleponTi: string | null;
    awal: { kategori_id: number | null; jenis_keluhan_id: number | null; deskripsi: string } | null;
};

const KUNCI_PENJELASAN = 'penjelasan-kirim-ditutup';

const pecahSaran = (teks: string | null | undefined) =>
    (teks ?? '')
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean);

function bacaPenjelasanDitutup() {
    try {
        return localStorage.getItem(KUNCI_PENJELASAN) === '1';
    } catch {
        return false;
    }
}

export default function KirimLaporan({ daftarKategori, perkiraan, diLuarJamKerja, jamMulai, teleponTi, awal }: Props) {
    const { namaUnit } = usePage<SharedProps>().props;
    const [penjelasanDitutup, setPenjelasanDitutup] = useState(bacaPenjelasanDitutup);
    const [tidakAdaDiDaftar, setTidakAdaDiDaftar] = useState(!!awal && awal.kategori_id !== null && awal.jenis_keluhan_id === null);
    const [cari, setCari] = useState('');

    const form = useForm({
        nama_pelapor: '',
        kategori_id: awal?.kategori_id ?? null,
        jenis_keluhan_id: awal?.jenis_keluhan_id ?? null,
        deskripsi: awal?.deskripsi ?? '',
        selesai_mandiri: false,
        lampiran: null as File | null,
    });

    const kategori = daftarKategori.find((k) => k.id === form.data.kategori_id);
    const jenis = kategori?.jenis_keluhan.find((j) => j.id === form.data.jenis_keluhan_id);
    const langkah = pecahSaran(jenis?.saran_pelapor);
    const telepon = teleponTi ? `telepon TI di ${teleponTi}` : 'telepon Divisi TI';

    const daftarJenis = useMemo(() => {
        const kata = cari.trim().toLowerCase();
        return (kategori?.jenis_keluhan ?? []).filter((j) => !kata || j.nama.toLowerCase().includes(kata));
    }, [kategori, cari]);

    const teksPerkiraan = (p: Prioritas) =>
        diLuarJamKerja ? `Laporan akan ditangani hari kerja berikutnya, mulai pukul ${jamMulai.replace(':', '.')}.` : perkiraan[p];

    const bisaKirim =
        form.data.nama_pelapor.trim() !== '' && !!kategori && (!!jenis || tidakAdaDiDaftar) && form.data.deskripsi.trim() !== '';

    const tutupPenjelasan = () => {
        setPenjelasanDitutup(true);
        try {
            localStorage.setItem(KUNCI_PENJELASAN, '1');
        } catch {
            // abaikan
        }
    };

    const pilihKategori = (id: number) => {
        form.setData((d) => ({ ...d, kategori_id: id, jenis_keluhan_id: null }));
        setTidakAdaDiDaftar(false);
        setCari('');
    };

    const pilihJenis = (id: number | null) => {
        form.setData('jenis_keluhan_id', id);
        setTidakAdaDiDaftar(id === null);
    };

    const kirim = (selesaiMandiri: boolean) => {
        form.transform((d) => ({ ...d, selesai_mandiri: selesaiMandiri }));
        form.post('/unit/laporan', { preserveScroll: true });
    };

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (bisaKirim) kirim(false);
    };

    const sudahTeratasi = () => {
        if (!form.data.nama_pelapor.trim()) {
            form.setError('nama_pelapor', 'Isi nama pelapor dulu, supaya tim TI tahu siapa yang mencoba saran ini.');
            document.getElementById('nama_pelapor')?.focus();
            return;
        }
        kirim(true);
    };

    const barisJenis = (dipilih: boolean, label: string, onPilih: () => void, key: string | number) => (
        <label key={key} className="min-tinggi-kontrol flex cursor-pointer items-center gap-3 px-3 py-1.5 transition-colors hover:bg-gray-50">
            <input type="radio" name="jenis_keluhan" className="size-4 shrink-0 cursor-pointer accent-brand" checked={dipilih} onChange={onPilih} />
            <span className={dipilih ? 'font-semibold text-gray-900' : 'text-gray-800'}>{label}</span>
        </label>
    );

    return (
        <>
            <Head title="Kirim laporan" />

            <div className="flex flex-col gap-4">
                <KepalaHalaman judul="Kirim laporan" />

                {diLuarJamKerja && (
                    <Pemberitahuan role="status">
                        Saat ini di luar jam kerja. Laporan akan ditangani hari kerja berikutnya. Untuk masalah darurat, hubungi TI lewat {telepon}.
                    </Pemberitahuan>
                )}

                {!penjelasanDitutup && (
                    <Pemberitahuan
                        ikon={false}
                        className="border-gray-200 bg-white"
                        aksi={
                            <button
                                type="button"
                                onClick={tutupPenjelasan}
                                aria-label="Tutup penjelasan"
                                className="-m-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                            >
                                <X className="size-5" />
                            </button>
                        }
                    >
                        Pakai formulir ini untuk masalah yang masih bisa ditunggu, lalu pantau perkembangannya di Laporan saya. Bila pelayanan pasien terhenti, misalnya SIMRS
                        mati di IGD, langsung {telepon}.
                    </Pemberitahuan>
                )}

                <KartuForm onSubmit={onSubmit} className="grid items-start lg:grid-cols-2 lg:gap-8">
                    <div className="flex min-w-0 flex-col gap-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <span className={kelasLabel}>Unit</span>
                                <NilaiTerkunci>{namaUnit}</NilaiTerkunci>
                            </div>

                            <Isian label="Nama pelapor" htmlFor="nama_pelapor" error={form.errors.nama_pelapor}>
                                <Input
                                    id="nama_pelapor"
                                    placeholder="Nama yang bisa dihubungi petugas"
                                    autoComplete="name"
                                    value={form.data.nama_pelapor}
                                    onChange={(e) => form.setData('nama_pelapor', e.target.value)}
                                    aria-invalid={!!form.errors.nama_pelapor}
                                />
                            </Isian>
                        </div>

                        <KelompokPilihan legend="Masalahnya di bagian apa?" error={form.errors.kategori_id}>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {daftarKategori.map((k) => (
                                    <TombolPilihan key={k.id} aktif={k.id === form.data.kategori_id} onClick={() => pilihKategori(k.id)}>
                                        {k.nama_unit}
                                    </TombolPilihan>
                                ))}
                            </div>
                        </KelompokPilihan>

                        {kategori && (
                            <KelompokPilihan legend="Pilih yang paling mirip" error={form.errors.jenis_keluhan_id} className="gap-2">
                                {kategori.jenis_keluhan.length > 6 && (
                                    <InputCari aria-label="Cari jenis keluhan" placeholder="Cari…" value={cari} onChange={(e) => setCari(e.target.value)} />
                                )}

                                <div className="divide-y divide-gray-100 rounded-sm border border-gray-200">
                                    {daftarJenis.map((j) => barisJenis(form.data.jenis_keluhan_id === j.id, j.nama, () => pilihJenis(j.id), j.id))}
                                    {barisJenis(tidakAdaDiDaftar, 'Tidak ada di daftar', () => pilihJenis(null), 'tidak-ada')}
                                </div>
                            </KelompokPilihan>
                        )}
                    </div>

                    <div className="flex min-w-0 flex-col gap-5">
                        {jenis &&
                            (langkah.length > 0 ? (
                                <KotakSaran langkah={langkah} perkiraan={teksPerkiraan(jenis.prioritas_bawaan)}>
                                    <Tombol varian="teks" onClick={sudahTeratasi} disabled={form.processing} className="min-tinggi-kontrol mt-1 text-left underline">
                                        Masalah sudah teratasi dengan saran ini
                                    </Tombol>
                                </KotakSaran>
                            ) : (
                                <p className="text-gray-600">{teksPerkiraan(jenis.prioritas_bawaan)}</p>
                            ))}

                        <Isian label="Ceritakan masalahnya" htmlFor="deskripsi" error={form.errors.deskripsi}>
                            <Textarea
                                id="deskripsi"
                                rows={4}
                                placeholder="Contoh: printer di meja pendaftaran tidak bisa mencetak sejak pagi, lampunya kedip merah."
                                value={form.data.deskripsi}
                                onChange={(e) => form.setData('deskripsi', e.target.value)}
                                aria-invalid={!!form.errors.deskripsi}
                            />
                        </Isian>

                        <UnggahFoto
                            file={form.data.lampiran}
                            onChange={(file) => form.setData('lampiran', file)}
                            progres={form.processing && form.data.lampiran ? (form.progress?.percentage ?? 0) : null}
                            onBatal={() => form.cancel()}
                            error={form.errors.lampiran}
                        />

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Tombol type="submit" disabled={!bisaKirim || form.processing}>
                                {form.processing ? 'Mengirim…' : 'Kirim laporan'}
                            </Tombol>
                            {!bisaKirim && <Petunjuk>Untuk mengirim, isi nama pelapor, pilih yang paling mirip, dan ceritakan masalahnya.</Petunjuk>}
                        </div>
                    </div>
                </KartuForm>
            </div>
        </>
    );
}
