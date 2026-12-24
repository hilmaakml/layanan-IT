import { ArrowDown, ArrowUp } from 'lucide-react';
import type { Arah, Urut } from '@/lib/urut';
import { Select } from './input';
import { Tombol } from './tombol';

export type PilihanUrut = { kolom: string; label: string; arahAwal?: Arah };

/** Pengganti klik judul kolom di HP, tempat sebagian kolom digabung ke kolom lain. */
export function PilihUrut({ pilihan, urutan, onUrut }: { pilihan: PilihanUrut[]; urutan: Urut; onUrut: (urutan: Urut) => void }) {
    const naik = urutan.arah === 'naik';

    const pilih = (kolom: string) => onUrut({ urut: kolom, arah: pilihan.find((p) => p.kolom === kolom)?.arahAwal ?? 'naik' });

    return (
        <div className="flex items-center gap-2 border-b border-gray-200 px-3 py-2 sm:hidden">
            <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-gray-600">
                Urutkan
                <Select value={urutan.urut} onChange={(e) => pilih(e.target.value)} className="min-w-0">
                    <option value="">Urutan biasa</option>
                    {pilihan.map((p) => (
                        <option key={p.kolom} value={p.kolom}>
                            {p.label}
                        </option>
                    ))}
                </Select>
            </label>
            {urutan.urut && (
                <Tombol
                    varian="kedua"
                    ikon={naik ? ArrowUp : ArrowDown}
                    aria-label={naik ? 'Urutan naik, ubah jadi turun' : 'Urutan turun, ubah jadi naik'}
                    onClick={() => onUrut({ ...urutan, arah: naik ? 'turun' : 'naik' })}
                />
            )}
        </div>
    );
}
