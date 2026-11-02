import { FileText, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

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
};

export default function UnggahFoto({ file, onChange, progres, onBatal, error }: Props) {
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

    const tombolPilih = (label: string) => (
        <button
            type="button"
            onClick={() => input.current?.click()}
            className="inline-flex items-center px-4 font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer h-11 hover:bg-gray-50"
        >
            {label}
        </button>
    );

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-semibold text-gray-800">
                Foto layar atau perangkat <span className="font-normal text-gray-500">(boleh dilewati)</span>
            </label>
            <p className="text-sm text-gray-600">Foto membantu petugas melihat masalahnya sebelum datang.</p>

            <input
                ref={input}
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => pilih(e.target.files?.[0])}
            />

            <div className="p-3 border border-gray-200 rounded-lg">
                {file ? (
                    <div className="flex items-center gap-3">
                        {pratinjau ? (
                            <img src={pratinjau} alt="" className="object-cover rounded-md size-12 shrink-0" />
                        ) : (
                            <div className="flex items-center justify-center bg-gray-100 rounded-md size-12 shrink-0">
                                <FileText className="text-gray-500 size-6" />
                            </div>
                        )}

                        <div className="flex-1 min-w-0">
                            <p className="text-gray-800 truncate">{file.name}</p>
                            {progres !== null ? (
                                <>
                                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-200">
                                        <div className="h-full bg-brand transition-[width]" style={{ width: `${progres}%` }} />
                                    </div>
                                    <p className="mt-1 text-sm text-gray-600">
                                        Mengunggah {formatUkuran((file.size * progres) / 100)} dari {formatUkuran(file.size)}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-gray-600">{formatUkuran(file.size)}, siap dikirim bersama laporan</p>
                            )}
                        </div>

                        {progres !== null ? (
                            <button
                                type="button"
                                onClick={onBatal}
                                className="px-2 font-semibold text-gray-700 cursor-pointer h-11 shrink-0 hover:text-gray-900"
                            >
                                Batalkan
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                className="inline-flex items-center gap-1 px-2 font-semibold text-gray-700 cursor-pointer h-11 shrink-0 hover:text-gray-900"
                            >
                                <X className="size-4" />
                                Hapus
                            </button>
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

            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}