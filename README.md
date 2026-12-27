# 🧑‍💻 Fauzi Septians — Software Developer

Welcome to my GitHub portfolio! I’m a passionate software developer who thrives on building scalable, maintainable, and user-centric web applications. My work blends frontend finesse, backend robustness, and infrastructure orchestration — all with a strong emphasis on developer experience.

## 🌐 Website
Explore my portfolio at [fauziseptians.com](https://fauziseptians.com/) — featuring my profile, projects, skills, certifications, and social links.

---

## 🚀 Tech Stack

- **Frontend:** React, Next.js, Tailwind CSS, TypeScript, React Query  
- **Backend:** Express.js, Supabase, SQL, Docker, Nginx  
- **Tooling:** Axios, CI/CD, modular repo architecture, error boundaries, SSR/client routing

---


## 🧠 Skills & Interests

- Developer experience & reproducible workflows  
- Scalable backend queries & pagination  
- Responsive frontend layouts & sticky UX  
- Infrastructure automation & deployment orchestration  
- TypeScript type system design for UI components

---

## 📜 Certifications

Check out my certifications on [fauziseptians.com/#credentials](https://fauziseptians.com/#credentials) — covering web development, cloud, and software engineering fundamentals.

---

## 🎛️ Arsitektur Halaman (setelah revamp)

Halaman tunggal ini disusun sebagai **deck**: sembilan scene ditumpuk dalam satu
viewport sticky, dan tiap langkah scroll menukar satu scene ke scene berikutnya.

| Bagian | Berkas |
| :-- | :-- |
| Konfigurasi scene (urutan + dwell + math timeline) | `src/data/scene-data.ts` |
| Engine (rAF → CSS variable, snap, deep link, guard overflow) | `src/components/deck/DeckProvider.tsx` |
| Header / HUD (nav, dot, counter, progress, preloader) | `src/components/deck/DeckChrome.tsx` |
| Geometri animasi (clip-path reveal, veil, stagger) | `src/app/deck.css` |
| Token warna/tipografi/radius | `src/app/globals.css` (`@theme`) |
| Sembilan scene | `src/components/scenes/*.tsx` |
| Form kontak (server action + zod) | `src/app/actions/contact.ts` |

**Mode flat** (tanpa deck) otomatis dipakai saat lebar < 820px,
`prefers-reduced-motion: reduce`, memori perangkat kecil, JS mati, atau ketika isi
sebuah scene lebih tinggi dari viewport. Markup yang dirender server selalu terlihat
penuh — tidak ada konten yang disembunyikan menunggu JS.

### How to tune sounds

Efek suara adalah sintesis Web Audio (tanpa berkas audio), **default mati**, dan
hanya menyala kalau pengguna menekan tombol Sound di header.

- Resep bunyi + semua angka volume/frekuensi: `src/lib/sound/engine.ts`
- Tabel cue (nama, trigger, resep): `src/lib/sound/sound-map.ts`
- Titik pemicu di kode ditandai komentar `// SFX: <nama>, <trigger>, <alasan>`
  (`DeckProvider.tsx` untuk pergantian scene & tick stagger, `SoundToggle.tsx`,
  `SoundProvider.tsx`, `ContactForm.tsx` untuk sukses/gagal form).

### Konten yang masih TODO

- `src/data/testimonial-data.ts` — kutipan testimoni nyata (scene Reviews menandainya TODO).
- `src/app/actions/contact.ts` — set `CONTACT_WEBHOOK_URL` supaya form terkirim otomatis.
- Bio & copy proses di `src/data/about-data.ts` — boleh disunting bebas.


----

