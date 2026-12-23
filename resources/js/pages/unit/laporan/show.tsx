import { Head, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, CircleHelp, Copy, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AvatarInisial } from '@/components/ui-layanan/avatar-inisial';
import { Textarea } from '@/components/ui-layanan/input';
import { Isian, PesanGalat, Petunjuk } from '@/components/ui-layanan/isian';
import { Kartu } from '@/components/ui-layanan/kartu';
import { KartuLampiran, type Lampiran } from '@/components/ui-layanan/kartu-lampiran';
import { Kutipan } from '@/components/ui-layanan/kutipan';
import { Penanda } from '@/components/ui-layanan/penanda';
import { Pemberitahuan, PesanSukses } from '@/components/ui-layanan/pesan';
import { DaftarProperti, Properti } from '@/components/ui-layanan/properti';
import StatusAwamBadge from '@/components/ui-layanan/status-awam-badge';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { SharedProps, StatusAwam } from '@/types/layanan';

type Linimasa = { id: number; waktu: string; teks: string; penting: boolean };

type Tiket = {
    id: number;
    nomor: string;
    ringkasan: string;
    kategori: string | null;
    jenisKeluhan: string | null;
    deskripsi: string;
    namaPelapor: string | null;
    dikirim: string;
    status: StatusAwam;
    langkah: number;
    caraDitutup: 'dikonfirmasi' | 'otomatis' | 'mandiri' | null;
    menungguKonfirmasi: boolean;
    dikembalikan: boolean;
    batasKonfirmasi: string | null;
    petugas: { nama: string; bidang: string | null } | null;
    tindakan: string | null;
    lampiran: Lampiran[];
    linimasa: Linimasa[];
};

function PenandaLangkah({ langkah, caraDitutup }: { langkah: number; caraDitutup: Tiket['caraDitutup'] }) {
    const labelAkhir = caraDitutup === 'otomatis' ? 'Ditutup otomatis' : caraDitutup === 'mandiri' ? 'Teratasi sendiri' : 'Dikonfirmasi';
    const daftar = ['Dikirim', 'Diterima', 'Selesai dikerjakan', labelAkhir];

    return (
        <ol className="grid grid-cols-4 gap-2">
            {daftar.map((label, i) => {
                const selesai = i <= langkah;
                return (
                    <li key={label} className="flex min-w-0 flex-col gap-1.5">
                        <div className={`h-1 rounded-full ${selesai ? 'bg-brand' : 'bg-gray-200'}`} />
                        <span className={`truncate text-sm ${i === langkah ? 'font-semibold text-gray-900' : selesai ? 'text-gray-700' : 'text-gray-500'}`}>{label}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function KotakKonfirmasi({ tiket }: { tiket: Tiket }) {
    const { errors } = usePage<SharedProps & { errors: Record<string, string> }>().props;
    const [belum, setBelum] = useState(false);
    const [mengirim, setMengirim] = useState(false);
    const form = useForm({ alasan: '' });

    const sudah = () => {
        router.post(
            `/unit/laporan/${tiket.id}/konfirmasi`,
            {},
            {
                preserveScroll: true,
                onStart: () => setMengirim(true),
                onFinish: () => setMengirim(false),
            },
        );
    };

    const kembalikan = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/unit/laporan/${tiket.id}/tolak`, { preserveScroll: true });
    };

    return (
        <section className="flex flex-col gap-4 rounded-md border border-brand bg-brand-muda p-5">
            <div className="flex gap-3">
                <CircleHelp className="mt-0.5 size-6 shrink-0 text-brand" aria-hidden="true" />
                <div>
                    <h2 className="judul-bagian">Apakah masalahnya sudah teratasi?</h2>
                    <p className="text-gray-700">Coba pakai lagi perangkat atau aplikasinya. Jawaban ini memberi tahu petugas apakah pekerjaannya sudah tuntas.</p>
                </div>
            </div>

            <PesanGalat>{errors.konfirmasi}</PesanGalat>

            {belum ? (
                <form onSubmit={kembalikan} className="flex flex-col gap-3">
                    <Isian
                        label="Apa yang masih bermasalah?"
                        htmlFor="alasan"
                        error={form.errors.alasan}
                        petunjuk="Tulis singkat apa yang masih bermasalah untuk mengembalikan laporan."
                    >
                        <Textarea
                            id="alasan"
                            rows={3}
                            autoFocus
                            placeholder="Contoh: scanner sudah bisa, tapi di komputer meja racik hurufnya masih aneh."
                            value={form.data.alasan}
                            onChange={(e) => form.setData('alasan', e.target.value)}
                            aria-invalid={!!form.errors.alasan}
                        />
                    </Isian>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Tombol type="submit" disabled={form.processing || form.data.alasan.trim() === ''} ikon={RotateCcw}>
                            {form.processing ? 'Mengirim…' : 'Kembalikan ke petugas'}
                        </Tombol>
                        <Tombol varian="kedua" onClick={() => setBelum(false)}>
                            Batal
                        </Tombol>
                    </div>
                </form>
            ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Tombol onClick={sudah} disabled={mengirim} ikon={ThumbsUp}>
                        {mengirim ? 'Menyimpan…' : 'Sudah teratasi'}
                    </Tombol>
                    <Tombol varian="kedua" onClick={() => setBelum(true)} disabled={mengirim} ikon={ThumbsDown}>
                        Belum teratasi
                    </Tombol>
                </div>
            )}

            {tiket.batasKonfirmasi && <Petunjuk className="text-gray-600">Bila tidak dikonfirmasi, laporan ditutup otomatis pada {tiket.batasKonfirmasi}.</Petunjuk>}
        </section>
    );
}

export default function DetailLaporan({ tiket }: { tiket: Tiket }) {
    const { sukses } = usePage<SharedProps>().props;

    return (
        <>
            <Head title={tiket.nomor} />

            <div className="flex flex-col gap-5">
                <TautanTombol href="/unit/laporan" varian="teks" ukuran="md" ikon={ArrowLeft} className="self-start">
                    Laporan saya
                </TautanTombol>

                <PesanSukses pesan={sukses} />

                <header className="flex flex-col gap-2">
                    <h1 className="judul-halaman">{tiket.ringkasan}</h1>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-gray-500">
                        <span className="font-semibold text-gray-700 tabular-nums">{tiket.nomor}</span>
                        <StatusAwamBadge status={tiket.status} />
                    </div>
                </header>

                <PenandaLangkah langkah={tiket.langkah} caraDitutup={tiket.caraDitutup} />

                {tiket.menungguKonfirmasi && <KotakKonfirmasi tiket={tiket} />}

                {tiket.dikembalikan && (
                    <Pemberitahuan nada="info" ikon={RotateCcw} role="status">
                        Laporan dikembalikan{tiket.petugas ? ` ke ${tiket.petugas.nama}` : ''} beserta keterangannya. Kalau mendesak, tetap hubungi TI lewat telepon.
                    </Pemberitahuan>
                )}

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <aside className="border-b border-gray-200 pb-4 lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-5">
                        <DaftarProperti>
                            <Properti label="Status">
                                <StatusAwamBadge status={tiket.status} />
                            </Properti>
                            <Properti label="Nomor laporan">
                                <span className="tabular-nums">{tiket.nomor}</span>
                            </Properti>
                            <Properti label="Pelapor">{tiket.namaPelapor ?? '–'}</Properti>
                            <Properti label="Dikirim">{tiket.dikirim}</Properti>
                            <Properti label="Ditangani oleh">
                                {tiket.petugas ? (
                                    <span className="flex items-center gap-2">
                                        <AvatarInisial nama={tiket.petugas.nama} />
                                        <span className="min-w-0">
                                            {tiket.petugas.nama}
                                            {tiket.petugas.bidang && <span className="block text-sm text-gray-500">{tiket.petugas.bidang}</span>}
                                        </span>
                                    </span>
                                ) : (
                                    <span className="text-gray-500">
                                        {tiket.caraDitutup === 'mandiri' ? 'Teratasi sendiri dengan saran awal.' : 'Belum ada petugas yang menerima laporan ini.'}
                                    </span>
                                )}
                            </Properti>
                        </DaftarProperti>
                    </aside>

                    <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
                        <section className="flex flex-col gap-3">
                            <Kutipan label="Yang dilaporkan">{tiket.deskripsi}</Kutipan>
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                {tiket.kategori && <Penanda>{tiket.kategori}</Penanda>}
                                <span className="text-gray-500">{tiket.jenisKeluhan ?? 'Tidak ada di daftar'}</span>
                            </div>

                            {tiket.lampiran.map((l) => (
                                <KartuLampiran key={l.id} lampiran={l} />
                            ))}
                        </section>

                        <Kartu judul="Ditangani oleh">
                            {tiket.petugas ? (
                                <div className="flex items-center gap-3">
                                    <AvatarInisial nama={tiket.petugas.nama} ukuran="md" />
                                    <div>
                                        <p className="font-semibold text-gray-900">{tiket.petugas.nama}</p>
                                        {tiket.petugas.bidang && <p className="text-sm text-gray-500">{tiket.petugas.bidang}</p>}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-500">
                                    {tiket.caraDitutup === 'mandiri' ? 'Teratasi sendiri dengan saran awal.' : 'Belum ada petugas yang menerima laporan ini.'}
                                </p>
                            )}

                            {tiket.tindakan && (
                                <Pemberitahuan nada="sukses" ikon={Check} judul="Yang dikerjakan petugas">
                                    <p className="mt-1 whitespace-pre-line">{tiket.tindakan}</p>
                                </Pemberitahuan>
                            )}

                            {tiket.linimasa.length > 0 && (
                                <ol className="mt-1 flex flex-col">
                                    {tiket.linimasa.map((r, i) => {
                                        const terakhir = i === tiket.linimasa.length - 1;
                                        return (
                                            <li key={r.id} className="grid grid-cols-[88px_14px_minmax(0,1fr)] gap-x-2">
                                                <span className="pb-3 text-sm text-gray-500 tabular-nums">{r.waktu}</span>
                                                <span className="relative flex justify-center">
                                                    {!terakhir && <span className="absolute top-3 bottom-0 w-px bg-gray-200" aria-hidden="true" />}
                                                    <span
                                                        className={`relative mt-1.5 size-2 rounded-full ${terakhir ? 'bg-brand' : 'border-[1.5px] border-gray-300 bg-white'}`}
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span className={`pb-3 ${terakhir || r.penting ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{r.teks}</span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                        </Kartu>

                        <TautanTombol href={`/unit/kirim?dari=${tiket.id}`} varian="kedua" ikon={Copy} className="self-start">
                            Laporkan masalah serupa
                        </TautanTombol>
                    </div>
                </div>
            </div>
        </>
    );
}
