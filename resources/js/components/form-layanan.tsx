import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react';

export const kelasInput =
    'h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-[15px] text-gray-800 placeholder:text-gray-400 focus:border-brand aria-invalid:border-red-600';

export function Isian({
    label,
    htmlFor,
    error,
    petunjuk,
    children,
}: PropsWithChildren<{ label: string; htmlFor: string; error?: string; petunjuk?: ReactNode }>) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={htmlFor} className="text-sm font-semibold text-gray-800">
                {label}
            </label>
            {children}
            {petunjuk && !error && <p className="text-sm text-gray-500">{petunjuk}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}

export function TombolUtama({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-[18px] font-semibold text-white hover:bg-brand-tua disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        />
    );
}

export function TombolKedua({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-[18px] font-semibold text-gray-700 hover:bg-gray-50 ${className}`}
        />
    );
}

export function PesanSukses({ pesan }: { pesan?: string | null }) {
    if (!pesan) return null;
    return (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800">
            {pesan}
        </div>
    );
}