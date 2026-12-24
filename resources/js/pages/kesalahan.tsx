import { Head } from '@inertiajs/react';
import { kelasTombol } from '@/components/ui-layanan/tombol';

const ISI: Record<number, { judul: string; saran: string }> = {
    403: { judul: 'Halaman ini bukan untuk akunmu', saran: 'Akun unit dan akun petugas punya halaman yang berbeda. Kalau merasa seharusnya bisa membuka, hubungi Divisi TI.' },
    404: { judul: 'Halaman tidak ditemukan', saran: 'Alamatnya mungkin salah ketik, atau datanya sudah tidak ada.' },
    429: { judul: 'Terlalu banyak percobaan', saran: 'Tunggu sekitar satu menit, lalu coba lagi.' },
    500: { judul: 'Ada gangguan di sistem', saran: 'Coba lagi beberapa saat. Kalau masih terjadi, hubungi Divisi TI dan sebutkan apa yang sedang dilakukan.' },
    503: { judul: 'Sistem sedang dirawat', saran: 'Coba buka lagi beberapa saat lagi. Untuk masalah darurat, telepon Divisi TI.' },
};

export default function Kesalahan({ status }: { status: number }) {
    const { judul, saran } = ISI[status] ?? ISI[500];

    return (
        <div data-kerapatan="lega" className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
            <Head title={judul} />

            <main className="flex w-full max-w-md flex-col items-start gap-3">
                <p className="font-semibold text-gray-900">Layanan TI</p>
                <h1 className="judul-halaman">{judul}</h1>
                <p className="text-gray-700">{saran}</p>
                {/* Tautan biasa: memuat ulang penuh, supaya aplikasi mulai dari keadaan bersih. */}
                <a href="/" className={kelasTombol({ varian: 'utama' }, 'mt-2')}>
                    Ke halaman utama
                </a>
                <p className="text-sm text-gray-500">Kode {status}</p>
            </main>
        </div>
    );
}
