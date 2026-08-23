// === Konfigurasi: ganti tanggal target di sini (YYYY, M-1, D, H, M, S) ===
const targetDate = new Date(2026, 9, 10, 10, 0, 0); // 10 Okt 2026 10:00 (bulan 0-indexed)
// =====================================================================
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

function updateCountdown() {
  const now = new Date();
  const diff = Math.max(0, targetDate - now);
  const s = Math.floor(diff / 1000);
  const days = Math.floor(s / (3600*24));
  const hours = Math.floor((s % (3600*24)) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  daysEl.textContent = String(days).padStart(2, '0');
  hoursEl.textContent = String(hours).padStart(2, '0');
  minutesEl.textContent = String(minutes).padStart(2, '0');
  secondsEl.textContent = String(seconds).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Modal RSVP
const rsvpBtn = document.getElementById('rsvpBtn');
const rsvpModal = document.getElementById('rsvpModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const rsvpForm = document.getElementById('rsvpForm');
const guestListEl = document.getElementById('guestList');

function openModal(){ rsvpModal.setAttribute('aria-hidden','false'); document.getElementById('guestName').focus(); }
function closeModalFn(){ rsvpModal.setAttribute('aria-hidden','true'); rsvpForm.reset(); }

rsvpBtn.addEventListener('click', openModal);
closeModal.addEventListener('click', closeModalFn);
cancelBtn.addEventListener('click', closeModalFn);
rsvpModal.addEventListener('click', (e)=>{ if(e.target===rsvpModal) closeModalFn(); });

const STORAGE_KEY = 'wedding_rsvps_v1';
function loadGuests(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }catch(e){return [];} }
function saveGuests(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

function renderGuests(){
  const guests = loadGuests();
  guestListEl.innerHTML = guests.length ? guests.map(g => 
    `<li><div><strong>${escapeHtml(g.name)}</strong><br><small>${g.message||''}</small></div><div><small>${g.count} tamu</small></div></li>`
  ).join('') : '<li><small>Belum ada konfirmasi.</small></li>';
}
renderGuests();

rsvpForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('guestName').value.trim();
  const count = parseInt(document.getElementById('guestCount').value,10) || 1;
  const message = document.getElementById('guestMessage').value.trim();
  if(!name) return alert('Masukkan nama lengkap.');
  const list = loadGuests();
  list.unshift({ name, count, message, ts: Date.now() });
  saveGuests(list);
  renderGuests();
  closeModalFn();
  alert('Terima kasih, konfirmasi Anda tersimpan.');
});

// Simple share links (WhatsApp & Facebook)
function setupShare(){
  const text = encodeURIComponent("Undangan: Nama A & Nama B - Sabtu, 10 Okt 2026 — 10:00. Lihat undangan: " + location.href);
  const wa = document.getElementById('waShare');
  const fb = document.getElementById('fbShare');
  wa.href = `https://wa.me/?text=${text}`;
  fb.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}&quote=${text}`;
}
setupShare();

// Simple HTML-escape helper
function escapeHtml(str){
  return str.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
