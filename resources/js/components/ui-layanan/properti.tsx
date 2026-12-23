import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Kolom properti di samping isi halaman detail, gaya Notion. */
export function DaftarProperti({ judul, className, children }: { judul?: ReactNode; className?: string; children: ReactNode }) {
    return (
        <section className={cn('flex flex-col gap-1', className)}>
            {judul && <h2 className="mb-1 text-sm font-semibold text-gray-500">{judul}</h2>}
            <dl className="flex flex-col">{children}</dl>
        </section>
    );
}

export function Properti({ label, children }: { label: ReactNode; children: ReactNode }) {
    return (
        <div className="grid grid-cols-[128px_minmax(0,1fr)] items-baseline gap-3 py-1.5">
            <dt className="text-sm text-gray-500">{label}</dt>
            <dd className="min-w-0 text-gray-800">{children}</dd>
        </div>
    );
}
