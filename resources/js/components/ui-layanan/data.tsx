import type { ReactNode } from 'react';

export function Data({ label, children }: { label: ReactNode; children: ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-sm text-gray-500">{label}</dt>
            <dd className="text-gray-800">{children}</dd>
        </div>
    );
}
