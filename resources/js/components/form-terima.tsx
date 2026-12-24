import { useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Input, Textarea } from '@/components/ui-layanan/input';
import { AlasanNonaktif, Isian, KelompokPilihan, kelasLabel } from '@/components/ui-layanan/isian';
import { Tombol } from '@/components/ui-layanan/tombol';
import { TombolPilihan } from '@/components/ui-layanan/tombol-pilihan';
import type { CaraPenanganan, Prioritas } from '@/types/layanan';

export const PILIHAN_CARA: { nilai: CaraPenanganan; label: string; ket: string }[] = [
    { nilai: 'langsung', label: 'Langsung', ket: 'Petugas datang ke lokasi' },
    { nilai: 'hari_berikutnya', label: 'Hari berikutnya', ket: 'Dijadwalkan ke hari kerja lain' },
    { nilai: 'remote', label: 'Remote', ket: 'Dikerjakan dari ruang TI' },
];

const PILIHAN_PRIORITAS: { nilai: Prioritas; label: string }[] = [
    { nilai: 'darurat', label: 'Darurat' },
    { nilai: 'tinggi', label: 'Tinggi' },
    { nilai: 'normal', label: 'Normal' },
    { nilai: 'rendah', label: 'Rendah' },
];

const labelPrioritas = (p: Prioritas) => PILIHAN_PRIORITAS.find((x) => x.nilai === p)?.label ?? p;

export function PilihanCara({ nilai, onChange, error }: { nilai: CaraPenanganan | ''; onChange: (c: CaraPenanganan) => void; error?: string }) {
    return (
        <KelompokPilihan legend="Cara penanganan" error={error}>
            <div className="grid gap-2 sm:grid-cols-3">
                {PILIHAN_CARA.map((c) => (
                    <TombolPilihan key={c.nilai} aktif={nilai === c.nilai} onClick={() => onChange(c.nilai)} keterangan={c.ket} radio>
                        {c.label}
                    </TombolPilihan>
                ))}
            </div>
        </KelompokPilihan>
    );
}

type Props = {
    tiket: { id: number; prioritas: Prioritas; prioritasDariJenis: boolean };
    namaSaya: string;
    tanggalKerjaBerikutnya: string;
    /** Di dalam dialog: dipanggil setelah tiket diterima atau saat Batal ditekan. */
    onTutup?: () => void;
};

export default function FormTerima({ tiket, namaSaya, tanggalKerjaBerikutnya, onTutup }: Props) {
    const [ubahPrioritas, setUbahPrioritas] = useState(false);
    const form = useForm({
        cara_penanganan: '' as CaraPenanganan | '',
        tanggal_jadwal: tanggalKerjaBerikutnya,
        alasan_jadwal: '',
        prioritas: tiket.prioritas,
        alasan_prioritas: '',
    });

    const dijadwalkan = form.data.cara_penanganan === 'hari_berikutnya';
    const prioritasBerubah = form.data.prioritas !== tiket.prioritas;
    const daruratDijadwalkan = dijadwalkan && form.data.prioritas === 'darurat';

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/petugas/tiket/${tiket.id}/terima`, { preserveScroll: true, onSuccess: onTutup });
    };

    const batal = () => {
        setUbahPrioritas(false);
        form.reset();
        form.clearErrors();
        onTutup?.();
    };

    const batalUbahPrioritas = () => {
        setUbahPrioritas(false);
        form.setData((d) => ({ ...d, prioritas: tiket.prioritas, alasan_prioritas: '' }));
    };

    return (
        <form onSubmit={kirim} className="flex flex-col gap-4">
            <PilihanCara nilai={form.data.cara_penanganan} onChange={(c) => form.setData('cara_penanganan', c)} error={form.errors.cara_penanganan} />

            {dijadwalkan && (
                <Isian label="Tanggal jadwal" htmlFor="tanggal_jadwal" error={form.errors.tanggal_jadwal} className="max-w-xs">
                    <Input
                        id="tanggal_jadwal"
                        type="date"
                        value={form.data.tanggal_jadwal}
                        onChange={(e) => form.setData('tanggal_jadwal', e.target.value)}
                        aria-invalid={!!form.errors.tanggal_jadwal}
                    />
                </Isian>
            )}

            {daruratDijadwalkan && (
                <Isian label="Alasan menjadwalkan tiket darurat" htmlFor="alasan_jadwal" error={form.errors.alasan_jadwal} petunjuk="Wajib diisi karena tiket ini Darurat.">
                    <Textarea
                        id="alasan_jadwal"
                        rows={2}
                        value={form.data.alasan_jadwal}
                        onChange={(e) => form.setData('alasan_jadwal', e.target.value)}
                        aria-invalid={!!form.errors.alasan_jadwal}
                    />
                </Isian>
            )}

            <div className="flex flex-col gap-2">
                {!ubahPrioritas ? (
                    <p className="text-gray-700">
                        Prioritas {labelPrioritas(tiket.prioritas)}
                        {tiket.prioritasDariJenis ? ', dari jenis keluhan.' : '.'}{' '}
                        <Tombol varian="teks" onClick={() => setUbahPrioritas(true)}>
                            Ubah prioritas
                        </Tombol>
                    </p>
                ) : (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <span className={kelasLabel}>Prioritas</span>
                            <Tombol varian="teks" onClick={batalUbahPrioritas} className="text-sm">
                                Batal ubah prioritas
                            </Tombol>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {PILIHAN_PRIORITAS.map((p) => (
                                <TombolPilihan key={p.nilai} aktif={form.data.prioritas === p.nilai} onClick={() => form.setData('prioritas', p.nilai)}>
                                    {p.label}
                                </TombolPilihan>
                            ))}
                        </div>
                        {prioritasBerubah && (
                            <Isian label="Alasan mengubah prioritas" htmlFor="alasan_prioritas" error={form.errors.alasan_prioritas}>
                                <Textarea
                                    id="alasan_prioritas"
                                    rows={2}
                                    value={form.data.alasan_prioritas}
                                    onChange={(e) => form.setData('alasan_prioritas', e.target.value)}
                                    aria-invalid={!!form.errors.alasan_prioritas}
                                />
                            </Isian>
                        )}
                    </>
                )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Tombol type="submit" disabled={form.processing || !form.data.cara_penanganan}>
                    {form.processing ? 'Menyimpan…' : 'Terima tiket'}
                </Tombol>
                <Tombol varian="kedua" onClick={batal} disabled={!onTutup && !form.isDirty && !ubahPrioritas}>
                    Batal
                </Tombol>
                {form.data.cara_penanganan ? (
                    <span className="text-sm text-gray-500 sm:ml-1">Penanggung jawab: {namaSaya} (akun ini)</span>
                ) : (
                    <AlasanNonaktif>Pilih cara penanganan dulu.</AlasanNonaktif>
                )}
            </div>
        </form>
    );
}
