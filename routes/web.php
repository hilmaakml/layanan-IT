<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Petugas\UnitController;
use App\Http\Controllers\Petugas\KeluhanController;
use App\Http\Controllers\Petugas\PengaturanUmumController;
use App\Http\Controllers\Unit\LaporanController;
use App\Http\Controllers\LampiranController;
use App\Http\Controllers\Petugas\TiketController;
use App\Http\Controllers\Petugas\CatatTiketController;
use App\Http\Controllers\Petugas\AsetController;
use App\Http\Controllers\Petugas\PemeliharaanController;
use App\Http\Controllers\Petugas\DasborController;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', function (Request $request) {
        return $request->user()->isPetugas()
            ? redirect()->route('petugas.tiket.index')
            : redirect()->route('unit.laporan.create');
    })->name('dashboard');

    Route::get('lampiran/{lampiran}', [LampiranController::class, 'show'])->name('lampiran.show');

    Route::middleware('peran:petugas')->prefix('petugas')->name('petugas.')->group(function () {
        Route::get('tiket', [TiketController::class, 'index'])->name('tiket.index');
        Route::get('tiket/catat', [CatatTiketController::class, 'create'])->name('tiket.catat');
        Route::get('tiket/serupa', [CatatTiketController::class, 'serupa'])->name('tiket.serupa');
        Route::post('tiket', [CatatTiketController::class, 'store'])->name('tiket.store');
        Route::get('tiket/{tiket}', [TiketController::class, 'show'])->whereNumber('tiket')->name('tiket.show');
        Route::post('tiket/{tiket}/terima', [TiketController::class, 'terima'])->whereNumber('tiket')->name('tiket.terima');
        Route::get('tiket/{tiket}/selesaikan', [TiketController::class, 'formSelesaikan'])->whereNumber('tiket')->name('tiket.selesaikan.form');
        Route::post('tiket/{tiket}/selesaikan', [TiketController::class, 'selesaikan'])->whereNumber('tiket')->name('tiket.selesaikan');
        Route::post('tiket/{tiket}/alihkan', [TiketController::class, 'alihkan'])->whereNumber('tiket')->name('tiket.alihkan');
        Route::post('tiket/{tiket}/penanganan', [TiketController::class, 'ubahPenanganan'])->whereNumber('tiket')->name('tiket.penanganan');
        Route::post('tiket/{tiket}/suku-cadang', [TiketController::class, 'tungguSukuCadang'])->whereNumber('tiket')->name('tiket.suku-cadang.tunggu');
        Route::post('tiket/{tiket}/suku-cadang/tersedia', [TiketController::class, 'sukuCadangTersedia'])->whereNumber('tiket')->name('tiket.suku-cadang.tersedia');
        Route::get('inventaris', [AsetController::class, 'index'])->name('inventaris.index');
        Route::get('inventaris/tambah', [AsetController::class, 'create'])->name('inventaris.create');
        Route::post('inventaris', [AsetController::class, 'store'])->name('inventaris.store');
        Route::get('inventaris/{aset}', [AsetController::class, 'show'])->whereNumber('aset')->name('inventaris.show');
        Route::get('inventaris/{aset}/ubah', [AsetController::class, 'edit'])->whereNumber('aset')->name('inventaris.edit');
        Route::put('inventaris/{aset}', [AsetController::class, 'update'])->whereNumber('aset')->name('inventaris.update');
        Route::get('pemeliharaan', [PemeliharaanController::class, 'index'])->name('pemeliharaan.index');
        Route::get('pemeliharaan/jadwal/baru', [PemeliharaanController::class, 'create'])->name('pemeliharaan.jadwal.create');
        Route::post('pemeliharaan/jadwal', [PemeliharaanController::class, 'store'])->name('pemeliharaan.jadwal.store');
        Route::get('pemeliharaan/jadwal/{jadwal}/ubah', [PemeliharaanController::class, 'edit'])->whereNumber('jadwal')->name('pemeliharaan.jadwal.edit');
        Route::put('pemeliharaan/jadwal/{jadwal}', [PemeliharaanController::class, 'update'])->whereNumber('jadwal')->name('pemeliharaan.jadwal.update');
        Route::post('pemeliharaan/jadwal/{jadwal}/hentikan', [PemeliharaanController::class, 'hentikan'])->whereNumber('jadwal')->name('pemeliharaan.jadwal.hentikan');
        Route::post('pemeliharaan/catat', [PemeliharaanController::class, 'catat'])->name('pemeliharaan.catat');
        Route::get('dasbor', [DasborController::class, 'index'])->name('dasbor');
        Route::redirect('pengaturan', '/petugas/pengaturan/keluhan')->name('pengaturan');
        Route::prefix('pengaturan')->name('pengaturan.')->group(function () {
            Route::get('unit', [UnitController::class, 'index'])->name('unit.index');
            Route::post('unit', [UnitController::class, 'store'])->name('unit.store');
            Route::put('unit/{unit}', [UnitController::class, 'update'])->name('unit.update');
            Route::get('keluhan', [KeluhanController::class, 'index'])->name('keluhan.index');
            Route::post('keluhan', [KeluhanController::class, 'store'])->name('keluhan.store');
            Route::put('keluhan/{jenisKeluhan}', [KeluhanController::class, 'update'])->name('keluhan.update');
            Route::put('kategori/{kategori}', [KeluhanController::class, 'updateKategori'])->name('kategori.update');
            Route::get('umum', [PengaturanUmumController::class, 'index'])->name('umum.index');
            Route::put('umum', [PengaturanUmumController::class, 'update'])->name('umum.update');
            Route::post('hari-libur', [PengaturanUmumController::class, 'storeHariLibur'])->name('hari-libur.store');
            Route::delete('hari-libur/{hariLibur}', [PengaturanUmumController::class, 'destroyHariLibur'])->name('hari-libur.destroy');
        });
    
        });

    Route::middleware('peran:unit')->prefix('unit')->name('unit.')->group(function () {
        Route::get('kirim', [LaporanController::class, 'create'])->name('laporan.create');
        Route::get('kirim/{tiket}', [LaporanController::class, 'terkirim'])->name('laporan.terkirim');
        Route::post('laporan', [LaporanController::class, 'store'])->name('laporan.store');
        Route::get('laporan', [LaporanController::class, 'index'])->name('laporan.index');
        Route::get('laporan/{tiket}', [LaporanController::class, 'show'])->name('laporan.show');
        Route::post('laporan/{tiket}/konfirmasi', [LaporanController::class, 'konfirmasi'])->name('laporan.konfirmasi');
        Route::post('laporan/{tiket}/tolak', [LaporanController::class, 'tolak'])->name('laporan.tolak');
    });
    
});

require __DIR__.'/settings.php';
