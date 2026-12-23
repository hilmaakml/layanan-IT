import type { Paginasi as DataPaginasi } from '@/types/layanan';
import { TautanTombol } from './tombol';

type Props = {
    data: DataPaginasi<unknown>;
    /** Kata setelah jumlah, misalnya "tiket". */
    satuan?: string;
    /** Sembunyikan seluruh baris bila hanya satu halaman. */
    hanyaBilaBerhalaman?: boolean;
};

export function Paginasi({ data, satuan, hanyaBilaBerhalaman = false }: Props) {
    const berhalaman = !!(data.prev_page_url || data.next_page_url);
    if (data.total === 0 || (hanyaBilaBerhalaman && !berhalaman)) return null;

    const tombol = (url: string | null, label: string) =>
        url ? (
            <TautanTombol href={url} preserveScroll varian="kedua" ukuran="sm">
                {label}
            </TautanTombol>
        ) : (
            <span aria-disabled="true" className="tinggi-kontrol-kecil inline-flex items-center rounded-sm border border-gray-200 px-2.5 text-sm font-semibold text-gray-400">
                {label}
            </span>
        );

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-3 py-2">
            <p className="text-sm text-gray-500">
                Menampilkan {data.from}–{data.to} dari {data.total}
                {satuan ? ` ${satuan}` : ''}
            </p>
            {berhalaman && (
                <div className="flex gap-2">
                    {tombol(data.prev_page_url, 'Sebelumnya')}
                    {tombol(data.next_page_url, 'Berikutnya')}
                </div>
            )}
        </div>
    );
}
