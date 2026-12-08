# Kanban Management System — Panduan Pengaturan File & Arsitektur Frontend

Dokumen ini menjelaskan secara lengkap pengaturan konfigurasi proyek, arsitektur folder, tanggung jawab setiap file di `frontend/`, sistem desain terkunci (`Gemini.md`), alur autentikasi/API, serta standar modularitas kode yang berlaku.

---

## 1. Ringkasan Tech Stack

- **Framework:** Next.js `15.x` (App Router, React `19.x`)
- **Bahasa:** TypeScript (`strict: true`, path alias `@/*` mengarah ke `./src/*`)
- **Styling & UI:** Tailwind CSS `3.4.x`, `tailwindcss-animate`, `class-variance-authority`, `clsx`, `tailwind-merge`, dan ikon `lucide-react`
- **State Management:** Zustand `5.x` (`auth-store`, `kanban-store`, `toast-store`)
- **Form & Validasi:** React Hook Form + Zod (`@hookform/resolvers`)

---

## 2. Pengaturan File Konfigurasi Root (`frontend/`)

| File | Fungsi & Pengaturan Utama |
|---|---|
| `package.json` | Menyimpan metadata aplikasi (`kanban-frontend`), dependency runtime/dev, dan skrip `dev`, `build`, `start`, serta `lint`. |
| `.npmrc` | Mengaktifkan `legacy-peer-deps=true` agar resolusi dependency berjalan konsisten pada lingkungan React 19. |
| `tsconfig.json` | Konfigurasi compiler TypeScript dengan `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`, dan mapping path `@/*` ke `./src/*`. |
| `next.config.mjs` | Mengatur URL rewrite `/api/:path*` menuju `${backendUrl}/api/:path*`. Urutan prioritas target backend: `BACKEND_URL` → `NEXT_PUBLIC_API_URL` → fallback `http://localhost:3000`. |
| `.env.example` | Template environment variable (`NEXT_PUBLIC_API_URL` dan `BACKEND_URL`). Salin menjadi `.env.local` untuk konfigurasi lokal. |
| `.env.local` | Konfigurasi environment lokal (diabaikan oleh `.gitignore`, **jangan pernah di-commit**). |
| `tailwind.config.ts` | Mendefinisikan breakpoint custom `nav: "850px"`, font `sans` dan `heading`, token warna terkunci (`palette.brown`, `palette.sage`, `palette.olive`, `palette.cream`), serta pemetaan CSS variables semantic. |
| `postcss.config.mjs` | Plugin pipeline CSS (`tailwindcss` dan `autoprefixer`). |
| `.eslintrc.json` | Memakai preset `next/core-web-vitals` untuk pemeriksaan aturan React, hooks, dan Next.js. |
| `components.json` | Konfigurasi komponen bergaya shadcn/ui (`rsc: true`, `tsx: true`, `iconLibrary: "lucide"`, serta alias `@/components`, `@/lib`, `@/hooks`). |
| `Gemini.md` | Aturan permanen sistem desain (*Locked Design System*) untuk menjaga konsistensi warna, tipografi, dan larangan halaman showcase `/theme`. |
| `revisibe.md` | Catatan rencana revisi backend yang dijadikan referensi integrasi tim backend. |

---

## 3. Pengaturan Sistem Desain & Tema (`Gemini.md`)

Seluruh tampilan aplikasi dikunci di level konfigurasi tanpa halaman showcase `/theme` di UI:

1. **Font Global (`src/app/layout.tsx`):** Memuat `Plus_Jakarta_Sans` (`--font-sans`) dan `Oswald` (`--font-heading`) via `next/font/google`, lalu menerapkannya ke elemen `<html>`.
2. **Variabel CSS (`src/app/globals.css`):** Mendefinisikan nilai HSL semantic (`--background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--ring`, `--radius`) serta styling dasar `body` dan heading `h1–h6`.
3. **Utility Tailwind (`tailwind.config.ts`):** Mengekspos class warna `palette-*` dan variable semantic agar semua komponen memakai token yang sama.
4. **Konstanta Referensi (`src/lib/theme.ts`):** Menyimpan objek `THEME_PALETTE` dan `THEME_FONTS` sebagai referensi terstruktur di TypeScript.

| Token Warna | Hex | Penggunaan Utama |
|---|---|---|
| `palette-brown` | `#6E3511` | Teks utama, seluruh heading (`h1–h6`), dark contrast border |
| `palette-sage` | `#91AC67` | Elemen sekunder, header kolom *Done*, badge Marketing, hover state |
| `palette-olive` | `#597928` | Tombol aksi utama (*Primary CTA*), ring fokus aktif, badge IT |
| `palette-cream` | `#FCECD8` | Latar belakang aplikasi, permukaan kanvas, teks kontras di atas Olive |

---

## 4. Pengaturan Routing, Autentikasi & Koneksi API

### A. Alur Autentikasi & Layout
1. **`src/app/providers.tsx`** membungkus seluruh aplikasi pada `RootLayout`, memanggil `useAuthStore.loadMe()` satu kali saat mounting, dan merender `<ToastContainer />` secara global.
2. **`src/app/page.tsx`** memeriksa state `isCheckingSession`: mengarahkan ke `/dashboard` bila `isAuthenticated === true`, atau ke `/login` bila belum login.
3. **Route Publik:**
   - `/login` (`src/app/(auth)/login/page.tsx`) — formulir login tervalidasi Zod.
   - `/register-invite` (`src/app/register-invite/page.tsx`) — registrasi berbasis token undangan (`?token=...`) yang dibungkus `<Suspense>`.
4. **Route Terproteksi (`src/app/(protected)/layout.tsx`):**
   - Menjadi *auth guard* tunggal untuk `/dashboard`, `/calendar`, `/discussions`, dan `/members`.
   - Menampilkan `<PageSessionSkeleton />` selama `isCheckingSession` berjalan, mengalihkan otomatis ke `/login` jika sesi tidak valid, dan menempelkan `<AppFooter />` di bagian bawah halaman.

### B. Komunikasi API (`src/lib/api-client.ts` & `next.config.mjs`)
- `apiFetch<T>()` mengirim seluruh request dengan `credentials: "include"` agar **HttpOnly cookie session** selalu ikut terkirim ke backend.
- Jika `NEXT_PUBLIC_API_URL` kosong pada client browser, path `/api/...` tetap diteruskan melalui rewrite Next.js (`next.config.mjs`) ke `BACKEND_URL`, sehingga terhindar dari masalah CORS cross-origin cookie.
- Helper `extractList<T>(raw, keys)` menormalisasi respons array baik jika backend mengirim array langsung maupun membungkusnya dalam properti objek (`tasks`, `members`, `divisions`, `messages`, dll.).

---

## 5. Struktur Lengkap Folder & Fungsi File (`src/`)

```text
src/
├── app/
│   ├── layout.tsx                        # Root layout, Google Fonts, Providers
│   ├── globals.css                       # CSS variables tema & style dasar typography
│   ├── providers.tsx                     # Hidrasi session (loadMe) & ToastContainer
│   ├── page.tsx                          # Redirect otomatis (/) -> /dashboard atau /login
│   ├── icon.png                          # Ikon aplikasi
│   ├── (auth)/login/page.tsx             # Halaman masuk divisi
│   ├── register-invite/page.tsx          # Halaman aktivasi undangan (?token=...)
│   └── (protected)/
│       ├── layout.tsx                    # Auth guard terpusat + skeleton + AppFooter
│       ├── dashboard/page.tsx            # Board Kanban divisi / konsol platform_admin
│       ├── calendar/page.tsx             # Halaman kalender tenggat tugas
│       ├── discussions/page.tsx          # Ruang diskusi realtime divisi (polling)
│       └── members/page.tsx              # Direktori & manajemen anggota/undangan divisi
│
├── components/
│   ├── layout/                           # Kerangka navigasi & footer global
│   │   ├── protected-header.tsx          # Navbar desktop/mobile, badge divisi, nav links, avatar, logout
│   │   ├── page-section-header.tsx       # Header halaman terstandar (judul, deskripsi, aksi, back button)
│   │   ├── mobile-nav-drawer.tsx         # Drawer navigasi responsif layar < 850px (nav)
│   │   └── app-footer.tsx                # Footer aplikasi
│   ├── auth/                             # Komponen halaman Login & Register Invite
│   │   ├── login-demo-quickfill.tsx      # Komponen grid quick-fill akun demo (opsional untuk QA lokal)
│   │   ├── register-invite-form.tsx      # Form input registrasi member / pilih divisi (admin)
│   │   └── register-invite-status.tsx    # State card loading, token error, dan sukses registrasi
│   ├── kanban/                           # Komponen papan Kanban & kartu tugas
│   │   ├── kanban-board.tsx              # Grid 3 kolom (To Do, In Progress, Done), loading & error state
│   │   ├── kanban-column.tsx             # Kolom droppable dengan counter tugas & validasi drag-drop
│   │   ├── kanban-filter-bar.tsx         # Pencarian teks, filter prioritas/status, dan toggle Tugas Saya
│   │   ├── kanban-stats.tsx              # Ringkasan metrik progres tugas
│   │   ├── task-card.tsx                 # Kartu tugas draggable + badge prioritas + ringkasan checklist
│   │   └── task-card-actions.tsx         # Tombol transisi cepat status (Mulai / To Do / Selesai)
│   ├── task/                             # Modal CRUD & kolaborasi checklist tugas
│   │   ├── create-task-dialog.tsx        # Modal buat tugas baru + pembagian checklist awal
│   │   ├── task-collab-draft-list.tsx    # Repeater input draft subtugas & PIC kolaborator
│   │   ├── task-detail-dialog.tsx        # Modal detail/edit tugas lengkap + delete trigger
│   │   ├── task-status-switcher.tsx      # Selector 3 kolom status dengan lock Done bila checklist belum 100%
│   │   ├── task-collab-checklist-panel.tsx # Panel progres & toggle item checklist kolaborator 3 status
│   │   └── delete-task-dialog.tsx        # Modal konfirmasi penghapusan tugas
│   ├── divisions/                        # Konsol khusus role platform_admin
│   │   ├── platform-admin-view.tsx       # Orkestrator daftar divisi, modal buat divisi/admin, & link invite
│   │   ├── division-card.tsx             # Kartu ringkasan divisi + aksi kelola admin & ubah status aktif
│   │   ├── division-admins-modal.tsx     # Modal daftar admin divisi & toggle status aktif admin
│   │   ├── create-division-modal.tsx     # Modal tambah divisi baru
│   │   └── create-division-admin-modal.tsx # Modal buat akun admin divisi atau tautan undangan
│   ├── discussion/                       # Modul ruang diskusi internal divisi
│   │   ├── division-discussion-room.tsx  # Orkestrator polling pesan, tandai dibaca, kirim, quote reply, & @mention
│   │   ├── discussion-header.tsx         # Header ruang diskusi & badge divisi
│   │   ├── discussion-message-item.tsx   # Bubble pesan, edit inline, dan highlight @mention
│   │   └── discussion-input-bar.tsx      # Input pesan + autocomplete @mention anggota divisi
│   ├── calendar/                         # Tampilan kalender tenggat waktu tugas
│   │   ├── calendar-view.tsx             # State bulan aktif, navigasi, & integrasi filter tugas
│   │   ├── calendar-toolbar.tsx          # Header navigasi bulan, tombol Hari Ini, & legenda status
│   │   ├── calendar-grid.tsx             # Grid 7 hari kalender bulanan
│   │   └── calendar-task-item.tsx        # Pill tugas pada sel tanggal dengan warna status
│   ├── members/                          # Manajemen anggota divisi
│   │   ├── member-table.tsx              # Tabel daftar anggota & kontrol status/peran
│   │   └── add-member-dialog.tsx         # Modal tambah anggota langsung oleh admin divisi
│   ├── shared/                           # Utilitas komponen lintas modul
│   │   └── copy-invite-link-button.tsx   # Tombol generator & salin tautan undangan
│   └── ui/                               # Primitif UI reusable berbasis token Tailwind
│       ├── badge.tsx, brand-logo.tsx, button.tsx, card.tsx
│       └── dialog.tsx, input.tsx, label.tsx, skeleton.tsx, toast.tsx
│
├── store/                                # Global state management (Zustand)
│   ├── auth-store.ts                     # State user, isAuthenticated, isCheckingSession, login/logout/loadMe
│   ├── kanban-store.ts                   # State tasks, filter, modal dialogs, optimistic status move & checklist
│   └── toast-store.ts                    # Queue notifikasi toast global & helper toast.success/error/info
│
├── services/                             # Lapisan komunikasi HTTP API backend
│   ├── mappers/task-mapper.ts            # Normalisasi payload task & checklist backend -> frontend
│   ├── auth-api.ts                       # Login, logout, getMe
│   ├── task-api.ts                       # CRUD task & re-export taskChecklistApi
│   ├── task-checklist-api.ts             # Endpoint tambah, toggle, dan hapus item checklist tugas
│   ├── member-api.ts                     # Daftar anggota divisi, tambah/edit/toggle status anggota
│   ├── division-api.ts                   # CRUD divisi & manajemen admin divisi (platform_admin)
│   ├── invite-api.ts                     # Generate token invite, cek metadata token, & register via invite
│   └── discussion-api.ts                 # Ambil, kirim, edit, dan hapus pesan ruang diskusi
│
├── hooks/                                # Custom React hooks
│   ├── use-division-members.ts           # Fetch anggota aktif divisi + fallback user login saat modal terbuka
│   └── use-discussion-notifications.ts   # Polling background pesan baru & deteksi @mention untuk toast/badge
│
├── lib/                                  # Utilitas, skema validasi, & konfigurasi helper
│   ├── api-client.ts                     # Wrapper fetch (credentials: include) & extractList()
│   ├── calendar-utils.ts                 # Kalkulasi grid tanggal kalender bulanan & pencocokan due_date
│   ├── task-meta.ts                      # Mapping terpusat label/badge prioritas & status tugas
│   ├── theme.ts                          # Konstanta palet warna & tipografi terkunci
│   ├── utils.ts                          # Helper cn() (clsx + tailwind-merge)
│   └── validation/
│       ├── auth-schema.ts                # Skema login (email & min 6 karakter password)
│       ├── task-schema.ts                # Skema form task (title wajib, priority enum, optional meta)
│       └── member-schema.ts              # Skema tambah anggota (nama min 2, password min 12, role)
│
└── types/                                # Kontrak tipe TypeScript aplikasi
    ├── auth.ts                           # User, Role, Session, LoginInput
    ├── task.ts                           # Task, TaskStatus, TaskPriority, ChecklistItem, Filter types
    ├── member.ts                         # Member, CreateMemberInput, status types
    └── discussion.ts                     # DiscussionMessage & payload tipe pesan
```

---

## 6. Standar Pengaturan Kode & Prinsip Modularitas

Agar basis kode tetap bersih, konsisten, dan mudah dirawat saat fitur bertambah:

1. **Single Responsibility (`±120–150` baris target per file komponen/halaman):**
   - File di `src/app/**/page.tsx` hanya berfungsi sebagai penyusun layout dan penghubung state ke komponen fitur.
   - Modal, toolbar, list item, repeater form, dan status feedback dipecah ke sub-komponen di dalam `src/components/<fitur>/`.
2. **Jangan Menduplikasi Logika Bisnis atau Fetcher:**
   - Transformasi payload API backend diletakkan di `src/services/mappers/`.
   - Label/varian status & prioritas dipusatkan di `src/lib/task-meta.ts`.
   - Pengambilan daftar kolaborator aktif divisi memakai hook `useDivisionMembers`.
3. **Penambahan Fitur Baru:**
   - Tipe data → `src/types/`
   - Validasi form → `src/lib/validation/`
   - Panggilan API & mapper → `src/services/`
   - State global (jika lintas komponen/halaman) → `src/store/`
   - UI khusus fitur → `src/components/<fitur>/`

---

## 7. Cara Menjalankan, Verifikasi & Build

1. **Siapkan Environment & Dependencies**
   ```bash
   cp .env.example .env.local
   npm install
   ```
   Pastikan `NEXT_PUBLIC_API_URL` / `BACKEND_URL` di `.env.local` mengarah ke server backend yang aktif (default `http://localhost:3000`).

2. **Jalankan Mode Pengembangan**
   ```bash
   npm run dev
   ```

3. **Pemeriksaan Kode & Production Build**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```

4. **Jalankan Hasil Build Produksi**
   ```bash
   npm run start
   ```
