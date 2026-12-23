import { ExternalLink, FileText } from 'lucide-react';
import { formatUkuran } from './unggah-foto';

export type Lampiran = { id: number; nama: string; tipe: string; ukuran: number; url: string };

export function KartuLampiran({ lampiran: l }: { lampiran: Lampiran }) {
    return (
        <a
            href={l.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-w-0 items-center gap-3 rounded-sm border border-gray-200 p-2 transition-colors hover:border-gray-300 hover:bg-gray-50"
        >
            {l.tipe.startsWith('image/') ? (
                <img src={l.url} alt="" className="size-10 shrink-0 rounded-sm object-cover" />
            ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-gray-100">
                    <FileText className="size-5 text-gray-500" aria-hidden="true" />
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="block truncate text-gray-800">{l.nama}</span>
                <span className="block text-sm text-gray-500">{formatUkuran(l.ukuran)}</span>
            </span>
            <ExternalLink className="size-4 shrink-0 text-gray-400" aria-label="Buka di tab baru" />
        </a>
    );
}
