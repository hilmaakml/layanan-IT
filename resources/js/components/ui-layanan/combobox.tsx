import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { kelasInput } from './input';

export type OpsiCombobox = { id: number; label: string; keterangan?: string };

type Props = {
    id: string;
    opsi: OpsiCombobox[];
    nilai?: number | null;
    onChange?: (id: number | null) => void;
    placeholder?: string;
    autoFocus?: boolean;
    invalid?: boolean;
    kosong?: string;
    /**
     * Ketik bebas: isinya teks, bukan salah satu opsi. Opsi hanya menjadi saran.
     * Enter baru memilih saran setelah panah dipakai, supaya teks baru yang kebetulan
     * diawali kata saran tidak berubah diam-diam.
     */
    bebas?: { teks: string; onChange: (teks: string) => void };
};

export default function Combobox({ id, opsi, nilai = null, onChange = () => {}, placeholder, autoFocus, invalid, kosong = 'Tidak ada yang cocok.', bebas }: Props) {
    const idDaftar = useId();
    const terpilih = bebas ? null : (opsi.find((o) => o.id === nilai) ?? null);
    const [teksLokal, setTeksLokal] = useState(terpilih?.label ?? '');
    const [buka, setBuka] = useState(false);
    const [sorot, setSorot] = useState(0);
    const [panahDipakai, setPanahDipakai] = useState(false);

    const teks = bebas ? bebas.teks : teksLokal;
    const ubahTeks = (t: string) => (bebas ? bebas.onChange(t) : setTeksLokal(t));

    useEffect(() => {
        if (!bebas) setTeksLokal(terpilih?.label ?? '');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [terpilih?.id, terpilih?.label]);

    const cocok = useMemo(() => {
        const kata = teks.trim().toLowerCase();
        if (!kata || (terpilih && teks === terpilih.label)) return opsi;
        return opsi.filter((o) => o.label.toLowerCase().includes(kata) || o.keterangan?.toLowerCase().includes(kata));
    }, [teks, opsi, terpilih]);

    const pilih = (o: OpsiCombobox) => {
        if (bebas) {
            bebas.onChange(o.label);
        } else {
            onChange(o.id);
            setTeksLokal(o.label);
        }
        setBuka(false);
    };

    const tekanTombol = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setBuka(true);
            setPanahDipakai(true);
            setSorot((s) => Math.min(s + 1, cocok.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setPanahDipakai(true);
            setSorot((s) => Math.max(s - 1, 0));
        } else if (e.key === 'Enter' && buka && cocok[sorot] && (!bebas || panahDipakai)) {
            e.preventDefault();
            pilih(cocok[sorot]);
        } else if (e.key === 'Escape') {
            setBuka(false);
        }
    };

    const tampilkanDaftar = buka && (!bebas || cocok.length > 0);

    return (
        <div className="relative">
            <input
                id={id}
                role="combobox"
                aria-expanded={tampilkanDaftar}
                aria-controls={idDaftar}
                aria-autocomplete="list"
                aria-activedescendant={tampilkanDaftar && cocok[sorot] ? `${idDaftar}-${cocok[sorot].id}` : undefined}
                autoComplete="off"
                autoFocus={autoFocus}
                placeholder={placeholder}
                className={kelasInput('isian', 'pr-9')}
                value={teks}
                aria-invalid={invalid}
                onChange={(e) => {
                    ubahTeks(e.target.value);
                    setBuka(true);
                    setSorot(0);
                    setPanahDipakai(false);
                    if (!bebas && e.target.value === '') onChange(null);
                }}
                onFocus={() => setBuka(true)}
                onBlur={() => {
                    setBuka(false);
                    if (!bebas) setTeksLokal(terpilih?.label ?? '');
                }}
                onKeyDown={tekanTombol}
            />
            <ChevronDown className="absolute text-gray-400 -translate-y-1/2 pointer-events-none top-1/2 right-2.5 size-4" aria-hidden="true" />

            {tampilkanDaftar && (
                // tabIndex: tanpa ini daftar yang bisa digulir ikut mendapat fokus Tab.
                <ul
                    id={idDaftar}
                    role="listbox"
                    tabIndex={-1}
                    className="absolute z-20 w-full p-1 mt-1 overflow-y-auto bg-white border border-gray-200 rounded-md shadow-md max-h-64"
                >
                    {cocok.length === 0 && <li className="px-2.5 py-1.5 text-gray-500">{kosong}</li>}
                    {cocok.map((o, i) => (
                        <li
                            key={o.id}
                            id={`${idDaftar}-${o.id}`}
                            role="option"
                            aria-selected={bebas ? o.label === teks : o.id === nilai}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => pilih(o)}
                            onMouseEnter={() => setSorot(i)}
                            className={`cursor-pointer rounded-sm px-2.5 py-1.5 ${i === sorot ? 'bg-gray-100' : ''} ${(bebas ? o.label === teks : o.id === nilai) ? 'font-semibold text-gray-900' : 'text-gray-800'}`}
                        >
                            {o.label}
                            {o.keterangan && <span className="block text-sm font-normal text-gray-600">{o.keterangan}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
