import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';

export default function TiketIndex() {
    return (
        <>
            <Head title="Tiket" />
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">
                        Tiket
                    </h1>
                    <p className="mt-1 text-gray-600">
                        Daftar tiket dibuat di Langkah 7.
                    </p>
                </div>
                <button
                    type="button"
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand pr-[18px] pl-3.5 font-semibold text-white hover:bg-brand-tua"
                >
                    <Plus className="size-5" />
                    Catat tiket baru
                </button>
            </header>
        </>
    );
}
