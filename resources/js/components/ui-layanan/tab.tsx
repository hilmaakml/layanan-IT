import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export type ItemTab = { href: string; label: string; aktif: boolean; jumlah?: number };

/** Tab garis bawah berbasis tautan, untuk saringan yang tersimpan di URL. */
export function Tab({ label, item, pertahankanGulir = false, className }: { label: string; item: ItemTab[]; pertahankanGulir?: boolean; className?: string }) {
    return (
        // Garis bawah lewat shadow inset, bukan border + -mb-px: luapan 1px memunculkan scrollbar vertikal di Windows.
        <nav className={cn('flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-gray-200)]', className)} aria-label={label}>
            {item.map((t) => (
                <Link
                    key={t.href}
                    href={t.href}
                    preserveScroll={pertahankanGulir}
                    aria-current={t.aktif ? 'page' : undefined}
                    className={cn(
                        'tinggi-kontrol flex shrink-0 items-center gap-2 border-b-2 px-2.5 -outline-offset-2 whitespace-nowrap transition-colors',
                        t.aktif ? 'border-brand font-semibold text-gray-900' : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900',
                    )}
                >
                    {t.label}
                    {t.jumlah !== undefined && (
                        <span className={cn('rounded-full px-1.5 text-xs leading-5 tabular-nums', t.aktif ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600')}>
                            {t.jumlah}
                        </span>
                    )}
                </Link>
            ))}
        </nav>
    );
}
