import { Search } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Input } from './input';

export function InputCari({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div className={cn('relative', className)}>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <Input type="search" {...props} className="pl-8" />
        </div>
    );
}
