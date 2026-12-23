import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '@/lib/utils';

export type ItemRemah = { label: string; href?: string; angka?: boolean };

/** Item terakhir tanpa href adalah halaman yang sedang dibuka. */
export function Remah({ item }: { item: ItemRemah[] }) {
    return (
        <nav className="text-sm text-gray-500" aria-label="Lokasi halaman">
            <ol className="flex flex-wrap items-center gap-1">
                {item.map((i, n) => (
                    <Fragment key={`${i.label}-${n}`}>
                        {n > 0 && (
                            <li aria-hidden="true">
                                <ChevronRight className="size-3.5 text-gray-400" />
                            </li>
                        )}
                        <li className={cn(i.angka && 'tabular-nums')}>
                            {i.href ? (
                                <Link href={i.href} className="text-gray-600 underline-offset-2 hover:text-brand hover:underline">
                                    {i.label}
                                </Link>
                            ) : (
                                <span aria-current="page" className="text-gray-800">
                                    {i.label}
                                </span>
                            )}
                        </li>
                    </Fragment>
                ))}
            </ol>
        </nav>
    );
}
