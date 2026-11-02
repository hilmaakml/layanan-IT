import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Isian, kelasInput, PesanSukses, TombolKedua, TombolUtama } from '@/components/form-layanan';
import PengaturanShell from '@/components/pengaturan-shell';
import type { SharedProps } from '@/types/layanan';

type Unit = { id: number; nama: string; lokasi: string | null; users: { id: number; email: string }[] };

export default function PengaturanUnit({ daftarUnit }: { daftarUnit: Unit[] }) {
    const { sukses } = usePage<SharedProps>().props;
    const [formTerbuka, setFormTerbuka] = useState(false);
    const [idDiubah, setIdDiubah] = useState<number | null>(null);
    const form = useForm({ nama: '', lokasi: '' });

    const bukaForm = (unit?: Unit) => {
        form.clearErrors();
        form.setData({ nama: unit?.nama ?? '', lokasi: unit?.lokasi ?? '' });
        setIdDiubah(unit?.id ?? null);
        setFormTerbuka(true);
    };

    const tutupForm = () => {
        setFormTerbuka(false);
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

            <header className="flex items-center justify-between gap-4">
                <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">Unit</h1>
                <TombolUtama type="button" onClick={() => bukaForm()}>
                    Tambah unit
                </TombolUtama>
            </header>

            <PesanSukses pesan={sukses} />

            {formTerbuka && (
                <form onSubmit={simpan} className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
                    <h2 className="text-lg font-semibold text-gray-900">{idDiubah ? 'Ubah unit' : 'Tambah unit'}</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Isian label="Nama unit" htmlFor="nama" error={form.errors.nama}>
                            <input
                                id="nama"
                                autoFocus
                                className={kelasInput}
                                value={form.data.nama}
                                onChange={(e) => form.setData('nama', e.target.value)}
                                aria-invalid={!!form.errors.nama}
                            />
                        </Isian>
                        <Isian label="Lokasi" htmlFor="lokasi" error={form.errors.lokasi} petunjuk="Contoh: Gedung A, lantai 1">
                            <input
                                id="lokasi"
                                className={kelasInput}
                                value={form.data.lokasi}
                                onChange={(e) => form.setData('lokasi', e.target.value)}
                                aria-invalid={!!form.errors.lokasi}
                            />
                        </Isian>
                    </div>

                    <div className="flex gap-3">
                        <TombolUtama type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : 'Simpan'}
                        </TombolUtama>
                        <TombolKedua type="button" onClick={tutupForm}>
                            Batal
                        </TombolKedua>
                    </div>
                </form>
            )}

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-sm text-gray-600">
                        <tr>
                            <th className="px-4 py-3 font-semibold">Nama unit</th>
                            <th className="px-4 py-3 font-semibold">Lokasi</th>
                            <th className="px-4 py-3 font-semibold">Akun unit</th>
                            <th className="px-4 py-3">
                                <span className="sr-only">Aksi</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {daftarUnit.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                    Belum ada unit. Klik "Tambah unit" untuk mulai.
                                </td>
                            </tr>
                        )}
                        {daftarUnit.map((u) => (
                            <tr key={u.id} className={idDiubah === u.id ? 'bg-brand-pudar' : ''}>
                                <td className="px-4 py-3 font-medium text-gray-800">{u.nama}</td>
                                <td className="px-4 py-3">{u.lokasi ?? '–'}</td>
                                <td className="px-4 py-3">
                                    {u.users.length > 0 ? (
                                        u.users.map((a) => a.email).join(', ')
                                    ) : (
                                        <span className="text-gray-400">Belum ada</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        type="button"
                                        onClick={() => bukaForm(u)}
                                        className="cursor-pointer font-semibold text-brand hover:text-brand-tua"
                                    >
                                        Ubah
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </PengaturanShell>
    );
}