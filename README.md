# SIPOSY — Sistem Informasi Posyandu

Website informasi publik untuk pengumuman dan jadwal kegiatan Posyandu. Admin/kader dapat login untuk mempublikasikan pengumuman dan jadwal. Data disimpan di Firebase Firestore.

## Isi folder
- `index.html` — struktur halaman publik dan dialog admin.
- `style.css` — desain responsif.
- `app.js` — fungsi Firebase untuk membaca, menambah, mengedit, dan menghapus data.
- `firebase-config.js` — konfigurasi proyek Firebase.
- `firestore.rules` — aturan keamanan Firestore.

## A. Membuat proyek Firebase
1. Buka https://console.firebase.google.com/ lalu login dengan akun Google.
2. Klik **Add project / Tambahkan project**, beri nama misalnya `siposy-posyandu`.
3. Setelah proyek dibuat, klik ikon Web `</>` untuk mendaftarkan aplikasi web.
4. Isi nama aplikasi, misalnya `SIPOSY`, lalu daftarkan aplikasi.
5. Pilih konfigurasi SDK **Config**. Salin nilai `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, dan `appId`.
6. Buka `firebase-config.js`, ganti semua teks `GANTI_...` dengan nilai dari Firebase. Jangan menambahkan tanda kutip tambahan di luar format yang sudah tersedia.

## B. Mengaktifkan Firestore
1. Dari menu Firebase pilih **Firestore Database**.
2. Klik **Create database**.
3. Pilih lokasi server yang tersedia dan dekat dengan pengguna (misalnya lokasi Asia Tenggara jika tersedia).
4. Buat database.
5. Buka tab **Rules**.
6. Salin isi file `firestore.rules`.
7. Ganti `GANTI_DENGAN_EMAIL_KADER` dengan email akun kader yang akan digunakan, misalnya `kader.posyandu@gmail.com`.
8. Klik **Publish**.

## C. Membuat akun login kader
1. Buka menu **Authentication** → **Get started**.
2. Pada Sign-in method, aktifkan **Email/Password**.
3. Buka tab Users → **Add user**.
4. Masukkan email dan password kader. Simpan password dengan aman.
5. Email yang dibuat harus sama persis dengan email pada `firestore.rules`.
6. Aturan ini membatasi tambah/edit/hapus data ke email kader tersebut. Jangan membagikan akun kader kepada masyarakat.

## D. Menjalankan website di komputer
Cara termudah menggunakan Visual Studio Code:
1. Ekstrak ZIP SIPOSY.
2. Buka folder `SIPOSY` di Visual Studio Code.
3. Pasang ekstensi **Live Server**.
4. Klik kanan `index.html` → **Open with Live Server**.
5. Halaman publik akan terbuka. Klik **Login Kader** untuk mencoba masuk dan menambahkan data.

Penting: jangan membuka file dengan double-click (`file://`). Jalankan melalui localhost/hosting agar JavaScript module dan Firebase dapat berjalan.

Alternatif tanpa VS Code: buka terminal di folder proyek, jalankan `python -m http.server 5500`, lalu buka `http://localhost:5500`.

## E. Cara menggunakan
- Pengunjung: buka website, lihat bagian Pengumuman dan Jadwal Posyandu.
- Kader: klik Login Kader, masuk dengan akun Firebase Authentication.
- Pilih tab Tambah pengumuman atau Tambah jadwal, isi formulir, lalu publikasikan/simpan.
- Di bawah formulir tersedia daftar Kelola pengumuman dan Kelola jadwal. Klik **Edit** untuk memuat data ke formulir, ubah isinya, lalu klik **Simpan perubahan**.
- Klik **Hapus** untuk menghapus data setelah menyetujui konfirmasi. Data yang diubah atau dihapus akan langsung diperbarui pada halaman masyarakat.

## F. Hosting gratis
Anda dapat menggunakan Firebase Hosting:
1. Install Node.js dari https://nodejs.org/.
2. Install Firebase CLI: `npm install -g firebase-tools`.
3. Login: `firebase login`.
4. Dari folder proyek, jalankan `firebase init hosting`.
5. Pilih proyek Firebase yang sudah dibuat.
6. Untuk public directory isi `.` (titik), pilih konfigurasi single-page app **No**, dan jangan menimpa `index.html`.
7. Deploy: `firebase deploy --only hosting`.
8. Firebase akan memberikan URL website.

Jika ingin memakai hosting lain, unggah file HTML, CSS, dan JS ke layanan hosting statis. Pastikan domain hosting juga didaftarkan pada Authentication → Settings → Authorized domains jika diperlukan.

## G. Catatan penting
- Website ini berfokus pada pengumuman dan jadwal, bukan rekam medis atau penyimpanan data pribadi ibu/anak.
- Jangan memasukkan NIK, alamat pribadi, nomor telepon, atau informasi kesehatan individu ke pengumuman publik.
- Aturan Firestore pada proyek ini mengizinkan publik membaca pengumuman/jadwal dan hanya satu email kader untuk menulis. Ganti email pada rules sebelum publish.
- Fitur edit dan hapus tersedia di Area Kader. Pastikan Firestore Rules mengizinkan `update` dan `delete` hanya untuk email kader yang ditentukan.
- Firebase API key pada aplikasi web bukan password admin. Keamanan data tetap bergantung pada Authentication dan Firestore Rules.
