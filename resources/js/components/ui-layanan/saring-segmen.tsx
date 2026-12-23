import { cn } from '@/lib/utils';
import { tekanPanahRadio } from './tombol-pilihan';

/** Pilihan segmen di dalam halaman (bukan URL), misalnya saringan riwayat aset. */
export function SaringSegmen<T extends string>({
    label,
    nilai,
    onChange,
    pilihan,
    radio = false,
}: {
    label: string;
    nilai: T;
    onChange: (nilai: T) => void;
    pilihan: { nilai: T; label: string; jumlah?: number }[];
    /** Pilihan tunggal yang selalu terisi (bukan saringan): role radio, satu perhentian Tab, panah untuk berpindah. */
    radio?: boolean;
}) {
    return (
        <div
            className="inline-flex gap-0.5 rounded-sm bg-gray-100 p-0.5"
            role={radio ? 'radiogroup' : 'group'}
            aria-label={label}
            onKeyDown={radio ? tekanPanahRadio : undefined}
        >
            {pilihan.map((p) => {
                const aktif = p.nilai === nilai;
                return (
                    <button
                        key={p.nilai}
                        type="button"
                        role={radio ? 'radio' : undefined}
                        aria-pressed={radio ? undefined : aktif}
                        aria-checked={radio ? aktif : undefined}
                        tabIndex={radio ? (aktif ? 0 : -1) : undefined}
                        onClick={() => onChange(p.nilai)}
                        className={cn(
                            'tinggi-kontrol-kecil cursor-pointer rounded-sm px-2.5 text-sm transition-colors',
                            aktif ? 'bg-white font-semibold text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900',
                        )}
                    >
                        {p.label}
                        {p.jumlah !== undefined && <span className="ml-1 text-gray-500 tabular-nums">{p.jumlah}</span>}
                    </button>
                );
            })}
        </div>
    );
}
