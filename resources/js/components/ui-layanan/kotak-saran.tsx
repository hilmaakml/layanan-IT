import type { ReactNode } from 'react';

/** Kotak saran awal (design_ts bagian 6): dipakai di form unit dan pratinjau pengaturan. */
export function KotakSaran({ langkah, perkiraan, children }: { langkah: string[]; perkiraan: ReactNode; children?: ReactNode }) {
    return (
        <div className="rounded-sm border border-l-[3px] border-gray-200 border-l-brand bg-white p-3">
            <p className="font-semibold text-gray-900">Coba dulu langkah ini</p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-gray-700">
                {langkah.map((l, i) => (
                    <li key={i}>{l}</li>
                ))}
            </ol>
            <p className="mt-2 text-gray-600">{perkiraan}</p>
            {children}
        </div>
    );
}
