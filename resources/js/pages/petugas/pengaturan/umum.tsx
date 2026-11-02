import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Isian, kelasInput, PesanSukses, TombolKedua, TombolUtama } from '@/components/form-layanan';
import PengaturanShell from '@/components/pengaturan-shell';
import PrioritasBadge from '@/components/prioritas-badge';
import type { Prioritas, SharedProps } from '@/types/layanan';

type Pengaturan = {
    perkiraan_darurat: string;
    perkiraan_tinggi: string;
    perkiraan_normal: string;
    perkiraan_rendah: string;
    batas_tutup_otomatis: number;
    jam_kerja_mulai: string;
    jam_kerja_selesai: string;
    sabtu_hari_kerja: boolean;
};

type HariLibur = { id: number; tanggal: string; keterangan: string };

const DAFTAR_PRIORITAS: Prioritas[] = ['darurat', 'tinggi', 'normal', 'rendah'];

const formatTanggal = (tanggal: string) =>
    new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

const kelasKartu = 'flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5';

export default function PengaturanUmum({ pengaturan, hariLibur }: { pengaturan: Pengaturan; hariLibur: HariLibur[] }) {
    const { sukses } = usePage<SharedProps>().props;
    const form = useForm<Pengaturan>(pengaturan);
    const formLibur = useForm({ tanggal: '', keterangan: '' });

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        form.put('/petugas/pengaturan/umum', { preserveScroll: true });
    };

    const tambahLibur = (e: FormEvent) => {
        e.preventDefault();
        formLibur.post('/petugas/pengaturan/hari-libur', {
            preserveScroll: true,
            onSuccess: () => formLibur.reset(),
        });
    };

    const hapusLibur = (libur: HariLibur) => {
        if (!window.confirm(`Hapus hari libur "${libur.keterangan}"?`)) return;
        router.delete(`/petugas/pengaturan/hari-libur/${libur.id}`, { preserveScroll: true });
    };

    return (
        <PengaturanShell>
            <Head title="Pengaturan umum" />

            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">Umum</h1>

            <PesanSukses pesan={sukses} />

            <form onSubmit={simpan} className="flex flex-col gap-5">
                <section className={kelasKartu}>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Perkiraan waktu untuk unit</h2>
                        <p className="text-sm text-gray-600">Tampil ke unit setelah mengirim laporan, sesuai prioritas keluhannya.</p>
                    </div>
                    {DAFTAR_PRIORITAS.map((p) => {
                        const kunci = `perkiraan_${p}` as const;
                        return (
                            <div key={p} className="grid gap-2 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-start">
                                <div className="pt-2">
                                    <PrioritasBadge prioritas={p} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor={kunci} className="sr-only">
                                        Perkiraan {p}
                                    </label>
                                    <input
                                        id={kunci}
                                        className={kelasInput}
                                        value={form.data[kunci]}
                                        onChange={(e) => form.setData(kunci, e.target.value)}
                                        aria-invalid={!!form.errors[kunci]}
                                    />
                                    {form.errors[kunci] && <p className="text-sm text-red-600">{form.errors[kunci]}</p>}
                                </div>
                            </div>
                        );
                    })}
                </section>

                <section className={kelasKartu}>
                    <h2 className="text-lg font-semibold text-gray-900">Jam kerja dan tutup otomatis</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Isian label="Jam mulai" htmlFor="jam_kerja_mulai" error={form.errors.jam_kerja_mulai}>
                            <input
                                id="jam_kerja_mulai"
                                type="time"
                                className={kelasInput}
                                value={form.data.jam_kerja_mulai}
                                onChange={(e) => form.setData('jam_kerja_mulai', e.target.value)}
                                aria-invalid={!!form.errors.jam_kerja_mulai}
                            />
                        </Isian>
                        <Isian label="Jam selesai" htmlFor="jam_kerja_selesai" error={form.errors.jam_kerja_selesai}>
                            <input
                                id="jam_kerja_selesai"
                                type="time"
                                className={kelasInput}
                                value={form.data.jam_kerja_selesai}
                                onChange={(e) => form.setData('jam_kerja_selesai', e.target.value)}
                                aria-invalid={!!form.errors.jam_kerja_selesai}
                            />
                        </Isian>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            className="size-4 accent-brand"
                            checked={form.data.sabtu_hari_kerja}
                            onChange={(e) => form.setData('sabtu_hari_kerja', e.target.checked)}
                        />
                        Sabtu termasuk hari kerja
                    </label>

                    <div className="max-w-xs">
                        <Isian
                            label="Tutup otomatis setelah"
                            htmlFor="batas_tutup_otomatis"
                            error={form.errors.batas_tutup_otomatis}
                            petunjuk="Hari kerja sejak tiket Selesai, bila unit tidak mengonfirmasi. Hari libur tidak dihitung."
                        >
                            <div className="flex items-center gap-2">
                                <input
                                    id="batas_tutup_otomatis"
                                    type="number"
                                    min={1}
                                    max={14}
                                    className={`${kelasInput} w-24`}
                                    value={form.data.batas_tutup_otomatis}
                                    onChange={(e) => form.setData('batas_tutup_otomatis', Number(e.target.value))}
                                    aria-invalid={!!form.errors.batas_tutup_otomatis}
                                />
                                <span className="text-gray-700">hari kerja</span>
                            </div>
                        </Isian>
                    </div>
                </section>

                <div className="flex gap-3">
                    <TombolUtama type="submit" disabled={form.processing || !form.isDirty}>
                        {form.processing ? 'Menyimpan…' : 'Simpan pengaturan'}
                    </TombolUtama>
                    {form.isDirty && (
                        <TombolKedua type="button" onClick={() => form.reset()}>
                            Batalkan perubahan
                        </TombolKedua>
                    )}
                </div>
            </form>

            <section className={kelasKartu}>
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Hari libur</h2>
                    <p className="text-sm text-gray-600">Tanggal di sini tidak dihitung sebagai hari kerja untuk tutup otomatis.</p>
                </div>

                <form onSubmit={tambahLibur} className="grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-start">
                    <Isian label="Tanggal" htmlFor="tanggal" error={formLibur.errors.tanggal}>
                        <input
                            id="tanggal"
                            type="date"
                            className={kelasInput}
                            value={formLibur.data.tanggal}
                            onChange={(e) => formLibur.setData('tanggal', e.target.value)}
                            aria-invalid={!!formLibur.errors.tanggal}
                        />
                    </Isian>
                    <Isian label="Keterangan" htmlFor="keterangan" error={formLibur.errors.keterangan}>
                        <input
                            id="keterangan"
                            className={kelasInput}
                            placeholder="Contoh: Hari Raya Natal"
                            value={formLibur.data.keterangan}
                            onChange={(e) => formLibur.setData('keterangan', e.target.value)}
                            aria-invalid={!!formLibur.errors.keterangan}
                        />
                    </Isian>
                    <TombolUtama type="submit" disabled={formLibur.processing} className="sm:mt-[26px]">
                        Tambah
                    </TombolUtama>
                </form>

                {hariLibur.length === 0 ? (
                    <p className="px-4 py-6 text-center text-gray-500 border border-gray-300 border-dashed rounded-lg">
                        Belum ada hari libur untuk tahun ini.
                    </p>
                ) : (
                    <ul className="border border-gray-200 divide-y divide-gray-200 rounded-lg">
                        {hariLibur.map((l) => (
                            <li key={l.id} className="flex items-center justify-between gap-4 px-4 py-3">
                                <div>
                                    <div className="font-medium text-gray-800">{l.keterangan}</div>
                                    <div className="text-sm text-gray-600">{formatTanggal(l.tanggal)}</div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => hapusLibur(l)}
                                    className="font-semibold text-red-600 cursor-pointer hover:text-red-700"
                                >
                                    Hapus
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </PengaturanShell>
    );
}