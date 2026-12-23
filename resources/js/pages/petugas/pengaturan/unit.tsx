import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import PengaturanShell from '@/components/pengaturan-shell';
import { Input } from '@/components/ui-layanan/input';
import { Isian } from '@/components/ui-layanan/isian';
import { KartuDaftar, KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import { Baris, BarisKosong, IsiTabel, KepalaTabel, Tabel, Td, Th } from '@/components/ui-layanan/tabel';
import { Tombol } from '@/components/ui-layanan/tombol';
import type { SharedProps } from '@/types/layanan';

type Unit = { id: number; nama: string; lokasi: string | null; users: { id: number; email: string }[] };

export default function PengaturanUnit({ daftarUnit }: { daftarUnit: Unit[] }) {
    const { sukses } = usePage<SharedProps>().props;
    const [idDiubah, setIdDiubah] = useState<number | null>(null);
    const form = useForm({ nama: '', lokasi: '' });

    const bukaForm = (unit?: Unit) => {
        form.clearErrors();
        form.setData({ nama: unit?.nama ?? '', lokasi: unit?.lokasi ?? '' });
        setIdDiubah(unit?.id ?? null);
        document.getElementById('nama')?.focus();
    };

    const tutupForm = () => {
        form.clearErrors();
        form.setData({ nama: '', lokasi: '' });
        setIdDiubah(null);
    };

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        const opsi = { preserveScroll: true, onSuccess: tutupForm };

        if (idDiubah) {
            form.put(`/petugas/pengaturan/unit/${idDiubah}`, opsi);
        } else {
            form.post('/petugas/pengaturan/unit', opsi);
        }
    };

    return (
        <PengaturanShell>
            <Head title="Unit" />

            <KepalaHalaman
                judul="Unit"
                aksi={
                    <Tombol varian="kedua" onClick={() => bukaForm()}>
                        Tambah unit
                    </Tombol>
                }
            />

            <PesanSukses pesan={sukses} />

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
                <KartuDaftar>
                    <Tabel>
                        <KepalaTabel>
                            <Th>Nama unit</Th>
                            <Th>Lokasi</Th>
                            <Th>Akun unit</Th>
                            <Th>
                                <span className="sr-only">Aksi</span>
                            </Th>
                        </KepalaTabel>
                        <IsiTabel>
                            {daftarUnit.length === 0 && <BarisKosong kolom={4}>Belum ada unit. Isi form Tambah unit untuk mulai.</BarisKosong>}
                            {daftarUnit.map((u) => (
                                <Baris key={u.id} className={idDiubah === u.id ? 'bg-brand-pudar' : ''}>
                                    <Td className="font-medium text-gray-800">{u.nama}</Td>
                                    <Td>{u.lokasi ?? '–'}</Td>
                                    <Td>{u.users.length > 0 ? u.users.map((a) => a.email).join(', ') : <span className="text-gray-500">Belum ada</span>}</Td>
                                    <Td className="text-right">
                                        <Tombol varian="teks" ukuran="sm" onClick={() => bukaForm(u)}>
                                            Ubah
                                        </Tombol>
                                    </Td>
                                </Baris>
                            ))}
                        </IsiTabel>
                    </Tabel>
                </KartuDaftar>

                <KartuForm onSubmit={simpan} judul={idDiubah ? 'Ubah unit' : 'Tambah unit'} sorot={!!idDiubah} className="lg:sticky lg:top-4">
                    <Isian label="Nama unit" htmlFor="nama" error={form.errors.nama}>
                        <Input id="nama" value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} aria-invalid={!!form.errors.nama} />
                    </Isian>
                    <Isian label="Lokasi" htmlFor="lokasi" error={form.errors.lokasi} petunjuk="Contoh: Gedung A, lantai 1">
                        <Input id="lokasi" value={form.data.lokasi} onChange={(e) => form.setData('lokasi', e.target.value)} aria-invalid={!!form.errors.lokasi} />
                    </Isian>

                    <div className="flex gap-2">
                        <Tombol type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : 'Simpan'}
                        </Tombol>
                        <Tombol varian="kedua" onClick={tutupForm}>
                            Batal
                        </Tombol>
                    </div>
                </KartuForm>
            </div>
        </PengaturanShell>
    );
}
