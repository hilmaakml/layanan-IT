import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/** isian: lebar penuh di dalam form. saring: selebar isinya, untuk baris saringan di atas tabel. */
type VarianInput = 'isian' | 'saring';

const kelasDasar =
    'rounded-sm border border-gray-300 bg-white px-3 text-gray-800 transition-colors placeholder:text-gray-400 hover:border-gray-400 focus:border-brand aria-invalid:border-red-600 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500';

export function kelasInput(varian: VarianInput = 'isian', className?: string) {
    return cn(kelasDasar, 'tinggi-kontrol', varian === 'isian' && 'w-full', className);
}

export function Input({ varian, className, ...props }: { varian?: VarianInput } & InputHTMLAttributes<HTMLInputElement>) {
    return <input {...props} className={kelasInput(varian, className)} />;
}

export function Select({ varian, className, ...props }: { varian?: VarianInput } & SelectHTMLAttributes<HTMLSelectElement>) {
    return <select {...props} className={kelasInput(varian, cn('pr-8', className))} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea {...props} className={cn(kelasDasar, 'block w-full py-2', className)} />;
}
