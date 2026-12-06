# Revisi & Plan Perbaikan Backend (`revisibe.md`)

Dokumen ini berisi daftar perbaikan prioritas untuk tim **Backend (`backend/kanban-management`)** berdasarkan audit kecocokan antara route/service Backend dengan fitur yang sudah berjalan di Frontend (Tugas Kolaborasi, Popup Admin Divisi, Invite Link, dan Sesi Login).

---

## Ringkasan Prioritas

| Prioritas | Masalah | Dampak di Frontend | File Backend Terkait |
|---|---|---|---|
| **P0 (Kritis)** | Route checklist kolaborasi belum didaftarkan | Error `404` saat tambah/ceklis/hapus item kolaborasi di Detail Tugas | `src/server/routes/task.routes.ts` |
| **P0 (Kritis)** | `GET /api/members` terkunci `requireDivisionAdmin` | Role `member` mendapat `403`, dropdown PIC kolaborasi hanya menampilkan diri sendiri | `src/server/routes/member.routes.ts`, `src/server/services/member.service.ts` |
| **P1 (Tinggi)** | `GET /api/divisions/:id` belum mengembalikan daftar `admins` | Popup daftar Admin Divisi saat Platform Admin klik card divisi selalu kosong | `src/server/services/division.service.ts` |
| **P1 (Tinggi)** | Konfigurasi `sameSite` cookie login vs logout tidak konsisten | Risiko sesi sering logout/hilang saat akses lintas domain di production | `src/server/routes/auth.routes.ts`, `src/server/middleware/auth.middleware.ts` |
| **P2 (Sedang)** | Validasi & filter kecil di checklist dan invite | Member bisa menambah checklist di luar tugasnya; admin nonaktif masih mengunci divisi di invite | `src/server/services/task.service.ts`, `src/server/services/invite.service.ts` |

---

## 1. [P0] Daftarkan Route Checklist Kolaborasi di `task.routes.ts`

### Masalah
Di `src/server/services/task.service.ts`, fungsi `addTaskChecklistItem`, `updateTaskChecklistItem`, dan `deleteTaskChecklistItem` sudah dibuat, dan validator `createChecklistItemSchema` serta `updateChecklistItemSchema` sudah ada di `src/server/validators/task.schema.ts`.  
Namun di **`src/server/routes/task.routes.ts`**, ketiga endpoint tersebut **belum didaftarkan**, sehingga Frontend menerima `404 Endpoint tidak ditemukan`.

### Perubahan yang Diperlukan
Di `backend/kanban-management/src/server/routes/task.routes.ts`:
1. Import validator `createChecklistItemSchema` & `updateChecklistItemSchema` dari `../validators/task.schema`.
2. Import service `addTaskChecklistItem`, `updateTaskChecklistItem`, & `deleteTaskChecklistItem` dari `../services/task.service`.
3. Daftarkan 3 route berikut (ingat `taskRoutes.use("/tasks/*", authMiddleware, requireDivisionMember)` sudah melindungi seluruh subpath `/tasks/*`):

```ts
// POST /api/tasks/:id/checklists
taskRoutes.post(
  "/tasks/:id/checklists",
  zValidator("json", createChecklistItemSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          message: "Data item checklist tidak valid.",
          errors: formatValidationErrors(result.error.issues),
        },
        400
      );
    }
  }),
  async (c) => {
    try {
      const user = c.get("authUser");
      const taskId = c.req.param("id");
      const input = c.req.valid("json");
      const task = await addTaskChecklistItem(user, taskId, input);

      return c.json(
        {
          success: true,
          message: "Item checklist berhasil ditambahkan.",
          data: { task },
        },
        201
      );
    } catch (error) {
      return handleTaskError(c, error);
    }
  }
);

// PATCH /api/tasks/:id/checklists/:itemId
taskRoutes.patch(
  "/tasks/:id/checklists/:itemId",
  zValidator("json", updateChecklistItemSchema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          success: false,
          message: "Data perubahan item checklist tidak valid.",
          errors: formatValidationErrors(result.error.issues),
        },
        400
      );
    }
  }),
  async (c) => {
    try {
      const user = c.get("authUser");
      const taskId = c.req.param("id");
      const itemId = c.req.param("itemId");
      const input = c.req.valid("json");
      const task = await updateTaskChecklistItem(user, taskId, itemId, input);

      return c.json({
        success: true,
        message: "Item checklist berhasil diperbarui.",
        data: { task },
      });
    } catch (error) {
      return handleTaskError(c, error);
    }
  }
);

// DELETE /api/tasks/:id/checklists/:itemId
taskRoutes.delete("/tasks/:id/checklists/:itemId", async (c) => {
  try {
    const user = c.get("authUser");
    const taskId = c.req.param("id");
    const itemId = c.req.param("itemId");
    const task = await deleteTaskChecklistItem(user, taskId, itemId);

    return c.json({
      success: true,
      message: "Item checklist berhasil dihapus.",
      data: { task },
    });
  } catch (error) {
    return handleTaskError(c, error);
  }
});
```

---

## 2. [P0] Buka Akses Baca `GET /api/members` untuk Role `member`

### Masalah
Di `backend/kanban-management/src/server/routes/member.routes.ts` (baris 27–31):
```ts
memberRoutes.use("/members", authMiddleware);
memberRoutes.use("/members", requireDivisionAdmin);
```
Seluruh method pada `/members` dikunci oleh `requireDivisionAdmin`. Akibatnya ketika akun dengan role `member` membuka modal **Tambah Tugas Baru** atau **Detail Tugas**, `GET /api/members` mengembalikan **`403 Forbidden`** sehingga dropdown kolaborator hanya menampilkan dirinya sendiri.

Selain itu, di `src/server/services/member.service.ts` (`getAllMembers`), query saat ini memfilter `eq(users.role, "member")`, sehingga `division_admin` tidak ikut muncul di daftar pilihan kolaborator.

### Perubahan yang Diperlukan
1. **Di `src/server/routes/member.routes.ts`:**
   - Import `requireDivisionMember` bersama `requireDivisionAdmin`.
   - Pisahkan izin per HTTP method pada `/members`:
     ```ts
     memberRoutes.use("/members", authMiddleware);
     memberRoutes.get("/members", requireDivisionMember);
     memberRoutes.post("/members", requireDivisionAdmin);

     memberRoutes.use("/members/*", authMiddleware);
     memberRoutes.use("/members/*", requireDivisionAdmin);
     ```
2. **Di `src/server/services/member.service.ts` (`getAllMembers`):**
   - Pertimbangkan untuk mendukung query parameter opsional (misal `?includeAdmins=true` atau kembalikan `inArray(users.role, ["member", "division_admin"])` saat diminta oleh fitur kolaborasi) agar `member` juga bisa menugaskan subtugas ke Admin Divisi jika diperlukan, sambil tetap mempertahankan proteksi `eq(users.role, "member")` pada `getScopedMember` agar `division_admin` tidak bisa diedit/dinonaktifkan lewat endpoint `/members/:id`.

---

## 3. [P1] Kembalikan Daftar `admins` di `GET /api/divisions/:id`

### Masalah
Di `backend/kanban-management/src/server/services/division.service.ts`, fungsi `getDivisionById(id)` hanya melakukan `SELECT` pada tabel `divisions` dan tidak menyertakan daftar `division_admin` yang terdaftar di divisi tersebut.  
Frontend (`platform-admin-view.tsx` -> `divisionApi.getDivisionAdmins`) memanggil `GET /api/divisions/:id` untuk menampilkan popup daftar Admin Divisi ketika Platform Admin mengklik kartu divisi.

### Perubahan yang Diperlukan
Perbarui `getDivisionById(id)` di `src/server/services/division.service.ts` (atau tambahkan query `admins` pada handler `GET /divisions/:id` di `division.routes.ts` jika `createDivision`/`updateDivision` juga memanggil `getDivisionById`):

```ts
const admins = await db
  .select({
    id: users.id,
    name: users.name,
    email: users.email,
    isActive: users.isActive,
    createdAt: users.createdAt,
  })
  .from(users)
  .where(
    and(
      eq(users.divisionId, id),
      eq(users.role, "division_admin")
    )
  )
  .orderBy(asc(users.name));

return {
  ...division,
  admins,
};
```
*(Pastikan field `passwordHash` tidak ikut dikembalikan).*

---

## 4. [P1] Konsistensi Cookie Session (`SameSite`) di Auth Routes & Middleware

### Masalah
Di `src/server/routes/auth.routes.ts`:
- Pada endpoint `POST /login` (baris 62–73), `setCookie` memakai `sameSite: "Lax"`.
- Pada endpoint `POST /logout` (baris 133–137), `deleteCookie` memakai `sameSite: isProduction ? "None" : "Lax"`.
- Di `src/server/middleware/auth.middleware.ts` (baris 35–38), `deleteCookie` belum menyertakan `sameSite`.

Jika Frontend dan Backend dideploy pada domain berbeda dan browser melakukan request langsung (bukan same-origin), cookie dengan `sameSite: "Lax"` tidak akan dikirim pada request lintas situs.

### Perubahan yang Diperlukan
1. Buat satu helper/konstanta opsi cookie di `auth.service.ts` atau `auth.routes.ts` agar `login`, `logout`, dan `authMiddleware` memakai konfigurasi cookie yang identik:
   ```ts
   export const getSessionCookieOptions = (expiresAt?: Date) => ({
     httpOnly: true,
     secure: isProduction,
     sameSite: (isProduction ? "None" : "Lax") as "None" | "Lax",
     path: "/",
     ...(expiresAt ? { maxAge: SESSION_TTL_SECONDS, expires: expiresAt } : {}),
   });
   ```
2. Pastikan di environment production Vercel Backend, variabel `APP_ORIGIN` dan `CORS_ORIGINS` mencakup domain Frontend aktif (misal `https://kanban-management-sage.vercel.app`).

---

## 5. [P2] Penyempurnaan Validasi Checklist & Invite

1. **Validasi Izin di `addTaskChecklistItem` (`src/server/services/task.service.ts`):**
   - Saat ini `addTaskChecklistItem` belum memeriksa apakah `user` (jika role = `member`) adalah pembuat tugas (`task.createdBy === user.id`) atau termasuk assignee tugas tersebut, berbeda dengan `updateTask` dan `deleteTaskChecklistItem` yang sudah membatasi. Sebaiknya disamakan agar konsisten.
2. **Filter Admin Aktif di `getAvailableDivisionsForAdmin` (`src/server/services/invite.service.ts`):**
   - Baris 52–55 saat ini mengecek `where(eq(users.role, "division_admin"))`. Jika satu-satunya Admin Divisi dinonaktifkan (`isActive = false`), divisi tersebut tetap dianggap sudah terisi dan tidak muncul di dropdown registrasi invite.
   - Disarankan mengubah kondisi menjadi `and(eq(users.role, "division_admin"), eq(users.isActive, true))`.

---

## 6. Checklist Verifikasi Setelah Tim BE Selesai Mengerjakan

- [ ] `POST /api/tasks/:id/checklists`, `PATCH /api/tasks/:id/checklists/:itemId`, `DELETE /api/tasks/:id/checklists/:itemId` merespons `200`/`201` (bukan `404`).
- [ ] Login sebagai `member`, lalu hit `GET /api/members` -> merespons `200 OK` berisi daftar anggota divisi yang sama.
- [ ] Login sebagai `platform_admin`, lalu hit `GET /api/divisions/:id` -> merespons `200 OK` beserta array `admins` (tanpa `passwordHash`).
- [ ] Uji login -> refresh halaman -> logout di production Vercel memastikan cookie sesi tersimpan dan terhapus bersih.
