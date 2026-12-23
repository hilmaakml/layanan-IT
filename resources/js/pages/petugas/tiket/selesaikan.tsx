import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Circle, Eye, Info, Lock, RotateCcw, Send, TriangleAlert } from 'lucide-react';
import type { FormEvent } from 'react';
import { Textarea } from '@/components/ui-layanan/input';
import { Isian, KelompokPilihan, TambahanLabel } from '@/components/ui-layanan/isian';
import KanalIkon from '@/components/ui-layanan/kanal-ikon';
import { Kartu, KartuForm } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Penanda } from '@/components/ui-layanan/penanda';
import { Pemberitahuan } from '@/components/ui-layanan/pesan';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import { TombolPilihan } from '@/components/ui-layanan/tombol-pilihan';
import type { CaraPenanganan, Kanal, Prioritas, StatusTiket } from '@/types/layanan';

type Props = {
    tiket: {
        id: number;
        nomor: string;
        status: StatusTiket;
        prioritas: Prioritas;
        ringkasan: string;
        unit: string | null;
        kanal: Kanal | null;
        penanggungJawab: string | null;
        milikSaya: boolean;
        diterima: string | null;
        caraRencana: CaraPenanganan | null;
        alasanDikembalikan: string | null;
        pemeliharaan: boolean;
    };
    awal: { penyebab: string; tindakan: string; catatan_teknis: string | null } | null;
    batasHari: number;
};

const PILIHAN_CARA: { nilai: CaraPenanganan; label: string; ket: string }[] = [
    { nilai: 'langsung', label: 'Langsung', ket: 'Petugas datang ke lokasi' },
    { nilai: 'hari_berikutnya', label: 'Hari berikutnya', ket: 'Dijadwalkan ke hari kerja lain' },
    { nilai: 'remote', label: 'Remote', ket: 'Dikerjakan dari ruang TI' },
];

export default function SelesaikanTiket({ tiket, awal, batasHari }: Props) {
    const form = useForm({
        cara_penanganan_aktual: (tiket.caraRencana ?? 'langsung') as CaraPenanganan,
        penyebab: awal?.penyebab ?? '',
        tindakan: awal?.tindakan ?? '',
        catatan_teknis: awal?.catatan_teknis ?? '',
    });

    const isianWajib = tiket.pemeliharaan ? [form.data.tindakan] : [form.data.penyebab, form.data.tindakan];
    const terisi = isianWajib.filter((v) => v.trim() !== '').length;
    const lengkap = terisi === isianWajib.length;
    const caraBerubah = tiket.caraRencana !== null && form.data.cara_penanganan_aktual !== tiket.caraRencana;
    const labelRencana = PILIHAN_CARA.find((c) => c.nilai === tiket.caraRencana)?.label;

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        if (lengkap) form.post(`/petugas/tiket/${tiket.id}/selesaikan`);
    };

    return (
        <>
            <Head title={`Selesaikan ${tiket.nomor}`} />

            <div className="flex flex-col gap-4">
                <KepalaHalaman
                    remah={[
                        { label: 'Tiket', href: '/petugas/tiket' },
                        { label: tiket.nomor, href: `/petugas/tiket/${tiket.id}`, angka: true },
                        { label: 'Selesaikan' },
                    ]}
                    judul="Selesaikan tiket"
                    sisip={
                        <>
                            <StatusTiketBadge status={tiket.status} />
                            {tiket.pemeliharaan ? <Penanda>Pemeliharaan</Penanda> : <PrioritasBadge prioritas={tiket.prioritas} />}
                        </>
                    }
                />

                <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
                    <div className="flex flex-col gap-4 lg:sticky lg:top-4">
                        <Kartu>
                            <div className="min-w-0">
                                <p className="font-semibold text-gray-900">{tiket.ringkasan}</p>
                                <p className="flex flex-wrap items-center gap-x-3 text-sm text-gray-500">
                                    <span className="tabular-nums">{tiket.nomor}</span>
                                    {tiket.unit && <span>{tiket.unit}</span>}
                                    {tiket.kanal && <KanalIkon kanal={tiket.kanal} denganTeks />}
                                </p>
                            </div>
                            <div className="border-t border-gray-200 pt-3 text-sm">
                                <p className="font-semibold text-gray-800">
                                    {tiket.penanggungJawab ?? '–'}
                                    {tiket.milikSaya && <span className="font-normal text-gray-500"> (saya)</span>}
                                </p>
                                {tiket.diterima && <p className="text-gray-500">Diterima {tiket.diterima}</p>}
                            </div>
                        </Kartu>

                        {tiket.alasanDikembalikan && (
                            <Pemberitahuan nada="info" ikon={RotateCcw} judul="Unit mengembalikan tiket ini">
                                <p>{tiket.alasanDikembalikan}</p>
                                <p className="mt-1 text-sm">Isian di form terisi dari penyelesaian sebelumnya. Perbarui sesuai yang dikerjakan sekarang.</p>
                            </Pemberitahuan>
                        )}
                    </div>

                    <KartuForm
                        onSubmit={kirim}
                        judul="Hasil penanganan"
                        aksi={
                            <span className={`inline-flex items-center gap-1.5 text-sm ${lengkap ? 'text-green-700' : 'text-gray-500'}`}>
                                {lengkap ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}
                                {terisi} dari {isianWajib.length} isian wajib
                            </span>
                        }
                    >
                        <KelompokPilihan
                            legend="Cara penanganan aktual"
                            catatan={
                                caraBerubah ? (
                                    <p className="flex items-center gap-1.5 text-sm text-amber-800">
                                        <TriangleAlert className="size-4" aria-hidden="true" />
                                        Rencana awal {labelRencana}. Perubahan ini akan tercatat di riwayat.
                                    </p>
                                ) : (
                                    <p className="flex items-center gap-1.5 text-sm text-gray-500">
                                        <CheckCircle2 className="size-4" aria-hidden="true" />
                                        Sesuai rencana awal saat tiket diterima.
                                    </p>
                                )
                            }
                        >
                            <div className="grid gap-2 sm:grid-cols-3">
                                {PILIHAN_CARA.map((c) => (
                                    <TombolPilihan
                                        key={c.nilai}
                                        aktif={form.data.cara_penanganan_aktual === c.nilai}
                                        onClick={() => form.setData('cara_penanganan_aktual', c.nilai)}
                                        keterangan={c.ket}
                                        radio
                                    >
                                        {c.label}
                                    </TombolPilihan>
                                ))}
                            </div>
                        </KelompokPilihan>

                        <div className={`grid gap-4 ${tiket.pemeliharaan ? '' : 'xl:grid-cols-2'}`}>
                            {!tiket.pemeliharaan && (
                                <Isian
                                    label="Penyebab"
                                    htmlFor="penyebab"
                                    error={form.errors.penyebab}
                                    tambahan={<TambahanLabel>Wajib</TambahanLabel>}
                                    keterangan="Akar masalahnya, bukan gejalanya."
                                >
                                    <Textarea
                                        id="penyebab"
                                        rows={3}
                                        autoFocus
                                        placeholder="Contoh: kata sandi email kedaluwarsa setelah 90 hari, lalu akun terkunci karena lima kali gagal masuk."
                                        value={form.data.penyebab}
                                        onChange={(e) => form.setData('penyebab', e.target.value)}
                                        aria-invalid={!!form.errors.penyebab}
                                    />
                                </Isian>
                            )}

                            <Isian
                                label={tiket.pemeliharaan ? 'Yang dikerjakan' : 'Tindakan'}
                                htmlFor="tindakan"
                                error={form.errors.tindakan}
                                tambahan={
                                    <>
                                        <TambahanLabel>Wajib</TambahanLabel>
                                        {!tiket.pemeliharaan && (
                                            <Penanda ukuran="xs" ikon={Eye}>
                                                Dilihat unit
                                            </Penanda>
                                        )}
                                    </>
                                }
                                keterangan={tiket.pemeliharaan ? 'Langkah perawatan yang dilakukan dan temuan penting.' : 'Tulis dengan bahasa yang dimengerti unit.'}
                            >
                                <Textarea
                                    id="tindakan"
                                    rows={3}
                                    autoFocus={tiket.pemeliharaan}
                                    placeholder={
                                        tiket.pemeliharaan
                                            ? 'Contoh: membersihkan head dan roller, mengganti pita. Hasil cetak percobaan normal.'
                                            : 'Contoh: membuka kunci akun dan mendampingi pelapor membuat kata sandi baru. Email sudah bisa dipakai lagi.'
                                    }
                                    value={form.data.tindakan}
                                    onChange={(e) => form.setData('tindakan', e.target.value)}
                                    aria-invalid={!!form.errors.tindakan}
                                />
                            </Isian>
                        </div>

                        <Isian
                            label="Catatan teknis"
                            htmlFor="catatan_teknis"
                            error={form.errors.catatan_teknis}
                            tambahan={
                                <>
                                    <TambahanLabel>Boleh dilewati</TambahanLabel>
                                    <Penanda ukuran="xs" ikon={Lock}>
                                        Hanya petugas TI
                                    </Penanda>
                                </>
                            }
                        >
                            <Textarea
                                id="catatan_teknis"
                                rows={2}
                                placeholder="Detail untuk sesama petugas, misalnya pengaturan yang diubah."
                                value={form.data.catatan_teknis}
                                onChange={(e) => form.setData('catatan_teknis', e.target.value)}
                                aria-invalid={!!form.errors.catatan_teknis}
                            />
                        </Isian>

                        <div className="flex flex-col gap-3 border-t border-gray-200 pt-3 sm:flex-row sm:items-center">
                            <Tombol type="submit" disabled={!lengkap || form.processing} ikon={CheckCircle2}>
                                {form.processing ? 'Menyimpan…' : 'Selesaikan tiket'}
                            </Tombol>
                            <TautanTombol href={`/petugas/tiket/${tiket.id}`} varian="kedua">
                                Batal
                            </TautanTombol>
                            <p className="flex items-center gap-1.5 text-sm text-gray-500">
                                {!lengkap ? (
                                    <>
                                        <Info className="size-4 shrink-0" aria-hidden="true" />
                                        {tiket.pemeliharaan ? 'Isi yang dikerjakan untuk menyelesaikan tiket.' : 'Lengkapi penyebab dan tindakan untuk menyelesaikan tiket.'}
                                    </>
                                ) : tiket.pemeliharaan ? (
                                    <>
                                        <Send className="size-4 shrink-0" aria-hidden="true" />
                                        Tiket langsung ditutup, dan jatuh tempo berikutnya dihitung dari hari ini.
                                    </>
                                ) : (
                                    <>
                                        <Send className="size-4 shrink-0" aria-hidden="true" />
                                        Unit akan diminta mengonfirmasi. Bila tidak dijawab, tiket ditutup otomatis setelah {batasHari} hari kerja.
                                    </>
                                )}
                            </p>
                        </div>
                    </KartuForm>
                </div>
            </div>
        </>
    );
}
