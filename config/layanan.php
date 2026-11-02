<?php

return [
    // Dipakai bila nilai belum diisi di menu Pengaturan.
    // Jam kerja dan batas tutup otomatis masih sementara, menunggu konfirmasi staf IT.
    'pengaturan_bawaan' => [
        'perkiraan_darurat' => 'Petugas akan segera datang. Telepon juga Divisi TI supaya bisa langsung ditangani.',
        'perkiraan_tinggi' => 'Biasanya ditangani dalam 1 jam kerja.',
        'perkiraan_normal' => 'Biasanya ditangani di hari yang sama.',
        'perkiraan_rendah' => 'Biasanya ditangani dalam 3 hari kerja.',
        'batas_tutup_otomatis' => 3,
        'jam_kerja_mulai' => '07:00',
        'jam_kerja_selesai' => '14:00',
        'sabtu_hari_kerja' => true,
        'telepon_ti' => null, // isi setelah dikonfirmasi staf IT, mis. 'ekstensi 120'
    ],
];