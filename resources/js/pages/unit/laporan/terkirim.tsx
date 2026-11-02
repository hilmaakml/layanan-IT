import { Head, Link } from '@inertiajs/react';

type Props = {
    tiket: { nomor: string; selesaiMandiri: boolean; dilaporkan: string; perkiraan: string };
    teleponTi: string | null;
};

const kelasTombolUtama =
    'inline-flex h-11 items-center justify-center rounded-lg bg-brand px-[18px] font-semibold text-white hover:bg-brand-tua';
const kelasTombolKedua =
    'inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-[18px] font-semibold text-gray-700 hover:bg-gray-50';

function Data({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-sm text-gray-600">{label}</dt>
            <dd className="text-gray-800">{children}</dd>
        </div>
    );
}

export default function LaporanTerkirim({ tiket, teleponTi }: Props) {
    if (tiket.selesaiMandiri) {
        return (
            <>
                <Head title="Terima kasih" />
                <div className="flex flex-col gap-5 p-5 bg-white border border-gray-200 rounded-xl sm:p-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Terima kasih.</h1>
                        <p className="mt-1 text-gray-700">Laporan dicatat sebagai selesai, supaya tim TI tahu masalah ini pernah terjadi.</p>
                    </div>
                    <dl className="grid gap-4 sm:grid-cols-2">
                        <Data label="Nomor laporan">
                            <span className="tabular-nums">{tiket.nomor}</span>
                        </Data>
                        <Data label="Yang dilaporkan">{tiket.dilaporkan}</Data>
                    </dl>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Link href="/unit/kirim" className={kelasTombolKedua}>
                            Kirim laporan lain
                        </Link>
                        <Link href="/unit/laporan" className="inline-flex items-center font-semibold h-11 text-brand hover:text-brand-tua">
                            Lihat laporan saya
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Laporan terkirim" />
            <div className="flex flex-col gap-5 p-5 bg-white border border-gray-200 rounded-xl sm:p-6">
                <div>
                    <p className="text-sm text-gray-600">Nomor laporan</p>
                    <p className="text-4xl font-bold tracking-tight text-gray-900 tabular-nums">{tiket.nomor}</p>
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Laporan sudah masuk ke Divisi TI.</h1>
                <dl className="grid gap-4 sm:grid-cols-2">
                    <Data label="Perkiraan waktu">{tiket.perkiraan}</Data>
                    <Data label="Yang dilaporkan">{tiket.dilaporkan}</Data>
                </dl>
                <p className="px-4 py-3 text-gray-700 bg-gray-100 rounded-lg">
                    Kalau mendesak, tetap hubungi TI lewat telepon{teleponTi ? ` di ${teleponTi}` : ''}.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link href="/unit/laporan" className={kelasTombolUtama}>
                        Lihat laporan saya
                    </Link>
                    <Link href="/unit/kirim" className={kelasTombolKedua}>
                        Kirim laporan lain
                    </Link>
                </div>
            </div>
        </>
    );
}