# Revamp Portofolio — Laporan Verifikasi Orkestrator

Dokumen ini melengkapi tiga dokumen analisa peran (Product Owner, UI/UX, Teknis) dan
mencatat **apa yang benar-benar terverifikasi** setelah implementasi, apa yang belum,
dan keputusan yang menunggu user.

Berkas analisa peran:
- `docs/analysis/revamp-requirements.md` (Product Owner, 20 temuan)
- `docs/analysis/revamp-design-spec.md` (UI/UX, 18 temuan, 9 scene)
- `docs/analysis/revamp-technical-design.md` (Teknis, 32 temuan)

---

## 1. Temuan yang SAYA uji ulang di sumber (bukan klaim anak-agent)

| Klaim | Status | Bukti (dijalankan orkestrator) |
| :-- | :-- | :-- |
| `robots` salah nama → `/robots.txt` 404 | **BENAR** | `.next/app-path-routes-manifest.json` pra-revamp tidak punya entri robots; `ls src/app` hanya `robot.ts` |
| Pre-render menyembunyikan konten (`opacity:0`) | **BENAR** | 41 × `opacity:0` di `.next/server/app/index.html` pra-revamp (via AnimatedSection + AnimatedHireMeList + ExperienceCard) |
| `og:image` menunjuk berkas yang tidak ada | **BENAR** | `public/` pra-revamp tidak punya `og-image.jpg` padahal dipakai `src/data/meta.ts:33` |
| 38 berkas `'use client'` | **BENAR** | `grep -rl "use client" src \| wc -l` = 38 |
| Route tak sengaja `/HomePage` (Pages Router) | **BENAR** | keluaran `next build` pra-revamp: `Route (pages) ─ ○ /HomePage` |
| `--ring` tidak terdefinisi padahal dipakai `button.tsx` | **BENAR** | `globals.css` pra-revamp tanpa `--ring`/`@theme` warna; `src/components/ui/button.tsx:8` memakai `ring-ring`, `bg-primary`, `bg-background` dll. (token-token itu tidak pernah ada → komponen shadcn lama praktis tanpa gaya) |
| Skill bar butuh data yang tidak ada | **BENAR** | `src/data/skill-data.ts:37-42` hanya `title/description/Icon/img` — tidak ada persentase |
| Tidak ada testimoni & awards | **BENAR** | tidak ada berkas data testimoni/awards di `src/data/` |
| `zod` terpasang tapi tak dipakai | **BENAR** | `package.json` punya zod, `grep "from 'zod'"` pra-revamp kosong |

Koreksi terhadap draft anak-agent (klaim yang saya perlukan berbeda setelah diukur):
blind spot penting pada **guard overflow** dan **containing block** ditemukan saat uji browser, bukan dari dokumen.

## 2. Yang sudah diimplementasikan (terverifikasi)

Verifikasi yang dipakai: `npm run lint` (exit 0), `npm run build` (exit 0, Next 16.2.3),
HTML yang benar-benar disajikan `curl` dari `next start`, dan probe DOM/geometri di
browser Chromium (via CDP).

1. **Token & fondasi visual** — `src/app/globals.css` sekarang berisi seluruh token user
   (`--color-bg #0B0D10`, `--accent-400 #6CC3FF`, dst) dan memetakannya lewat `@theme inline`
   (Tailwind v4, tanpa `tailwind.config`). Font diganti: **Anton** (display) + **Inter** (body)
   via `next/font`. Gradient rainbow/hex ad-hoc dihapus dari jalur render.
2. **Aksen tunggal light blue** — terverifikasi dari CSS yang disajikan: `--accent-400:#6cc3ff`.
   Rasio kontras dihitung dari nilai token (bukan perkiraan):
   `#6CC3FF` pada `#0B0D10` = **≈10,1:1**; `#06121C` pada `#6CC3FF` = **≈9,8:1**;
   `#9AA7B5` (muted) pada `#0B0D10` = **≈7,9:1** → lolos WCAG AA (≥4.5:1) dengan margin.
3. **Deck engine (tanpa dependensi baru)** — `src/components/deck/DeckProvider.tsx`:
   satu loop rAF menulis `--p/--q/--tin/--tout` per scene dan `--t` per elemen
   (71 elemen `data-t`) + counter `data-count`; **tanpa setState di jalur scroll**
   (state React hanya berubah saat indeks scene berganti).
   Terverifikasi di browser 1440×900: `trackHeight = 16020px = (Σdwell 10.4 + 8×0.8 + 1) × 900`
   sesuai rumus spec; `starts = [0,1350,3420,5310,7380,9630,11520,13410,14760]`;
   71/71 elemen menerima `--t`.
4. **Geometri animasi lewat CSS** — `src/app/deck.css`: reveal dari tepi bawah
   (`clip-path: inset(calc((1 - var(--tin))*100%) 0 0 0)`), garis aksen 2px + glow di
   muka reveal, veil gelap saat scene tertutup, parallax konten, stagger `--t`.
5. **Flat fallback** — markup server tidak pernah menyembunyikan konten (terverifikasi:
   `visibility:hidden` = 0 di HTML awal; satu-satunya `opacity:0.x` berasal dari ikon
   sound toggle). `js-deck` hanya dipasang script inline pra-paint pada ≥820px dan bukan
   reduced-motion. Diuji: viewport 764px → flat (konten penuh, `min-height:100svh` per scene).
6. **Guard overflow (sesuai spec)** — kalau isi sebuah scene > viewport, deck dimatikan dan
   halaman jatuh ke flat. Setelah perbaikan layout, deck **tetap aktif** di 1280×800,
   1440×900, dan 1920×1080 (probe: `fills` semua scene ≤ vh).
7. **SSR-first + SEO** — semua 9 scene ada di HTML awal: `id="hero|about|stack|work|process|credentials|reviews|contact|footer"`,
   `data-deck-scene` ×9, `rel="canonical"`, JSON-LD (`application/ld+json`),
   `robots.txt` (200, benar), `/opengraph-image` (200, image/png 48KB), `sitemap.xml` 9 entri
   yang sinkron dengan scene. ISR: `revalidate = 3600` (terlihat di keluaran build).
   Halaman `/HomePage` (route liar) hilang setelah `src/pages/` dihapus.
8. **Form kontak** — `src/app/actions/contact.ts` (server action + zod + honeypot +
   rate limit in-memory) dan `src/components/scenes/ContactForm.tsx` (label terlihat,
   error per kolom, penutup status sukses/gagal).
9. **Sound** — `src/lib/sound/engine.ts` + `sound-map.ts` + `SoundProvider`/`SoundToggle`:
   sintesis Web Audio, **default mati**, AudioContext hanya setelah gesture, suspend saat
   tab disembunyikan, rate limit 400ms/6 tick per scene, hook bertanda `// SFX:`.

## 3. Bug yang ditemukan dan diperbaiki saat verifikasi (temuan orkestrator)

| # | Gejala | Akar masalah | Perbaikan |
| :-- | :-- | :-- | :-- |
| 1 | Hero tampil kosong di y=0 | `--q` scene 0 di y=0 hanya ≈0.41 (formula mentah) → elemen stagger tertahan di opacity rendah | `--q = 1` tetap untuk scene 0; entrance hero dijalankan preloader berbasis waktu |
| 2 | Seluruh konten scene tak terlihat (tinggi 0) | `<main className="relative">` jadi containing block untuk scene `position:absolute`; main hanya berisi anak absolute → tinggi 0 → scene 0px | `main` tanpa `relative` → containing block = `.deck-pin` (sticky, 100svh) |
| 3 | Guard overflow tidak menangkap overflow nyata | diukur hanya pada `.deck-content` (height:100%), overflow terjadi di anaknya | ukur `max(scrollHeight content, scrollHeight anak pertama)` |
| 4 | Guard mematikan deck padahal font belum termuat | pengukuran di layout pertama memakai font fallback (teks terukur lebih tinggi) | guard hanya dijalankan setelah `document.fonts.ready` |
| 5 | Beberapa scene > viewport pada layar 900px (work 1322px, about 1056px) | padding/ukuran gambar/heading terlalu besar | ritme vertikal dirapikan di 6 scene; setelah itu deck aktif di 1280×800–1920×1080 |
| 6 | Progres scroll tertinggal jauh pada mesin lambat | lerp per-frame (0.12) tidak konvergen pada frame rate rendah | lerp berbasis delta waktu (`1 - 0.88^(dt/16.7)`) |
| 7 | rAF jalan terus walau halaman diam | loop tanpa kondisi berhenti | loop berhenti saat `settles && !midTransition`, dinyalakan lagi oleh scroll event |
| 8 | 9 scene mendapat `will-change` permanen | CSS statis | `will-change` hanya di scene yang sedang bertransisi |

## 4. Belum dikerjakan / belum terverifikasi (jujur)

- **Verifikasi visual piksel** diblokir lingkungan uji: browser di VM ini (tanpa akselerasi
  GPU) sering tidak menyelesaikan frame dalam batas waktu CDP 5 detik, sehingga screenshot
  yang diambil bisa menampilkan state lama. Bukti yang saya andalkan untuk UI adalah
  DOM/geometri (`getBoundingClientRect`, computed style, atribut state), bukan pixel.
  **Perlu mata user di browser biasa** untuk menilai estetika akhir.
- **Snap assist** dan **deep link `#scene`** belum diuji lewat interaksi nyata (hanya kode
  yang ada). Uji scroll yang berhasil hanya menunjukkan pergantian state scene.
- **Sound** belum diuji dengan pengeras suara (tidak ada audio di lingkungan uji);
  yang terverifikasi hanyalah default mati + tidak ada AudioContext sebelum gesture.
- **Kontak form belum terkirim ke mana pun**: `CONTACT_WEBHOOK_URL` belum di-set, jadi
  action mengembalikan status error yang jujur + tautan `mailto`. Perlu keputusan user.
- **Reveal kata-per-kata pada kutipan** dan **custom cursor** (extras spec) tidak dibuat.
- **Blog/video (5 video YouTube)**, Why-Hire-Me, SocialMedia, pagination sertifikasi, dan
  light mode: komponen lamanya **masih ada di disk** tapi tidak lagi dirender. Keputusan
  user diperlukan (pindah route terpisah / serap ke scene / hapus).
- **Aset**: potret masih memakai satu berkas eksternal (`images-porto.webp`) untuk hero,
  about, reviews, dan footer; tiga gambar proyek memakai berkas yang sama (`nextjs.webp`).
  Foto resolusi tinggi & gambar proyek unik belum ada.
- **Dependensi baru**: tidak ada (jalur rAF+CSS variable dipilih, sesuai rekomendasi
  dokumen teknis). GSAP/Lenis **tidak** diinstal.
- **Docker/k8s**: `output: 'standalone'` tidak diaktifkan (Dockerfile tetap `npm start`
  + k8s targetPort 3000). `.dockerignore` belum ditambahkan.

## 5. TODO_CONTENT yang terlihat di UI

- `src/data/testimonial-data.ts` — scene Reviews menampilkan badge "TODO_CONTENT — belum ada
  testimoni nyata" sampai data asli diisi (`todo: false`).
- Bio & copy Process di `src/data/about-data.ts` **diturunkan dari data repo**
  (`experience-data.ts`, `hireme-data.ts`, `skill-data.ts`) dan boleh disunting bebas.
  Bar skill memakai **jumlah tool per kategori** (bukan penilaian diri).
- Band budget di form kontak bersifat generik (ditandai komentar TODO di ContactForm).

## 6. Keputusan yang saya ambil sebagai orkestrator (bisa dibalik)

1. **Dark-only** untuk halaman baru; `ThemeProvider`/light mode dilepas dari jalur render
   (toggle tema tidak lagi tampil di header baru). next-themes masih terpasang.
2. **React Query & Firebase dilepas dari jalur render root** (ADR-002 dokumen teknis):
   `LayoutProvider` tidak lagi membungkus halaman; berkas provider lama tetap ada.
3. **`src/pages/HomePage.tsx` dihapus** — itu menyebabkannya route `/HomePage` ganda.
   Komposisi lamanya tidak hilang sebagai data; kontennya dipindah ke 9 scene baru.
4. **`src/app/gradient.css` dan `slide.css` dihapus** (gradient rainbow, tidak lagi dipakai).
5. **Kursor custom, word-by-word quote, dan blog/video dikeluarkan dari rilis ini.**

## 7. Pertanyaan terbuka untuk user

1. Testimoni nyata (kutipan + nama + jabatan + izin publikasi) — kirim ke `testimonial-data.ts`?
2. Awards: ada data resmi? Kalau tidak, scene Recognition tetap sertifikasi saja.
3. Kontak form dikirim ke mana (email/webhook/Firestore)? Bila set `CONTACT_WEBHOOK_URL`,
   action langsung meneruskan pesan.
4. Light mode: dipertahankan, dipaksa dark, atau dihapus permanen?
5. Blog/video, Why-Hire-Me, SocialMedia, pagination sertifikasi: pindah route, serap ke scene,
   atau hapus?
6. Foto potret resolusi tinggi dan gambar proyek unik (minimal 4) untuk menggantikan aset berulang?
7. Bahasa konten: tetap Inggris (seperti sekarang) atau ID/EN bilingual?
