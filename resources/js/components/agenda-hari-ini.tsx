import { Link } from '@inertiajs/react';
import { CheckCircle2, Clock, Package } from 'lucide-react';
import { useState } from 'react';
import { KartuDaftar } from '@/components/ui-layanan/kartu';
import { Penanda } from '@/components/ui-layanan/penanda';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import { SaringSegmen } from '@/components/ui-layanan/saring-segmen';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import type { Prioritas } from '@/types/layanan';

export type ItemAgenda = {
    id: number;
    nomor: string;
    ringkasan: string;
    unit: string | null;
    prioritas: Prioritas;
    petugas: string | null;
    milikSaya: boolean;
    menungguSukuCadang: boolean;
    /** Tanggal jadwal bila sudah lewat, null bila dijadwalkan hari ini. */
    terlewatDari: string | null;
};

const JUMLAH_RINGKAS = 5;

export default function AgendaHariIni({ item }: { item: ItemAgenda[] }) {
    const [lingkup, setLingkup] = useState<'saya' | 'semua'>('saya');
    const [semuaTampil, setSemuaTampil] = useState(false);

    const milikSaya = item.filter((i) => i.milikSaya);
    const terpilih = lingkup === 'saya' ? milikSaya : item;
    const tampil = semuaTampil ? terpilih : terpilih.slice(0, JUMLAH_RINGKAS);

    return (
        <KartuDaftar
            judul="Dikerjakan hari ini"
            aksi={
                <SaringSegmen
                    label="Tampilkan jadwal milik"
                    nilai={lingkup}
                    onChange={setLingkup}
                    pilihan={[
                        { nilai: 'saya', label: 'Tiket saya', jumlah: milikSaya.length },
                        { nilai: 'semua', label: 'Semua petugas', jumlah: item.length },
                    ]}
                />
            }
        >
            {terpilih.length === 0 ? (
                <p className="px-3 py-3 text-gray-500">
                    {lingkup === 'saya' ? 'Tidak ada tiket kamu yang dijadwalkan hari ini.' : 'Tidak ada tiket yang dijadwalkan hari ini.'}
                </p>
            ) : (
                <ul className="divide-y divide-gray-100">
                    {tampil.map((i) => (
                        <li key={i.id} className="flex flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:gap-4">
                            <div className="min-w-0 flex-1">
                                <Link href={`/petugas/tiket/${i.id}`} className="font-semibold text-gray-900 underline-offset-2 hover:text-brand hover:underline">
                                    {i.ringkasan}
                                </Link>
                                <p className="flex flex-wrap gap-x-3 text-sm text-gray-500">
                                    <span className="tabular-nums">{i.nomor}</span>
                                    {i.unit && <span>{i.unit}</span>}
                                    {lingkup === 'semua' && i.petugas && <span>Petugas: {i.petugas}</span>}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {i.terlewatDari && (
                                    <Penanda ikon={Clock} className="border-amber-200 bg-amber-50 text-amber-800">
                                        Terlewat, {i.terlewatDari}
                                    </Penanda>
                                )}
                                {i.menungguSukuCadang && <Penanda ikon={Package}>Menunggu suku cadang</Penanda>}
                                <PrioritasBadge prioritas={i.prioritas} />
                                <TautanTombol href={`/petugas/tiket/${i.id}/selesaikan`} varian="kedua" ukuran="sm" ikon={CheckCircle2} aria-label={`Selesaikan tiket ${i.nomor}`}>
                                    Selesaikan
                                </TautanTombol>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {terpilih.length > JUMLAH_RINGKAS && (
                <div className="border-t border-gray-200 px-3 py-1">
                    <Tombol varian="teks" ukuran="sm" onClick={() => setSemuaTampil(!semuaTampil)} aria-expanded={semuaTampil}>
                        {semuaTampil ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${terpilih.length})`}
                    </Tombol>
                </div>
            )}
        </KartuDaftar>
    );
}
