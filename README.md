# TubuhSehat

Website edukasi gizi keluarga dan alat bantu skrining pertumbuhan anak usia 0–59 bulan.

## Isi folder

- `index.html` — antarmuka, bahasa Indonesia/Inggris, kalkulator, pemantauan, grafik, dan panduan.
- `style.css` — tampilan responsif, tema terang/gelap, foto, dan animasi.
- `server.js` — server Node.js lokal, endpoint skrining dan autentikasi.
- `api/[...path].js` — endpoint serverless untuk Vercel.
- `database.js` dan `schema.sql` — penyimpanan SQLite lokal atau PostgreSQL di Neon.
- `package.json` — perintah aplikasi dan dependensi runtime.

## Menjalankan di komputer

1. Pasang Node.js 24 LTS (minimum 22.13).
2. Buka folder ini di Visual Studio Code.
3. Buka Terminal dan jalankan `npm start` (atau `node server.js`).
4. Buka `http://localhost:3000` di browser.

Semua fitur berjalan dengan modul bawaan Node.js. Buka alamat di atas melalui server agar formulir dapat mengirim data. Untuk mencoba email, pilih **Masuk → Daftar**, isi nama lengkap, alamat email, kata sandi minimal 8 karakter dan konfirmasinya. Setelah mendaftar, kamu langsung masuk. Pilih **Akun saya → Keluar** untuk mencoba masuk kembali.

## Mengaktifkan Google

1. Buka [Google Auth Platform](https://console.cloud.google.com/auth/overview) dan pilih proyek Google Cloud untuk TubuhSehat.
2. Isi pengaturan **Branding** dan **Audience**. Jika proyek eksternal masih dalam mode pengujian, tambahkan akun Google yang akan dipakai mencoba ke **Test users** bila diminta.
3. Di **Clients**, buat OAuth client bertipe **Web application**. Di **Authorized redirect URIs**, tambahkan persis `http://localhost:3000/api/auth/google/callback`.
4. Salin file `.env.example` menjadi `.env` di folder yang sama dengan `server.js`. Di Windows PowerShell bisa memakai `Copy-Item .env.example .env`. Tempel **Client ID** pada `GOOGLE_CLIENT_ID` dan **Client secret** pada `GOOGLE_CLIENT_SECRET`. Untuk uji lokal, gunakan `APP_ORIGIN=http://localhost:3000`.
5. Hentikan server dengan Ctrl+C lalu jalankan lagi `npm start`. Buka **Masuk** atau **Daftar**, pilih **Lanjutkan dengan Google**, lalu pilih akun. Saat pertama kali berhasil, TubuhSehat membuat akun menggunakan profil Google.
6. Jika sudah mendaftar dengan email dan kata sandi, pilih **Masuk → Akun saya → Hubungkan Google**. Pilih akun Google dengan alamat email yang sama. Setelah berhasil, kedua cara masuk membuka akun yang sama.

Untuk domain publik, isi `APP_ORIGIN` dengan alamat HTTPS situs. Tambahkan alamat yang sama di Google, diikuti `/api/auth/google/callback`. Simpan client secret hanya pada server atau di pengaturan environment hosting. File `.env` sudah tercantum di `.gitignore`.

Panduan resmi tersedia di [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect).

## Deploy ke Vercel

Vercel menjalankan API sebagai fungsi serverless, jadi akun tidak bisa disimpan di SQLite lokal. Project ini memakai PostgreSQL terkelola di Neon untuk akun dan sesi; riwayat pengukuran tetap disimpan di browser pengguna.

1. Buat database PostgreSQL di [Neon](https://neon.tech/) dan salin connection string pooled dari dashboard Neon.
2. Di Vercel, pilih **Add New → Project**, impor repository GitHub ini, dan deploy dengan pengaturan bawaan. `api/[...path].js` menangani endpoint umum; file fungsi di `api/auth/` memetakan rute autentikasi bertingkat. File HTML dan CSS disajikan sebagai aset statis.
3. Di pengaturan project Vercel, tambahkan Environment Variables:
   - `DATABASE_URL` — connection string Neon (gunakan pooled connection string).
   - `APP_ORIGIN` — URL publik situs, misalnya `https://nama-project.vercel.app`. Untuk domain sendiri, gunakan domain tersebut.
   - `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` — opsional, jika login Google diaktifkan.
4. Setelah mengubah variabel, redeploy. Tabel akun dan sesi akan dibuat otomatis saat API pertama kali terhubung ke Neon.
5. Untuk login Google, tambahkan `APP_ORIGIN/api/auth/google/callback` ke **Authorized redirect URIs** pada Google OAuth Client.

Jangan masukkan nilai rahasia ke GitHub. Simpan hanya di Vercel Environment Variables atau file `.env` lokal yang tidak di-commit.

### Privacy Policy dan Terms of Service

Halaman publik tersedia di `/privacy.html` dan `/terms.html`. Untuk Google Auth Platform, gunakan:

- Application privacy policy link: `https://website-tubuh-sehat2.vercel.app/privacy.html`
- Application terms of service link: `https://website-tubuh-sehat2.vercel.app/terms.html`

Perbarui tautan tersebut jika domain production berubah.

### Memindahkan akun dari SQLite lokal

Jika ingin mempertahankan akun lokal, setelah menyiapkan `.env` berisi `DATABASE_URL`, jalankan:

```sh
node scripts/import-users.js lokasi/accounts.sqlite3
```

Jalankan sekali saja untuk setiap database sumber. Riwayat pengukuran browser tidak ikut dipindahkan.

## Data akun

Server menyimpan nama, email, dan hash kata sandi dengan salt untuk akun email. Akun Google memakai pengenal akun yang diberikan Google. Sesi login berlaku tujuh hari dan dapat diakhiri melalui **Keluar**. Pendaftaran email langsung membuat akun tanpa pesan verifikasi ke kotak masuk.

## Catatan privasi dan penggunaan

- Riwayat pengukuran disimpan di browser perangkat tempat data diisi. Setiap akun memiliki riwayat lokal sendiri. Catatan yang dibuat sebelum masuk tetap bisa dibuka dalam mode tamu di browser yang sama. Pengukuran belum disinkronkan antarperangkat. Menghapus data situs di browser juga menghapus riwayat setempat.
- Gunakan nama panggilan/kode anak, bukan NIK atau data identitas sensitif, terutama pada perangkat bersama.
- Grafik dan hasil kalkulator adalah alat bantu edukasi/skrining, bukan diagnosis atau pengganti Buku KIA/KMS dan pemeriksaan tenaga kesehatan.
- Interpretasi LILA yang ditampilkan berlaku untuk skrining anak usia 6–59 bulan. Ambang ini tidak boleh digunakan untuk menilai LILA ibu hamil.
- Harga bahan makanan merupakan contoh dan perlu disesuaikan dengan harga pasar setempat.
