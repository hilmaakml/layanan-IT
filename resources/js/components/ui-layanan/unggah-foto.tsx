import { FileText, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { kelasLabel, PesanGalat, Petunjuk, TambahanLabel } from './isian';
import { Tombol } from './tombol';

const BATAS_BYTE = 10 * 1024 * 1024;
const TIPE_DIIZINKAN = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export const formatUkuran = (byte: number) =>
    byte < 1024 * 1024
        ? `${Math.max(1, Math.round(byte / 1024))} KB`
        : `${(byte / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;

type Props = {
    file: File | null;
    onChange: (file: File | null) => void;
    progres: number | null; // persen saat mengunggah, null bila tidak sedang mengunggah
    onBatal: () => void;
    error?: string;
    label?: string;
    keterangan?: string;
};

export default function UnggahFoto({
    file,
    onChange,
    progres,
    onBatal,
    error,
    label = 'Foto layar atau perangkat',
    keterangan = 'Foto membantu petugas melihat masalahnya sebelum datang.',
}: Props) {
    const id = useId();
    const input = useRef<HTMLInputElement>(null);
    const [gagal, setGagal] = useState<{ nama: string; alasan: string } | null>(null);
    const [pratinjau, setPratinjau] = useState<string | null>(null);

    useEffect(() => {
        if (!file || !file.type.startsWith('image/')) {
            setPratinjau(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setPratinjau(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const pilih = (dipilih: File | undefined) => {
        if (input.current) input.current.value = '';
        if (!dipilih) return;

        if (!TIPE_DIIZINKAN.includes(dipilih.type)) {
            setGagal({ nama: dipilih.name, alasan: 'Jenis file ini tidak didukung. Pilih gambar JPG, PNG, atau WEBP, atau file PDF.' });
            onChange(null);
            return;
        }
        if (dipilih.size > BATAS_BYTE) {
            setGagal({ nama: dipilih.name, alasan: `Ukurannya ${formatUkuran(dipilih.size)}, batasnya 10 MB.` });
            onChange(null);
            return;
        }

        setGagal(null);
        onChange(dipilih);
    };

    const tombolPilih = (teks: string) => (
        <Tombol varian="kedua" onClick={() => input.current?.click()}>
            {teks}
        </Tombol>
    );

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className={kelasLabel}>
                {label} <TambahanLabel>(opsional)</TambahanLabel>
            </label>
            <Petunjuk className="-mt-1">{keterangan}</Petunjuk>

            <input
                ref={input}
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => pilih(e.target.files?.[0])}
            />

            <div className="rounded-sm border border-dashed border-gray-300 p-3">
                {file ? (
                    <div className="flex items-center gap-3">
                        {pratinjau ? (
                            <img src={pratinjau} alt="" className="size-10 shrink-0 rounded-sm object-cover" />
                        ) : (
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-gray-100">
                                <FileText className="size-5 text-gray-500" />
                            </div>
                        )}

                        <div className="flex-1 min-w-0">
                            <p className="text-gray-800 truncate">{file.name}</p>
                            {progres !== null ? (
                                <>
                                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-200">
                                        <div className="h-full bg-brand transition-[width]" style={{ width: `${progres}%` }} />
                                    </div>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Mengunggah {formatUkuran((file.size * progres) / 100)} dari {formatUkuran(file.size)}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-gray-500">{formatUkuran(file.size)}, siap dikirim bersama laporan</p>
                            )}
                        </div>

                        {progres !== null ? (
                            <Tombol varian="teks-redup" ukuran="md" onClick={onBatal} className="shrink-0 px-2">
                                Batalkan
                            </Tombol>
                        ) : (
                            <Tombol varian="teks-redup" ukuran="md" ikon={X} onClick={() => onChange(null)} className="shrink-0 px-2">
                                Hapus
                            </Tombol>
                        )}
                    </div>
                ) : gagal ? (
                    <div className="flex flex-col items-start gap-2">
                        <p className="font-semibold text-gray-800">{gagal.nama} belum terunggah.</p>
                        <p className="text-gray-700">{gagal.alasan} Pilih foto lain, atau kirim laporan tanpa foto.</p>
                        {tombolPilih('Pilih foto lain')}
                    </div>
                ) : (
                    <div className="flex flex-wrap items-center gap-3">
                        {tombolPilih('Pilih atau ambil foto')}
                        <span className="text-sm text-gray-500">Gambar atau PDF, paling besar 10 MB</span>
                    </div>
                )}
            </div>

            <PesanGalat>{error}</PesanGalat>
        </div>
    );
}