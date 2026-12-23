<?php

namespace App\Console\Commands;

use App\Actions\BuatTiketPemeliharaan;
use Illuminate\Console\Command;

class BuatTiketPemeliharaanCommand extends Command
{
    protected $signature = 'pemeliharaan:buat-tiket';

    protected $description = 'Membuat tiket pemeliharaan untuk jadwal yang sudah jatuh tempo';

    public function handle(BuatTiketPemeliharaan $aksi): int
    {
        $jumlah = $aksi->handle();

        $this->info("{$jumlah} tiket pemeliharaan dibuat.");

        return self::SUCCESS;
    }
}