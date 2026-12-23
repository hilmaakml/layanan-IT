import { Check, type LucideIcon } from 'lucide-react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    aktif: boolean;
    onClick: () => void;
    /** Baris kedua yang lebih redup, misalnya penjelasan cara penanganan. */
    keterangan?: ReactNode;
    ikon?: LucideIcon;
    /** Lingkaran radio di kiri, untuk pilihan tunggal yang wajib dipilih. */
    radio?: boolean;
    /** Tanda centang di kanan saat terpilih, supaya status tidak hanya bergantung warna. */
    centang?: boolean;
    /** "radio" bila tombol ini bagian dari DaftarRadio: role radio dan aria-checked, bukan aria-pressed. */
    peran?: 'radio';
    tabIndex?: number;
    className?: string;
    children: ReactNode;
};

function PenandaRadio({ aktif }: { aktif: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 bg-white',
                aktif ? 'border-brand' : 'border-gray-400',
            )}
        >
            {aktif && <span className="size-2 rounded-full bg-brand" />}
        </span>
    );
}

/** Tombol pilihan yang semuanya terlihat sekaligus (design_ts bagian 6), pengganti dropdown. */
export function TombolPilihan({ aktif, onClick, keterangan, ikon: Ikon, radio = false, centang = false, peran, tabIndex, className, children }: Props) {
    return (
        <button
            type="button"
            role={peran}
            aria-pressed={peran ? undefined : aktif}
            aria-checked={peran === 'radio' ? aktif : undefined}
            tabIndex={tabIndex}
            onClick={onClick}
            className={cn(
                'min-tinggi-kontrol cursor-pointer rounded-sm border px-3 py-1.5 text-left transition-colors',
                (Ikon || radio || centang) && 'inline-flex gap-2',
                (Ikon || centang) && !radio && 'items-center',
                radio && 'items-start py-2',
                aktif
                    ? 'border-brand bg-brand-pudar text-gray-900 shadow-[inset_0_0_0_1px_var(--color-brand)]'
                    : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400 hover:bg-gray-50',
                className,
            )}
        >
            {radio && <PenandaRadio aktif={aktif} />}
            {Ikon && <Ikon className={cn('size-4 shrink-0', aktif ? 'text-brand' : 'text-gray-500')} aria-hidden="true" />}
            {keterangan ? (
                <span className="min-w-0">
                    <span className="block font-semibold">{children}</span>
                    <span className="block text-sm text-gray-600">{keterangan}</span>
                </span>
            ) : (
                <span className={aktif ? 'font-semibold' : undefined}>{children}</span>
            )}
            {centang && aktif && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
        </button>
    );
}

/** Panah memindahkan fokus sekaligus memilih, seperti radio bawaan browser. Dipasang di elemen role="radiogroup". */
export function tekanPanahRadio(e: KeyboardEvent<HTMLElement>) {
    const maju = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const mundur = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!maju && !mundur) return;

    const item = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'));
    const sekarang = item.findIndex((el) => el === document.activeElement);
    if (sekarang === -1) return;

    e.preventDefault();
    const berikut = item[(sekarang + (maju ? 1 : -1) + item.length) % item.length];
    berikut.focus();
    berikut.click();
}

type OpsiRadio<K extends string | number> = { kunci: K; label: ReactNode; ikon?: LucideIcon; keterangan?: ReactNode };

/** Deretan TombolPilihan sebagai satu radiogroup: satu perhentian Tab, panah untuk berpindah. */
export function DaftarRadio<K extends string | number>({
    label,
    nilai,
    opsi,
    onChange,
    centang,
    className,
}: {
    label: string;
    nilai: K | null;
    opsi: OpsiRadio<K>[];
    onChange: (kunci: K) => void;
    centang?: boolean;
    className?: string;
}) {
    const adaTerpilih = opsi.some((o) => o.kunci === nilai);

    return (
        <div role="radiogroup" aria-label={label} onKeyDown={tekanPanahRadio} className={className}>
            {opsi.map((o, i) => {
                const aktif = o.kunci === nilai;
                return (
                    <TombolPilihan
                        key={o.kunci}
                        peran="radio"
                        tabIndex={aktif || (!adaTerpilih && i === 0) ? 0 : -1}
                        aktif={aktif}
                        onClick={() => onChange(o.kunci)}
                        ikon={o.ikon}
                        keterangan={o.keterangan}
                        centang={centang}
                    >
                        {o.label}
                    </TombolPilihan>
                );
            })}
        </div>
    );
}
