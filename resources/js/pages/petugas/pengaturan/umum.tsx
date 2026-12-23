import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import PengaturanShell from '@/components/pengaturan-shell';
import { Centang } from '@/components/ui-layanan/centang';
import { Input } from '@/components/ui-layanan/input';
import { Isian } from '@/components/ui-layanan/isian';
import { Kartu } from '@/components/ui-layanan/kartu';
import { KeadaanKosong } from '@/components/ui-layanan/keadaan-kosong';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import { Tombol } from '@/components/ui-layanan/tombol';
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

            <KepalaHalaman judul="Umum" />

            <PesanSukses pesan={sukses} />

            <div className="grid items-start gap-4 lg:grid-cols-2">
                <form onSubmit={simpan} className="flex min-w-0 flex-col gap-4">
                    <Kartu judul="Perkiraan waktu untuk unit" keterangan="Tampil ke unit setelah mengirim laporan, sesuai prioritas keluhannya.">
                        {DAFTAR_PRIORITAS.map((p) => {
                            const kunci = `perkiraan_${p}` as const;
                            return (
                                <div key={p} className="grid gap-1.5 sm:grid-cols-[88px_minmax(0,1fr)] sm:items-start sm:gap-3">
                                    <div className="sm:pt-2">
                                        <PrioritasBadge prioritas={p} />
                                    </div>
                                    <Isian label={`Perkiraan ${p}`} labelTersembunyi htmlFor={kunci} error={form.errors[kunci]}>
                                        <Input id={kunci} value={form.data[kunci]} onChange={(e) => form.setData(kunci, e.target.value)} aria-invalid={!!form.errors[kunci]} />
                                    </Isian>
                                </div>
                            );
                        })}
                    </Kartu>

                    <Kartu judul="Jam kerja dan tutup otomatis">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Isian label="Jam mulai" htmlFor="jam_kerja_mulai" error={form.errors.jam_kerja_mulai}>
                                <Input
                                    id="jam_kerja_mulai"
                                    type="time"
                                    value={form.data.jam_kerja_mulai}
                                    onChange={(e) => form.setData('jam_kerja_mulai', e.target.value)}
                                    aria-invalid={!!form.errors.jam_kerja_mulai}
                                />
                            </Isian>
                            <Isian label="Jam selesai" htmlFor="jam_kerja_selesai" error={form.errors.jam_kerja_selesai}>
                                <Input
                                    id="jam_kerja_selesai"
                                    type="time"
                                    value={form.data.jam_kerja_selesai}
                                    onChange={(e) => form.setData('jam_kerja_selesai', e.target.value)}
                                    aria-invalid={!!form.errors.jam_kerja_selesai}
                                />
                            </Isian>
                        </div>

                        <Centang label="Sabtu termasuk hari kerja" checked={form.data.sabtu_hari_kerja} onChange={(e) => form.setData('sabtu_hari_kerja', e.target.checked)} />

                        <Isian
                            label="Tutup otomatis setelah"
                            htmlFor="batas_tutup_otomatis"
                            error={form.errors.batas_tutup_otomatis}
                            petunjuk="Hari kerja sejak tiket Selesai, bila unit tidak mengonfirmasi. Hari libur tidak dihitung."
                            className="max-w-sm"
                        >
                            <div className="flex items-center gap-2">
                                <Input
                                    id="batas_tutup_otomatis"
                                    type="number"
                                    min={1}
                                    max={14}
                                    className="w-20"
                                    value={form.data.batas_tutup_otomatis}
                                    onChange={(e) => form.setData('batas_tutup_otomatis', Number(e.target.value))}
                                    aria-invalid={!!form.errors.batas_tutup_otomatis}
                                />
                                <span className="text-gray-700">hari kerja</span>
                            </div>
                        </Isian>
                    </Kartu>

                    <div className="flex gap-2">
                        <Tombol type="submit" disabled={form.processing || !form.isDirty}>
                            {form.processing ? 'Menyimpan…' : 'Simpan pengaturan'}
                        </Tombol>
                        {form.isDirty && (
                            <Tombol varian="kedua" onClick={() => form.reset()}>
                                Batalkan perubahan
                            </Tombol>
                        )}
                    </div>
                </form>

                <Kartu judul="Hari libur" keterangan="Tanggal di sini tidak dihitung sebagai hari kerja untuk tutup otomatis.">
                    <form
                        onSubmit={tambahLibur}
                        className="grid gap-3 sm:grid-cols-[170px_minmax(0,1fr)_auto] sm:items-end lg:grid-cols-1 xl:grid-cols-[150px_minmax(0,1fr)_auto]"
                    >
                        <Isian label="Tanggal" htmlFor="tanggal" error={formLibur.errors.tanggal}>
                            <Input
                                id="tanggal"
                                type="date"
                                value={formLibur.data.tanggal}
                                onChange={(e) => formLibur.setData('tanggal', e.target.value)}
                                aria-invalid={!!formLibur.errors.tanggal}
                            />
                        </Isian>
                        <Isian label="Keterangan" htmlFor="keterangan" error={formLibur.errors.keterangan}>
                            <Input
                                id="keterangan"
                                placeholder="Contoh: Hari Raya Natal"
                                value={formLibur.data.keterangan}
                                onChange={(e) => formLibur.setData('keterangan', e.target.value)}
                                aria-invalid={!!formLibur.errors.keterangan}
                            />
                        </Isian>
                        <Tombol type="submit" varian="kedua" disabled={formLibur.processing} className="self-end">
                            Tambah
                        </Tombol>
                    </form>

                    {hariLibur.length === 0 ? (
                        <KeadaanKosong varian="garis">Belum ada hari libur untuk tahun ini.</KeadaanKosong>
                    ) : (
                        <ul className="divide-y divide-gray-100 rounded-sm border border-gray-200">
                            {hariLibur.map((l) => (
                                <li key={l.id} className="flex items-center justify-between gap-4 px-3 py-2">
                                    <div>
                                        <div className="font-medium text-gray-800">{l.keterangan}</div>
                                        <div className="text-sm text-gray-500">{formatTanggal(l.tanggal)}</div>
                                    </div>
                                    <Tombol varian="teks-bahaya" ukuran="sm" onClick={() => hapusLibur(l)}>
                                        Hapus
                                    </Tombol>
                                </li>
                            ))}
                        </ul>
                    )}
                </Kartu>
            </div>
        </PengaturanShell>
    );
}
