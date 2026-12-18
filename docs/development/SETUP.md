# Setup dari checkout bersih

Target A memakai Supabase nyata dan data sintetis. Status hasil ada pada STATUS.md; syarat penggunaan kampus nyata ada pada RELEASE-GAPS.md.

## Runtime dan instalasi

Gunakan Node 24 LTS (teruji 24.21.0), npm, Git dan akses internet ke Supabase/SMTP. Dari root checkout:

```powershell
npm.cmd ci
Copy-Item .env.local.example .env.local
```

Perintah Copy-Item hanya untuk checkout baru yang belum mempunyai .env.local; jangan menimpa konfigurasi privat yang sudah ada. Lockfile wajib dipertahankan. Pada Windows gunakan npm.cmd/npx.cmd bila eksekusi npm.ps1 diblokir. Peringatan peer lint dan deprecation React 18 tercatat; instalasi lockfile pada Fase 01 berhasil. Tidak melakukan clean reinstall atas lingkungan yang sedang dipakai demo.

## Konfigurasi privat dan Supabase

Isi .env.local mengikuti contoh. Jangan menulis rahasia ke chat, screenshot, commit atau variabel NEXT_PUBLIC.

| Variabel | Kegunaan |
| --- | --- |
| APP_MODE=real | Mode alur yang diuji; tidak ada fallback demo |
| APP_URL | Origin aplikasi yang dibuka browser, misalnya http://localhost:3000 |
| NEXT_PUBLIC_SUPABASE_URL | URL project development |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Publishable key; alternatif lama NEXT_PUBLIC_SUPABASE_ANON_KEY |
| SUPABASE_SECRET_KEY | Admin Auth dan validator upload terbatas; alternatif SUPABASE_SERVICE_ROLE_KEY |
| DATABASE_URL | URI PostgreSQL lengkap untuk migrasi/bootstrap/fixture, bukan password saja |
| DATABASE_CA_CERT | Opsional untuk CA provider lain; pooler Supabase memakai CA publik bundled |
| EMAIL_HOST/PORT/USER/PASS/FROM | Nodemailer SMTP; Gmail memakai App Password dari akun pengirim yang benar |
| ADMIN_EMAIL/ADMIN_NAME | Admin awal; pemilik memilih sandi melalui email |

Aplikasi tidak memakai Prisma. Operasi bisnis memakai Supabase SDK/RPC; script migrasi memakai pg. Ambil URI PostgreSQL dari Supabase Connect, tab Direct connection atau session pooler. Tampilan ORM boleh menyediakan URI serupa; tidak perlu memasang ORM. Masukkan password database yang benar dengan URL encoding. Bila Direct memerlukan IPv6 yang tidak tersedia pada jaringan, gunakan endpoint session pooler yang disediakan project. Jangan menonaktifkan TLS; koneksi hosted memverifikasi sertifikat/hostname.

Nonaktifkan public signup di Supabase Auth. Sesuaikan Site URL dan redirect allowlist dengan origin aplikasi dan callback /auth/confirm serta /auth/callback. localhost dan 127.0.0.1 merupakan origin berbeda untuk cookie. APP_URL harus sama dengan origin browser/TEST_BASE_URL pada proses yang diuji.

```powershell
node scripts/check-database.mjs
npm.cmd run check:services
node scripts/migrate.mjs
```

Runner menerapkan seluruh migrasi berurutan (sampai 0020 pada Fase 14A), checksum ledger dan transaksi. Jangan menjalankan schema.sql historis sebagai setup dan jangan mengedit migrasi yang sudah terpasang. Migrasi ulang tanpa perubahan menjadi no-op. Detail operasi: DATABASE-OPERATIONS.md. test-migrations.mjs khusus database terpisah yang kosong; tidak digunakan pada database aktif dan tidak memerlukan reset database pengguna.

## Admin dan fixture

Setelah migrasi dan SMTP siap, pada instalasi baru:

```powershell
node scripts/bootstrap-admin.mjs
node scripts/fixtures.mjs
```

Bootstrap membaca ADMIN_EMAIL/ADMIN_NAME. Alternatif --email berlaku bila ADMIN_EMAIL tidak diisi. Bootstrap adalah CLI terpercaya dengan hak admin; gunakan hanya untuk admin yang memang dituju. Pengulangan untuk email yang sudah ada membuat tautan recovery baru, sehingga tidak perlu dijalankan setiap startup. Pemilik membuka email saat APP_URL berjalan lalu menetapkan sandi sendiri. SMTP verify/accepted belum membuktikan penerimaan inbox; lakukan pemeriksaan inbox dan spam.

Fixture berisi pelaporA/B, petugasA/B, admin, inactive dengan akun Auth nyata sintetis. Sandi acak hanya tersimpan pada .test-secrets/fixtures.json, ignored Git. Buka file privat itu secara lokal ketika demonstrasi; jangan salin ke laporan atau merekam layar sandi. Jangan menghapus manifest lalu membuat fixture ulang karena kehilangan hubungan dengan akun lama. Script menolak manifest project lain.

Sebelum regresi browser lengkap atau tahap `reporter`, siapkan fixture Fase 14A pada project development yang sama, setelah aplikasi berjalan. PelaporA harus sudah memiliki lebih dari 20 tiket. Pada project baru yang belum memiliki data lintas halaman, jalankan `node scripts/test-e2e.mjs create` terlebih dahulu; tahap itu membuat satu laporan dan menyiapkan pagination bila diperlukan. Kemudian jalankan:

```powershell
node scripts/prepare-reporter-fixtures.mjs --development
```

Script memverifikasi manifest project, akun QA dan prasyarat pagination sebelum membuat fixture tambahan. Tiga akun dipertahankan di `.test-secrets/reporter-dashboard.json`: pelapor kosong, pelapor dengan satu laporan dan TI nonaktif. Akun satu laporan memiliki contoh pesan/riwayat publik dan internal. Tidak ada reset/penghapusan; jika akun kosong sudah dipakai melapor, script berhenti agar datanya tidak dihapus. Jangan memakai akun kosong ini untuk mengirim laporan manual. Tidak ada seed otomatis saat startup aplikasi.

## Menjalankan dan memeriksa

Development:

```powershell
npm.cmd run dev
```

Produksi lokal, setelah menghentikan server lain pada port 3000:

```powershell
npm.cmd run build
npm.cmd start
```

Buka http://localhost:3000. start.bat menjalankan development. Konfigurasi publik/admin, APP_URL dan SMTP wajib saat startup lokal dalam mode real. Build lokal memvalidasi konfigurasi publik. Jalankan check:services untuk memeriksa koneksi secara terpisah.

Di [Vercel Hobby](VERCEL.md), build juga memvalidasi konfigurasi server. Domain dan header IP berasal dari platform. Untuk hosting lain, atur APP_URL dan TRUSTED_IP_HEADER dengan proxy yang menimpa header dan menutup akses langsung (SECURITY-OPERATIONS.md).

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Runner browser menjalankan tahap berurutan dan berhenti pada kegagalan. Akun/integrasi harus disiapkan terlebih dahulu. Runner mereset budget login hanya enam fixture @example.invalid pada project manifest; tidak mereset budget admin manusia.

Untuk port produksi alternatif, terminal server:

```powershell
$env:APP_URL='http://127.0.0.1:3102'
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 -p 3102
```

Terminal uji:

```powershell
$env:TEST_BASE_URL='http://127.0.0.1:3102'
$env:EVIDENCE_PHASE='11'
node scripts/test-e2e.mjs --core
```

--core melatih create/pagination, gambar, triase, penanganan dan hasil/polling secara berurutan. Tahap create membuat satu laporan dan hanya menambah 20 fixture pagination bila jumlah sebelumnya kurang dari 20; data lintas halaman yang sudah ada dipakai ulang. Tahap individual: auth/create/evidence/triage/handling/results/queue/phase14/reporter/safety/ui; --from handling melanjutkan dari sana. evidence membuat manifest tiket baru, sehingga triage dijalankan sesudah evidence, bukan pada tiket yang sudah diambil.

Sesudah benar-benar stop/start server, jalankan node scripts/test-e2e.mjs restart. Script tidak merestart server secara otomatis. Snapshot hash opsional memakai snapshot-core-ticket.mjs sebelum stop dan --compare setelah start; laporan mengikuti EVIDENCE_PHASE (default fase-10). Jangan menjalankan pengujian browser dan integrasi fixture bersamaan karena keduanya mengubah penugasan/status akun.

Integrasi development, jalankan satu per satu:

```powershell
node scripts/test-database.mjs
node scripts/test-evidence.mjs
node scripts/test-queue.mjs
node scripts/test-reporter-dashboard.mjs
node scripts/test-notifications.mjs
node scripts/test-login-budget.mjs
node scripts/test-mail-budget.mjs
node scripts/test-startup-config.mjs
node scripts/check-secret-exposure.mjs
```

Fault injection dibatasi ke fixture/marker uji dan dipulihkan dalam finally. Jangan menjalankan script ini di produksi. Bukti rerun dapat menimpa nama file yang sama; arsipkan run lama bila perlu. Trace/video dimatikan untuk mencegah token/sandi masuk artefak. Pengujian tidak menghapus data pengguna dan tidak melakukan reset database.

## Pemecahan masalah

- SMTP 535/EAUTH: cocokkan EMAIL_USER dengan pemilik App Password; koreksi typo alamat, isi App Password privat, restart proses. check:services tidak mengirim email.
- Login dibatasi: budget persisten aplikasi 5 login gagal per akun/IP dalam 15 menit; tunggu jendela berakhir. Helper reset hanya untuk fixture uji, bukan bypass operator.
- Callback kembali ke login: periksa APP_URL, origin localhost/127.0.0.1, redirect provider, masa berlaku dan reuse tautan; minta tautan baru.
- Error query/migrasi: periksa koneksi, versi ledger dan grants; error tidak diganti data kosong. Tombol Coba lagi mengambil ulang data setelah layanan pulih.
- Lampiran: satu JPEG/PNG/WebP statis per kirim, <=5 MiB dan <=25 MP; total 10/50 MiB per tiket. cleanup-evidence.mjs default inventaris read-only; --apply hanya setelah operator meninjau prosedur DATABASE-OPERATIONS.md.
- Port dipakai: hentikan proses server yang memang milik tugas ini atau pilih port lain beserta APP_URL/TEST_BASE_URL yang sama.
- Mode demo memori lama bukan cadangan untuk alur baru dan belum diregresi; gunakan build lokal dengan Supabase nyata. Backend remote tetap memerlukan internet.


Pembaruan Fase 14: kuota tiket10/jam dan pesan30/10menit, audit filter/korelasi, gambar susulan terkait pesan publik, serta inventaris retensi dry-run dijelaskan pada SECURITY-OPERATIONS.md. Konfigurasi Auth langsung provider masih gap, bukan otomatis terlindungi oleh Server Action.

## Hydration warning akibat ekstensi browser

Jika log menampilkan atribut tambahan bis_skin_checked, bis_register, atau __processed_*, periksa apakah ekstensi mengubah HTML sebelum React aktif. Dua laporan pengguna 19 Oktober 2026 memiliki pola ini di layout dan dashboard; atribut tersebut tidak ditemukan pada source maupun HTML server. Uji Chromium tanpa ekstensi pada development Turbopack localhost:3001 dan produksi localhost:3000 lulus tanpa hydration error.

Untuk menghilangkan pemicunya pada browser pengguna:

1. Buka aplikasi pada profil Tamu/browser tanpa ekstensi, lalu login kembali. Pastikan membuka port aplikasi yang sedang dipakai.
2. Jika profil bersih normal, periksa ekstensi pada profil utama. Batasi akses ekstensi pengubah halaman ke localhost, atau identifikasi pemicunya satu per satu melalui halaman pengelolaan ekstensi. Tidak perlu mematikan perlindungan browser secara global.
3. Muat ulang penuh dengan Ctrl+Shift+R setelah pengaturan akses diubah. Incognito hanya cocok bila ekstensi tersebut tidak diizinkan berjalan di Incognito.
4. Jika masih terjadi pada profil bersih, simpan diff hydration terbaru; perbedaan text/class/value dari aplikasi memerlukan penelusuran tersendiri.

Pemeriksaan otomatis: node scripts/test-e2e.mjs hydration (server harus sudah berjalan; TEST_BASE_URL mengikuti URL server). Test juga disertakan pada tahap ui regresi standar. Mencakup login, layout/antrean admin, reload, serta navigasi mobile ke ringkasan; memeriksa console hydration, JavaScript error dan atribut asing. Fixture hanya memakai akun sintetis yang sudah tersedia, tanpa perubahan tiket.

Tidak menambahkan suppressHydrationWarning menyeluruh, mematikan SSR, atau menghapus atribut ekstensi lewat MutationObserver: perubahan tersebut menyamarkan/mengelilingi penyebab dan tidak mengendalikan ekstensi pengguna. Kode aplikasi tidak diubah karena masalah tidak tereproduksi pada browser bersih. Pengaturan ekstensi profil pribadi belum diubah oleh agen.

Bukti: ../evidence/hydration-2026-10-19/results.json. Rujukan resmi: [Next.js hydration error](https://nextjs.org/docs/messages/react-hydration-error), yang mencantumkan modifikasi HTML oleh ekstensi sebagai salah satu penyebab.
