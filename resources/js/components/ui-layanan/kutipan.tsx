import type { ReactNode } from 'react';

/** Kata-kata pelapor apa adanya; isi terpenting di halaman detail. */
export function Kutipan({ label, children }: { label?: ReactNode; children: ReactNode }) {
    return (
        <figure className="flex flex-col gap-1.5">
            {label && <figcaption className="text-sm text-gray-500">{label}</figcaption>}
            <blockquote className="rounded-r-sm border-l-2 border-gray-300 bg-gray-100 px-4 py-3 text-[15px] leading-6 whitespace-pre-line text-gray-900">
                {children}
            </blockquote>
        </figure>
    );
}
