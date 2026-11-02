import { Head, useForm, usePage } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Isian, kelasInput, TombolUtama } from '@/components/form-layanan';
import type { Prioritas, SharedProps } from '@/types/layanan';
import UnggahFoto from '@/components/unggah-foto';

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

export default function KirimLaporan({ daftarKategori, perkiraan, diLuarJamKerja, jamMulai, teleponTi }: Props) {
    const { namaUnit } = usePage<SharedProps>().props;
    const [penjelasanDitutup, setPenjelasanDitutup] = useState(bacaPenjelasanDitutup);
    const [tidakAdaDiDaftar, setTidakAdaDiDaftar] = useState(false);
    const [cari, setCari] = useState('');

    const form = useForm({
        nama_pelapor: '',
        kategori_id: null as number | null,
        jenis_keluhan_id: null as number | null,
        deskripsi: '',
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

    return (
        <>
            <Head title="Kirim laporan" />

            <div className="flex flex-col gap-4">
                {diLuarJamKerja && (
                    <div role="status" className="px-4 py-3 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg">
                        Saat ini di luar jam kerja. Laporan akan ditangani hari kerja berikutnya. Untuk masalah darurat, hubungi TI lewat {telepon}.
                    </div>
                )}

                {!penjelasanDitutup && (
                    <div className="flex items-start gap-3 px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg">
                        <p className="flex-1">
                            Pakai formulir ini untuk masalah yang masih bisa ditunggu, lalu pantau perkembangannya di Laporan saya. Bila
                            pelayanan pasien terhenti, misalnya SIMRS mati di IGD, langsung {telepon}.
                        </p>
                        <button
                            type="button"
                            onClick={tutupPenjelasan}
                            aria-label="Tutup penjelasan"
                            className="flex items-center justify-center -m-2 text-gray-600 rounded-lg cursor-pointer size-11 shrink-0 hover:bg-gray-100"
                        >
                            <X className="size-5" />
                        </button>
                    </div>
                )}

                <form onSubmit={onSubmit} className="flex flex-col gap-5 p-4 bg-white border border-gray-200 rounded-xl sm:p-5">
                    <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-semibold text-gray-800">Unit</span>
                        <div className="flex items-center px-3 text-gray-700 bg-gray-100 rounded-lg h-11">{namaUnit}</div>
                    </div>

                    <Isian label="Nama pelapor" htmlFor="nama_pelapor" error={form.errors.nama_pelapor}>
                        <input
                            id="nama_pelapor"
                            className={kelasInput}
                            placeholder="Nama yang bisa dihubungi petugas"
                            autoComplete="name"
                            value={form.data.nama_pelapor}
                            onChange={(e) => form.setData('nama_pelapor', e.target.value)}
                            aria-invalid={!!form.errors.nama_pelapor}
                        />
                    </Isian>

                    <fieldset className="flex flex-col gap-1.5">
                        <legend className="mb-1.5 text-sm font-semibold text-gray-800">Masalahnya di bagian apa?</legend>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {daftarKategori.map((k) => {
                                const aktif = k.id === form.data.kategori_id;
                                return (
                                    <button
                                        key={k.id}
                                        type="button"
                                        aria-pressed={aktif}
                                        onClick={() => pilihKategori(k.id)}
                                        className={`min-h-11 cursor-pointer rounded-lg border px-3 py-2 text-left ${
                                            aktif ? 'border-brand bg-brand-muda font-semibold text-brand-tua' : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
                                        }`}
                                    >
                                        {k.nama_unit}
                                    </button>
                                );
                            })}
                        </div>
                        {form.errors.kategori_id && <p className="text-sm text-red-600">{form.errors.kategori_id}</p>}
                    </fieldset>

                    {kategori && (
                        <fieldset className="flex flex-col gap-2">
                            <legend className="mb-1.5 text-sm font-semibold text-gray-800">Pilih yang paling mirip</legend>

                            {kategori.jenis_keluhan.length > 6 && (
                                <div className="relative">
                                    <Search className="absolute text-gray-400 -translate-y-1/2 pointer-events-none top-1/2 left-3 size-5" />
                                    <input
                                        type="search"
                                        aria-label="Cari jenis keluhan"
                                        placeholder="Cari…"
                                        className={`${kelasInput} pl-10`}
                                        value={cari}
                                        onChange={(e) => setCari(e.target.value)}
                                    />
                                </div>
                            )}

                            <div className="border border-gray-200 divide-y divide-gray-200 rounded-lg">
                                {daftarJenis.map((j) => (
                                    <label key={j.id} className="flex items-center gap-3 px-3 py-2 cursor-pointer min-h-11 hover:bg-gray-50">
                                        <input
                                            type="radio"
                                            name="jenis_keluhan"
                                            className="size-4 accent-brand"
                                            checked={form.data.jenis_keluhan_id === j.id}
                                            onChange={() => pilihJenis(j.id)}
                                        />
                                        <span className={form.data.jenis_keluhan_id === j.id ? 'font-semibold text-gray-900' : 'text-gray-800'}>{j.nama}</span>
                                    </label>
                                ))}
                                <label className="flex items-center gap-3 px-3 py-2 cursor-pointer min-h-11 hover:bg-gray-50">
                                    <input
                                        type="radio"
                                        name="jenis_keluhan"
                                        className="size-4 accent-brand"
                                        checked={tidakAdaDiDaftar}
                                        onChange={() => pilihJenis(null)}
                                    />
                                    <span className={tidakAdaDiDaftar ? 'font-semibold text-gray-900' : 'text-gray-800'}>Tidak ada di daftar</span>
                                </label>
                            </div>
                            {form.errors.jenis_keluhan_id && <p className="text-sm text-red-600">{form.errors.jenis_keluhan_id}</p>}
                        </fieldset>
                    )}

                    {jenis &&
                        (langkah.length > 0 ? (
                            <div className="p-4 bg-white border border-l-4 border-gray-200 rounded-lg border-l-brand">
                                <p className="font-semibold text-gray-900">Coba dulu langkah ini</p>
                                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-gray-700">
                                    {langkah.map((l, i) => (
                                        <li key={i}>{l}</li>
                                    ))}
                                </ol>
                                <p className="mt-2 text-gray-600">{teksPerkiraan(jenis.prioritas_bawaan)}</p>
                                <button
                                    type="button"
                                    onClick={sudahTeratasi}
                                    disabled={form.processing}
                                    className="mt-2 font-semibold text-left underline cursor-pointer min-h-11 text-brand hover:text-brand-tua"
                                >
                                    Masalah sudah teratasi dengan saran ini
                                </button>
                            </div>
                        ) : (
                            <p className="text-gray-600">{teksPerkiraan(jenis.prioritas_bawaan)}</p>
                        ))}

                    <Isian label="Ceritakan masalahnya" htmlFor="deskripsi" error={form.errors.deskripsi}>
                        <textarea
                            id="deskripsi"
                            rows={4}
                            className={`${kelasInput} h-auto py-2`}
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
                        <TombolUtama type="submit" disabled={!bisaKirim || form.processing}>
                            {form.processing ? 'Mengirim…' : 'Kirim laporan'}
                        </TombolUtama>
                        {!bisaKirim && (
                            <p className="text-sm text-gray-500">Untuk mengirim, isi nama pelapor, pilih yang paling mirip, dan ceritakan masalahnya.</p>
                        )}
                    </div>
                </form>
            </div>
        </>
    );
}