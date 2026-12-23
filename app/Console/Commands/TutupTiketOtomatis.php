<?php

namespace App\Console\Commands;

use App\Actions\TutupTiketKedaluwarsa;
use Illuminate\Console\Command;

class TutupTiketOtomatis extends Command
{
    protected $signature = 'tiket:tutup-otomatis';

    protected $description = 'Menutup tiket Selesai yang melewati batas konfirmasi unit';

    public function handle(TutupTiketKedaluwarsa $aksi): int
    {
        $jumlah = $aksi->handle();

        $this->info("{$jumlah} tiket ditutup otomatis.");

        return self::SUCCESS;
    }
}