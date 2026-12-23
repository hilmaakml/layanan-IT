<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tiket', function (Blueprint $table) {
            // Terisi selama tiket menunggu suku cadang. Lama tiap jeda dibaca dari riwayat_tiket.
            $table->timestamp('menunggu_suku_cadang_sejak')->nullable()->after('tanggal_jadwal');
        });
    }

    public function down(): void
    {
        Schema::table('tiket', function (Blueprint $table) {
            $table->dropColumn('menunggu_suku_cadang_sejak');
        });
    }
};
