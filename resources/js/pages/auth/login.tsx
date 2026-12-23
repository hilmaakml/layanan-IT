import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Input } from '@/components/ui-layanan/input';
import { Isian } from '@/components/ui-layanan/isian';
import { kelasKartu } from '@/components/ui-layanan/kartu';
import { Pemberitahuan } from '@/components/ui-layanan/pesan';
import { Tombol } from '@/components/ui-layanan/tombol';
import type { SharedProps } from '@/types/layanan';

export default function Masuk({ status }: { status?: string }) {
    const { teleponTi } = usePage<SharedProps>().props;
    const [tampilkan, setTampilkan] = useState(false);
    const form = useForm({ email: '', password: '' });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <div data-kerapatan="lega" className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
            <Head title="Masuk" />

            <div className="flex w-full max-w-sm flex-col gap-6">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-gray-900 text-sm font-semibold text-white">TI</div>
                    <div>
                        <p className="leading-tight font-semibold text-gray-900">Layanan TI</p>
                        <p className="text-sm text-gray-500">RS PKU Muhammadiyah Temanggung</p>
                    </div>
                </div>

                <form onSubmit={kirim} noValidate className={`${kelasKartu} flex flex-col gap-5 p-6`}>
                    <h1 className="judul-halaman">Masuk</h1>

                    {status && (
                        <Pemberitahuan nada="sukses" role="status">
                            {status}
                        </Pemberitahuan>
                    )}

                    {form.errors.email && (
                        <Pemberitahuan nada="netral" role="alert">
                            {form.errors.email}
                        </Pemberitahuan>
                    )}

                    <Isian label="Email" htmlFor="email">
                        <Input
                            id="email"
                            type="text"
                            inputMode="email"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoFocus
                            placeholder="Contoh: farmasi@pku.test"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            aria-invalid={!!form.errors.email}
                        />
                    </Isian>

                    <Isian label="Kata sandi" htmlFor="password" error={form.errors.password}>
                        <div className="relative">
                            <Input
                                id="password"
                                type={tampilkan ? 'text' : 'password'}
                                autoComplete="current-password"
                                className="pr-28"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                aria-invalid={!!form.errors.password}
                            />
                            <Tombol
                                varian="teks"
                                onClick={() => setTampilkan((v) => !v)}
                                aria-pressed={tampilkan}
                                className="absolute inset-y-0 right-0 px-3 text-sm"
                            >
                                {tampilkan ? 'Sembunyikan' : 'Tampilkan'}
                            </Tombol>
                        </div>
                    </Isian>

                    <Tombol type="submit" disabled={form.processing} className="w-full">
                        {form.processing ? 'Memeriksa…' : 'Masuk'}
                    </Tombol>
                </form>

                <p className="text-center text-sm text-gray-500">
                    Lupa kata sandi atau akun terkunci? Hubungi Divisi TI{teleponTi ? ` di ${teleponTi}` : ''}.
                </p>
            </div>
        </div>
    );
}