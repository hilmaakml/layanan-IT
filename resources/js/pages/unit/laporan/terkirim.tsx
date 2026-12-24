import { Head } from '@inertiajs/react';
import { Data } from '@/components/ui-layanan/data';
import { kelasKartu } from '@/components/ui-layanan/kartu';
import { Pemberitahuan } from '@/components/ui-layanan/pesan';
import { TombolKembali } from '@/components/ui-layanan/tombol-kembali';
import { TautanTombol } from '@/components/ui-layanan/tombol';

type Props = {
    tiket: { nomor: string; selesaiMandiri: boolean; dilaporkan: string; perkiraan: string };
    teleponTi: string | null;
};

const kelasPanel = `${kelasKartu} grid gap-5 p-5 lg:grid-cols-2 lg:items-center lg:gap-8 lg:p-6`;

export default function LaporanTerkirim({ tiket, teleponTi }: Props) {
    if (tiket.selesaiMandiri) {
        return (
            <>
                <Head title="Terima kasih" />
                <div className="mb-3">
                    <TombolKembali induk="/unit/kirim" />
                </div>
                <div className={kelasPanel}>
                    <div>
                        <h1 className="judul-halaman">Terima kasih.</h1>
                        <p className="mt-1 text-gray-700">Laporan dicatat sebagai selesai, supaya tim TI tahu masalah ini pernah terjadi.</p>
                    </div>
                    <div className="flex flex-col gap-4">
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <Data label="Nomor laporan">
                                <span className="tabular-nums">{tiket.nomor}</span>
                            </Data>
                            <Data label="Yang dilaporkan">{tiket.dilaporkan}</Data>
                        </dl>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <TautanTombol href="/unit/kirim" varian="kedua">
                                Kirim laporan lain
                            </TautanTombol>
                            <TautanTombol href="/unit/laporan" varian="teks" ukuran="md" className="justify-center">
                                Lihat laporan saya
                            </TautanTombol>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Laporan terkirim" />
            <div className="mb-3">
                <TombolKembali induk="/unit/kirim" />
            </div>
            <div className={kelasPanel}>
                <div className="flex flex-col gap-3">
                    <div>
                        <p className="text-sm text-gray-500">Nomor laporan</p>
                        <p className="text-4xl font-semibold tracking-tight text-gray-900 tabular-nums">{tiket.nomor}</p>
                    </div>
                    <h1 className="judul-bagian">Laporan sudah masuk ke Divisi TI.</h1>
                </div>
                <div className="flex flex-col gap-4">
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <Data label="Perkiraan waktu">{tiket.perkiraan}</Data>
                        <Data label="Yang dilaporkan">{tiket.dilaporkan}</Data>
                    </dl>
                    <Pemberitahuan>Kalau mendesak, tetap hubungi TI lewat telepon{teleponTi ? ` di ${teleponTi}` : ''}.</Pemberitahuan>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <TautanTombol href="/unit/laporan">Lihat laporan saya</TautanTombol>
                        <TautanTombol href="/unit/kirim" varian="kedua">
                            Kirim laporan lain
                        </TautanTombol>
                    </div>
                </div>
            </div>
        </>
    );
}
