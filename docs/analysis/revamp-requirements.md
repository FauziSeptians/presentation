# PRD — Revamp Portofolio "Dark Editorial Deck" (fauziseptians.com)

- **Peran dokumen:** Product Requirement Document (WHAT/WHY, prioritas, acceptance criteria, risiko). **Bukan** keputusan tech stack, arsitektur, skema data, atau desain visual — itu ranah `technical-writer-engineer` & `uiux-engineer`.
- **Pemilik produk:** Fauzi Septians (owner tunggal, sekaligus end-user persona "pemilik karier").
- **Status:** Draft untuk handoff.
- **Tipe rilis:** Revamp total halaman tunggal menjadi pengalaman "sticky deck" satu viewport.
- **Catatan bukti:** Semua temuan menunjuk berkas + baris. Yang tidak dapat diverifikasi ditandai **[ASUMSI]**.

> **Konvensi bukti.** Path relatif dari root repo `C:\Users\fauzi\OneDrive\Documents\PROJECT\presentation`.

---

## 1. Ringkasan Masalah

```
Problem Statement : Halaman portofolio saat ini adalah 11 blok datar (HomePage.tsx L18-L56) yang
                    hanya "reveal saat di-scroll" (AnimatedSection.tsx L17 `once: true`) sehingga
                    kesannya seperti sekumpulan section situs biasa, bukan karya kandidat kuat.
                    Tujuannya: membuat kesan pertama yang kuat & berkarakter (gaya "dark editorial"),
                    TANPA mengorbankan SEO/SSR dan aksesibilitas.
Pengguna/Stakeholder :
                    - Primer   : Rekruter / hiring manager (internal bank/tech) yang scan cepat (<60 detik).
                    - Sekunder : Klien freelance / pihak yang butuh jasa FE (contact + unduh CV).
                    - Tersier  : Sesama developer / jaringan (social proof via GitHub/LinkedIn).
                    - Pemilik  : Fauzi (butuh portofolio yang mencerminkan level karier saat ini: BCA/blu by BCA).
Dampak Bisnis     : (1) Portofolio = marketing utama Fauzi; kesan pertama lemah -> peluang interview
                    hilang. (2) Mengisi pipeline peluang full-time & freelance. (3) Konten tersebar
                    (repo jarang dapat sinyal ke jalur karier).
Metrik Sukses     : Metrik utara (north star): "Aksi Konversi per 100 sesi" = jumlah (submit Contact
                    Form + klik Download CV + klik Email Me) / sesi kunjungan, dikonversi dari referral
                    LinkedIn/CV. Target awal [ASUMSI, belum ada baseline]: >= 3% dalam 30 hari rilis.
```

**Masalah bisnis nyata (bukan sekadar "ganti tampilan").** Target "sticky deck" adalah **mekanisme**, bukan nilai. Nilai yang dikejar: *rekruter memahami identitas, karya, dan kredibilitas Fauzi dalam <60 detik, lalu melakukan satu aksi konversi (kontak / unduh CV).* Semua scene yang tidak menyumbang nilai ini diturunkan prioritasnya (§2).

---

## 2. Prioritas MoSCoW — 9 Scene Target

Kriteria penilaian: (a) kontribusi ke metrik konversi, (b) bukti konten tersedia di repo, (c) risiko bila ditunda. **Urutan tegas, tidak boleh semua "High".**

| # | Scene | Prioritas | Nilai Bisnis / Alasan |
|---|-------|-----------|------------------------|
| 1 | Hero (nama raksasa + potret full-bleed) | **Must** | Identitas + hook 3 detik pertama; juga H1/identitas nama untuk SEO. Pengganti `ProfileTemplates.tsx` + `Profile.tsx`. |
| 2 | Stack + gallery | **Should** (sub: marquee Stack = Must-sub; galeri gambar = Could-sub) | Marquee tech stack = kredibilitas teknis cepat (basis data siap: `skill-data.ts`). Galeri visual butuh aset tambahan → tunda. |
| 3 | About + bio (+ skill bar persentase) | **Must** (bio) / **Should** (skill bar) | Narasi = pembeda antar kandidat. **Blocker:** skill bar % tidak punya data (§4 F-01) → bio Must, skill bar Should (ditunda sampai data ada). |
| 4 | Featured work 2x2 | **Must** | Inti keputusan hiring. Data ada (`portofolio-data.json`, 7 item), tapi kurang tahun/peran (§4 F-04). |
| 5 | Process 01–04 | **Could** | Relevan untuk positioning klien/freelance; tidak menentukan untuk rekruter. Tidak ada data copy → juga tertahan (§4 F-14b). |
| 6 | Certifications / Awards | **Should** (sertifikasi) / **Could** (awards) | Sertifikasi = validasi (data ada: `certificates-data.json`, 7 item). Awards **tidak ada data** → tidak boleh dikarang. |
| 7 | Testimonial | **Won't** (rilis ini) | Tidak ada data testimoni di repo (§4 F-02). Risiko fabrikasi tinggi → dikesampingkan sampai ada testimoni nyata + izin publikasi. |
| 8 | Contact | **Must** | Konversi utama (metrik utara). Saat ini hanya `mailto:` (`PromotionTemplates.tsx` L87-L92), belum ada form (§4 F-05). |
| 9 | Footer (wordmark raksasa) | **Must** | Brand + tautan legal/sosial; penutup pengalaman. Pengganti `FooterTemplates.tsx`. |

**must_count = 5** (Hero, About+Bio, Featured Work, Contact, Footer).

**Ringkas:** Must = 5 · Should = 2 (+1 sub-item) · Could = 2 (+1 sub-item) · Won't = 1 (Testimonial).

---

## 3. User Story + Business Rules + Acceptance Criteria

Format AC: **Given / When / Then**, terukur dan dapat diuji.

### US-001 — Hero identitas
- **Story:** Sebagai rekruter, saya ingin langsung melihat nama, peran, dan wajah Fauzi saat halaman terbuka, agar saya tahu ini portofolio siapa dan untuk peran apa.
- **Prioritas:** Must. **Dependensi:** aset potret (saat ini `ProfileTemplates.tsx` L10 & L28 memakai URL GitHub avatar + `assets.fauziseptians.com`).
- **Business Rules:**
  - BR-001: Nama tampil = teks resmi (mis. "Muhammad Fauzi Septiana Putra" / "Fauziseptians"); sumber tunggal, jangan duplikasi hardcode — konsisten dengan `meta.ts`.
  - BR-002: Peran = "Software Developer" (konsisten dengan `ProfileTemplates.tsx` L11 & `meta.ts`).
  - BR-003: Nama & peran wajib ada di HTML hasil render server (bukan hanya setelah JS).
- **Acceptance Criteria:**
  - Given halaman dimuat, When render selesai, Then nama + peran + potret terlihat pada viewport pertama tanpa interaksi.
  - Given `view-source:`, When dicari nama lengkap, Then saran nama ditemukan di markup awal (bukti SSR, §US-016).

### US-002 — Deck sticky (viewport tidak pernah terlihat scroll) — **CORE**
- **Story:** Sebagai rekruter, saya ingin setiap langkah scroll menukar satu scene ke scene berikutnya di dalam satu viewport tetap, agar pengalaman terasa sinematik dan tidak "scroll panjang".
- **Prioritas:** Must (ini inti permintaan revamp).
- **Business Rules:**
  - BR-004: Mode deck hanya aktif bila **SEMUA**: lebar layar >= 820px **DAN** `prefers-reduced-motion` tidak `reduce` **DAN** JavaScript aktif. Jika salah satu tidak terpenuhi → flat mode (§US-005).
  - BR-005: Tidak ada scrollbar vertikal dokumen yang menggeser konten di mode deck; tinggi area deck = 100svh.
  - BR-006: Satu langkah input (scroll/tombol panah/swipe) = tepat satu perpindahan scene; tidak boleh melompati >1 scene.
  - BR-007: Urutan scene tetap & deterministik: 01 Hero → 02 Stack → 03 About → 04 Featured Work → 05 Process → 06 Certifications → 07 Testimonial → 08 Contact → 09 Footer. Scene yang berstatus `Won't`/belum siap (mis. Testimonial) **dikeluarkan dari urutan**, dan penomoran counter menyesuaikan jumlah scene aktif (BR-011).
  - BR-008: Durasi transisi antar-scene <= 600ms [ASUMSI nilai animasi — konfirmasi ke uiux-engineer].
- **Acceptance Criteria:**
  - Given lebar >= 820px, no reduced-motion, JS aktif, When halaman dibuka, Then `document.scrollingElement.scrollTop` tetap 0 saat pengguna melakukan gestur scroll (badan dokumen tidak bergerak) dan tetap 100svh.
  - Given mode deck pada scene 2, When input "maju" satu langkah, Then scene 2 → scene 3 tertukar, tanpa melewati scene 4.
  - Given mode deck pada scene 1, When input "mundur", Then tidak terjadi apa-apa (batas awal) dan tidak ada error.
  - Given mode deck pada scene terakhir, When input "maju", Then tidak terjadi apa-apa (batas akhir) / perilaku scroll-to-end eksplisit.

### US-003 — Navigasi antar-scene + counter
- **Story:** Sebagai pengguna, saya ingin melompat langsung ke scene tertentu dan tahu posisi saya, agar saya cepat menuju karya/kontak tanpa melewati semua scene.
- **Prioritas:** Must.
- **Business Rules:**
  - BR-009: Navigasi scene tersedia (indeks titik/menu) dengan label per scene.
  - BR-010: Indikator posisi memakai format `NN/NN` (dua digit, mis. `01/09`).
  - BR-011: Total pada indikator = jumlah scene aktif yang benar-benar dirender (tidak hardcode 9 bila Testimonial/awards di-drop). **[BR-011 mengkoreksi target "01/09" bila jumlah scene berubah.]**
  - BR-012: Klik item navigasi berpindah dalam satu transisi (<=600ms), tidak lewat perantara.
- **Acceptance Criteria:**
  - Given mode deck, When scene = "Featured Work", Then indikator menampilkan nomor scene tsb secara benar (mis. `04/09` untuk 9 scene).
  - Given pengguna klik item nav scene 8, When aksi selesai, Then scene 8 tampil langsung (bukan maju step-by-step).
  - Given flat mode, When halaman dirender, Then indikator/counter deck **tidak** dirender (tidak menyesatkan).

### US-004 — Stagger elemen di dalam scene
- **Story:** Sebagai pengguna, saya ingin elemen-elemen scene masuk bergantian, agar transisi terasa hidup dan mata diarahkan berurutan.
- **Prioritas:** Should.
- **Business Rules:**
  - BR-013: Animasi stagger **hanya** jalan saat scene menjadi aktif, tidak saat halaman dimuat untuk semua scene sekaligus.
  - BR-014: Bila `prefers-reduced-motion: reduce`, stagger dimatikan (elemen langsung tampil) — lihat §US-005.
  - BR-015: Animasi tidak boleh menyembunyikan konten dari DOM (konten tetap ada di markup).
- **Acceptance Criteria:**
  - Given mode deck, When scene 4 menjadi aktif, Then elemen anaknya masuk dengan jeda berurutan, dan total durasi stagger <= ~1.2s [ASUMSI].
  - Given `prefers-reduced-motion: reduce`, When scene aktif, Then semua elemen langsung tampak tanpa jeda.

### US-005 — Flat fallback (SSR-first & aksesibilitas) — **NON-NEGOTIABLE**
- **Story:** Sebagai pengguna di perangkat kecil / dengan reduced-motion / tanpa JS, saya ingin membaca seluruh konten sebagai halaman normal yang bisa di-scroll, agar tidak ada konten yang tidak dapat diakses.
- **Prioritas:** Must.
- **Business Rules:**
  - BR-016: Flat mode dipicu bila **salah satu**: lebar viewport < 820px, `prefers-reduced-motion: reduce`, atau JS tidak dieksekusi.
  - BR-017: Di flat mode, seluruh konten 9 scene dirender berurutan vertikal (tanpa deck, tanpa scroll-jack).
  - BR-018: Konten utama harus ada di HTML tanpa JS (SSR-first) — mencakup min. H1 nama, ringkasan bio, daftar proyek, sertifikasi, dan kontak.
  - BR-019: Tidak ada fitur penting yang hanya tersedia di mode deck (mis. tombol Kontak/Download CV harus ada di flat mode).
- **Acceptance Criteria:**
  - Given lebar 375px, When halaman dibuka, Then konten dirender vertikal dan dapat di-scroll sampai footer, tanpa konten hilang/terpotong.
  - Given OS `prefers-reduced-motion: reduce`, When halaman dibuka, Then deck **tidak** aktif dan tidak ada scroll-jack.
  - Given JavaScript dimatikan, When halaman dibuka, Then teks nama, proyek, sertifikasi, dan kontak tetap tampil di halaman; tidak ada layar kosong.
  - Given `view-source:`, When dicari teks salah satu proyek (mis. "ND Merbau"), Then ditemukan di markup awal.

### US-006 — About + bio
- **Story:** Sebagai rekruter, saya ingin membaca narasi singkat tentang Fauzi, agar saya memahami fokus & motivasinya.
- **Prioritas:** Must. **Konten:** versi pendek sudah ada (`Profile.tsx` L23-L28) — perlu diperpanjang/dikurasi (F-16).
- **Business Rules:**
  - BR-020: Bio = teks faktual, tidak mengklaim yang tak dapat dibuktikan; panjang target 1–3 paragraf [ASUMSI].
  - BR-021: Bahasa konten mengikuti keputusan §Pertanyaan Terbuka Q-07 (saat ini Inggris di `Profile.tsx` L24-L28).
- **Acceptance Criteria:**
  - Given scene About aktif, When dilihat, Then tampil minimal paragraf bio + peran + 1 CTA menuju kontak.
  - Given flat mode, When di-scroll, Then bio tampil utuh tanpa animasi.

### US-007 — Skill bar / tingkat keahlian
- **Story:** Sebagai rekruter, saya ingin melihat tingkat keahlian per teknologi, agar cepat menilai kecocokan teknis tanpa membaca repo.
- **Prioritas:** Should (terblokir data). **Blocker:** `skill-data.ts` L37-L42 tidak punya field level/persentase (§4 F-01).
- **Business Rules:**
  - BR-022: **Tidak ada persentase yang boleh ditampilkan tanpa data sumber yang benar-benar diisi pemilik.** Jika tidak tersedia, gunakan kualitatif (mis. "Advanced/Intermediate/Basic") ATAU sembunyikan skill bar.
  - BR-023: Nilai hanya berasal dari sumber data tunggal, bukan hardcode di komponen.
- **Acceptance Criteria:**
  - Given data level tersedia, When scene About aktif, Then setiap skill menampilkan indikator sesuai nilai sumber, dan tidak ada nilai yang dikarang.
  - Given data level belum tersedia, When scene About dirender, Then bagian skill bar **tidak** dirender (fallback aman) atau hanya daftar kualitatif.

### US-008 — Featured Work (grid 2x2)
- **Story:** Sebagai rekruter, saya ingin melihat 4 karya terbaik dengan konteks, agar saya dapat menilai dampak kerja Fauzi.
- **Prioritas:** Must. **Data:** `portofolio-data.json` (7 item) — kurang tahun/peran (F-04).
- **Business Rules:**
  - BR-024: Menampilkan tepat 4 karya "unggulan" yang dipilih pemilik (bukan otomatis 4 pertama) untuk mengontrol narasi.
  - BR-025: Maksimal 2 baris x 2 kolom pada layout target; proyek lain tetap dapat diakses (mis. "lihat semua") atau disajikan di flat mode.
  - BR-026: Setiap kartu menampilkan min: judul, ringkasan 1–2 baris, tag teknologi, dan tautan (github/web). **[Tahun + peran/kontribusi = TODO_CONTENT bila tidak diisi.]**
  - BR-027: Tidak memakai ulang gambar placeholder untuk mengesankan karya berbeda (lihat F-15) — aset per proyek wajib asli atau diganti representasi netral.
- **Acceptance Criteria:**
  - Given scene Featured Work aktif, When dilihat, Then tampil 4 kartu dengan tautan yang dapat diklik menuju URL dari `portofolio-data.json`.
  - Given sebuah kartu tidak punya `url.github` dan tidak punya `url.web`, When dirender, Then tidak menampilkan tautan kosong/rusak.
  - Given data tahun/peran kosong, When dirender, Then UI tidak menampilkan nilai kosong/dummy.

### US-009 — Certifications (+ Awards)
- **Story:** Sebagai rekruter, saya ingin melihat sertifikasi (dan penghargaan bila ada), agar saya dapat memvalidasi kredensial.
- **Prioritas:** Should (sertifikasi) / Could (awards).
- **Business Rules:**
  - BR-028: Sertifikasi bersumber dari `certificates-data.json` (7 item, semua platform HackerRank) — tautan asli, bukan karangan.
  - BR-029: **Awards tidak ditampilkan bila tidak ada data.** (Tidak ada berkas awards di `src/data`; F-03.) Aturan: nol data → nol scene, bukan konten karangan.
  - BR-030: Karena deck hanya satu viewport, tampilkan subset (mis. 3–4 sertifikasi teratas) + akses ke daftar lengkap.
- **Acceptance Criteria:**
  - Given scene Certifications aktif, When dilihat, Then tampil minimal 3 sertifikasi dengan tautan yang membuka halaman sertifikat asli.
  - Given tidak ada data awards, When dirender, Then scene/sub-bagian awards tidak muncul dan tidak ada label "Awards" kosong.
  - Given flat mode, When di-scroll, Then daftar sertifikasi lebih lengkap dapat diakses.

### US-010 — Process 01–04
- **Story:** Sebagai calon klien, saya ingin memahami cara kerja Fauzi dari brief ke hasil, agar saya yakin sebelum menghubungi.
- **Prioritas:** Could. **Konten:** tidak ada data copy proses (§4 F-14b).
- **Business Rules:**
  - BR-031: Empat langkah bernomor `01`–`04` konsisten formatnya.
  - BR-032: Copy proses harus ditulis pemilik (bukan dikarang); bila belum ada → scene ini dikeluarkan dari rilis (BR-007).
- **Acceptance Criteria:**
  - Given scene Process aktif, When dilihat, Then tampil 4 langkah bernomor 01–04 dengan deskripsi yang berasal dari data sumber.
  - Given copy belum tersedia, When rilis, Then scene Process tidak dirender dan total counter menyesuaikan (BR-011).

### US-011 — Testimonial
- **Story:** Sebagai rekruter, saya ingin melihat bukti sosial dari orang yang pernah bekerja dengan Fauzi, agar saya lebih percaya.
- **Prioritas:** **Won't (rilis ini).** Tidak ada data testimoni (F-02); risiko fabrikasi.
- **Business Rules:**
  - BR-033: Testimoni hanya boleh tampil bila ada kutipan nyata + nama + (opsional) jabatan/perusahaan + izin publikasi.
  - BR-034: Dilarang membuat kutipan/nama klien fiktif.
- **Acceptance Criteria:**
  - Given tidak ada testimoni terverifikasi, When rilis, Then scene Testimonial tidak dirender sama sekali.
  - Given testimoni terverifikasi tersedia (rilis lanjutan), When dirender, Then setiap kutipan menampilkan nama pemberi & dapat dilacak sumbernya.

### US-012 — Contact (form + CTA)
- **Story:** Sebagai rekruter/klien, saya ingin menghubungi Fauzi langsung dari halaman, agar saya dapat memulai percakapan tanpa keluar situs.
- **Prioritas:** Must. **Blocker:** belum ada form (hanya `mailto:` di `PromotionTemplates.tsx` L87-L92; F-05).
- **Business Rules:**
  - BR-035: Field form minimal: nama, email, pesan, dan **jenis inquiry** (opsi, mis. Full-time / Freelance / Kolaborasi) — pakai `hireme-data.ts`/konteks karier sebagai acuan jenis.
  - BR-036: Field **budget/estimasi** hanya untuk jenis "Freelance/Proyek"; wajib opsional (jangan memblokir pengiriman).
  - BR-037: Validasi input wajib (email format benar, field wajib terisi); pesan error jelas. Repo sudah punya `react-hook-form` + `zod` (package.json L15,L29) → pola validasi konsisten tersedia.
  - BR-038: Setelah sukses kirim, tampilkan konfirmasi jelas (repo punya `useToastStore`/`Toast.tsx`).
  - BR-039: **Fallback tanpa JS:** tampil tautan `mailto:muhammad.putra1418@gmail.com` (sumber: `credential-data.json` L5) + telepon/email terlihat.
  - BR-040: Tujuan pengiriman (email/Firestore/penyimpanan lain) harus ditetapkan — lihat Pertanyaan Terbuka Q-10; jangan asumsikan backend tanpa keputusan.
- **Acceptance Criteria:**
  - Given form kosong, When menekan Kirim, Then pengiriman diblokir dan muncul pesan validasi pada field wajib.
  - Given email tidak valid, When menekan Kirim, Then muncul error format email dan tidak ada permintaan terkirim.
  - Given input valid, When Kirim, Then pengguna melihat konfirmasi sukses dan menerima bukti (mis. pesan sukses) — kegagalan jaringan ditangani dengan pesan error.
  - Given JS mati, When scene Contact dibuka, Then email/tautan mailto tetap terlihat dan dapat diklik.
  - Given tombol Download CV diklik, When proses unduh berjalan, Then berkas `public/files/cv_new.pdf` terunduh dengan nama berkas yang benar.

### US-013 — Footer wordmark
- **Story:** Sebagai pengguna, saya ingin penutup yang berisi identitas dan tautan penting, agar pengalaman tuntas dan saya bisa lanjut ke kanal lain.
- **Prioritas:** Must.
- **Business Rules:**
  - BR-041: Footer memuat tautan sosial dari `credential-data.json` (LinkedIn, GitHub, Instagram, email; L2-L5) dan copyright dengan tahun berjalan (mengikuti `FooterTemplates.tsx` L22).
  - BR-042: Wordmark = nama merek ("Fauziseptians"); peran konsisten.
- **Acceptance Criteria:**
  - Given scene Footer tampil, When dilihat, Then tampil wordmark besar + minimal 1 tautan kontak fungsional.
  - Given tautan sosial diklik, When dibuka, Then mengarah ke URL pada `credential-data.json`.

### US-014 — Sound effect opsional (default MATI)
- **Story:** Sebagai pengguna, saya ingin efek suara sebagai enhancement opsional yang mati secara default, agar saya tidak terganggu.
- **Prioritas:** Could.
- **Business Rules:**
  - BR-043: Audio **mati** secara default; tidak ada suara pada muat awal atau transisi scene sampai pengguna mengaktifkan.
  - BR-044: Ada kontrol on/off yang jelas; preferensi tersimpan antar sesi [ASUMSI: localStorage].
  - BR-045: Aset audio yang tersedia saat ini hanya `public/sounds/notify.mp3`; variasi suara lain = TODO bila dibutuhkan.
  - BR-046: Sound bersifat hiasan — semua informasi & aksi konversi tetap berfungsi tanpa suara.
- **Acceptance Criteria:**
  - Given sesi baru (belum pernah aktifkan), When pengguna berinteraksi/transisi scene, Then tidak ada audio yang diputar.
  - Given pengguna mengaktifkan toggle, When transisi scene terjadi, Then audio diputar; When toggle dimatikan, Then audio berhenti/tidak diputar lagi.
  - Given `prefers-reduced-motion: reduce` atau flat mode, When halaman dipakai, Then suara tetap default mati dan tidak auto-on.

### US-015 — Navigasi & URL lama tetap valid
- **Story:** Sebagai pemilik, saya ingin tautan/anchor lama tidak rusak, agar SEO & referensi eksternal tetap berfungsi.
- **Prioritas:** Should. **Bukti risiko:** `sitemap.ts` L12-L40 memakai hash (`#social`, `#profile`, `#project`, `#skill`, `#certification`); `Navbar.tsx` L11-L18 memakai 6 anchor yang sama.
- **Business Rules:**
  - BR-047: Anchor lama (`#profile`, `#social`, `#experience`, `#project`, `#skill`, `#certification`) harus tetap dapat dituju (di flat mode maupun memetakan ke scene terkait di deck).
  - BR-048: `sitemap.ts` diperbarui bila struktur scene berubah; jangan biarkan sitemap menunjuk hash yang tidak ada.
- **Acceptance Criteria:**
  - Given URL `fauziseptians.com/#project`, When dibuka (flat mode), Then halaman menggulir/berpindah ke bagian karya.
  - Given struktur scene baru, When dicek, Then setiap hash di `sitemap.ts` punya target yang benar-benar ada.

### US-016 — SSR-first & SEO terjaga
- **Story:** Sebagai pemilik, saya ingin konten utama tetap terindeks mesin pencari, agar portofolio tetap ditemukan.
- **Prioritas:** Must.
- **Business Rules:**
  - BR-049: Konten scene utama (nama, bio, proyek, sertifikasi, kontak) ada di HTML server, bukan hanya setelah hidrasi.
  - BR-050: Metadata dari `meta.ts` tetap dipakai; **perbaiki typo judul** `meta.ts` L4 "Sotware Developer" → "Software Developer".
  - BR-051: `sitemap.ts` & `robot.ts` tetap berfungsi.
- **Acceptance Criteria:**
  - Given JavaScript dimatikan, When halaman dimuat, Then nama, bio, daftar proyek, sertifikasi, kontak terlihat di DOM.
  - Given `<title>` halaman, When diperiksa, Then tidak mengandung salah eja "Sotware".
  - Given crawler, When membaca, Then `sitemap.xml` & `robots.txt` dapat diakses dan valid.

### US-017 — Pelestarian fitur lama (keputusan scope)
- **Story:** Sebagai pemilik, saya ingin tidak kehilangan nilai dari fitur lama (light mode, blog/video, pagination, download CV) tanpa disadari.
- **Prioritas:** Must (keputusan eksplisit sebelum coding).
- **Business Rules:** lihat §7 Rekomendasi Risiko.

---

## 4. Konten yang BELUM Ada — TODO_CONTENT (bukti berkas)

> Berkas di `src/data/` **hanya 8**: `blog-data.json`, `certificates-data.json`, `credential-data.json`, `experience-data.ts`, `hireme-data.ts`, `meta.ts`, `portofolio-data.json`, `skill-data.ts` (diverifikasi via listing folder). Tidak ada berkas bio/about, awards, testimoni, process, atau form.

| # | Konten yang dibutuhkan | Status | Bukti | Aksi |
|---|------------------------|--------|-------|------|
| F-01 | **Persentase/level skill** | BELUM ADA | `skill-data.ts` L37-L42: tipe hanya `title`, `description`, `Icon`, `img` — tidak ada `level`/`percentage` | **TODO_CONTENT**: isi level per skill, atau ganti kualitatif, atau sembunyikan skill bar (BR-022/023) |
| F-02 | **Testimoni klien** | BELUM ADA | Tidak ada berkas testimoni di `src/data` (8 berkas terverifikasi) | **TODO_CONTENT** + butuh izin publikasi; sampai ada → scene Won't (BR-033/034) |
| F-03 | **Daftar awards/penghargaan** | BELUM ADA | `certificates-data.json` hanya 7 sertifikasi HackerRank (L3-L50); tidak ada berkas awards | **TODO_CONTENT**: bila tidak ada, jangan render (BR-029) |
| F-04 | **Tahun + peran/kontribusi tiap proyek** | BELUM ADA | `portofolio-data.json` L4-L9 field: `title`,`description`,`category`,`tag`,`image`,`url` — tanpa `year`/`role` | **TODO_CONTENT**: tambah tahun & peran/kontribusi per proyek |
| F-05 | **Jenis inquiry + budget di Contact form** | BELUM ADA | Tidak ada komponen form; hanya `mailto:` di `PromotionTemplates.tsx` L87-L92 | **TODO_CONTENT**: definisikan opsi jenis & (opsional) rentang budget |
| F-16 | **Paragraf bio lengkap** | SEBAGIAN | `Profile.tsx` L23-L28 hanya 1 paragraf pendek; tidak ada berkas data bio | **TODO_CONTENT**: bio 1–3 paragraf (final) |
| F-17 | **Copy Process 01–04** | BELUM ADA | Tidak ada berkas data proses di `src/data` | **TODO_CONTENT**: 4 langkah; bila kosong → drop scene |
| F-18 | **Klien/logo** | BELUM ADA | Proyek menyebut "ND Merbau", "Prestasi Property", "Travelies" sebagai **nama proyek** (`portofolio-data.json` L22,L32,L52), bukan daftar klien/logo terverifikasi | **TODO_CONTENT**: butuh izin logo/atribusi bila akan dipakai |
| F-19 | **Aset gambar proyek unik** | SEBAGIAN | `portofolio-data.json` memakai `nextjs.webp` berulang (L6, L26, L36) | **TODO_CONTENT**: gambar per proyek asli |
| F-20 | **Variasi aset sound** | SEBAGIAN | Hanya `public/sounds/notify.mp3` (1 berkas) | **TODO_CONTENT** bila butuh suara berbeda per aksi |

**Aturan konten mutlak:** ketika data tidak ada, **jangan mengarang** — tandai `TODO_CONTENT` dan gunakan fallback aman (sembunyikan/render netral). Terutama untuk nama klien, penghargaan, dan testimoni.

---

## 5. Pengguna Target & Metrik Sukses

- **Persona Primer — "Rekruter Cepat":** hiring manager HR/tech di bank/industri digital; melihat dari LinkedIn/CV; punya <60 detik. Butuh: peran, level, stack, karya berdampak, lalu kontak/CV.
- **Persona Sekunder — "Klien Freelance":** pemilik bisnis (mis. butuh landing page). Butuh: jenis jasa, cara kerja, kontak cepat.
- **Persona Tersier — "Sesama Dev/Jaringan":** menilai kualitas via GitHub/proyek.
- **North Star Metric:** *Aksi Konversi per 100 sesi* = `(submit Contact + klik Download CV + klik Email Me) / sesi`. Target awal **[ASUMSI] ≥3% dalam 30 hari** (belum ada baseline; lihat Q-01 — perlu tooling analitik).
- **Metrik pendukung:**
  - CTR ke GitHub/LinkedIn dari scene Featured Work.
  - Bounce rate halaman deck [target [ASUMSI] <55%].
  - Deep-scroll/penetrasi scene: % sesi yang mencapai Contact (deck) — untuk menguji apakah deck membantu atau menghambat.
  - Lighthouse (Perf/A11y/Best Practices/SEO) minimal ≥90 [ASUMSI ambang; konfirmasi].

---

## 6. Scope MVP vs Out of Scope

**MVP (rilis revamp ini):**
1. Hero (Must)
2. About + bio (Must) — skill bar mengikuti ketersediaan data (Should)
3. Featured Work 2x2 (Must)
4. Contact (Must) + Download CV & Email CTA
5. Footer wordmark (Must)
6. Deck behavior + nav + counter + stagger (Must/Should)
7. Flat fallback <820px / reduced-motion / no-JS (Must)
8. SSR-first & SEO preservasi (Must)
9. Stack marquee (Should)
10. Certifications subset (Should)
11. Pelestarian fitur lama sesuai keputusan §7 (Must sebagai keputusan, bukan fitur)

**Out of Scope (rilis ini):**
- Scene Testimonial (Won't).
- Scene Awards (tidak ada data) — ditunda sampai konten ada.
- Scene Process (Could; tertahan copy) — opsional masuk bila copy siap sebelum cut-off.
- Galeri visual penuh (Could).
- Sound effect sebagai fitur utama (Could; default mati).
- Penyimpanan data form baru (backend/CRM) kecuali tujuan ditetapkan (Q-10).
- Perubahan skema data inti di luar field `TODO_CONTENT` yang ditambahkan.

---

## 7. Risiko Bisnis dari Menghilangkan Fitur Lama + Rekomendasi

| Fitur lama | Bukti | Risiko bisnis bila dihapus | Rekomendasi |
|------------|-------|-----------------------------|-------------|
| **Light mode** | `layout.tsx` L26-L31 (`enableSystem`, `defaultTheme="dark"`); toggle di `Navbar.tsx` L104-L106 & L126 | Pengguna dgn preferensi tema terang kehilangan kontrol; potensi isu aksesibilitas & persepsi "template kaku". | Pertahankan dark sebagai default editorial, tetapi **jangan matikan** mekanisme tema (atau sediakan `prefers-color-scheme` + toggle minimal). Keputusan ada di uiux-engineer; PO menandai ini **Must sebagai keputusan** agar tidak hilang diam-diam. |
| **Blog / video** | `blog-data.json` (5 video YouTube); `BlogTemplates.tsx`; `sitemap.ts` tidak mencantumkan `#blog` | Konten hilang dari homepage → kehilangan sinyal keahlian & kata kunci; potensi penurunan SEO. | Jika tak masuk 9 scene, **pindahkan ke halaman terpisah** atau minimal pertahankan di flat mode + tautan dari footer/nav. |
| **Pagination sertifikasi** | `PaginatedCertificationList.tsx`; `Pagination.tsx` default `size = 3` (L51) | Deck 1 viewport tidak bisa menampilkan 7 sertifikasi; pengguna kehilangan akses ke sebagian kredensial. | Tampilkan subset di deck + pintu "lihat semua" (BR-030); pastikan daftar penuh tetap ada di flat mode/route. |
| **Tombol Download CV** | `PromotionTemplates.tsx` L76-L85; aset `public/files/cv_new.pdf` (191.640 byte) | **Ini kanal konversi utama.** Menghapusnya langsung menurunkan metrik north star. | Pertahankan & perbesar (hero + contact + footer); lacak klik (butuh analitik, Q-01). |
| **Navbar 6 anchor** | `Navbar.tsx` L11-L18; `sitemap.ts` L12-L40 | Hash lama rusak → tautan eksternal/referensi mati; sitemap menunjuk target hilang. | Petakan anchor lama ke scene (BR-047) & sinkronkan sitemap (BR-048). |
| **Judul SEO salah eja** | `meta.ts` L4 "Sotware Developer" | Brand/SEO menurun; kesan tidak profesional saat tampil di hasil pencarian. | Perbaiki typo (BR-050). |

---

## 8. Pertanyaan Terbuka (Butuh Keputusan Pemilik)

- **Q-01 (blokir metrik):** Boleh menambah tooling analitik (mis. Vercel Analytics/GA) untuk mengukur konversi? Tanpa itu metrik sukses tidak terukur (tidak ada analitik di `package.json`).
- **Q-02:** Apakah ada testimoni nyata (kutipan + nama + jabatan) & izin publikasi? Jika tidak, scene Testimonial tetap Won't.
- **Q-03:** Apakah benar ada penghargaan/awards? Jika tidak, scene Awards dihapus permanen; jika ada, mohon datanya.
- **Q-04:** Untuk skill bar — boleh persentase self-assessed, atau pakai kualitatif (Advanced/Intermediate/Basic), atau skill bar disembunyikan?
- **Q-05:** Scene Process 01–04 ditujukan untuk rekruter atau klien freelance? (menentukan copy & CTA)
- **Q-06:** Siapa audiens **primer** — full-time (rekruiter) atau freelance (klien)? (menentukan urutan scene & CTA utama)
- **Q-07:** Bahasa konten tetap Inggris (seperti bio & proyek saat ini) atau bilingual ID/EN?
- **Q-08:** Light mode dipertahankan, dipaksakan dark-only, atau dihapus? (risiko §7)
- **Q-09:** Blog/video (5 video YouTube) dipertahankan sebagai route terpisah, masuk flat mode, atau dihapus?
- **Q-10:** Contact form dikirim ke mana (email/Firestore/layanan lain)? Ada target SLA respons (mis. <48 jam)?
- **Q-11:** Berapa jumlah scene final yang dirilis? Counter mengikuti jumlah ini (BR-011), jadi "01/09" bisa berubah bila Testimonial/awards/process keluar.
- **Q-12:** Ambang performa (Lighthouse) & browser/device minimum yang dijanjikan?

---

## 9. Definition of Done (revamp)

- [ ] Semua scene Must tayang di deck **dan** flat mode dengan konten Fauzi (bukan konten template).
- [ ] Deck: viewport tidak scroll; swipe/tukar scene; nav antar-scene; counter `NN/NN` akurat.
- [ ] Flat fallback terbukti di <820px, `prefers-reduced-motion: reduce`, dan JS mati.
- [ ] Sound default MATI + toggle; preferensi tersimpan.
- [ ] SSR-first: konten utama ada tanpa JS; `sitemap.ts`/`robot.ts` valid; typo `meta.ts` diperbaiki.
- [ ] Nol konten dikarang; semua celah diberi `TODO_CONTENT`.
- [ ] Keputusan fitur lama (§7) dieksekusi & tercatat.
- [ ] ⚠️ Catatan proses: `.husky/pre-push` = `lint + build` dan `Dockerfile` (node:20-alpine, tanpa `standalone`) → build **wajib** hijau sebelum push (dijalankan orkestrator, bukan PO).

---

## 10. Handoff

### 10.1 Ke `uiux-engineer`
```
Dari   : product-owner
Ke     : uiux-engineer
Tujuan : Merancang pengalaman "dark editorial deck" satu viewport untuk 9 scene, dgn aksen LIGHT BLUE
         (#6CC3FF primer, bg #0B0D10) — inilah yang diminta; bukan skema warna template merah-oranye.
Konteks: Konten = milik Fauzi (bukan template). Nama/peran/karya berasal dari src/data & Profile.tsx.
Input  : Prioritas MoSCoW (§2), user story + AC (§3), daftar TODO_CONTENT (§4), keputusan fitur lama (§7).
Batasan:
  - Jangan mengubah makna konten Fauzi; jangan isi placeholder dengan data karangan.
  - Harus menyediakan desain FLAT untuk <820px / prefers-reduced-motion / no-JS (bukan hanya deck).
  - Sound default MATI.
  - Batas/micro-interaction deck: stagger <= ~1.2s, transisi scene <= 600ms (angka [ASUMSI], mohon validasi).
Output yang diharapkan: spek visual per scene (state deck vs flat), sistem spacing/tipografi "editorial",
  spesifikasi stagger & easing, desain counter/nav scene, desain Contact form (state valid/error/sukses),
  desain toggle sound — semua dgn aksesibilitas (kontras, fokus, reduced-motion).
```

### 10.2 Ke `technical-writer-engineer`
```
Dari   : product-owner
Ke     : technical-writer-engineer
Tujuan : Menerjemahkan requirement ini menjadi keputusan teknis & rencana implementasi (stack, arsitektur,
         skema data, strategi SSR/flat-fallback, Web Audio toggle, navigasi scene).
Konteks: Struktur saat ini: route tunggal "/" (src/app/page.tsx -> src/pages/HomePage.tsx) dgn 11 blok datar
         (HomePage.tsx L18-L56) dan animasi reveal-only (AnimatedSection.tsx L17 `once:true`). Build = Dockerfile
         node:20-alpine tanpa standalone; .husky/pre-push = lint+build.
Input  : user story + AC (§3), business rules (BR-001..BR-051), TODO_CONTENT (§4), risiko (§7), pertanyaan terbuka (§8).
Batasan:
  - Deck HARUS punya flat fallback utuh utk <820px / reduced-motion / no-JS, dan SSR-first (konten di HTML).
  - Jangan mengarang data; sediakan mekanisme baca dari src/data + penanda TODO_CONTENT.
  - Anchor lama (#profile,#social,#experience,#project,#skill,#certification) tetap harus valid (BR-047).
Output yang diharapkan: rencana teknis + daftar berkas yang disentuh, strategi struktur data utk field baru
  (tahun/peran/level/bio/process jika disetujui), dan bukti build hijau (dijalankan orkestrator).
```

---

## Lampiran A — Peta Scene Target → Sumber Lama

| Scene target | Sumber lama (bukti) | Status konten |
|--------------|---------------------|---------------|
| Hero | `ProfileTemplates.tsx` + `Profile.tsx` (L10-L28) | Ada; bio pendek |
| Stack + gallery | `SkillTemplates.tsx` (L22-L31 marquee), `skill-data.ts` | Stack ada; gallery terbatas |
| About + bio + skill bar | `Profile.tsx` L23-L28; `skill-data.ts` L37-L42 | Bio parsial; skill bar TIDAK ada data |
| Featured work | `PortofolioTemplates.tsx`, `AnimatedPortofolioList.tsx`, `portofolio-data.json` | Ada; kurang tahun/peran |
| Process 01–04 | — (tidak ada) | TIDAK ada |
| Certifications/awards | `CertificationTemplates.tsx`, `certificates-data.json` | Sertifikasi ada; awards TIDAK ada |
| Testimonial | — (tidak ada) | TIDAK ada |
| Contact | `PromotionTemplates.tsx` (mailto + CV, L76-L92) | Form TIDAK ada |
| Footer | `FooterTemplates.tsx` | Ada |

## Lampiran B — Fitur lama yang tidak dipetakan ke scene target
`HireMeTemplates.tsx` (`hireme-data.ts`), `ExperienceTemplates.tsx` (`experience-data.ts`), `SocialMediaTemplates.tsx` (`credential-data.json`), `SpacerTextTemplate.tsx`, `BlogTemplates.tsx` (`blog-data.json`), `Navbar.tsx`, `ThemeProvider`/`ThemeToggle`. → Keputusan preservasi di §7 & Q-06/Q-08/Q-09.
