<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Petugas\UnitController;
use App\Http\Controllers\Petugas\KeluhanController;
use App\Http\Controllers\Petugas\PengaturanUmumController;
use App\Http\Controllers\Unit\LaporanController;
use App\Http\Controllers\LampiranController;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', function (Request $request) {
        return $request->user()->isPetugas()
            ? redirect()->route('petugas.tiket.index')
            : redirect()->route('unit.laporan.create');
    })->name('dashboard');

    Route::get('lampiran/{lampiran}', [LampiranController::class, 'show'])->name('lampiran.show');

    Route::middleware('peran:petugas')->prefix('petugas')->name('petugas.')->group(function () {
        Route::inertia('tiket', 'petugas/tiket/index')->name('tiket.index');
        Route::inertia('inventaris', 'petugas/sementara', ['judul' => 'Inventaris'])->name('inventaris.index');
        Route::inertia('pemeliharaan', 'petugas/sementara', ['judul' => 'Pemeliharaan'])->name('pemeliharaan.index');
        Route::inertia('dasbor', 'petugas/sementara', ['judul' => 'Dasbor'])->name('dasbor');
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
    });
    
});

require __DIR__.'/settings.php';
