import { Head } from '@inertiajs/react';

export default function Sementara({ judul }: { judul: string }) {
    return (
        <>
            <Head title={judul} />
            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-gray-900">
                {judul}
            </h1>
            <p className="mt-1 text-gray-600">
                Halaman ini dibuat di langkah berikutnya.
            </p>
        </>
    );
}
