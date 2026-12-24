import { usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import FormTerima from '@/components/form-terima';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Prioritas, SharedProps } from '@/types/layanan';

export type TiketDiterima = { id: number; nomor: string; unit: string; keluhan: string; prioritas: Prioritas; prioritasDariJenis: boolean };

type Props = { tiket: TiketDiterima | null; tanggalKerjaBerikutnya: string; onTutup: () => void };

export default function DialogTerima({ tiket: terpilih, tanggalKerjaBerikutnya, onTutup }: Props) {
    const { auth } = usePage<SharedProps>().props;
    // Tiket terakhir ditahan supaya isi dialog tidak hilang selama animasi menutup.
    const [tiket, setTiket] = useState(terpilih);
    if (terpilih && terpilih !== tiket) setTiket(terpilih);
    const pemicu = useRef<HTMLElement | null>(null);

    return (
        <Dialog open={terpilih !== null} onOpenChange={(buka) => !buka && onTutup()}>
            {/* Portal dirender di luar layout, jadi kerapatannya dipasang ulang di sini. */}
            <DialogContent
                data-kerapatan="rapat"
                className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white sm:max-w-xl"
                onOpenAutoFocus={() => {
                    pemicu.current = document.activeElement as HTMLElement | null;
                }}
                onCloseAutoFocus={(e) => {
                    e.preventDefault();
                    if (pemicu.current?.isConnected) pemicu.current.focus();
                }}
            >
                {tiket && (
                    <>
                        <DialogHeader className="pr-6 text-left">
                            <DialogTitle className="judul-bagian">
                                Terima tiket <span className="tabular-nums">{tiket.nomor}</span>
                            </DialogTitle>
                            <DialogDescription className="text-gray-700">
                                {tiket.unit}: {tiket.keluhan}
                            </DialogDescription>
                        </DialogHeader>
                        <FormTerima key={tiket.id} tiket={tiket} namaSaya={auth.user.name} tanggalKerjaBerikutnya={tanggalKerjaBerikutnya} onTutup={onTutup} />
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
