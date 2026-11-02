import { Head, Link, router } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Inbox, Plus } from 'lucide-react';
import StatusAwamBadge from '@/components/status-awam-badge';
import type { StatusAwam } from '@/types/layanan';

type Laporan = {
    id: number;
    nomor: string;
    ringkasan: string;
    tanggal: string;
    status: StatusAwam;
    petugas: string | null;
};

type Props = {
    perluKonfirmasi: Laporan[];
    laporan: Laporan[];
    adaLagi: boolean;
    jumlah: number;
    jumlahBerjalan: number;
};

const kelasTombolUtama =
    'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand pr-[18px] pl-3.5 font-semibold text-white hover:bg-brand-tua';

export default function LaporanSaya({ perluKonfirmasi, laporan, adaLagi, jumlah, jumlahBerjalan }: Props) {
    const kosong = perluKonfirmasi.length === 0 && laporan.length === 0;

    const muatLagi = () => {
        router.get(
            '/unit/laporan',
            { jumlah: jumlah + 10 },
            { preserveScroll: true, preserveState: true, replace: true, only: ['laporan', 'adaLagi', 'jumlah'] },
        );
    };

    return (
        <>
            <Head title="Laporan saya" />

            <div className="flex flex-col gap-5">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">Laporan saya</h1>
                        {!kosong && <p className="mt-1 text-gray-600">{jumlahBerjalan} laporan sedang berjalan</p>}
                    </div>
                    <Link href="/unit/kirim" className={kelasTombolUtama}>
                        <Plus className="size-5" />
                        Kirim laporan
                    </Link>
                </header>

                {kosong && (
                    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center bg-white border border-gray-200 rounded-xl">
                        <div className="flex items-center justify-center rounded-full size-12 bg-brand-pudar">
                            <Inbox className="size-6 text-brand" />
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900">Belum ada laporan dari unit ini.</h2>
                        <p className="max-w-sm text-gray-600">
                            Laporan yang dikirim lewat web akan tampil di sini, lengkap dengan siapa yang menangani dan perkembangannya.
                        </p>
                        <Link href="/unit/kirim" className={kelasTombolUtama}>
                            <Plus className="size-5" />
                            Kirim laporan
                        </Link>
                    </div>
                )}

                {perluKonfirmasi.length > 0 && (
                    <section className="overflow-hidden bg-white border rounded-xl border-brand">
                        <div className="px-4 py-3 bg-brand-muda">
                            <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                                Perlu dikonfirmasi
                                <span className="inline-flex items-center justify-center text-sm text-white rounded-full size-6 bg-brand tabular-nums">
                                    {perluKonfirmasi.length}
                                </span>
                            </h2>
                            <p className="text-gray-700">Petugas sudah selesai mengerjakan. Mohon cek apakah masalahnya sudah teratasi.</p>
                        </div>
                        <ul className="divide-y divide-gray-200">
                            {perluKonfirmasi.map((l) => (
                                <li key={l.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-900">{l.ringkasan}</p>
                                        <p className="flex flex-wrap text-sm text-gray-600 gap-x-3">
                                            <span className="tabular-nums">{l.nomor}</span>
                                            {l.petugas && <span>Selesai dikerjakan {l.petugas}</span>}
                                        </p>
                                    </div>
                                    <Link href={`/unit/laporan/${l.id}`} className={`${kelasTombolUtama} pr-4 pl-4`}>
                                        Konfirmasi
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {laporan.length > 0 && (
                    <section className="overflow-hidden bg-white border border-gray-200 rounded-xl">
                        <h2 className="px-4 py-3 font-semibold text-gray-900 border-b border-gray-200">
                            {perluKonfirmasi.length > 0 ? 'Laporan lainnya' : 'Semua laporan'}
                        </h2>
                        <ul className="divide-y divide-gray-200">
                            {laporan.map((l) => (
                                <li key={l.id}>
                                    <Link
                                        href={`/unit/laporan/${l.id}`}
                                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                                    >
                                        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-900">{l.ringkasan}</p>
                                                <p className="flex flex-wrap text-sm text-gray-600 gap-x-3">
                                                    <span className="tabular-nums">{l.nomor}</span>
                                                    <span>{l.tanggal}</span>
                                                </p>
                                            </div>
                                            <div>
                                                <StatusAwamBadge status={l.status} />
                                            </div>
                                        </div>
                                        <ChevronRight className="text-gray-400 size-5 shrink-0" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        {adaLagi && (
                            <div className="p-3 text-center border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={muatLagi}
                                    className="inline-flex items-center gap-2 px-4 font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer h-11 hover:bg-gray-50"
                                >
                                    <ChevronDown className="size-5" />
                                    Muat lebih banyak
                                </button>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}