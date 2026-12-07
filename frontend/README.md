# Plan Refactoring Kode & Struktur Folder Frontend (`README.md`)

Dokumen ini berisi rencana refactoring menyeluruh untuk menjaga setiap file **tetap ringkas, modular, dan fokus pada satu tanggung jawab** (**target maksimal ±120–150 baris per file komponen/halaman**).

---

## 1. Prinsip Refactoring & Batas Ukuran File

1. **Satu File, Satu Tanggung Jawab (*Single Responsibility*):**
   - Halaman di `src/app/**/page.tsx` hanya berperan sebagai penyusun layout dan penghubung komponen (~60–120 baris).
   - Modal, card, form, dan toolbar dipecah menjadi komponen terpisah di dalam folder `src/components/<fitur>/`.
2. **Tanpa Duplikasi Logika:**
   - Auth guard, header navbar, fetching member divisi, mapping API, serta helper status/prioritas diekstrak menjadi komponen layout, custom hook, dan utility terpusat.
3. **Kepatuhan Tema & Standar:**
   - Tetap menjaga token tema di `Gemini.md` (`Chestnut Brown`, `Forest Olive`, `Sage Olive`, `Warm Cream`) dan standar `.agents`.

---

## 2. Daftar File Besar Saat Ini yang Perlu Dipecah

| File Saat Ini | Baris | Rencana Pemecahan Komponen |
|---|---:|---|
| `src/components/divisions/platform-admin-view.tsx` | 420 | Pecah menjadi `division-card.tsx`, `division-admins-modal.tsx`, `create-division-modal.tsx`, `create-division-admin-modal.tsx` |
| `src/components/discussion/division-discussion-room.tsx` | 387 | Pecah menjadi `discussion-header.tsx`, `discussion-message-item.tsx`, `discussion-input-bar.tsx` (sekalian hilangkan warning ESLint `exhaustive-deps`) |
| `src/app/(protected)/dashboard/page.tsx` | 369 | Gunakan `(protected)/layout.tsx` + `<ProtectedHeader />`, lalu pecah isi board menjadi `kanban-board.tsx` & `dashboard-action-bar.tsx` |
| `src/components/calendar/calendar-view.tsx` | 330 | Pecah menjadi `calendar-toolbar.tsx`, `calendar-grid.tsx`, `calendar-task-item.tsx` |
| `src/services/task-api.ts` | 326 | Pisahkan `src/services/mappers/task-mapper.ts` dan `src/services/task-checklist-api.ts` |
| `src/app/(protected)/members/page.tsx` | 321 | Gunakan `(protected)/layout.tsx` + `<ProtectedHeader />` + `<MembersSkeleton />`, lalu pecah toolbar menjadi `members-toolbar.tsx` |
| `src/app/register-invite/page.tsx` | 303 | Pecah menjadi `components/auth/register-invite-form.tsx` dan `components/auth/register-invite-status.tsx` |
| `src/store/kanban-store.ts` | 301 | Ekstrak helper update state checklist & error handler agar store tetap ringkas |
| `src/components/task/task-detail-dialog.tsx` | 271 | Pecah switcher status (`task-status-switcher.tsx`) dan gunakan hook `use-division-members.ts` |
| `src/components/task/create-task-dialog.tsx` | 253 | Pecah input kolaborator (`task-collab-draft-list.tsx`) dan gunakan hook `use-division-members.ts` |
| `src/components/kanban/task-card.tsx` | 222 | Pecah tombol aksi cepat (`task-card-actions.tsx`) |
| `src/app/(auth)/login/page.tsx` | 206 | Pecah kartu quick-fill demo menjadi `components/auth/login-demo-quickfill.tsx` |

---

## 3. Target Struktur Folder Baru (`src/`)

```text
src/
├── app/
│   ├── (auth)/login/page.tsx             (~100 baris)
│   ├── (protected)/
│   │   ├── layout.tsx                    (BARU: Auth guard + PageSessionSkeleton)
│   │   ├── dashboard/page.tsx            (~90 baris)
│   │   ├── calendar/page.tsx             (~70 baris)
│   │   ├── discussions/page.tsx          (~70 baris)
│   │   └── members/page.tsx              (~110 baris)
│   └── register-invite/page.tsx          (~90 baris)
│
├── components/
│   ├── auth/                             (BARU: Komponen khusus Login & Invite)
│   │   ├── login-demo-quickfill.tsx
│   │   ├── register-invite-form.tsx
│   │   └── register-invite-status.tsx
│   ├── layout/
│   │   ├── protected-header.tsx          (BARU: Navbar terpusat semua halaman)
│   │   ├── page-section-header.tsx       (BARU: Judul + subjudul + tombol kembali)
│   │   ├── mobile-nav-drawer.tsx
│   │   └── app-footer.tsx
│   ├── divisions/
│   │   ├── platform-admin-view.tsx       (~110 baris)
│   │   ├── division-card.tsx             (BARU)
│   │   ├── division-admins-modal.tsx     (BARU)
│   │   ├── create-division-modal.tsx     (BARU)
│   │   └── create-division-admin-modal.tsx (BARU)
│   ├── discussion/
│   │   ├── division-discussion-room.tsx  (~120 baris)
│   │   ├── discussion-header.tsx         (BARU)
│   │   ├── discussion-message-item.tsx   (BARU)
│   │   └── discussion-input-bar.tsx      (BARU)
│   ├── calendar/
│   │   ├── calendar-view.tsx             (~90 baris)
│   │   ├── calendar-toolbar.tsx          (BARU)
│   │   ├── calendar-grid.tsx             (BARU)
│   │   └── calendar-task-item.tsx        (BARU)
│   ├── kanban/
│   │   ├── kanban-board.tsx              (BARU)
│   │   ├── kanban-column.tsx
│   │   ├── kanban-filter-bar.tsx
│   │   ├── kanban-stats.tsx
│   │   ├── task-card.tsx                 (~120 baris)
│   │   └── task-card-actions.tsx         (BARU)
│   ├── task/
│   │   ├── create-task-dialog.tsx        (~130 baris)
│   │   ├── task-detail-dialog.tsx        (~130 baris)
│   │   ├── delete-task-dialog.tsx
│   │   ├── task-collab-checklist-panel.tsx
│   │   ├── task-collab-draft-list.tsx    (BARU)
│   │   └── task-status-switcher.tsx      (BARU)
│   ├── members/
│   │   ├── add-member-dialog.tsx
│   │   ├── member-table.tsx
│   │   └── members-toolbar.tsx           (BARU)
│   ├── shared/
│   │   └── copy-invite-link-button.tsx
│   └── ui/
│       └── ...
│
├── hooks/
│   ├── use-discussion-notifications.ts
│   └── use-division-members.ts           (BARU: Fetch member aktif + fallback)
│
├── services/
│   ├── mappers/
│   │   └── task-mapper.ts                (BARU: Pemetaan payload BE -> FE)
│   ├── auth-api.ts
│   ├── discussion-api.ts
│   ├── division-api.ts
│   ├── invite-api.ts
│   ├── member-api.ts
│   ├── task-api.ts                       (~130 baris)
│   └── task-checklist-api.ts             (BARU)
│
└── lib/
    ├── api-client.ts
    ├── calendar-utils.ts
    ├── task-meta.ts                      (BARU: Helper status, prioritas & format tanggal)
    ├── theme.ts
    ├── utils.ts
    └── validation/
```

---

## 4. Urutan Fase Eksekusi

### Fase 1 — Layout Terpusat & Pembersihan Duplikasi Halaman
- [ ] Buat `src/app/(protected)/layout.tsx` untuk Auth Guard + `<PageSessionSkeleton />` + `<AppFooter />`.
- [ ] Buat `src/components/layout/protected-header.tsx` & `page-section-header.tsx`.
- [ ] Sederhanakan `dashboard/page.tsx`, `calendar/page.tsx`, `discussions/page.tsx`, dan `members/page.tsx` (sekalian pasang `<MembersSkeleton />`).

### Fase 2 — Hook, Mapper, & Utility Bersama
- [ ] Buat `src/hooks/use-division-members.ts` dan pakai di `CreateTaskDialog` & `TaskDetailDialog`.
- [ ] Pisahkan `src/services/mappers/task-mapper.ts` & `src/services/task-checklist-api.ts` dari `task-api.ts`.
- [ ] Buat `src/lib/task-meta.ts` untuk menyatukan label/warna status & prioritas antara `TaskCard` dan `CalendarTaskItem`.

### Fase 3 — Pemecahan Komponen Besar Menjadi Komponen Kecil (< 150 Baris)
- [ ] Pecah `divisions/platform-admin-view.tsx` menjadi 4 sub-komponen + orkestrator.
- [ ] Pecah `discussion/division-discussion-room.tsx` menjadi 3 sub-komponen + perbaiki warning ESLint `exhaustive-deps`.
- [ ] Pecah `calendar/calendar-view.tsx` menjadi `calendar-toolbar.tsx`, `calendar-grid.tsx`, dan `calendar-task-item.tsx`.
- [ ] Pecah `task-card.tsx`, `create-task-dialog.tsx`, `task-detail-dialog.tsx`, `login/page.tsx`, dan `register-invite/page.tsx`.

### Fase 4 — Verifikasi Akhir
- [ ] Pastikan seluruh komponen berjalan normal di Desktop & Mobile.
- [ ] Jalankan `npm run lint` (0 errors & 0 warnings baru).
- [ ] Jalankan `npm run build` (exit code 0).
