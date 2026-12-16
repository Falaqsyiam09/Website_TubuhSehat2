# TubuhSehat

Website edukasi gizi keluarga dan alat bantu skrining pertumbuhan anak usia 0–59 bulan.

## Isi folder

- `index.html` — antarmuka, bahasa Indonesia/Inggris, kalkulator, pemantauan, grafik, dan panduan.
- `style.css` — tampilan responsif, tema terang/gelap, foto, dan animasi.
- `server.js` — server Node.js, tabel rujukan antropometri Kemenkes, endpoint skrining, grafik, autentikasi, serta penyimpanan akun dan sesi di SQLite.
- `package.json` — perintah untuk menjalankan aplikasi dan kebutuhan runtime Node.js.
- `render.yaml` — konfigurasi awal untuk deployment di Render.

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

## Mempublikasikan agar bisa dibuka orang lain

Aplikasi ini membutuhkan **Web Service Node.js**. Akun dan sesi disimpan di SQLite, secara default pada folder `data/`. Untuk akun sungguhan, gunakan penyimpanan persisten. Di Render, pasang persistent disk pada layanan yang mendukungnya, misalnya di `/var/data`, lalu atur `AUTH_DATA_DIR=/var/data/tubuhsehat`. Template `render.yaml` bawaan menggunakan paket gratis dengan penyimpanan sementara dan cocok untuk demo. Pada konfigurasi itu akun dapat hilang ketika layanan dimulai ulang atau di-deploy ulang. [Penyimpanan persisten di Render](https://render.com/docs/disks)

1. Buat repository baru di GitHub, lalu unggah seluruh isi folder ini.
2. Buat akun/masuk ke Render dan pilih **New → Web Service**.
3. Hubungkan repository GitHub yang berisi TubuhSehat.
4. Atur:
   - Runtime/Language: `Node`
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/`
5. Klik **Deploy Web Service**. Setelah proses selesai, Render memberi alamat publik `*.onrender.com` yang dapat dibagikan.

Untuk demo, **New → Blueprint** juga dapat membaca konfigurasi dari `render.yaml`. Atur versi Node, variabel Google, dan alamat publik sesuai langkah di atas.

Catatan: paket gratis Render dapat menghentikan layanan sementara setelah tidak aktif; kunjungan pertama sesudahnya mungkin membutuhkan waktu untuk aktif kembali.

## Data akun

Server menyimpan nama, email, dan hash kata sandi dengan salt untuk akun email. Akun Google memakai pengenal akun yang diberikan Google. Sesi login berlaku tujuh hari dan dapat diakhiri melalui **Keluar**. Pendaftaran email langsung membuat akun tanpa pesan verifikasi ke kotak masuk.

## Catatan privasi dan penggunaan

- Riwayat pengukuran disimpan di browser perangkat tempat data diisi. Setiap akun memiliki riwayat lokal sendiri. Catatan yang dibuat sebelum masuk tetap bisa dibuka dalam mode tamu di browser yang sama. Pengukuran belum disinkronkan antarperangkat. Menghapus data situs di browser juga menghapus riwayat setempat.
- Gunakan nama panggilan/kode anak, bukan NIK atau data identitas sensitif, terutama pada perangkat bersama.
- Grafik dan hasil kalkulator adalah alat bantu edukasi/skrining, bukan diagnosis atau pengganti Buku KIA/KMS dan pemeriksaan tenaga kesehatan.
- Interpretasi LILA yang ditampilkan berlaku untuk skrining anak usia 6–59 bulan. Ambang ini tidak boleh digunakan untuk menilai LILA ibu hamil.
- Harga bahan makanan merupakan contoh dan perlu disesuaikan dengan harga pasar setempat.
