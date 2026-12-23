import type { ReactNode } from 'react';

/** Isian yang terisi otomatis dan tidak bisa diubah (latar --background-soft-100). */
export function NilaiTerkunci({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <div id={id} className="tinggi-kontrol flex items-center rounded-sm bg-gray-100 px-3 text-gray-700">
            {children}
        </div>
    );
}
