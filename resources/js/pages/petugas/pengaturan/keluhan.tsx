import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Isian, kelasInput, PesanSukses, TombolKedua, TombolUtama } from '@/components/form-layanan';
import PengaturanShell from '@/components/pengaturan-shell';
import PrioritasBadge from '@/components/prioritas-badge';
import type { Prioritas, SharedProps } from '@/types/layanan';

type JenisKeluhan = {
    id: number;
    kategori_id: number;
    nama: string;
    prioritas_bawaan: Prioritas;
    saran_pelapor: string | null;
    aktif: boolean;
};

type Kategori = {
    id: number;
    nama_petugas: string;
    nama_unit: string;
    jenis_keluhan: JenisKeluhan[];
};

type Props = {
    daftarKategori: Kategori[];
    perkiraan: Record<Prioritas, string>;
};

const PILIHAN_PRIORITAS: { nilai: Prioritas; label: string }[] = [
    { nilai: 'darurat', label: 'Darurat' },
    { nilai: 'tinggi', label: 'Tinggi' },
    { nilai: 'normal', label: 'Normal' },
    { nilai: 'rendah', label: 'Rendah' },
];

const pecahSaran = (teks: string | null) =>
    (teks ?? '')
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean);

function Pratinjau({ nama, langkah, perkiraan }: { nama: string; langkah: string[]; perkiraan: string }) {
    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm text-gray-600">Pratinjau di form unit</p>
            <div className="flex items-center gap-2 rounded-lg border border-brand bg-brand-pudar px-3 py-2.5 text-sm font-semibold text-gray-800">
                <span className="flex items-center justify-center border-2 rounded-full size-4 shrink-0 border-brand">
                    <span className="rounded-full size-2 bg-brand" />
                </span>
                {nama || 'Nama jenis keluhan'}
            </div>
            {langkah.length > 0 ? (
                <div className="p-3 text-sm bg-white border border-l-4 border-gray-200 rounded-lg border-l-brand">
                    <p className="font-semibold text-gray-900">Coba dulu langkah ini</p>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-gray-700">
                        {langkah.map((l, i) => (
                            <li key={i}>{l}</li>
                        ))}
                    </ol>
                    <p className="mt-2 text-gray-600">{perkiraan}</p>
                    <span className="inline-block mt-2 font-semibold underline text-brand">Masalah sudah teratasi dengan saran ini</span>
                </div>
            ) : (
                <div className="p-3 text-sm text-gray-600 border border-gray-300 border-dashed rounded-lg">
                    Tanpa saran awal. Unit langsung melihat: {perkiraan}
                </div>
            )}
        </div>
    );
}

export default function PengaturanKeluhan({ daftarKategori, perkiraan }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const [idKategori, setIdKategori] = useState(daftarKategori[0]?.id ?? 0);
    const [formJenis, setFormJenis] = useState<'tutup' | 'baru' | number>('tutup');
    const [ubahKategori, setUbahKategori] = useState(false);

    const form = useForm({
        kategori_id: 0,
        nama: '',
        prioritas_bawaan: 'normal' as Prioritas,
        saran_pelapor: '',
        aktif: true,
    });
    const formKategori = useForm({ nama_petugas: '', nama_unit: '' });

    const kategori = daftarKategori.find((k) => k.id === idKategori) ?? daftarKategori[0];

    if (!kategori) {
        return (
            <PengaturanShell>
                <Head title="Daftar keluhan" />
                <p className="text-gray-600">Belum ada kategori. Jalankan php artisan migrate:fresh --seed.</p>
            </PengaturanShell>
        );
    }

    const pilihKategori = (id: number) => {
        setIdKategori(id);
        setFormJenis('tutup');
        setUbahKategori(false);
    };

    const bukaJenis = (jenis?: JenisKeluhan) => {
        form.clearErrors();
        form.setData({
            kategori_id: jenis?.kategori_id ?? kategori.id,
            nama: jenis?.nama ?? '',
            prioritas_bawaan: jenis?.prioritas_bawaan ?? 'normal',
            saran_pelapor: jenis?.saran_pelapor ?? '',
            aktif: jenis?.aktif ?? true,
        });
        setFormJenis(jenis?.id ?? 'baru');
    };

    const simpanJenis = (e: FormEvent) => {
        e.preventDefault();
        const opsi = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setIdKategori(form.data.kategori_id);
                setFormJenis('tutup');
            },
        };

        if (formJenis === 'baru') {
            form.post('/petugas/pengaturan/keluhan', opsi);
        } else if (typeof formJenis === 'number') {
            form.put(`/petugas/pengaturan/keluhan/${formJenis}`, opsi);
        }
    };

    const bukaUbahKategori = () => {
        formKategori.clearErrors();
        formKategori.setData({ nama_petugas: kategori.nama_petugas, nama_unit: kategori.nama_unit });
        setUbahKategori(true);
    };

    const simpanKategori = (e: FormEvent) => {
        e.preventDefault();
        formKategori.put(`/petugas/pengaturan/kategori/${kategori.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setUbahKategori(false),
        });
    };

    return (
        <PengaturanShell>
            <Head title="Daftar keluhan" />

            <header className="flex items-center justify-between gap-4">
                <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">Daftar keluhan</h1>
                <TombolUtama type="button" onClick={() => bukaJenis()}>
                    Tambah jenis keluhan
                </TombolUtama>
            </header>

            <PesanSukses pesan={sukses} />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {daftarKategori.map((k) => {
                    const aktif = k.id === kategori.id;
                    return (
                        <button
                            key={k.id}
                            type="button"
                            onClick={() => pilihKategori(k.id)}
                            aria-pressed={aktif}
                            className={`flex h-10 cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 text-left ${
                                aktif ? 'border-brand bg-brand-muda font-semibold text-brand-tua' : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            <span className="truncate">{k.nama_petugas}</span>
                            <span className="text-sm text-gray-500 tabular-nums">{k.jenis_keluhan.length}</span>
                        </button>
                    );
                })}
            </div>

            <p className="text-sm text-gray-600">
                Tampil di form unit sebagai <strong className="text-gray-800">{kategori.nama_unit}</strong>
                {' · '}
                <button type="button" onClick={bukaUbahKategori} className="font-semibold cursor-pointer text-brand hover:text-brand-tua">
                    Ubah kategori
                </button>
            </p>

            {ubahKategori && (
                <form onSubmit={simpanKategori} className="flex flex-col gap-4 p-5 bg-white border border-gray-200 rounded-xl">
                    <h2 className="text-lg font-semibold text-gray-900">Ubah kategori</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Isian label="Nama untuk petugas" htmlFor="nama_petugas" error={formKategori.errors.nama_petugas}>
                            <input
                                id="nama_petugas"
                                className={kelasInput}
                                value={formKategori.data.nama_petugas}
                                onChange={(e) => formKategori.setData('nama_petugas', e.target.value)}
                                aria-invalid={!!formKategori.errors.nama_petugas}
                            />
                        </Isian>
                        <Isian
                            label="Nama Keluhan"
                            htmlFor="nama_unit"
                            error={formKategori.errors.nama_unit}
                            petunjuk="Kata-kata yang dipahami unit, misalnya “Internet atau jaringan”."
                        >
                            <input
                                id="nama_unit"
                                className={kelasInput}
                                value={formKategori.data.nama_unit}
                                onChange={(e) => formKategori.setData('nama_unit', e.target.value)}
                                aria-invalid={!!formKategori.errors.nama_unit}
                            />
                        </Isian>
                    </div>
                    <div className="flex gap-3">
                        <TombolUtama type="submit" disabled={formKategori.processing}>
                            Simpan
                        </TombolUtama>
                        <TombolKedua type="button" onClick={() => setUbahKategori(false)}>
                            Batal
                        </TombolKedua>
                    </div>
                </form>
            )}

            <div className="overflow-hidden bg-white border border-gray-200 rounded-xl">
                <table className="w-full text-left">
                    <thead className="text-sm text-gray-600 bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 font-semibold">Nama Keluhan</th>
                            <th className="w-40 px-4 py-3 font-semibold">Prioritas bawaan</th>
                            <th className="w-32 px-4 py-3 font-semibold">Saran awal</th>
                            <th className="px-4 py-3 font-semibold w-28">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {kategori.jenis_keluhan.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                    Belum ada jenis keluhan di kategori ini.
                                </td>
                            </tr>
                        )}
                        {kategori.jenis_keluhan.map((j) => {
                            const dipilih = formJenis === j.id;
                            const jumlahLangkah = pecahSaran(j.saran_pelapor).length;
                            return (
                                <tr
                                    key={j.id}
                                    onClick={() => bukaJenis(j)}
                                    className={`cursor-pointer hover:bg-gray-50 ${dipilih ? 'bg-gray-50 shadow-[inset_3px_0_0_var(--color-brand)]' : ''} ${
                                        j.aktif ? 'text-gray-800' : 'text-gray-500'
                                    }`}
                                >
                                    <td className="px-4 py-3">
                                        <button type="button" className={`cursor-pointer text-left ${dipilih ? 'font-semibold' : ''}`}>
                                            {j.nama}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <PrioritasBadge prioritas={j.prioritas_bawaan} />
                                    </td>
                                    <td className="px-4 py-3">{jumlahLangkah > 0 ? `${jumlahLangkah} langkah` : 'Tanpa saran'}</td>
                                    <td className="px-4 py-3">{j.aktif ? 'Aktif' : 'Nonaktif'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {formJenis !== 'tutup' && (
                <form onSubmit={simpanJenis} className="flex flex-col gap-5 p-5 bg-white border border-gray-200 rounded-xl">
                    <h2 className="text-lg font-semibold text-gray-900">{formJenis === 'baru' ? 'Tambah jenis keluhan' : 'Ubah jenis keluhan'}</h2>

                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                        <div className="flex flex-col gap-4">
                            <Isian label="Kategori" htmlFor="kategori_id" error={form.errors.kategori_id}>
                                <select
                                    id="kategori_id"
                                    className={kelasInput}
                                    value={form.data.kategori_id}
                                    onChange={(e) => form.setData('kategori_id', Number(e.target.value))}
                                >
                                    {daftarKategori.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama_petugas}
                                        </option>
                                    ))}
                                </select>
                            </Isian>

                            <Isian
                                label="Nama Keluhan"
                                htmlFor="nama"
                                error={form.errors.nama}
                                petunjuk="Pakai kata-kata yang dipakai unit, bukan istilah TI."
                            >
                                <input
                                    id="nama"
                                    autoFocus
                                    className={kelasInput}
                                    value={form.data.nama}
                                    onChange={(e) => form.setData('nama', e.target.value)}
                                    aria-invalid={!!form.errors.nama}
                                />
                            </Isian>

                            <fieldset className="flex flex-col gap-1.5">
                                <legend className="mb-1.5 text-sm font-semibold text-gray-800">Prioritas bawaan</legend>
                                <div className="flex flex-wrap gap-2">
                                    {PILIHAN_PRIORITAS.map((p) => {
                                        const aktif = form.data.prioritas_bawaan === p.nilai;
                                        return (
                                            <button
                                                key={p.nilai}
                                                type="button"
                                                aria-pressed={aktif}
                                                onClick={() => form.setData('prioritas_bawaan', p.nilai)}
                                                className={`h-10 cursor-pointer rounded-lg border px-4 ${
                                                    aktif ? 'border-brand bg-brand-muda font-semibold text-brand-tua' : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
                                                }`}
                                            >
                                                {p.label}
                                            </button>
                                        );
                                    })}
                                </div>
                                {form.errors.prioritas_bawaan && <p className="text-sm text-red-600">{form.errors.prioritas_bawaan}</p>}
                            </fieldset>

                            <Isian
                                label="Saran awal untuk pelapor"
                                htmlFor="saran_pelapor"
                                error={form.errors.saran_pelapor}
                                petunjuk="Satu langkah per baris. Kosongkan bila tidak ada yang bisa dicoba sendiri oleh unit."
                            >
                                <textarea
                                    id="saran_pelapor"
                                    rows={5}
                                    className={`${kelasInput} h-auto py-2`}
                                    value={form.data.saran_pelapor}
                                    onChange={(e) => form.setData('saran_pelapor', e.target.value)}
                                    aria-invalid={!!form.errors.saran_pelapor}
                                />
                            </Isian>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="size-4 accent-brand"
                                    checked={form.data.aktif}
                                    onChange={(e) => form.setData('aktif', e.target.checked)}
                                />
                                Aktif, tampil di form unit
                            </label>
                        </div>

                        <Pratinjau
                            nama={form.data.nama}
                            langkah={pecahSaran(form.data.saran_pelapor)}
                            perkiraan={perkiraan[form.data.prioritas_bawaan]}
                        />
                    </div>

                    <div className="flex gap-3">
                        <TombolUtama type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : 'Simpan perubahan'}
                        </TombolUtama>
                        <TombolKedua type="button" onClick={() => setFormJenis('tutup')}>
                            Batal
                        </TombolKedua>
                    </div>
                </form>
            )}
        </PengaturanShell>
    );
}