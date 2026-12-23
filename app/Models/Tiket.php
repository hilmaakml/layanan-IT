<?php

namespace App\Models;

use App\Enums\CaraDitutup;
use App\Enums\CaraPenanganan;
use App\Enums\JenisTiket;
use App\Enums\Kanal;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Tiket extends Model
{
    protected $table = 'tiket';

    protected $fillable = [
        'nomor', 'jenis', 'unit_id', 'nama_pelapor', 'dibuat_oleh_id', 'kanal',
        'kategori_id', 'jenis_keluhan_id', 'deskripsi', 'aset_id', 'jadwal_pemeliharaan_id',
        'prioritas', 'status', 'penanggung_jawab_id', 'cara_penanganan', 'tanggal_jadwal',
        'menunggu_suku_cadang_sejak', 'waktu_diterima', 'waktu_selesai', 'batas_konfirmasi', 'waktu_ditutup', 'cara_ditutup',
    ];

    protected $attributes = ['jenis' => 'perbaikan', 'prioritas' => 'normal', 'status' => 'baru'];

    protected function casts(): array
    {
        return [
            'jenis' => JenisTiket::class,
            'kanal' => Kanal::class,
            'prioritas' => Prioritas::class,
            'status' => StatusTiket::class,
            'cara_penanganan' => CaraPenanganan::class,
            'cara_ditutup' => CaraDitutup::class,
            'tanggal_jadwal' => 'date:Y-m-d',
            'menunggu_suku_cadang_sejak' => 'datetime',
            'waktu_diterima' => 'datetime',
            'waktu_selesai' => 'datetime',
            'batas_konfirmasi' => 'datetime',
            'waktu_ditutup' => 'datetime',
        ];
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dibuat_oleh_id');
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(Kategori::class);
    }

    public function jenisKeluhan(): BelongsTo
    {
        return $this->belongsTo(JenisKeluhan::class);
    }

    public function aset(): BelongsTo
    {
        return $this->belongsTo(Aset::class);
    }

    public function jadwalPemeliharaan(): BelongsTo
    {
        return $this->belongsTo(JadwalPemeliharaan::class);
    }

    public function penanggungJawab(): BelongsTo
    {
        return $this->belongsTo(User::class, 'penanggung_jawab_id');
    }

    public function penanganan(): HasOne
    {
        return $this->hasOne(Penanganan::class);
    }

    public function riwayat(): HasMany
    {
        return $this->hasMany(RiwayatTiket::class)->orderBy('created_at')->orderBy('id');
    }

    public function lampiran(): HasMany
    {
        return $this->hasMany(Lampiran::class);
    }

        /**
     * Status untuk ditampilkan ke unit, dalam bahasa awam (design_ts.md 5.13).
     *
     * @return array{label: string, nada: string}
     */
    public function statusAwam(): array
    {
        return match ($this->status) {
            StatusTiket::Baru => ['label' => 'Sudah diterima sistem', 'nada' => 'baru'],
            StatusTiket::Diproses => match (true) {
                $this->menunggu_suku_cadang_sejak !== null => ['label' => 'Menunggu suku cadang', 'nada' => 'diproses'],
                $this->cara_penanganan === CaraPenanganan::HariBerikutnya && $this->tanggal_jadwal !== null
                    => ['label' => 'Dijadwalkan '.$this->tanggal_jadwal->translatedFormat('l, j M'), 'nada' => 'diproses'],
                default => ['label' => trim('Sedang dikerjakan '.$this->penanggungJawab?->name), 'nada' => 'diproses'],
            },
            StatusTiket::Selesai => ['label' => 'Selesai, mohon konfirmasi', 'nada' => 'selesai'],
            StatusTiket::Ditutup => ['label' => 'Selesai', 'nada' => 'ditutup'],
        };
    }
}
