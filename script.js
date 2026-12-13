// نسخة تجريبية أمامية: الحجوزات تُحفظ في المتصفح الحالي فقط.
// غيّر رمز الإدارة قبل النشر. لا تستخدم هذه اللوحة لتخزين بيانات عملاء حقيقية قبل ربط Backend آمن.
const ADMIN_PASSWORD = "2468";
const STORAGE_KEY = "karim_demo_bookings";
const $ = (s) => document.querySelector(s);
const form = $("#bookingForm");
const message = $("#formMessage");
const dateInput = $("#bookingDate");
dateInput.min = new Date().toISOString().split("T")[0];
$("#year").textContent = new Date().getFullYear();

function getBookings(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []} }
function saveBookings(items){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
form.addEventListener("submit", (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if(data.date < dateInput.min){message.textContent="اختار تاريخ النهارده أو تاريخ بعده.";message.className="form-message error";return}
  const item={...data,id:Date.now(),createdAt:new Date().toLocaleString("ar-EG")};
  const bookings=getBookings();bookings.unshift(item);saveBookings(bookings);
  message.textContent="تم تسجيل طلبك على هذا الجهاز. سيتم التواصل معك لتأكيد الموعد.";
  message.className="form-message";form.reset();dateInput.min=new Date().toISOString().split("T")[0];
});
document.querySelectorAll("[data-service]").forEach(link=>link.addEventListener("click",()=>{const select=$('select[name="service"]');select.value=link.dataset.service}));
$("#menuToggle").addEventListener("click",()=>$("#nav").classList.toggle("open"));
$("#nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));

const modal=$("#adminModal");
function openModal(){modal.classList.add("show");modal.setAttribute("aria-hidden","false")}
function closeModal(){modal.classList.remove("show");modal.setAttribute("aria-hidden","true")}
$("#adminOpen").addEventListener("click",openModal);
$("#adminClose").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
function renderBookings(){
  const items=getBookings();$("#bookingCount").textContent=`${items.length} طلب حجز`;
  const list=$("#bookingList");list.innerHTML="";
  if(!items.length){list.innerHTML='<div class="empty">لسه مفيش حجوزات مسجلة على الجهاز ده.</div>';return}
  items.forEach(item=>{
    const el=document.createElement("article");el.className="booking-item";
    const title=document.createElement("b");title.textContent=`${item.name} — ${item.service}`;
    const details=document.createElement("p");details.textContent=`${item.date} | ${item.time} | ${item.phone}`;
    const notes=document.createElement("p");notes.textContent=item.notes?`ملاحظات: ${item.notes}`:"بدون ملاحظات";
    const del=document.createElement("button");del.textContent="حذف الطلب";del.addEventListener("click",()=>{saveBookings(getBookings().filter(x=>x.id!==item.id));renderBookings()});
    el.append(title,details,notes,del);list.append(el);
  });
}
$("#loginBtn").addEventListener("click",()=>{
  if($("#adminPassword").value!==ADMIN_PASSWORD){alert("رمز الدخول غير صحيح");return}
  $("#adminLogin").hidden=true;$("#adminDashboard").hidden=false;renderBookings();
});
$("#adminPassword").addEventListener("keydown",e=>{if(e.key==="Enter")$("#loginBtn").click()});
$("#logoutBtn").addEventListener("click",()=>{$("#adminDashboard").hidden=true;$("#adminLogin").hidden=false;$("#adminPassword").value=""});
$("#exportBtn").addEventListener("click",()=>{
  const rows=getBookings();if(!rows.length){alert("لا توجد حجوزات لتصديرها");return}
  const keys=["name","phone","service","date","time","notes","createdAt"];
  const csv=[keys.join(","),...rows.map(r=>keys.map(k=>`"${String(r[k]||"").replaceAll('"','""')}"`).join(","))].join("\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="karim-bookings.csv";a.click();URL.revokeObjectURL(a.href);
});
