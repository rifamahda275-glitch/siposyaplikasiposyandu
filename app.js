import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, doc, getDoc, updateDoc, deleteDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const $ = id => document.getElementById(id);
const announcementList = $("announcementList");
const scheduleList = $("scheduleList");
const adminAnnouncementList = $("adminAnnouncementList");
const adminScheduleList = $("adminScheduleList");
let editingAnnouncementId = null;
let editingScheduleId = null;
$("year").textContent = new Date().getFullYear();

function showToast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function dateLabel(value) {
  if (!value) return "Tanggal belum ditentukan";
  const d = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", { day:"numeric", month:"long", year:"numeric" }).format(d);
}
function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function showError(container, message) {
  container.innerHTML = `<div class="empty">${escapeHTML(message)}</div>`;
}

// Daftar pengumuman publik: siapa pun dapat membaca.
onSnapshot(query(collection(db,"announcements"), orderBy("date","desc")), snap => {
  if (snap.empty) { announcementList.innerHTML = '<div class="empty">Belum ada pengumuman. Silakan cek kembali nanti.</div>'; if (adminAnnouncementList) adminAnnouncementList.innerHTML = '<p class="admin-note">Belum ada pengumuman.</p>'; return; }
  announcementList.innerHTML = snap.docs.map(item => {
    const x = item.data();
    return `<article class="announcement-card"><span class="tag">${escapeHTML(x.category || "Informasi umum")}</span><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.body)}</p><span class="card-date">Dipublikasikan · ${dateLabel(x.date)}</span></article>`;
  }).join("");
  if (adminAnnouncementList) adminAnnouncementList.innerHTML = snap.docs.map(item => {
    const x = item.data();
    return `<div class="manage-item"><div><b>${escapeHTML(x.title || "Tanpa judul")}</b><small>${escapeHTML(x.category || "Informasi umum")} · ${dateLabel(x.date)}</small></div><div class="manage-actions"><button type="button" class="btn btn-outline btn-small" data-edit-announcement="${item.id}">Edit</button><button type="button" class="btn btn-danger btn-small" data-delete-announcement="${item.id}">Hapus</button></div></div>`;
  }).join("");
}, err => showError(announcementList, "Tidak dapat memuat pengumuman. Periksa konfigurasi Firebase dan aturan Firestore."));

onSnapshot(query(collection(db,"schedules"), orderBy("date","asc")), snap => {
  if (snap.empty) { scheduleList.innerHTML = '<div class="empty">Belum ada jadwal kegiatan yang dipublikasikan.</div>'; if (adminScheduleList) adminScheduleList.innerHTML = '<p class="admin-note">Belum ada jadwal.</p>'; return; }
  scheduleList.innerHTML = snap.docs.map(item => {
    const x = item.data(); const d = x.date ? new Date(`${x.date}T00:00:00`) : null;
    const day = d ? new Intl.DateTimeFormat("id-ID",{day:"2-digit"}).format(d) : "--";
    const month = d ? new Intl.DateTimeFormat("id-ID",{month:"short"}).format(d) : "TBD";
    return `<article class="schedule-card"><div class="date-box"><b>${day}</b><small>${month}</small></div><div><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.note || "Kegiatan Posyandu")}</p></div><div class="schedule-meta">◷ ${escapeHTML(x.time || "-")}<br>⌖ ${escapeHTML(x.location || "-")}</div></article>`;
  }).join("");
  if (adminScheduleList) adminScheduleList.innerHTML = snap.docs.map(item => {
    const x = item.data();
    return `<div class="manage-item"><div><b>${escapeHTML(x.title || "Tanpa nama")}</b><small>${dateLabel(x.date)} · ${escapeHTML(x.time || "-")} · ${escapeHTML(x.location || "-")}</small></div><div class="manage-actions"><button type="button" class="btn btn-outline btn-small" data-edit-schedule="${item.id}">Edit</button><button type="button" class="btn btn-danger btn-small" data-delete-schedule="${item.id}">Hapus</button></div></div>`;
  }).join("");
}, err => showError(scheduleList, "Tidak dapat memuat jadwal. Periksa konfigurasi Firebase dan aturan Firestore."));

const dialog = $("adminDialog");
$("adminOpen").addEventListener("click", () => dialog.showModal());
$("closeDialog").addEventListener("click", () => dialog.close());
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("authMessage").textContent = "Memeriksa akun…";
  try {
    await signInWithEmailAndPassword(auth, $("email").value.trim(), $("password").value);
    $("authMessage").textContent = "";
  } catch (err) { $("authMessage").textContent = "Login gagal. Periksa email, password, dan aktifkan Email/Password di Firebase Authentication."; }
});
onAuthStateChanged(auth, user => {
  $("loginForm").hidden = !!user;
  $("adminPanel").hidden = !user;
  $("dialogTitle").textContent = user ? "Kelola Informasi" : "Login Kader";
  if (user) $("signedInAs").textContent = `Masuk sebagai ${user.email}`;
});
$("logoutBtn").addEventListener("click", async () => { await signOut(auth); showToast("Anda telah keluar."); });

document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
  document.querySelectorAll(".admin-form").forEach(f => f.hidden = f.id !== btn.dataset.tab);
}));

$("aDate").value = new Date().toISOString().slice(0,10);
$("announcementForm").addEventListener("submit", async e => {
  e.preventDefault(); const button = e.submitter; button.disabled = true; $("aMessage").textContent = "Menyimpan…";
  const data = { title:$("aTitle").value.trim(), category:$("aCategory").value, date:$("aDate").value, body:$("aBody").value.trim() };
  try {
    if (editingAnnouncementId) {
      await updateDoc(doc(db,"announcements",editingAnnouncementId), data);
      showToast("Pengumuman berhasil diperbarui.");
    } else {
      await addDoc(collection(db,"announcements"), {...data, createdAt:serverTimestamp()});
      showToast("Pengumuman berhasil dipublikasikan.");
    }
    resetAnnouncementForm(); $("aMessage").textContent = "Data berhasil disimpan.";
  } catch (err) { console.error(err); $("aMessage").textContent = "Gagal menyimpan. Periksa koneksi dan Firestore Rules."; }
  finally { button.disabled = false; }
});

$("scheduleForm").addEventListener("submit", async e => {
  e.preventDefault(); const button = e.submitter; button.disabled = true; $("sMessage").textContent = "Menyimpan…";
  const data = { title:$("sTitle").value.trim(), date:$("sDate").value, time:$("sTime").value, location:$("sLocation").value.trim(), note:$("sNote").value.trim() };
  try {
    if (editingScheduleId) {
      await updateDoc(doc(db,"schedules",editingScheduleId), data);
      showToast("Jadwal berhasil diperbarui.");
    } else {
      await addDoc(collection(db,"schedules"), {...data, createdAt:serverTimestamp()});
      showToast("Jadwal berhasil disimpan.");
    }
    resetScheduleForm(); $("sMessage").textContent = "Data berhasil disimpan.";
  } catch (err) { console.error(err); $("sMessage").textContent = "Gagal menyimpan. Periksa koneksi dan Firestore Rules."; }
  finally { button.disabled = false; }
});

function resetAnnouncementForm() {
  editingAnnouncementId = null; $("announcementForm").reset();
  $("aDate").value = new Date().toISOString().slice(0,10);
  $("announcementForm").querySelector('button[type="submit"]').textContent = "Publikasikan pengumuman";
}
function resetScheduleForm() {
  editingScheduleId = null; $("scheduleForm").reset();
  $("scheduleForm").querySelector('button[type="submit"]').textContent = "Simpan jadwal";
}
function openAdminTab(formId) {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === formId));
  document.querySelectorAll(".admin-form").forEach(f => f.hidden = f.id !== formId);
  $(formId).scrollIntoView({behavior:"smooth",block:"start"});
}

adminAnnouncementList?.addEventListener("click", async e => {
  const edit = e.target.closest("[data-edit-announcement]");
  const del = e.target.closest("[data-delete-announcement]");
  if (edit) {
    const id = edit.dataset.editAnnouncement;
    try {
      const snap = await getDoc(doc(db,"announcements",id)); if (!snap.exists()) return showToast("Pengumuman tidak ditemukan.");
      const x = snap.data(); editingAnnouncementId = id;
      $("aTitle").value=x.title || ""; $("aCategory").value=x.category || "Informasi umum"; $("aDate").value=x.date || ""; $("aBody").value=x.body || "";
      $("announcementForm").querySelector('button[type="submit"]').textContent="Simpan perubahan";
      openAdminTab("announcementForm");
    } catch (err) { console.error(err); showToast("Tidak dapat membuka pengumuman."); }
  }
  if (del && confirm("Yakin ingin menghapus pengumuman ini?")) {
    try { await deleteDoc(doc(db,"announcements",del.dataset.deleteAnnouncement)); showToast("Pengumuman berhasil dihapus."); }
    catch (err) { console.error(err); showToast("Gagal menghapus pengumuman."); }
  }
});

adminScheduleList?.addEventListener("click", async e => {
  const edit = e.target.closest("[data-edit-schedule]");
  const del = e.target.closest("[data-delete-schedule]");
  if (edit) {
    const id = edit.dataset.editSchedule;
    try {
      const snap = await getDoc(doc(db,"schedules",id)); if (!snap.exists()) return showToast("Jadwal tidak ditemukan.");
      const x = snap.data(); editingScheduleId = id;
      $("sTitle").value=x.title || ""; $("sDate").value=x.date || ""; $("sTime").value=x.time || ""; $("sLocation").value=x.location || ""; $("sNote").value=x.note || "";
      $("scheduleForm").querySelector('button[type="submit"]').textContent="Simpan perubahan";
      openAdminTab("scheduleForm");
    } catch (err) { console.error(err); showToast("Tidak dapat membuka jadwal."); }
  }
  if (del && confirm("Yakin ingin menghapus jadwal ini?")) {
    try { await deleteDoc(doc(db,"schedules",del.dataset.deleteSchedule)); showToast("Jadwal berhasil dihapus."); }
    catch (err) { console.error(err); showToast("Gagal menghapus jadwal."); }
  }
});
