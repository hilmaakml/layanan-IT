import { Head, usePage, useForm } from '@inertiajs/react';
import { CheckCircle2, Eye, Lock, Package } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import RiwayatTiket, { type KelompokRiwayat } from '@/components/riwayat-tiket';
import { AvatarInisial } from '@/components/ui-layanan/avatar-inisial';
import { Data } from '@/components/ui-layanan/data';
import { Input, Select, Textarea } from '@/components/ui-layanan/input';
import { AlasanNonaktif, Isian, KelompokPilihan, kelasLabel } from '@/components/ui-layanan/isian';
import KanalIkon from '@/components/ui-layanan/kanal-ikon';
import { Kartu } from '@/components/ui-layanan/kartu';
import { Kutipan } from '@/components/ui-layanan/kutipan';
import { DaftarProperti, Properti } from '@/components/ui-layanan/properti';
import { KartuLampiran, type Lampiran } from '@/components/ui-layanan/kartu-lampiran';
import { KepalaHalaman } from '@/components/ui-layanan/kepala-halaman';
import { Penanda } from '@/components/ui-layanan/penanda';
import { Pemberitahuan, PesanSukses } from '@/components/ui-layanan/pesan';
import PrioritasBadge from '@/components/ui-layanan/prioritas-badge';
import StatusTiketBadge from '@/components/ui-layanan/status-tiket-badge';
import { TautanTombol, Tombol } from '@/components/ui-layanan/tombol';
import { TombolPilihan } from '@/components/ui-layanan/tombol-pilihan';
import type { CaraPenanganan, Kanal, Prioritas, SharedProps, StatusTiket } from '@/types/layanan';

type Tiket = {
    id: number;
    nomor: string;
    status: StatusTiket;
    prioritas: Prioritas;
    prioritasDariJenis: boolean;
    ringkasan: string;
    unit: string | null;
    pelapor: string | null;
    masuk: string;
    kanal: Kanal | null;
    kategori: string | null;
    jenisKeluhan: string | null;
    aset: { id: number; kode: string; nama: string } | null;
    deskripsi: string;
    lampiran: Lampiran[];
    penanggungJawab: { nama: string; bidang: string | null; milikSaya: boolean } | null;
    caraPenanganan: CaraPenanganan | null;
    tanggalJadwal: string | null;
    tanggalJadwalMentah: string | null;
    sukuCadang: { sejak: string; lama: string; keterangan: string | null } | null;
    diterima: string | null;
    diterimaSetelah: string | null;
    hasil: { penyebab: string; tindakan: string; catatanTeknis: string | null } | null;
    batasKonfirmasi: string | null;
    caraDitutup: string | null;
    waktuDitutup: string | null;
    riwayat: KelompokRiwayat[];
    pemeliharaan: boolean;
};

type Props = {
    tiket: Tiket;
    namaSaya: string;
    tanggalKerjaBerikutnya: string;
    daftarPetugas: { id: number; name: string; bidang: string | null }[];
};

const PILIHAN_CARA: { nilai: CaraPenanganan; label: string; ket: string }[] = [
    { nilai: 'langsung', label: 'Langsung', ket: 'Petugas datang ke lokasi' },
    { nilai: 'hari_berikutnya', label: 'Hari berikutnya', ket: 'Dijadwalkan ke hari kerja lain' },
    { nilai: 'remote', label: 'Remote', ket: 'Dikerjakan dari ruang TI' },
];

const PILIHAN_PRIORITAS: { nilai: Prioritas; label: string }[] = [
    { nilai: 'darurat', label: 'Darurat' },
    { nilai: 'tinggi', label: 'Tinggi' },
    { nilai: 'normal', label: 'Normal' },
    { nilai: 'rendah', label: 'Rendah' },
];

const labelCara = (c: CaraPenanganan | null) => PILIHAN_CARA.find((p) => p.nilai === c)?.label ?? '–';
const labelPrioritas = (p: Prioritas) => PILIHAN_PRIORITAS.find((x) => x.nilai === p)?.label ?? p;

function PilihanCara({ nilai, onChange, error }: { nilai: CaraPenanganan | ''; onChange: (c: CaraPenanganan) => void; error?: string }) {
    return (
        <KelompokPilihan legend="Cara penanganan" error={error}>
            <div className="grid gap-2 sm:grid-cols-3">
                {PILIHAN_CARA.map((c) => (
                    <TombolPilihan key={c.nilai} aktif={nilai === c.nilai} onClick={() => onChange(c.nilai)} keterangan={c.ket} radio>
                        {c.label}
                    </TombolPilihan>
                ))}
            </div>
        </KelompokPilihan>
    );
}

function FormTerima({ tiket, namaSaya, tanggalKerjaBerikutnya }: Props) {
    const [ubahPrioritas, setUbahPrioritas] = useState(false);
    const form = useForm({
        cara_penanganan: '' as CaraPenanganan | '',
        tanggal_jadwal: tanggalKerjaBerikutnya,
        alasan_jadwal: '',
        prioritas: tiket.prioritas,
        alasan_prioritas: '',
    });

    const dijadwalkan = form.data.cara_penanganan === 'hari_berikutnya';
    const prioritasBerubah = form.data.prioritas !== tiket.prioritas;
    const daruratDijadwalkan = dijadwalkan && form.data.prioritas === 'darurat';

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/petugas/tiket/${tiket.id}/terima`, { preserveScroll: true });
    };

    const batal = () => {
        setUbahPrioritas(false);
        form.reset();
        form.clearErrors();
    };

    const batalUbahPrioritas = () => {
        setUbahPrioritas(false);
        form.setData((d) => ({ ...d, prioritas: tiket.prioritas, alasan_prioritas: '' }));
    };

    return (
        <form onSubmit={kirim} className="flex flex-col gap-4">
            <PilihanCara nilai={form.data.cara_penanganan} onChange={(c) => form.setData('cara_penanganan', c)} error={form.errors.cara_penanganan} />

            {dijadwalkan && (
                <Isian label="Tanggal jadwal" htmlFor="tanggal_jadwal" error={form.errors.tanggal_jadwal} className="max-w-xs">
                    <Input
                        id="tanggal_jadwal"
                        type="date"
                        value={form.data.tanggal_jadwal}
                        onChange={(e) => form.setData('tanggal_jadwal', e.target.value)}
                        aria-invalid={!!form.errors.tanggal_jadwal}
                    />
                </Isian>
            )}

            {daruratDijadwalkan && (
                <Isian label="Alasan menjadwalkan tiket darurat" htmlFor="alasan_jadwal" error={form.errors.alasan_jadwal} petunjuk="Wajib diisi karena tiket ini Darurat.">
                    <Textarea
                        id="alasan_jadwal"
                        rows={2}
                        value={form.data.alasan_jadwal}
                        onChange={(e) => form.setData('alasan_jadwal', e.target.value)}
                        aria-invalid={!!form.errors.alasan_jadwal}
                    />
                </Isian>
            )}

            <div className="flex flex-col gap-2">
                {!ubahPrioritas ? (
                    <p className="text-gray-700">
                        Prioritas {labelPrioritas(tiket.prioritas)}
                        {tiket.prioritasDariJenis ? ', dari jenis keluhan.' : '.'}{' '}
                        <Tombol varian="teks" onClick={() => setUbahPrioritas(true)}>
                            Ubah prioritas
                        </Tombol>
                    </p>
                ) : (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <span className={kelasLabel}>Prioritas</span>
                            <Tombol varian="teks" onClick={batalUbahPrioritas} className="text-sm">
                                Batal ubah prioritas
                            </Tombol>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {PILIHAN_PRIORITAS.map((p) => (
                                <TombolPilihan key={p.nilai} aktif={form.data.prioritas === p.nilai} onClick={() => form.setData('prioritas', p.nilai)}>
                                    {p.label}
                                </TombolPilihan>
                            ))}
                        </div>
                        {prioritasBerubah && (
                            <Isian label="Alasan mengubah prioritas" htmlFor="alasan_prioritas" error={form.errors.alasan_prioritas}>
                                <Textarea
                                    id="alasan_prioritas"
                                    rows={2}
                                    value={form.data.alasan_prioritas}
                                    onChange={(e) => form.setData('alasan_prioritas', e.target.value)}
                                    aria-invalid={!!form.errors.alasan_prioritas}
                                />
                            </Isian>
                        )}
                    </>
                )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Tombol type="submit" disabled={form.processing || !form.data.cara_penanganan}>
                    {form.processing ? 'Menyimpan…' : 'Terima tiket'}
                </Tombol>
                <Tombol varian="kedua" onClick={batal} disabled={!form.isDirty && !ubahPrioritas}>
                    Batal
                </Tombol>
                {form.data.cara_penanganan ? (
                    <span className="text-sm text-gray-500 sm:ml-1">Penanggung jawab: {namaSaya} (akun ini)</span>
                ) : (
                    <AlasanNonaktif>Pilih cara penanganan dulu.</AlasanNonaktif>
                )}
            </div>
        </form>
    );
}

function FormAlihkan({ tiket, daftarPetugas, onTutup }: { tiket: Tiket; daftarPetugas: Props['daftarPetugas']; onTutup: () => void }) {
    const form = useForm({ penanggung_jawab_id: '' as number | '', alasan: '' });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/petugas/tiket/${tiket.id}/alihkan`, { preserveScroll: true, onSuccess: onTutup });
    };

    if (daftarPetugas.length === 0) {
        return (
            <div className="flex flex-col items-start gap-3 rounded-sm border border-gray-200 p-3">
                <p className="text-gray-700">Tidak ada petugas aktif lain untuk menerima pengalihan.</p>
                <Tombol varian="kedua" onClick={onTutup}>
                    Tutup
                </Tombol>
            </div>
        );
    }

    return (
        <form onSubmit={kirim} className="flex flex-col gap-3 rounded-sm border border-brand p-3">
            <h3 className="font-semibold text-gray-900">Alihkan tiket</h3>
            <Isian label="Alihkan ke" htmlFor="penanggung_jawab_id" error={form.errors.penanggung_jawab_id}>
                <Select
                    id="penanggung_jawab_id"
                    value={form.data.penanggung_jawab_id}
                    onChange={(e) => form.setData('penanggung_jawab_id', e.target.value ? Number(e.target.value) : '')}
                    aria-invalid={!!form.errors.penanggung_jawab_id}
                >
                    <option value="">Pilih petugas</option>
                    {daftarPetugas.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name}
                            {p.bidang ? ` (${p.bidang})` : ''}
                        </option>
                    ))}
                </Select>
            </Isian>
            <Isian label="Alasan" htmlFor="alasan_alihkan" error={form.errors.alasan}>
                <Textarea
                    id="alasan_alihkan"
                    rows={2}
                    placeholder="Contoh: perlu membuka rak switch lantai 2, kuncinya dipegang Dewi."
                    value={form.data.alasan}
                    onChange={(e) => form.setData('alasan', e.target.value)}
                    aria-invalid={!!form.errors.alasan}
                />
            </Isian>
            <div className="flex flex-wrap items-center gap-2">
                <Tombol type="submit" disabled={form.processing || !form.data.penanggung_jawab_id || !form.data.alasan.trim()}>
                    {form.processing ? 'Menyimpan…' : 'Alihkan'}
                </Tombol>
                <Tombol varian="kedua" onClick={onTutup}>
                    Batal
                </Tombol>
                <AlasanNonaktif>
                    {!form.data.penanggung_jawab_id ? 'Pilih petugas dulu.' : !form.data.alasan.trim() ? 'Isi alasan dulu.' : null}
                </AlasanNonaktif>
            </div>
        </form>
    );
}

function FormUbahPenanganan({ tiket, tanggalKerjaBerikutnya, onTutup }: { tiket: Tiket; tanggalKerjaBerikutnya: string; onTutup: () => void }) {
    const form = useForm({
        cara_penanganan: (tiket.caraPenanganan ?? 'langsung') as CaraPenanganan,
        tanggal_jadwal: tiket.tanggalJadwalMentah ?? tanggalKerjaBerikutnya,
        alasan: '',
    });

    const dijadwalkan = form.data.cara_penanganan === 'hari_berikutnya';

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/petugas/tiket/${tiket.id}/penanganan`, { preserveScroll: true, onSuccess: onTutup });
    };

    return (
        <form onSubmit={kirim} className="flex flex-col gap-3 rounded-sm border border-brand p-3">
            <h3 className="font-semibold text-gray-900">Ubah penanganan</h3>
            <PilihanCara nilai={form.data.cara_penanganan} onChange={(c) => form.setData('cara_penanganan', c)} error={form.errors.cara_penanganan} />

            {dijadwalkan && (
                <Isian label="Tanggal jadwal" htmlFor="tanggal_jadwal_ubah" error={form.errors.tanggal_jadwal} className="max-w-xs">
                    <Input
                        id="tanggal_jadwal_ubah"
                        type="date"
                        value={form.data.tanggal_jadwal}
                        onChange={(e) => form.setData('tanggal_jadwal', e.target.value)}
                        aria-invalid={!!form.errors.tanggal_jadwal}
                    />
                </Isian>
            )}

            <Isian label="Alasan" htmlFor="alasan_penanganan" error={form.errors.alasan}>
                <Textarea
                    id="alasan_penanganan"
                    rows={2}
                    placeholder="Contoh: sparepart belum tersedia, dijadwalkan setelah barang datang."
                    value={form.data.alasan}
                    onChange={(e) => form.setData('alasan', e.target.value)}
                    aria-invalid={!!form.errors.alasan}
                />
            </Isian>

            <div className="flex flex-wrap items-center gap-2">
                <Tombol type="submit" disabled={form.processing || !form.data.alasan.trim()}>
                    {form.processing ? 'Menyimpan…' : 'Simpan perubahan'}
                </Tombol>
                <Tombol varian="kedua" onClick={onTutup}>
                    Batal
                </Tombol>
                <AlasanNonaktif>{!form.data.alasan.trim() ? 'Isi alasan dulu.' : null}</AlasanNonaktif>
            </div>
        </form>
    );
}

function FormTungguSukuCadang({ tiket, onTutup }: { tiket: Tiket; onTutup: () => void }) {
    const form = useForm({ keterangan: '' });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/petugas/tiket/${tiket.id}/suku-cadang`, { preserveScroll: true, onSuccess: onTutup });
    };

    return (
        <form onSubmit={kirim} className="flex flex-col gap-3 rounded-sm border border-brand p-3">
            <h3 className="font-semibold text-gray-900">Tunggu suku cadang</h3>
            <p className="text-gray-700">Selama ditandai, waktu tiket tidak dihitung untuk SLA. Tiket tetap berstatus Diproses.</p>
            <Isian label="Suku cadang yang ditunggu" htmlFor="keterangan_suku_cadang" error={form.errors.keterangan}>
                <Textarea
                    id="keterangan_suku_cadang"
                    rows={2}
                    placeholder="Contoh: adaptor printer Epson L3110, sudah diajukan ke logistik."
                    value={form.data.keterangan}
                    onChange={(e) => form.setData('keterangan', e.target.value)}
                    aria-invalid={!!form.errors.keterangan}
                />
            </Isian>
            <div className="flex flex-wrap items-center gap-2">
                <Tombol type="submit" disabled={form.processing || !form.data.keterangan.trim()}>
                    {form.processing ? 'Menyimpan…' : 'Tandai menunggu'}
                </Tombol>
                <Tombol varian="kedua" onClick={onTutup}>
                    Batal
                </Tombol>
                <AlasanNonaktif>{!form.data.keterangan.trim() ? 'Tulis suku cadang yang ditunggu dulu.' : null}</AlasanNonaktif>
            </div>
        </form>
    );
}

function InfoSukuCadang({ tiket }: { tiket: Tiket }) {
    const form = useForm({});
    const sukuCadang = tiket.sukuCadang!;
    const galat = (form.errors as Record<string, string | undefined>).suku_cadang;

    const lanjutkan = () => form.post(`/petugas/tiket/${tiket.id}/suku-cadang/tersedia`, { preserveScroll: true });

    return (
        <Pemberitahuan
            nada="info"
            ikon={Package}
            judul="Menunggu suku cadang"
            aksi={
                <Tombol varian="kedua" onClick={lanjutkan} disabled={form.processing}>
                    {form.processing ? 'Menyimpan…' : 'Suku cadang sudah ada'}
                </Tombol>
            }
        >
            {sukuCadang.keterangan && <p className="whitespace-pre-line">{sukuCadang.keterangan}</p>}
            <p className="text-sm text-sky-800">
                Sejak {sukuCadang.sejak} ({sukuCadang.lama}). Waktu ini tidak dihitung untuk SLA.
            </p>
            {galat && <p className="text-sm text-red-700">{galat}</p>}
        </Pemberitahuan>
    );
}

export default function DetailTiket(props: Props) {
    const { tiket } = props;
    const { sukses } = usePage<SharedProps>().props;
    const [aksiTerbuka, setAksiTerbuka] = useState<'alihkan' | 'penanganan' | 'sukuCadang' | null>(null);
    const baru = tiket.status === 'baru';

    const catatanKartu = baru ? 'Isian terima tiket' : tiket.status === 'selesai' ? 'Menunggu konfirmasi unit' : (tiket.caraDitutup ?? undefined);

    // Tombol di kepala halaman membawa ke isian terima tiket, bukan mengirimnya langsung.
    const keIsianTerima = () => {
        const kartu = document.getElementById('penanganan');
        kartu?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        kartu?.querySelector<HTMLButtonElement>('button[aria-pressed]')?.focus({ preventScroll: true });
    };

    return (
        <>
            <Head title={tiket.nomor} />

            <div className="flex flex-col gap-5">
                <KepalaHalaman
                    remah={[{ label: 'Tiket', href: '/petugas/tiket' }, { label: tiket.nomor, angka: true }]}
                    judul={tiket.ringkasan}
                    aksi={
                        baru ? (
                            <Tombol onClick={keIsianTerima}>Terima tiket</Tombol>
                        ) : tiket.status === 'diproses' ? (
                            <TautanTombol href={`/petugas/tiket/${tiket.id}/selesaikan`} ikon={CheckCircle2}>
                                Selesaikan tiket
                            </TautanTombol>
                        ) : undefined
                    }
                >
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span className="font-semibold text-gray-700 tabular-nums">{tiket.nomor}</span>
                        <StatusTiketBadge status={tiket.status} />
                        <PrioritasBadge prioritas={tiket.prioritas} />
                        {tiket.pemeliharaan && <Penanda>Pemeliharaan</Penanda>}
                        {tiket.sukuCadang && <Penanda ikon={Package}>Menunggu suku cadang</Penanda>}
                    </div>
                </KepalaHalaman>

                <PesanSukses pesan={sukses} />

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                    <aside className="border-b border-gray-200 pb-4 lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-5">
                        <DaftarProperti>
                            <Properti label="Status">
                                <StatusTiketBadge status={tiket.status} />
                            </Properti>
                            <Properti label="Prioritas">
                                <PrioritasBadge prioritas={tiket.prioritas} />
                            </Properti>
                            <Properti label="Penanggung jawab">
                                {tiket.penanggungJawab ? (
                                    <span className="flex items-center gap-2">
                                        <AvatarInisial nama={tiket.penanggungJawab.nama} />
                                        <span className="min-w-0">
                                            {tiket.penanggungJawab.nama}
                                            {tiket.penanggungJawab.milikSaya && <span className="text-gray-500"> (saya)</span>}
                                        </span>
                                    </span>
                                ) : (
                                    <span className="text-gray-500">Belum ada</span>
                                )}
                            </Properti>
                            <Properti label="Unit">{tiket.unit ?? '–'}</Properti>
                            <Properti label="Pelapor">{tiket.pelapor ?? '–'}</Properti>
                            <Properti label="Masuk">{tiket.masuk}</Properti>
                            <Properti label="Kanal">
                                <KanalIkon kanal={tiket.kanal} denganTeks />
                            </Properti>
                            <Properti label="Kategori">{tiket.kategori ?? '–'}</Properti>
                            <Properti label="Jenis keluhan">{tiket.jenisKeluhan ?? <span className="text-gray-500">Tidak ada di daftar</span>}</Properti>
                            <Properti label="Aset terkait">
                                {tiket.aset ? (
                                    <>
                                        <TautanTombol href={`/petugas/inventaris/${tiket.aset.id}`} varian="teks" className="tabular-nums">
                                            {tiket.aset.kode}
                                        </TautanTombol>
                                        <span className="block text-sm text-gray-500">{tiket.aset.nama}</span>
                                    </>
                                ) : (
                                    <span className="text-gray-500">Belum ditautkan</span>
                                )}
                            </Properti>
                        </DaftarProperti>
                    </aside>

                    <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
                        <Kutipan label="Deskripsi keluhan">{tiket.deskripsi}</Kutipan>

                        <div>
                            <p className="text-sm text-gray-500">Lampiran</p>
                            {tiket.lampiran.length === 0 ? (
                                <p className="text-gray-500">Tidak ada lampiran.</p>
                            ) : (
                                <div className="mt-1 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                    {tiket.lampiran.map((l) => (
                                        <KartuLampiran key={l.id} lampiran={l} />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div id="penanganan" className="scroll-mt-4">
                            <Kartu judul="Penanganan" catatan={catatanKartu} sorot={baru}>
                                {baru ? (
                                    <>
                                        <p className="text-gray-700">Belum ada penanggung jawab. Petugas yang menerima tiket otomatis menjadi penanggung jawab.</p>
                                        <FormTerima {...props} />
                                    </>
                                ) : (
                                    <>
                                        <dl className="grid gap-3 sm:grid-cols-3">
                                            <div className="flex items-center gap-3">
                                                <AvatarInisial nama={tiket.penanggungJawab?.nama} ukuran="md" />
                                                <Data label="Penanggung jawab">
                                                    <span className="font-semibold">{tiket.penanggungJawab?.nama ?? '–'}</span>
                                                    {tiket.penanggungJawab?.milikSaya && <span className="text-gray-500"> (saya)</span>}
                                                    {tiket.penanggungJawab?.bidang && <span className="block text-sm text-gray-500">{tiket.penanggungJawab.bidang}</span>}
                                                </Data>
                                            </div>
                                            <Data label="Cara penanganan">
                                                <span className="font-semibold">{labelCara(tiket.caraPenanganan)}</span>
                                                {tiket.tanggalJadwal && <span className="block text-sm text-gray-500">Dijadwalkan {tiket.tanggalJadwal}</span>}
                                            </Data>
                                            <Data label="Diterima">
                                                <span className="font-semibold tabular-nums">{tiket.diterima ?? '–'}</span>
                                                {tiket.diterimaSetelah && <span className="block text-sm text-gray-500">{tiket.diterimaSetelah}</span>}
                                            </Data>
                                        </dl>

                                        {tiket.hasil && (
                                            <div className="flex flex-col gap-3 border-t border-gray-200 pt-3">
                                                <Data label="Penyebab">{tiket.hasil.penyebab}</Data>
                                                <div>
                                                    <p className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                                                        Tindakan
                                                        <Penanda ukuran="xs" ikon={Eye}>
                                                            Ditampilkan ke unit
                                                        </Penanda>
                                                    </p>
                                                    <p className="whitespace-pre-line text-gray-800">{tiket.hasil.tindakan}</p>
                                                </div>
                                                {tiket.hasil.catatanTeknis && (
                                                    <div className="rounded-sm bg-gray-50 p-3">
                                                        <p className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                                                            Catatan teknis
                                                            <Penanda ukuran="xs" ikon={Lock}>
                                                                Hanya untuk petugas TI
                                                            </Penanda>
                                                        </p>
                                                        <p className="whitespace-pre-line text-gray-800">{tiket.hasil.catatanTeknis}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {tiket.status === 'diproses' && (
                                            <>
                                                {tiket.sukuCadang && <InfoSukuCadang tiket={tiket} />}

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                                    <TautanTombol href={`/petugas/tiket/${tiket.id}/selesaikan`} ikon={CheckCircle2}>
                                                        Selesaikan tiket
                                                    </TautanTombol>
                                                    <Tombol
                                                        varian="teks"
                                                        ukuran="md"
                                                        onClick={() => setAksiTerbuka(aksiTerbuka === 'alihkan' ? null : 'alihkan')}
                                                        aria-expanded={aksiTerbuka === 'alihkan'}
                                                    >
                                                        Alihkan
                                                    </Tombol>
                                                    <Tombol
                                                        varian="teks"
                                                        ukuran="md"
                                                        onClick={() => setAksiTerbuka(aksiTerbuka === 'penanganan' ? null : 'penanganan')}
                                                        aria-expanded={aksiTerbuka === 'penanganan'}
                                                    >
                                                        Ubah penanganan
                                                    </Tombol>
                                                    {!tiket.sukuCadang && (
                                                        <Tombol
                                                            varian="teks"
                                                            ukuran="md"
                                                            onClick={() => setAksiTerbuka(aksiTerbuka === 'sukuCadang' ? null : 'sukuCadang')}
                                                            aria-expanded={aksiTerbuka === 'sukuCadang'}
                                                        >
                                                            Tunggu suku cadang
                                                        </Tombol>
                                                    )}
                                                </div>

                                                {aksiTerbuka === 'alihkan' && (
                                                    <FormAlihkan tiket={tiket} daftarPetugas={props.daftarPetugas} onTutup={() => setAksiTerbuka(null)} />
                                                )}
                                                {aksiTerbuka === 'penanganan' && (
                                                    <FormUbahPenanganan tiket={tiket} tanggalKerjaBerikutnya={props.tanggalKerjaBerikutnya} onTutup={() => setAksiTerbuka(null)} />
                                                )}
                                                {aksiTerbuka === 'sukuCadang' && !tiket.sukuCadang && (
                                                    <FormTungguSukuCadang tiket={tiket} onTutup={() => setAksiTerbuka(null)} />
                                                )}
                                            </>
                                        )}

                                        {tiket.status === 'selesai' && (
                                            <Pemberitahuan ikon={false}>
                                                Menunggu konfirmasi unit.{tiket.batasKonfirmasi && ` Ditutup otomatis pada ${tiket.batasKonfirmasi}.`}
                                            </Pemberitahuan>
                                        )}

                                        {tiket.status === 'ditutup' && (
                                            <Pemberitahuan ikon={false}>
                                                {tiket.caraDitutup}
                                                {tiket.waktuDitutup && `, ${tiket.waktuDitutup}`}.
                                            </Pemberitahuan>
                                        )}
                                    </>
                                )}
                            </Kartu>
                        </div>

                        <RiwayatTiket riwayat={tiket.riwayat} />
                    </div>
                </div>
            </div>
        </>
    );
}
