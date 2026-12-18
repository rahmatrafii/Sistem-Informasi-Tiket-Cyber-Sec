# Sistem Tiket Insiden Siber Kampus

Portal UIN Maulana Malik Ibrahim dengan akun Supabase nyata, database persisten, lampiran privat, dan email undangan/reset melalui Nodemailer.

Target A Fase 00–11 selesai; alur inti, pengujian, demo dan paket dokumentasi tersedia. Status aktual: [STATUS](docs/development/STATUS.md). Demo memakai data sintetis; kesiapan produksi mengikuti [RELEASE-GAPS](docs/development/RELEASE-GAPS.md).

Alur yang diuji: login tiga role, buat laporan/gambar, antrean/filter/claim/triase, penugasan admin, pesan publik/internal, penyelesaian dan pembukaan kembali, hasil pelapor, notifikasi serta persistensi setelah restart. Identitas kampus, waktu dan kontak dapat dikonfigurasi admin.

## Mulai

Untuk Vercel Hobby, ikuti [panduan deploy dan pengujian](docs/development/VERCEL.md). Gunakan Node 24 dan isi rahasia di pengaturan proyek Vercel.

Gunakan Node 24, instal lockfile, lalu isi .env.local mengikuti .env.local.example tanpa menimpa konfigurasi yang sudah ada.

```powershell
npm.cmd ci
node scripts/check-database.mjs
npm.cmd run check:services
node scripts/migrate.mjs
npm.cmd run dev
```

Buka http://localhost:3000. Instalasi baru memerlukan bootstrap admin setelah migrasi dan SMTP siap; pemilik menetapkan sandi melalui email. Fixture sintetis dan sandinya hanya di .test-secrets yang diabaikan Git.

[Panduan setup lengkap](docs/development/SETUP.md) mencakup Supabase Connect/DATABASE_URL, signup nonaktif, Nodemailer, bootstrap, fixture, build produksi dan troubleshooting. Proyek memakai Supabase SDK/RPC dan pg untuk migrasi; tidak memerlukan Prisma.

## Verifikasi dan demo

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd start
```

Server development pada port yang sama perlu dihentikan sebelum npm.cmd start. Browser E2E: instal Chromium melalui npx.cmd playwright install chromium, lalu npm.cmd run test:e2e. APP_URL dan TEST_BASE_URL harus memakai origin yang sama. Jangan menjalankan integrasi fixture bersamaan dengan E2E.

- [Skenario demo](docs/development/DEMO.md)
- [Matriks uji](docs/development/TEST-MATRIX.md) dan [bukti Fase 10](docs/evidence/fase-10/results.md)
- [Operasi database/lampiran](docs/development/DATABASE-OPERATIONS.md)
- [Isu](docs/development/ISSUES.md), [perubahan](docs/development/CHANGES.md), [sinkronisasi board](docs/development/BOARD-SYNC.md)
- [Baseline dan retrospective teknis](docs/development/RETROSPECTIVE-TEKNIS.md)

## Stack dan lingkup

Next.js 16.4.6, React 18, TypeScript, Tailwind, Supabase Auth/PostgreSQL/private Storage, Nodemailer, Sharp, Vitest dan Playwright. APP_MODE=real adalah mode yang diuji. Konfigurasi tidak lengkap menimbulkan error, bukan fallback data demo. Mode demo memori lama hanya legacy development dan belum diregresi untuk seluruh alur baru. Produksi menolaknya.

Grafik/ekspor/realtime/email pembaruan/MFA lanjutan serta fitur P1/P2 lain ditunda. Antrean/filter/metrik lengkap tersedia sejak Fase13. Batas FR/NFR/AT yang belum terpenuhi, termasuk limit Auth langsung provider, kebijakan retensi, beban, restore dan deployment, tercatat pada RELEASE-GAPS. Nomor fase menunjukkan urutan pekerjaan, bukan durasi mingguan.

## Tim pada dokumen proyek

Daftar berikut mempertahankan identitas/peran yang sebelumnya ada pada repository; bukan bukti kontribusi aktual:

- Project Manager & Backend: Arya Kharisudin Irfani (240605110227)
- System Analyst & Backend: Rahmat Rafi Indrayni (240605110157)
- UI/UX Designer: Najwarizqa Aryandri (24060511060)
- Frontend & QA Testing: Aldza Salwatul Aisy (240605110228)


Pengerjaan lanjutan: Fase12–13 selesai; Fase14 dan batasnya dicatat pada laporan fase. Fase15–17 ditunda sesuai arahan pengguna. Panduan kontrol aplikasi: [SECURITY-OPERATIONS](docs/development/SECURITY-OPERATIONS.md); dokumen pilot/serah-terima adalah template, bukan hasil penerimaan.
