const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
let selectedService = 'إعادة الإدماج';

$$('.service-card').forEach(card => {
  card.addEventListener('click', () => {
    $$('.service-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    selectedService = card.dataset.service;
    $('#selectedTitle').textContent = selectedService;
    $('#selectedDesc').textContent = card.dataset.desc;
    document.querySelector('#request').scrollIntoView({behavior:'smooth'});
  });
});

const form = $('#requestForm');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(form);
  const requests = JSON.parse(localStorage.getItem('fst_requests') || '[]');
  const code = 'FST-' + new Date().getFullYear() + '-' + String(requests.length + 1).padStart(4,'0');
  const item = {
    code,
    service: selectedService,
    fullname: fd.get('fullname'),
    registration: fd.get('registration'),
    department: fd.get('department'),
    level: fd.get('level'),
    phone: fd.get('phone'),
    email: fd.get('email'),
    reason: fd.get('reason'),
    date: new Date().toLocaleString('ar-DZ'),
    status: 'قيد الدراسة'
  };
  requests.push(item);
  localStorage.setItem('fst_requests', JSON.stringify(requests));
  alert('تم إرسال الطلب بنجاح. رقم الوصل: ' + code);
  form.reset();
});

const trackBtn = $('#trackBtn');
if (trackBtn) trackBtn.addEventListener('click', () => {
  const code = $('#trackCode').value.trim();
  const requests = JSON.parse(localStorage.getItem('fst_requests') || '[]');
  const item = requests.find(r => r.code === code);
  $('#trackResult').textContent = item ? `الخدمة: ${item.service} | الحالة: ${item.status} | الاسم: ${item.fullname}` : 'لم يتم العثور على طلب بهذا الرقم.';
});

function renderAdmin(){
  const tbody = document.querySelector('#requestsTable tbody');
  if(!tbody) return;
  const requests = JSON.parse(localStorage.getItem('fst_requests') || '[]');
  tbody.innerHTML = requests.map(r => `<tr><td>${r.code}</td><td>${r.service}</td><td>${r.fullname}</td><td>${r.department}</td><td>${r.level}</td><td>${r.phone}</td><td>${r.date}</td><td><span class="badge">${r.status}</span></td></tr>`).join('');
}
function exportCSV(){
  const requests = JSON.parse(localStorage.getItem('fst_requests') || '[]');
  const rows = [['code','service','fullname','registration','department','level','phone','email','date','status'], ...requests.map(r => [r.code,r.service,r.fullname,r.registration,r.department,r.level,r.phone,r.email,r.date,r.status])];
  const csv = rows.map(row => row.map(v => `"${String(v||'').replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fst_requests.csv'; a.click();
}
function clearRequests(){ if(confirm('تأكيد مسح البيانات التجريبية؟')){ localStorage.removeItem('fst_requests'); renderAdmin(); }}
renderAdmin();
