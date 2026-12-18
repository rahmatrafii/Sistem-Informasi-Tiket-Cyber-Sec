# Pembatasan, audit dan retensi — Fase 14

Ini panduan kode/local development, bukan persetujuan produksi. Fase 15–17 ditunda pengguna. Pengelola/kontak/jam/retensi/operasi masih harus ditetapkan pada KEPUTUSAN_OPERASIONAL.md.

## Pembatasan

Database menyimpan kebijakan pada csirt_private.abuse_policy: login5/900 detik, ticket10/3600 detik, message30/600 detik. Operator DB terpercaya dapat UPDATE max_attempts/window_seconds pada baris yang ada setelah meninjau dampak; aplikasi biasa tidak dapat membaca/menulis tabel ini. Jangan menghapus baris, menonaktifkan trigger atau mereset data pengguna untuk melewati kuota. Perubahan operasional harus dicatat beserta sebelum/sesudah dan operator pada audit/runbook.

Login aplikasi memesan slot secara atomik untuk HMAC email dan IP sebelum memanggil Auth; sukses melepaskan slot kegagalan, selesai/retry hanya sekali, gagal atau proses terputus tetap memakan slot selama jendela15 menit. Email/IP mentah tidak disimpan pada tabel budget. Catatan budget lebih dari24 jam dibersihkan ketika reservasi baru dilakukan. Akun/IP berbeda terisolasi; pengguna di IP bersama berbagi kuota IP sesuai kebijakan.

Lokal tanpa TRUSTED_IP_HEADER menggunakan satu bucket local dan mengabaikan x-forwarded-for yang dikirim client. Di [Vercel](VERCEL.md) aplikasi membaca x-vercel-forwarded-for. Hosting lain wajib mengatur TRUSTED_IP_HEADER ke satu header berisi satu IP. Proxy harus menimpa header, menormalisasi sumber dan menutup akses langsung ke origin. Header hilang, invalid atau berantai ditolak. Verifikasi perilaku proxy di hosting tujuan.

Kuota tiket/pesan dihitung dari row committed dalam jendela bergulir, di bawah advisory transaction lock per pengguna/operasi. Rollback tidak menghabiskan slot; retry kunci identik mengembalikan hasil sebelum INSERT sehingga tidak dihitung dua kali. Nilai waktu berasal dari server, direct write/timestamp pengguna ditolak. HTTP429 diterjemahkan menjadi pesan tunggu yang aman.

**Batas provider masih terbuka:** enam percobaan sandi salah pada endpoint Auth langsung menghasilkan400 invalid_credentials semuanya, bukan429 pada keenam. Limit Server Action tidak menutup endpoint provider. Bukti ../evidence/fase-14/provider-login-limit.json. Pengaturan Auth harus diperiksa melalui Dashboard/Management API pada lingkungan tujuan; service key aplikasi bukan access token Management API. Tidak membeli/meningkatkan paket atau menyatakan revisi PRD sudah disetujui.

Dokumentasi primer: [rate limits Supabase](https://supabase.com/docs/guides/auth/rate-limits), [password verification hook](https://supabase.com/docs/guides/auth/auth-hooks/password-verification-hook). Ketersediaan/konfigurasi hook dan kebutuhan biaya perlu diverifikasi pada project tujuan; tidak mengasumsikan paket pengguna.

## Audit dan korelasi

Proxy aplikasi mengganti x-correlation-id dengan UUID baru, meneruskannya ke operasi Supabase dan response. Error layanan/exception hanya mencatat tipe serta ID, bukan payload/credential; referensi bisa disampaikan kepada operator. SQL membuat ID ketika CLI/API sah tidak membawa ID. ID adalah penelusuran, bukan token otorisasi.

Seluruh event tiket dicerminkan secara atomik ke audit_events, satu event_id unik, metadata sebelum/sesudah yang tidak menyalin isi pesan/catatan internal/ringkasan. Audit akun/config tetap ada; perubahan kampus baru menyertakan sebelum/sesudah. Backfill memakai timestamp/event historis dan whitelist metadata, tanpa mengarang ID permintaan lama. Korelasi historis kosong diberi label.

Hanya admin aktif dapat membaca audit menyeluruh; UI filter pelaku, objek, tindakan, periode/zona, IDkorelasi dan pagination 20/maks100. RLS/grants melarang edit/delete/insert langsung aplikasi, termasuk admin. Kredensial DB tepercaya tetap memiliki kewenangan operator dan harus dijaga.

## Gambar susulan dan peninjauan

Unggah susulan memakai reservasi, validasi, upload dan finalisasi yang ada. Finalisasi metadata, pesan publik, hubungan message_id, event, audit/notifikasi berada dalam satu transaksi DB. Gangguan upload/finalisasi menyisakan reservasi pending yang dapat diulang. Penolakan kuota pesan membatalkan finalisasi; objek yang sudah diunggah tetap tercatat pending, tidak dianggap sukses.

Gambar awal/historis tanpa message_id tetap sah pada panel lampiran; tidak diubah menjadi pesan historis buatan. Susulan baru tampil pula pada pesan publik. Retry key/digest/body sama menghasilkan hubungan/pesan/event yang sama; body berbeda setelah sukses ditolak konflik. Dua jenis event (lampiran dan pesan) masing-masing ditulis satu kali.

Form menampilkan nama berkas yang dipilih dan keterangan dan visibilitas untuk diperiksa sebelum kirim. Pesan setelah Selesai dapat meminta peninjauan; hanya admin membuka kembali dengan alasan. Tidak menambahkan dialog/tombol status baru.

## Retensi sementara

Jalankan node scripts/retention-inventory.mjs 365 untuk inventaris count-only;365 hanya ambang review contoh, bukan masa retensi disetujui. Perintah tidak menghapus/mengubah tiket/pesan/objek, tetapi menulis audit dry-run dengan IDkorelasi. Periksa status aktif, ketergantungan duplikat/pesan, objek dan backup sebelum menyusun kebijakan.

Penghapusan permanen/anonimisasi tidak diaktifkan. Durasi, kewenangan, pengecualian, backup dan persetujuan pengelola masih terbuka. Cleanup reservasi pending terlacak tetap mengikuti DATABASE-OPERATIONS.md; jadwal deployment menunggu fase operasi.


Arahan pengguna 19 Oktober 2026: kebijakan retensi, kontak bantuan dan jam layanan belum ditetapkan; pertahankan data dahulu. Seluruh data historis tetap disimpan, inventaris hanya dry-run, tidak mengaktifkan penghapusan atau mengarang kontak/jadwal layanan. Penetapan kebijakan final tetap terbuka.


Migrasi0017 mengganti entry point budget login lama. Rollback ke build sebelum Fase14 tidak boleh diasumsikan kompatibel: gunakan kandidat yang mendukung RPC baru, atau siapkan migrasi adapter teruji sebelum rollback. Latihan deployment/rollback sendiri tetap ditunda bersama Fase17.
