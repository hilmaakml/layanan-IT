import { usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { samaHalaman, tandaiKembali, useHalamanSebelumnya } from '@/lib/jejak-halaman';
import { TautanTombol } from './tombol';

/** Tanpa `induk`, menuju halaman yang dibuka sebelumnya, atau tidak tampil bila belum ada. */
export function TombolKembali({ induk }: { induk?: string }) {
    const { url } = usePage();
    const sebelumnya = useHalamanSebelumnya(url);
    // Halaman induk yang tadi dibuka dipakai lengkap dengan saringan dan urutannya.
    const tujuan = induk && !(sebelumnya && samaHalaman(sebelumnya, induk)) ? induk : sebelumnya;

    if (!tujuan) return null;

    return (
        <TautanTombol
            href={tujuan}
            onStart={() => tandaiKembali(true)}
            onCancel={() => tandaiKembali(false)}
            varian="teks-redup"
            ukuran="sm"
            ikon={ArrowLeft}
            className="self-start"
        >
            Kembali
        </TautanTombol>
    );
}
