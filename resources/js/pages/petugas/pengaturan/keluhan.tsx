import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import PengaturanShell from '@/components/pengaturan-shell';
import { Centang } from '@/components/ui-layanan/centang';
import { Input, Select, Textarea } from '@/components/ui-layanan/input';
import { Isian, KelompokPilihan } from '@/components/ui-layanan/isian';
import { KartuDaftar, KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { KotakSaran } from '@/components/ui-layanan/kotak-saran';
import { PesanSukses } from '@/components/ui-layanan/pesan';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import { Baris, BarisKosong, IsiTabel, KepalaTabel, Tabel, Td, ThUrut } from '@/components/ui-layanan/tabel';
import { Tombol } from '@/components/ui-layanan/tombol';
import { TombolPilihan } from '@/components/ui-layanan/tombol-pilihan';
import { useUrut } from '@/lib/urut';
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

const TANPA_JENIS: JenisKeluhan[] = [];

// Menurut kemendesakan, bukan abjad.
const TINGKAT: Record<Prioritas, number> = { rendah: 0, normal: 1, tinggi: 2, darurat: 3 };

const NILAI_URUT: Record<string, (j: JenisKeluhan) => string | number> = {
    nama: (j) => j.nama,
    prioritas: (j) => TINGKAT[j.prioritas_bawaan],
    saran: (j) => pecahSaran(j.saran_pelapor).length,
    status: (j) => (j.aktif ? 0 : 1),
};

function Pratinjau({ nama, langkah, perkiraan }: { nama: string; langkah: string[]; perkiraan: string }) {
    return (
        <div className="flex flex-col gap-2 rounded-sm bg-gray-50 p-3">
            <p className="text-sm text-gray-500">Pratinjau di form unit</p>
            <div className="flex items-center gap-2 rounded-sm border border-brand bg-white px-3 py-2 text-sm font-semibold text-gray-800">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full border-2 border-brand">
                    <span className="size-2 rounded-full bg-brand" />
                </span>
                {nama || 'Nama jenis keluhan'}
            </div>
            {langkah.length > 0 ? (
                <div className="text-sm">
                    <KotakSaran langkah={langkah} perkiraan={perkiraan}>
                        <span className="mt-2 inline-block font-semibold text-brand underline">Masalah sudah teratasi dengan saran ini</span>
                    </KotakSaran>
                </div>
            ) : (
                <div className="rounded-sm border border-dashed border-gray-300 bg-white p-3 text-sm text-gray-500">
                    Tanpa saran awal. Unit langsung melihat: {perkiraan}
                </div>
            )}
        </div>
    );
}

export default function PengaturanKeluhan({ daftarKategori, perkiraan }: Props) {
    const { sukses } = usePage<SharedProps>().props;
    const [idKategori, setIdKategori] = useState(daftarKategori[0]?.id ?? 0);
    const [formJenis, setFormJenis] = useState<'baru' | number>('baru');
    const [ubahKategori, setUbahKategori] = useState(false);

    const form = useForm({
        kategori_id: daftarKategori[0]?.id ?? 0,
        nama: '',
        prioritas_bawaan: 'normal' as Prioritas,
        saran_pelapor: '',
        aktif: true,
    });
    const formKategori = useForm({ nama_petugas: '', nama_unit: '' });

    const kategori = daftarKategori.find((k) => k.id === idKategori) ?? daftarKategori[0];
    const { hasil: jenisTerurut, urutan, setUrutan } = useUrut(kategori?.jenis_keluhan ?? TANPA_JENIS, NILAI_URUT);
    const kepalaUrut = { urutan, onUrut: setUrutan };

    if (!kategori) {
        return (
            <PengaturanShell>
                <Head title="Daftar keluhan" />
                <p className="text-gray-500">Belum ada kategori. Jalankan php artisan migrate:fresh --seed.</p>
            </PengaturanShell>
        );
    }

    const isiFormJenis = (idKategoriForm: number, jenis?: JenisKeluhan) => {
        form.clearErrors();
        form.setData({
            kategori_id: jenis?.kategori_id ?? idKategoriForm,
            nama: jenis?.nama ?? '',
            prioritas_bawaan: jenis?.prioritas_bawaan ?? 'normal',
            saran_pelapor: jenis?.saran_pelapor ?? '',
            aktif: jenis?.aktif ?? true,
        });
        setFormJenis(jenis?.id ?? 'baru');
    };

    const pilihKategori = (id: number) => {
        setIdKategori(id);
        isiFormJenis(id);
        setUbahKategori(false);
    };

    const bukaJenis = (jenis?: JenisKeluhan) => {
        isiFormJenis(kategori.id, jenis);
        document.getElementById('nama')?.focus();
    };

    const simpanJenis = (e: FormEvent) => {
        e.preventDefault();
        const opsi = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setIdKategori(form.data.kategori_id);
                isiFormJenis(form.data.kategori_id);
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

            <KepalaHalaman
                judul="Daftar keluhan"
                aksi={
                    <Tombol varian="kedua" onClick={() => bukaJenis()}>
                        Tambah jenis keluhan
                    </Tombol>
                }
            />

            <PesanSukses pesan={sukses} />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {daftarKategori.map((k) => (
                    <TombolPilihan key={k.id} aktif={k.id === kategori.id} onClick={() => pilihKategori(k.id)} className="flex items-center justify-between gap-2">
                        <span className="flex w-full items-center justify-between gap-2">
                            <span className="truncate">{k.nama_petugas}</span>
                            <span className="text-sm font-normal text-gray-600 tabular-nums">{k.jenis_keluhan.length}</span>
                        </span>
                    </TombolPilihan>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <p>
                    Tampil di form unit sebagai <strong className="text-gray-800">{kategori.nama_unit}</strong>
                </p>
                <Tombol varian="teks" onClick={bukaUbahKategori}>
                    Ubah kategori
                </Tombol>
            </div>

            {ubahKategori && (
                <KartuForm onSubmit={simpanKategori} judul="Ubah kategori" sorot>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Isian label="Nama untuk petugas" htmlFor="nama_petugas" error={formKategori.errors.nama_petugas}>
                            <Input
                                id="nama_petugas"
                                value={formKategori.data.nama_petugas}
                                onChange={(e) => formKategori.setData('nama_petugas', e.target.value)}
                                aria-invalid={!!formKategori.errors.nama_petugas}
                            />
                        </Isian>
                        <Isian label="Nama keluhan" htmlFor="nama_unit" error={formKategori.errors.nama_unit} petunjuk="Kata-kata yang dipahami unit, misalnya “Internet atau jaringan”.">
                            <Input
                                id="nama_unit"
                                value={formKategori.data.nama_unit}
                                onChange={(e) => formKategori.setData('nama_unit', e.target.value)}
                                aria-invalid={!!formKategori.errors.nama_unit}
                            />
                        </Isian>
                    </div>
                    <div className="flex gap-2">
                        <Tombol type="submit" disabled={formKategori.processing}>
                            Simpan
                        </Tombol>
                        <Tombol varian="kedua" onClick={() => setUbahKategori(false)}>
                            Batal
                        </Tombol>
                    </div>
                </KartuForm>
            )}

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                <KartuDaftar>
                    <Tabel>
                        <KepalaTabel>
                            <ThUrut kolom="nama" {...kepalaUrut}>
                                Nama keluhan
                            </ThUrut>
                            <ThUrut kolom="prioritas" arahAwal="turun" {...kepalaUrut}>
                                Prioritas bawaan
                            </ThUrut>
                            <ThUrut kolom="saran" arahAwal="turun" {...kepalaUrut}>
                                Saran awal
                            </ThUrut>
                            <ThUrut kolom="status" {...kepalaUrut}>
                                Status
                            </ThUrut>
                        </KepalaTabel>
                        <IsiTabel>
                            {kategori.jenis_keluhan.length === 0 && <BarisKosong kolom={4}>Belum ada jenis keluhan di kategori ini.</BarisKosong>}
                            {jenisTerurut.map((j) => {
                                const dipilih = formJenis === j.id;
                                const jumlahLangkah = pecahSaran(j.saran_pelapor).length;
                                return (
                                    <Baris
                                        key={j.id}
                                        onClick={() => bukaJenis(j)}
                                        className={`${dipilih ? 'bg-gray-50 shadow-[inset_3px_0_0_var(--color-brand)]' : ''} ${j.aktif ? 'text-gray-800' : 'text-gray-500'}`}
                                    >
                                        <Td>
                                            <button type="button" className={`cursor-pointer text-left ${dipilih ? 'font-semibold' : ''}`}>
                                                {j.nama}
                                            </button>
                                        </Td>
                                        <Td>
                                            <PrioritasBadge prioritas={j.prioritas_bawaan} />
                                        </Td>
                                        <Td className="whitespace-nowrap">{jumlahLangkah > 0 ? `${jumlahLangkah} langkah` : 'Tanpa saran'}</Td>
                                        <Td className="whitespace-nowrap">{j.aktif ? 'Aktif' : 'Nonaktif'}</Td>
                                    </Baris>
                                );
                            })}
                        </IsiTabel>
                    </Tabel>
                </KartuDaftar>

                <KartuForm
                    onSubmit={simpanJenis}
                    judul={formJenis === 'baru' ? 'Tambah jenis keluhan' : 'Ubah jenis keluhan'}
                    sorot={formJenis !== 'baru'}
                    className="lg:sticky lg:top-4"
                >
                    <Isian label="Kategori" htmlFor="kategori_id" error={form.errors.kategori_id}>
                        <Select id="kategori_id" value={form.data.kategori_id} onChange={(e) => form.setData('kategori_id', Number(e.target.value))}>
                            {daftarKategori.map((k) => (
                                <option key={k.id} value={k.id}>
                                    {k.nama_petugas}
                                </option>
                            ))}
                        </Select>
                    </Isian>

                    <Isian label="Nama keluhan" htmlFor="nama" error={form.errors.nama} petunjuk="Pakai kata-kata yang dipakai unit, bukan istilah TI.">
                        <Input id="nama" value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} aria-invalid={!!form.errors.nama} />
                    </Isian>

                    <KelompokPilihan legend="Prioritas bawaan" error={form.errors.prioritas_bawaan}>
                        <div className="flex flex-wrap gap-2">
                            {PILIHAN_PRIORITAS.map((p) => (
                                <TombolPilihan key={p.nilai} aktif={form.data.prioritas_bawaan === p.nilai} onClick={() => form.setData('prioritas_bawaan', p.nilai)}>
                                    {p.label}
                                </TombolPilihan>
                            ))}
                        </div>
                    </KelompokPilihan>

                    <Isian
                        label="Saran awal untuk pelapor"
                        htmlFor="saran_pelapor"
                        error={form.errors.saran_pelapor}
                        petunjuk="Satu langkah per baris. Kosongkan bila tidak ada yang bisa dicoba sendiri oleh unit."
                    >
                        <Textarea
                            id="saran_pelapor"
                            rows={4}
                            value={form.data.saran_pelapor}
                            onChange={(e) => form.setData('saran_pelapor', e.target.value)}
                            aria-invalid={!!form.errors.saran_pelapor}
                        />
                    </Isian>

                    <Centang label="Aktif, tampil di form unit" checked={form.data.aktif} onChange={(e) => form.setData('aktif', e.target.checked)} />

                    <Pratinjau nama={form.data.nama} langkah={pecahSaran(form.data.saran_pelapor)} perkiraan={perkiraan[form.data.prioritas_bawaan]} />

                    <div className="flex gap-2">
                        <Tombol type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan…' : formJenis === 'baru' ? 'Simpan jenis keluhan' : 'Simpan perubahan'}
                        </Tombol>
                        <Tombol varian="kedua" onClick={() => isiFormJenis(kategori.id)}>
                            Batal
                        </Tombol>
                    </div>
                </KartuForm>
            </div>
        </PengaturanShell>
    );
}
