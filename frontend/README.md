# Plan Implementasi: Kolaborator & Progres Checklist Tugas

Dokumen ini berisi rencana lanjutan untuk melengkapi UI **Kolaborator (Subtugas Spesifik per Member)** pada modal **Tambah Tugas Baru** dan **Detail & Edit Tugas**.

---

## 1. Modal Tambah Tugas Baru (`src/components/task/create-task-dialog.tsx`)

Saat membuat tugas baru, pengguna dapat menambahkan daftar **Kolaborator + Tugas Spesifik**:
- [ ] **Bagian Input Kolaborator / Subtugas:**
  - Tombol **`+ Tambah Kolaborator / Subtugas`** untuk menambah baris input baru.
  - Setiap baris berisi:
    1. **Input Teks Tugas Spesifik:** Contoh *"Desain banner promo"* atau *"Setup API endpoint"*.
    2. **Dropdown Pilih Member Kolaborator:** Memilih anggota divisi yang bertanggung jawab atas subtugas tersebut.
    3. **Tombol Hapus Baris (`×`):** Menghapus baris subtugas yang tidak jadi ditambahkan.
- [ ] **Pengiriman Data:**
  - Saat form disubmit, daftar subtugas dikirim dalam payload `checklists: CreateTaskChecklistDraft[]` ke `POST /api/tasks`.

---

## 2. Modal Detail & Edit Tugas (`src/components/task/task-detail-dialog.tsx`)

Saat membuka tugas yang sudah dibuat (seperti pada tampilan *Detail & Edit Tugas*):
- [ ] **Bagian Progres & Persentase Selesai:**
  - Menampilkan **persentase penyelesaian** secara real-time, misalnya: **`Progres Kolaborasi: 50% (1/2 selesai)`**.
  - Menampilkan **Progress Bar** visual sesuai tema (`bg-palette-cream` untuk track, `bg-palette-olive` untuk bar terisi).
- [ ] **Daftar Checklist Interaktif per Kolaborator:**
  - Menampilkan setiap item checklist lengkap dengan:
    - **Checkbox interaktif** untuk menandai selesai / belum selesai (`toggleChecklistItem`).
    - **Judul subtugas spesifik** (dicoret halus `line-through` jika sudah selesai).
    - **Badge nama kolaborator** yang ditugaskan.
    - **Tombol hapus item** (khusus pembuat tugas / admin divisi).
  - Form mini di bawah daftar checklist untuk menambah item kolaborator baru langsung dari modal edit (`addChecklistItem`).
- [ ] **Penguncian Status `DONE` Sebelum 100%:**
  - Jika tugas memiliki checklist dan persentasenya belum **100%** (`completed < total`), tombol status **`DONE`** dinonaktifkan / menampilkan pesan peringatan bahwa seluruh pekerjaan kolaborator harus diceklis selesai terlebih dahulu.
