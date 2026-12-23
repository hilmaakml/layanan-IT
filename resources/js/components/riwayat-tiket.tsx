import { Kartu } from '@/components/ui-layanan/kartu';

export type KelompokRiwayat = {
    tanggal: string;
    item: { id: number; jam: string; judul: string; keterangan: string; alasan: string | null }[];
};

export default function RiwayatTiket({ riwayat }: { riwayat: KelompokRiwayat[] }) {
    const semua = riwayat.flatMap((k) => k.item);
    const idTerakhir = semua[semua.length - 1]?.id;

    return (
        <Kartu judul="Riwayat" catatan="Tidak bisa diubah atau dihapus">
            {riwayat.map((kelompok) => (
                <div key={kelompok.tanggal} className="flex flex-col gap-2">
                    <p className="text-sm font-semibold text-gray-500">{kelompok.tanggal}</p>
                    <ol className="flex flex-col">
                        {kelompok.item.map((r) => {
                            const terakhir = r.id === idTerakhir;
                            return (
                                <li key={r.id} className="grid grid-cols-[44px_14px_minmax(0,1fr)] gap-x-2.5">
                                    <span className="pb-3 text-sm text-gray-500 tabular-nums">{r.jam}</span>
                                    <span className="relative flex justify-center">
                                        {!terakhir && <span className="absolute top-3 bottom-0 w-px bg-gray-200" aria-hidden="true" />}
                                        <span
                                            className={`relative mt-1.5 size-2 rounded-full ${terakhir ? 'bg-brand' : 'border-[1.5px] border-gray-300 bg-white'}`}
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="pb-3">
                                        <p className="text-gray-700">
                                            <span className="font-semibold text-gray-900">{r.judul}</span> {r.keterangan}
                                        </p>
                                        {r.alasan && <p className="mt-1 rounded-sm bg-gray-50 px-2.5 py-1.5 text-sm text-gray-700">Alasan: {r.alasan}</p>}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            ))}
        </Kartu>
    );
}
