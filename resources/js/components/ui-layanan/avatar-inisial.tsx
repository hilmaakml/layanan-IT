import { inisial } from '@/lib/teks';
import { cn } from '@/lib/utils';

export function AvatarInisial({ nama, ukuran = 'sm' }: { nama: string | null | undefined; ukuran?: 'sm' | 'md' }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-700',
                ukuran === 'sm' ? 'size-6 text-[11px]' : 'size-9 text-sm',
            )}
        >
            {nama ? inisial(nama) : '–'}
        </span>
    );
}
