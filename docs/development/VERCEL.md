# Deploy aplikasi tiket ke Vercel Hobby

## 1. Siapkan proyek

Impor cabang berisi perubahan ini dari Git ke Vercel. Pilih preset **Next.js**, direktori akar repositori, Node.js **24.x** dan perintah build **npm run build**. Biarkan Output Directory mengikuti preset. Aktifkan [Automatically expose System Environment Variables](https://vercel.com/docs/environment-variables/system-environment-variables).

## 2. Isi Environment Variables

Salin **hanya** nilai berikut dari konfigurasi layanan tujuan. Gunakan kredensial terpisah untuk Preview jika Production memuat data nyata.

| Nama | Nilai |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL HTTPS proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key proyek yang sama |
| `SUPABASE_SECRET_KEY` | Secret key khusus server |
| `EMAIL_HOST`, `EMAIL_PORT` | Host dan port SMTP, misalnya 587 |
| `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | Login SMTP, sandi aplikasi dan alamat pengirim yang diizinkan |

Gunakan nilai mentah tanpa tanda kutip pembungkus. Batasi akses ke rahasia server. Jangan unggah `.env.local`, `.test-secrets`, `DATABASE_URL`, atau kredensial bootstrap. Jalankan migrasi terpisah dari komputer tepercaya sesuai [SETUP](SETUP.md). Build tidak menjalankan migrasi.

Mode bawaan adalah `real`. Kosongkan pengaturan `APP_URL` dan `TRUSTED_IP_HEADER` di Vercel dengan cara menghapus kedua variabel. Aplikasi menggunakan domain produksi `VERCEL_PROJECT_PRODUCTION_URL` atau URL deployment `VERCEL_URL` untuk Preview dan membaca [x-vercel-forwarded-for](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for) untuk IP pengunjung. Jika menggunakan domain khusus, atur `APP_URL` hanya pada Production ke origin HTTPS tanpa path. Jangan salin localhost. Lakukan redeploy setelah mengubah variabel.

## 3. Verifikasi sebelum membuka akses

1. Di Supabase Auth pastikan pendaftaran umum nonaktif. Sesuaikan Site URL dengan domain produksi dan daftarkan URL lengkap untuk `/auth/confirm` serta `/auth/callback`. Untuk preview gunakan domain pengujian yang dikendalikan tim.
2. Cek login, refresh dan logout pelapor, petugas TI dan admin. Uji undangan serta reset sandi dengan inbox uji yang disetujui. Periksa tautan mengarah ke domain yang benar.
3. Buat laporan sintetis, unggah gambar, lakukan triase dan cek akses lampiran dari pelapor lain. Di Vercel batas gambar **4 MiB** agar ada ruang untuk data formulir dalam [batas permintaan 4,5 MB](https://vercel.com/docs/functions/limitations#request-body-size). Di lokal batasnya tetap 5 MiB.
4. Sebelum memakai data insiden nyata, pastikan backup dan pemulihan database beserta objek sudah diuji, pemantauan dan pembersihan lampiran berjalan, serta pembatasan Auth di provider memenuhi kebijakan. Lihat [kesiapan operasional](RELEASE-GAPS.md). Jika deploy bermasalah, kembalikan deployment sebelumnya dari dashboard Vercel dan periksa kompatibilitas skema database secara terpisah.
