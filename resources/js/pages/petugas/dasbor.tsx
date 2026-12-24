import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Select } from '@/components/ui-layanan/input';
import { Kartu, KartuDaftar } from '@/components/ui-layanan/kartu';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Baris, BarisKosong, IsiTabel, KepalaTabel, Tabel, Td, ThUrut } from '@/components/ui-layanan/tabel';
import { useUrut } from '@/lib/urut';
import { cn } from '@/lib/utils';
import type { Kanal } from '@/types/layanan';

type Ringkasan = { total: number; ditutup: number; rataDiterimaMenit: number | null; persenWeb: number | null };

type Props = {
    filter: { periode: number; unit: number | null };
    rentang: string;
    daftarUnit: { id: number; nama: string }[];
    angka: { total: number; ditutup: number; rataDiterima: string | null; rataDiterimaMenit: number | null; persenWeb: number | null };
    pembanding: { label: string; rentang: string; angka: Ringkasan };
    perMinggu: { label: string; jumlah: number }[];
    perJenis: { nama: string; jumlah: number; lainnya?: boolean }[];
    perKanal: { kanal: Kanal; label: string; jumlah: number }[];
    asetTeratas: { id: number; kode: string; nama: string; unit: string | null; jumlah: number }[];
};

const WARNA = {
    brand: '#3758f9',
    lainnya: '#9ca3af',
    kisi: '#f3f4f6',
    sumbu: '#e5e7eb',
    teksSumbu: '#6b7280',
};

// Tiap warna minimal 4,5:1 terhadap persentase putih di atasnya.
const WARNA_KANAL: Record<Kanal, string> = {
    telepon: '#1f2937',
    whatsapp: '#15803d',
    kunjungan: '#6b7280',
    web: '#3758f9',
};

/** Segmen di bawah ini terlalu sempit untuk teks; persentasenya pindah ke legenda. */
const PERSEN_MUAT = 15;

const NILAI_URUT_ASET: Record<string, (a: Props['asetTeratas'][number] & { peringkat: number }) => string | number | null> = {
    peringkat: (a) => a.peringkat,
    aset: (a) => a.kode,
    unit: (a) => a.unit,
    tiket: (a) => a.jumlah,
};

const angkaId = (n: number) => n.toLocaleString('id-ID');
const tikSumbu = { fill: WARNA.teksSumbu, fontSize: 12 };

type Arah = 'naik' | 'turun' | 'tetap';
/** naik-baik: naik itu kabar baik. turun-baik: turun itu kabar baik. netral: tidak dinilai. */
type Penilaian = 'naik-baik' | 'turun-baik' | 'netral';

function bandingkan(kini: number | null, sebelum: number | null, satuan: 'persen' | 'poin'): { arah: Arah; teks: string } | null {
    if (kini === null || sebelum === null) return null;
    if (satuan === 'poin') {
        const selisih = kini - sebelum;
        if (selisih === 0) return { arah: 'tetap', teks: 'sama' };
        return { arah: selisih > 0 ? 'naik' : 'turun', teks: `${selisih > 0 ? 'naik' : 'turun'} ${Math.abs(selisih)} poin` };
    }
    if (sebelum === 0) return kini === 0 ? { arah: 'tetap', teks: 'sama' } : null;
    const persen = Math.round(((kini - sebelum) / sebelum) * 100);
    if (persen === 0) return { arah: 'tetap', teks: 'sama' };
    return { arah: persen > 0 ? 'naik' : 'turun', teks: `${persen > 0 ? 'naik' : 'turun'} ${Math.abs(persen)}%` };
}

function AngkaRingkas({
    label,
    nilai,
    perbandingan,
    penilaian,
    labelPembanding,
    className,
}: {
    label: string;
    nilai: string | null;
    perbandingan: { arah: Arah; teks: string } | null;
    penilaian: Penilaian;
    labelPembanding: string;
    className?: string;
}) {
    const IkonArah = perbandingan?.arah === 'naik' ? ArrowUp : perbandingan?.arah === 'turun' ? ArrowDown : Minus;
    const baik =
        perbandingan && perbandingan.arah !== 'tetap' && penilaian !== 'netral'
            ? (perbandingan.arah === 'naik') === (penilaian === 'naik-baik')
            : null;

    return (
        <div className={cn('flex min-w-0 flex-col', className)}>
            {nilai === null ? (
                <p className="text-lg leading-10 font-semibold text-gray-500">Belum terukur</p>
            ) : (
                <p className="text-[28px] leading-10 font-semibold text-gray-900 tabular-nums sm:text-[32px]">{nilai}</p>
            )}
            <p className="text-gray-700">{label}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1 text-sm text-gray-500">
                {perbandingan ? (
                    <>
                        <span
                            className={cn(
                                'inline-flex shrink-0 items-center gap-0.5 font-semibold',
                                baik === true && 'text-green-700',
                                baik === false && 'text-red-700',
                                baik === null && 'text-gray-700',
                            )}
                        >
                            <IkonArah className="size-3.5" aria-hidden="true" />
                            {perbandingan.teks}
                        </span>
                        <span>
                            {perbandingan.arah === 'tetap' ? 'dengan' : 'dari'} {labelPembanding}
                        </span>
                    </>
                ) : (
                    <span title={`Belum ada data ${labelPembanding}`}>
                        Belum ada pembanding
                    </span>
                )}
            </p>
        </div>
    );
}

function KotakTooltip({ judul, children }: { judul: ReactNode; children: ReactNode }) {
    return (
        <div className="rounded-sm border border-gray-200 bg-white px-2.5 py-1.5 text-sm shadow-md">
            <p className="text-gray-500">{judul}</p>
            <p className="font-semibold text-gray-900">{children}</p>
        </div>
    );
}

/** Kalimat di tengah area grafik yang kosong; sumbu dan kisi tetap digambar di belakangnya. */
function PesanKosong({ children }: { children: ReactNode }) {
    return (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-gray-500">
            <span className="rounded-sm bg-white/90 px-2 py-1">{children}</span>
        </p>
    );
}

function GrafikMingguan({ data }: { data: Props['perMinggu'] }) {
    const kosong = data.every((d) => d.jumlah === 0);

    return (
        <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} accessibilityLayer>
                    <CartesianGrid vertical={false} stroke={WARNA.kisi} />
                    <XAxis dataKey="label" tick={tikSumbu} tickLine={false} axisLine={{ stroke: WARNA.sumbu }} interval="preserveStartEnd" minTickGap={16} />
                    <YAxis allowDecimals={false} tick={tikSumbu} tickLine={false} axisLine={false} domain={kosong ? [0, 4] : [0, 'auto']} />
                    {!kosong && (
                        <Tooltip
                            cursor={{ stroke: WARNA.sumbu }}
                            content={({ active, payload, label }) =>
                                active && payload?.length ? <KotakTooltip judul={`Minggu ${label}`}>{angkaId(Number(payload[0].value))} tiket</KotakTooltip> : null
                            }
                        />
                    )}
                    <Line
                        type="monotone"
                        dataKey="jumlah"
                        name="Tiket"
                        stroke={kosong ? 'transparent' : WARNA.brand}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
            {kosong && <PesanKosong>Belum ada tiket di periode ini. Garis akan muncul setelah tiket pertama tercatat.</PesanKosong>}
        </div>
    );
}

function GrafikJenis({ data }: { data: Props['perJenis'] }) {
    const kosong = data.length === 0;
    const isi: Props['perJenis'] = kosong ? [{ nama: '', jumlah: 0 }] : data;
    const tinggi = Math.max(220, isi.length * 32 + 32);

    return (
        <div className="relative" style={{ height: tinggi }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={isi} layout="vertical" margin={{ top: 0, right: 24, bottom: 0, left: 0 }} barCategoryGap={8} accessibilityLayer>
                    <CartesianGrid horizontal={false} stroke={WARNA.kisi} />
                    <XAxis type="number" allowDecimals={false} tick={tikSumbu} tickLine={false} axisLine={{ stroke: WARNA.sumbu }} domain={kosong ? [0, 4] : [0, 'auto']} />
                    <YAxis type="category" dataKey="nama" width={170} tick={{ ...tikSumbu, fill: '#374151' }} tickLine={false} axisLine={false} />
                    {!kosong && (
                        <Tooltip
                            cursor={{ fill: '#f9fafb' }}
                            content={({ active, payload, label }) =>
                                active && payload?.length ? <KotakTooltip judul={label}>{angkaId(Number(payload[0].value))} tiket</KotakTooltip> : null
                            }
                        />
                    )}
                    <Bar dataKey="jumlah" name="Tiket" radius={[0, 3, 3, 0]} maxBarSize={18} isAnimationActive={false} label={kosong ? false : { position: 'right', fill: '#374151', fontSize: 12 }}>
                        {isi.map((d) => (
                            <Cell key={d.nama} fill={d.lainnya ? WARNA.lainnya : WARNA.brand} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            {kosong && <PesanKosong>Urutan jenis keluhan muncul setelah ada tiket.</PesanKosong>}
        </div>
    );
}

function GrafikKanal({ data }: { data: Props['perKanal'] }) {
    const total = data.reduce((a, d) => a + d.jumlah, 0);
    const kosong = total === 0;
    const persen = (v: number) => (total ? Math.round((v / total) * 100) : 0);

    if (kosong) {
        return (
            <div className="flex flex-col gap-3">
                <div className="h-10 rounded-sm bg-gray-100" aria-hidden="true" />
                <p className="text-gray-500">Belum ada tiket untuk dibandingkan.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3.5">
            <div
                className="flex h-10 gap-0.5 overflow-hidden rounded-sm"
                role="img"
                aria-label={data.map((d) => `${d.label} ${persen(d.jumlah)}%`).join(', ')}
            >
                {data
                    .filter((d) => d.jumlah > 0)
                    .map((d) => (
                        <div
                            key={d.kanal}
                            title={`${d.label}: ${angkaId(d.jumlah)} tiket (${persen(d.jumlah)}%)`}
                            className="flex min-w-1 basis-0 items-center justify-center font-semibold text-white tabular-nums"
                            style={{ flexGrow: d.jumlah, background: WARNA_KANAL[d.kanal] }}
                        >
                            {persen(d.jumlah) >= PERSEN_MUAT && `${persen(d.jumlah)}%`}
                        </div>
                    ))}
            </div>

            <ul className="grid grid-cols-[repeat(auto-fit,minmax(182px,1fr))] gap-x-5 gap-y-2">
                {data.map((d) => (
                    <li key={d.kanal} className="flex items-center gap-2">
                        <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: WARNA_KANAL[d.kanal] }} aria-hidden="true" />
                        <span className="flex-1 text-gray-700">{d.label}</span>
                        <span className="whitespace-nowrap text-gray-500 tabular-nums">
                            {angkaId(d.jumlah)} tiket
                            {d.jumlah > 0 && persen(d.jumlah) < PERSEN_MUAT && ` (${persen(d.jumlah)}%)`}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Dasbor({ filter, rentang, daftarUnit, angka, pembanding, perMinggu, perJenis, perKanal, asetTeratas }: Props) {
    const terapkan = (ubah: Partial<Props['filter']>) => {
        const nilai = { ...filter, ...ubah };
        router.get('/petugas/dasbor', Object.fromEntries(Object.entries(nilai).filter(([, v]) => v !== null)), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const asetBerperingkat = useMemo(() => asetTeratas.map((a, i) => ({ ...a, peringkat: i + 1 })), [asetTeratas]);
    const { hasil: asetTerurut, urutan, setUrutan } = useUrut(asetBerperingkat, NILAI_URUT_ASET);
    const kepalaUrut = { urutan, onUrut: setUrutan };

    const s = pembanding.angka;
    const ringkasan: { label: string; nilai: string | null; banding: ReturnType<typeof bandingkan>; penilaian: Penilaian }[] = [
        { label: 'Tiket periode ini', nilai: angkaId(angka.total), banding: bandingkan(angka.total, s.total, 'persen'), penilaian: 'netral' },
        { label: 'Tiket ditutup', nilai: angkaId(angka.ditutup), banding: bandingkan(angka.ditutup, s.ditutup, 'persen'), penilaian: 'naik-baik' },
        {
            label: 'Rata-rata sampai diterima',
            nilai: angka.rataDiterima,
            banding: bandingkan(angka.rataDiterimaMenit, s.rataDiterimaMenit, 'persen'),
            penilaian: 'turun-baik',
        },
        {
            label: 'Tiket lewat web',
            nilai: angka.persenWeb !== null ? `${angka.persenWeb}%` : null,
            banding: bandingkan(angka.persenWeb, s.persenWeb, 'poin'),
            penilaian: 'naik-baik',
        },
    ];

    return (
        <>
            <Head title="Dasbor" />

            <div className="flex flex-col gap-4">
                <KepalaHalaman
                    judul="Dasbor"
                    keterangan={rentang}
                    aksi={
                        <>
                            <Select varian="saring" aria-label="Periode" value={filter.periode} onChange={(e) => terapkan({ periode: Number(e.target.value) })}>
                                <option value={4}>4 minggu terakhir</option>
                                <option value={12}>12 minggu terakhir</option>
                                <option value={26}>26 minggu terakhir</option>
                            </Select>
                            <Select varian="saring" aria-label="Unit" value={filter.unit ?? ''} onChange={(e) => terapkan({ unit: e.target.value ? Number(e.target.value) : null })}>
                                <option value="">Semua unit</option>
                                {daftarUnit.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.nama}
                                    </option>
                                ))}
                            </Select>
                        </>
                    }
                />

                <section aria-label="Ringkasan" className="grid grid-cols-2 gap-y-5 py-2 lg:grid-cols-4">
                    {ringkasan.map((r, i) => (
                        <AngkaRingkas
                            key={r.label}
                            label={r.label}
                            nilai={r.nilai}
                            perbandingan={r.banding}
                            penilaian={r.penilaian}
                            labelPembanding={pembanding.label}
                            className={cn('border-gray-200 pr-4', i % 2 === 1 && 'border-l pl-4 sm:pl-6', i === 2 && 'lg:border-l lg:pl-6')}
                        />
                    ))}
                </section>

                <Kartu judul="Berapa tiket masuk tiap minggu?" keterangan={`Jumlah tiket per minggu, ${rentang}`}>
                    <GrafikMingguan data={perMinggu} />
                </Kartu>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <Kartu judul="Masalah apa yang paling sering?" keterangan={`Delapan jenis keluhan teratas, ${rentang}`} className="min-w-0">
                        <GrafikJenis data={perJenis} />
                    </Kartu>

                    <Kartu judul="Lewat mana unit melapor?" keterangan={`Pembagian kanal, ${rentang}`} className="min-w-0">
                        <GrafikKanal data={perKanal} />
                    </Kartu>
                </div>

                <KartuDaftar
                    judul={
                        <span className="flex flex-col">
                            Aset mana yang paling sering bermasalah?
                            <span className="text-sm font-normal text-gray-500">Lima teratas, {rentang}</span>
                        </span>
                    }
                >
                    <Tabel>
                        <KepalaTabel>
                            <ThUrut kolom="peringkat" className="w-10" {...kepalaUrut}>
                                #
                            </ThUrut>
                            <ThUrut kolom="aset" {...kepalaUrut}>
                                Aset
                            </ThUrut>
                            <ThUrut kolom="unit" className="hidden sm:table-cell" {...kepalaUrut}>
                                Unit
                            </ThUrut>
                            <ThUrut kolom="tiket" arahAwal="turun" className="text-right" {...kepalaUrut}>
                                Tiket
                            </ThUrut>
                        </KepalaTabel>
                        <IsiTabel>
                            {asetTeratas.length === 0 ? (
                                <BarisKosong kolom={4}>Belum ada aset yang tercatat bermasalah di periode ini.</BarisKosong>
                            ) : (
                                asetTerurut.map((a) => (
                                    <Baris key={a.id} onClick={() => router.visit(`/petugas/inventaris/${a.id}`)}>
                                        <Td className="text-gray-500 tabular-nums">{a.peringkat}</Td>
                                        <Td>
                                            <Link
                                                href={`/petugas/inventaris/${a.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="font-semibold whitespace-nowrap text-brand tabular-nums underline-offset-2 hover:text-brand-tua hover:underline"
                                            >
                                                {a.kode}
                                            </Link>
                                            <span className="block text-sm text-gray-500">{a.nama}</span>
                                        </Td>
                                        <Td className="hidden text-gray-700 sm:table-cell">{a.unit ?? '–'}</Td>
                                        <Td className="text-right font-semibold text-gray-900 tabular-nums">{a.jumlah}</Td>
                                    </Baris>
                                ))
                            )}
                        </IsiTabel>
                    </Tabel>
                </KartuDaftar>
            </div>
        </>
    );
}
