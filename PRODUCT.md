# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Staf unit (akun bersama).** Perawat, kasir, admin poli, farmasi, and other hospital staff. One login is shared per unit (for example the "Farmasi" account), so the reporter types their own name on every report. They report IT problems in the middle of clinical or front-desk work, often under time pressure, and are mostly not technical.
- **Petugas TI.** The IT team. They receive, accept, handle, reassign, and close tickets, and they log reports that arrive by phone, WhatsApp, or a walk-in visit. Each officer has a field (bidang), such as Jaringan or Aplikasi dan SIMRS.
- **Kepala/koordinator TI.** Uses the same petugas role, with no separate role or permissions (decided). Reads the dashboard, workload, and maintenance schedule, and manages units, complaint categories, working hours, and holidays.
- **Manajemen RS (indirect).** Does not log in. Receives reports exported by IT as Excel or PDF.

## Product Purpose

Layanan TI is the IT helpdesk of RS PKU Muhammadiyah Temanggung. Success means:

1. No report gets lost. Reports from web, phone, WhatsApp, and walk-ins all become numbered tickets in one place.
2. Units can see where their report stands without calling IT again.
3. IT has data on response time, resolution time, and workload for evaluation and accreditation.
4. Assets are recorded and preventive maintenance runs on a schedule, so the team does not only react when something breaks.

## Positioning

The helpdesk is built for a hospital, not adapted from a generic ticket tool. Units pick from a curated list of complaint types (jenis keluhan) grouped by category. Each type carries a default priority and self-help steps the reporter can try first. A report can close as "selesai mandiri" when those steps worked. Resolution needs confirmation from the unit, and the ticket closes automatically once the confirmation deadline passes, counted in working days. Response promises account for working hours and holidays.

## Operating Context

- Devices are mixed. Both roles use desktop PCs and phones, so every surface must work equally well on both.
- Unit staff report from shared workstations in wards, clinics, and front desks. A real emergency, where patient service stops (for example SIMRS down in IGD), goes by phone. The web form is for problems that can wait.
- IT officers move between buildings and floors (Gedung A, B, C) and work tickets on the move.
- Scheduled jobs: `tiket:tutup-otomatis` runs every 15 minutes, and `pemeliharaan:buat-tiket` generates maintenance tickets every hour.

## Capabilities and Constraints

- Stack: Laravel 13 with Fortify auth, Inertia v3, React 19, Tailwind CSS v4, and Wayfinder. The UI is in Bahasa Indonesia, and so is all domain terminology in code.
- Roles (`Peran`): `petugas`, `unit`. There is no separate admin or kepala role.
- Ticket types: perbaikan (repair) and pemeliharaan (maintenance).
- Ticket status: baru, diproses, selesai, ditutup.
- Priorities: darurat, tinggi, normal, rendah.
- Intake channels (`Kanal`): web, telepon, whatsapp, kunjungan.
- Handling modes: langsung, hari berikutnya, remote.
- Closure modes: dikonfirmasi unit, otomatis, mandiri, ditutup petugas.
- Unit actions: kirim laporan, laporan saya, konfirmasi, tolak penyelesaian.
- Petugas actions: tiket list and detail, terima, selesaikan, alihkan, ubah penanganan, catat tiket (with similar-ticket check), inventaris (aset), pemeliharaan (schedules plus manual records), dasbor, and pengaturan (unit, keluhan/kategori, umum, hari libur).
- Every state change is written to `riwayat_tiket`. Tickets can carry photo attachments.
- Reporting for management and accreditation is an export to Excel and PDF, not a separate login or role. The export feature is planned and not built yet.
- Working-hour defaults live in `config/layanan.php`: 07:00 to 14:00, Saturday is a working day, and tickets close automatically after 3 working days. These values are still provisional until the IT staff confirm them.

## Service Targets (SLA): draft, not yet approved

The target times below were proposed by Claude, derived from the promises already shown to units in `config/layanan.php`, and still need approval from Divisi TI. The measurement rules under the table are decided.

| Prioritas | Respons (baru to diterima) | Penyelesaian (baru to selesai) |
|---|---|---|
| Darurat | 15 menit | 4 jam kerja |
| Tinggi | 1 jam kerja | 1 hari kerja |
| Normal | Hari kerja yang sama | 3 hari kerja |
| Rendah | 3 hari kerja | 5 hari kerja |

- The target is to meet these times on at least 90% of tickets per month.
- Times are measured in working hours and working days only, using the configured hours and holidays (`HariKerja`).
- Respons is measured from `created_at` to `waktu_diterima`. Penyelesaian is measured from `created_at` to `waktu_selesai`.
- Only `perbaikan` tickets count toward the SLA. `pemeliharaan` tickets are excluded.
- Measurement rules (decided):
  - The clock pauses only while a ticket is waiting for spare parts (menunggu suku cadang). It keeps running while a ticket is scheduled `hari_berikutnya`. This is a flag on a `diproses` ticket (`tiket.menunggu_suku_cadang_sejak`), not a separate status. Each wait is recorded in `riwayat_tiket`: `menunggu_suku_cadang` when it starts, and `suku_cadang_tersedia` when it ends, with the start time in `nilai_lama`. Completing a ticket ends an open wait automatically.
  - When a unit rejects a completion, the final `waktu_selesai` counts, not the first.
  - All priorities, darurat included, are measured in working hours only. Outside working hours, emergencies go by phone.
- Not built yet: SLA settings in Pengaturan, an SLA attainment view on the dasbor, and SLA columns in the Excel/PDF export.

## Brand Commitments

- Name shown in the UI: RS PKU Muhammadiyah Temanggung, Divisi TI.
- Voice: plain, everyday Indonesian for non-technical staff. Speak in the user's terms ("Masalahnya di bagian apa?", "Pilih yang paling mirip") and avoid IT jargon on unit-facing screens.

## Evidence on Hand

- Seed data: 9 real-looking units (IGD, Farmasi, Pendaftaran Rawat Jalan, Kasir, Poli Anak, Poli Penyakit Dalam, Radiologi, Laboratorium, Rawat Inap Melati), complaint lists in `DaftarKeluhanSeeder`, and sample tickets and assets for local use only.
- There are no real usage metrics, testimonials, or SLA targets on hand. Do not invent them.

## Product Principles

1. Reporting must be fast for a busy, non-technical staff member. Ask only what IT needs, and offer self-help first.
2. Every report is traceable: it has a number, a status the unit can see, and a full history.
3. Promises are honest. Time estimates follow priority, working hours, and holidays.
4. One place for all channels. Phone, WhatsApp, and walk-in reports are first-class tickets.
5. Data is a by-product of the work. Metrics come from normal ticket handling, with no extra data entry.

## Accessibility & Inclusion

- Users vary widely in digital literacy, and shared workstations may be old or low-resolution. Use large tap targets, clear labels, and no reliance on hover.
- No formal standard has been set. WCAG 2.1 AA is the working target.
