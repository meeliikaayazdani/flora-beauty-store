
const $=id=>document.getElementById(id);
let discounts=[{code:'WELCOME20',percent:20,date:'۱۴۰۵/۱۲/۲۹',status:'فعال'},{code:'NEW10',percent:10,date:'۱۴۰۵/۱۰/۱۵',status:'فعال'},{code:'OLD15',percent:15,date:'۱۴۰۵/۰۸/۰۱',status:'منقضی'}];
let products=[{name:'کرم آبرسان',cat:'مراقبت پوست',price:'۳۲۰,۰۰۰',status:'pending'},{name:'رژ لب مات',cat:'آرایشی',price:'۲۸۰,۰۰۰',status:'pending'},{name:'ضدآفتاب SPF50',cat:'مراقبت پوست',price:'۴۵۰,۰۰۰',status:'approved'},{name:'سرم ویتامین C',cat:'مراقبت پوست',price:'۵۹۰,۰۰۰',status:'rejected'}];
let orders=[{id:'#1048',name:'سارا احمدی',date:'۱۴۰۵/۰۹/۰۵',price:'۸۵۰,۰۰۰',status:'در حال پردازش'},{id:'#1047',name:'مریم رضایی',date:'۱۴۰۵/۰۹/۰۴',price:'۱,۲۴۰,۰۰۰',status:'ارسال شده'},{id:'#1046',name:'نگار محمدی',date:'۱۴۰۵/۰۹/۰۳',price:'۴۲۰,۰۰۰',status:'تحویل شده'}];
let contents=[{title:'راهنمای خرید از سایت',type:'صفحه',date:'۱۴۰۵/۰۹/۰۱',status:'منتشر شده'},{title:'تخفیف ویژه پاییز',type:'اطلاعیه',date:'۱۴۰۵/۰۸/۲۰',status:'پیش‌نویس'}];
let customers=[{name:'سارا احمدی',phone:'0912***4567',orders:5,active:true},{name:'مریم رضایی',phone:'0935***1289',orders:2,active:true},{name:'نگار محمدی',phone:'0917***6543',orders:8,active:false}];
let tickets=[{id:'T-205',name:'سارا احمدی',subject:'پیگیری وضعیت سفارش',date:'۱۴۰۵/۰۹/۰۵',status:'باز'},{id:'T-204',name:'مریم رضایی',subject:'مشکل در پرداخت',date:'۱۴۰۵/۰۹/۰۴',status:'پاسخ داده شده'}];
function login(){ $('loginScreen').style.display='none';$('app').style.display='block';}
$('loginForm').addEventListener('submit',e=>{e.preventDefault();if($('username').value==='admin'&&$('password').value==='1234')login();else alert('نام کاربری یا رمز عبور اشتباه است. برای ورود آزمایشی از admin و 1234 استفاده کنید.');});
$('logout').onclick=()=>{ $('app').style.display='none';$('loginScreen').style.display='grid';$('password').value='';};
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$(b.dataset.page).classList.add('active');$('topTitle').textContent=b.textContent.trim();$('sidebar').classList.remove('open');});
$('mobileMenu').onclick=()=>$('sidebar').classList.toggle('open');
function badge(status){let c=status==='فعال'||status==='تأیید شده'||status==='تحویل شده'||status==='منتشر شده'||status==='پاسخ داده شده'?'green':status==='رد شده'||status==='منقضی'||status==='مسدود'?'red':'orange';return `<span class="badge ${c}">${status}</span>`}
function renderDiscounts(){$('discountRows').innerHTML=discounts.map((d,i)=>`<tr><td><b>${d.code}</b></td><td>${d.percent}٪</td><td>${d.date}</td><td>${badge(d.status)}</td><td><button class="btn danger" onclick="deleteDiscount(${i})">حذف</button></td></tr>`).join('')}
function deleteDiscount(i){if(confirm('این کد تخفیف حذف شود؟')){discounts.splice(i,1);renderDiscounts()}}
$('discountForm').onsubmit=e=>{e.preventDefault();discounts.push({code:$('discountCode').value.toUpperCase(),percent:$('discountPercent').value,date:$('discountDate').value,status:'فعال'});renderDiscounts();e.target.reset();closeModal('discountModal');};
function renderProducts(){let f=$('productFilter').value;let arr=products.map((p,i)=>({...p,i})).filter(p=>f==='all'||p.status===f);$('productRows').innerHTML=arr.map(p=>`<tr><td>${p.name}</td><td>${p.cat}</td><td>${p.price}</td><td>${badge(p.status==='pending'?'در انتظار تأیید':p.status==='approved'?'تأیید شده':'رد شده')}</td><td class="actions">${p.status==='pending'?`<button class="btn success" onclick="setProduct(${p.i},'approved')">تأیید</button><button class="btn danger" onclick="setProduct(${p.i},'rejected')">رد</button>`:'-'}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">محصولی وجود ندارد.</td></tr>'}
function setProduct(i,s){products[i].status=s;renderProducts();$('pendingCount').textContent=products.filter(p=>p.status==='pending').length}
function renderOrders(){let f=$('orderFilter').value;let arr=orders.map((o,i)=>({...o,i})).filter(o=>f==='all'||o.status===f);$('orderRows').innerHTML=arr.map(o=>`<tr><td>${o.id}</td><td>${o.name}</td><td>${o.date}</td><td>${o.price}</td><td>${badge(o.status)}</td><td><select onchange="changeOrder(${o.i},this.value)"><option ${o.status==='در حال پردازش'?'selected':''}>در حال پردازش</option><option ${o.status==='ارسال شده'?'selected':''}>ارسال شده</option><option ${o.status==='تحویل شده'?'selected':''}>تحویل شده</option></select></td></tr>`).join('')}
function changeOrder(i,s){orders[i].status=s;renderOrders();renderDashboard()}
function renderDashboard(){$('dashboardOrders').innerHTML=orders.slice(0,3).map(o=>`<tr><td>${o.id}</td><td>${o.name}</td><td>${o.date}</td><td>${o.price}</td><td>${badge(o.status)}</td></tr>`).join('')}
function renderContents(){$('contentRows').innerHTML=contents.map((c,i)=>`<tr><td>${c.title}</td><td>${c.type}</td><td>${c.date}</td><td>${badge(c.status)}</td><td><button class="btn danger" onclick="deleteContent(${i})">حذف</button></td></tr>`).join('')}
$('contentForm').onsubmit=e=>{e.preventDefault();contents.push({title:$('contentTitle').value,type:$('contentType').value,date:new Date().toLocaleDateString('fa-IR'),status:'پیش‌نویس'});renderContents();e.target.reset();closeModal('contentModal')};
function deleteContent(i){if(confirm('این محتوا حذف شود؟')){contents.splice(i,1);renderContents()}}
function renderCustomers(){$('customerRows').innerHTML=customers.map((c,i)=>`<tr><td>${c.name}</td><td>${c.phone}</td><td>${c.orders}</td><td>${badge(c.active?'فعال':'مسدود')}</td><td><button class="btn ${c.active?'danger':'success'}" onclick="toggleCustomer(${i})">${c.active?'مسدود کردن':'فعال‌سازی'}</button></td></tr>`).join('')}
function toggleCustomer(i){customers[i].active=!customers[i].active;renderCustomers()}
function renderSupport(){let f=$('supportFilter').value;let arr=tickets.map((t,i)=>({...t,i})).filter(t=>f==='all'||t.status===f);$('supportRows').innerHTML=arr.map(t=>`<tr><td>${t.id}</td><td>${t.name}</td><td>${t.subject}</td><td>${t.date}</td><td>${badge(t.status)}</td><td><button class="btn" onclick="openReply(${t.i})">مشاهده / پاسخ</button></td></tr>`).join('')}
function openReply(i){$('replyId').value=i;$('replyText').value='';openModal('replyModal')}
$('replyForm').onsubmit=e=>{e.preventDefault();let i=+$('replyId').value;tickets[i].status='پاسخ داده شده';alert('پاسخ به‌صورت نمایشی ثبت شد.');renderSupport();closeModal('replyModal')};
function filterTable(input,id){let q=input.value.trim().toLowerCase();document.querySelectorAll('#'+id+' tbody tr').forEach(r=>r.style.display=r.innerText.toLowerCase().includes(q)?'':'none')}
function openModal(id){$(id).classList.add('show')}function closeModal(id){$(id).classList.remove('show')}
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('show')}));


// دو نوع درخواست ارجاع‌شده از پنل کارشناس به مدیریت
let activeManagementKind = 'all';
function getManagementRequests(){
  try { const parsed=JSON.parse(localStorage.getItem('floraManagementRequests')||'[]'); return Array.isArray(parsed)?parsed:[]; }
  catch(error){ console.error('خطا در خواندن درخواست‌های ارجاع‌شده:',error); return []; }
}
function safeText(value){return String(value??'—').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function getManagementKind(r){
  const raw=[r.requestKind,r.referralType,r.requestType,r.kind,r.category,r.type,r.referralCategory].filter(Boolean).join(' ').toLocaleLowerCase('fa');
  if(/مشاور|consult|نظر کارشناس|customer.?consult/.test(raw)) return 'consultation';
  if(/محصول|تأیید|تایید|بررسی تخصصی|product|approval|review/.test(raw)) return 'product';
  return 'product'; // درخواست‌های قدیمی که نوعشان ثبت نشده، در گروه بررسی/تأیید قرار می‌گیرند.
}
function getManagementKindLabel(kind){return kind==='consultation'?'مشاوره همراه نظر کارشناس':'بررسی / تأیید';}
function setManagementKind(kind,button){
  activeManagementKind=kind;
  document.querySelectorAll('.request-type-btn').forEach(btn=>btn.classList.toggle('active',btn===button));
  $('managementKindHelp').textContent=kind==='product'
    ?'در این فهرست درخواست‌هایی قرار می‌گیرند که کارشناس برای تأیید محصول یا بررسی تخصصی‌تر به مدیریت ارجاع داده است.'
    :kind==='consultation'
      ?'در این فهرست درخواست مشاوره مشتری به همراه ارزیابی و نظر کارشناس نمایش داده می‌شود تا مدیر تصمیم‌گیری کند.'
      :'همه درخواست‌هایی که کارشناس برای تصمیم‌گیری یا بررسی به مدیریت فرستاده است نمایش داده می‌شوند.';
  renderManagementRequests();
}
function renderManagementRequests(){
  const rows=$('managementRequestRows'); if(!rows)return;
  const statusFilter=$('managementStatusFilter')?.value||'all';
  const priorityFilter=$('managementPriorityFilter')?.value||'all';
  const query=($('managementSearch')?.value||'').trim().toLocaleLowerCase('fa');
  const requests=getManagementRequests();
  const productCount=requests.filter(r=>getManagementKind(r)==='product').length;
  const consultationCount=requests.filter(r=>getManagementKind(r)==='consultation').length;
  const fmt=n=>new Intl.NumberFormat('fa-IR').format(n);
  $('allRequestCount').textContent=fmt(requests.length);
  $('productRequestCount').textContent=fmt(productCount);
  $('consultationRequestCount').textContent=fmt(consultationCount);
  const filtered=requests.map((r,index)=>({...r,_index:index,_kind:getManagementKind(r)})).filter(r=>{
    const status=String(r.status??'در انتظار بررسی'),priority=String(r.priority??'—');
    const haystack=[r.id,r.customerName,r.customerEmail,r.subject,r.skinType,r.customerMessage,r.expertAssessment,r.expertOpinion,r.referralReason,r.requestKind,r.referralType,r.requestType,r.kind,r.category,r.type].join(' ').toLocaleLowerCase('fa');
    return(activeManagementKind==='all'||r._kind===activeManagementKind)&&(statusFilter==='all'||status===statusFilter)&&(priorityFilter==='all'||priority===priorityFilter)&&(!query||haystack.includes(query));
  });
  $('managementRequestCount').textContent=`${fmt(filtered.length)} درخواست از ${fmt(requests.length)}`;
  if(!filtered.length){rows.innerHTML=`<tr><td colspan="9" class="empty">${requests.length?'درخواستی با این فیلترها پیدا نشد.':'هنوز درخواستی در floraManagementRequests ثبت نشده است.'}</td></tr>`;return;}
  rows.innerHTML=filtered.map(r=>`<tr><td><b>${safeText(r.id)}</b></td><td><span class="kind-pill ${r._kind}">${safeText(getManagementKindLabel(r._kind))}</span></td><td>${safeText(r.customerName)}</td><td>${safeText(r.subject)}</td><td>${safeText(r.skinType)}</td><td>${badge(safeText(r.priority||'—'))}</td><td>${safeText(r.createdAt)}</td><td>${badge(safeText(r.status||'در انتظار بررسی'))}</td><td><button class="btn" type="button" onclick="showManagementRequest(${r._index})">مشاهده جزئیات</button></td></tr>`).join('');
}
function showManagementRequest(index){
  const r=getManagementRequests()[index];if(!r)return;
  const fields=[['نوع ارجاع',getManagementKindLabel(getManagementKind(r))],['کد درخواست',r.id],['نام مشتری',r.customerName],['ایمیل مشتری',r.customerEmail],['موضوع',r.subject],['نوع پوست',r.skinType],['پیام مشتری',r.customerMessage],['ارزیابی کارشناس',r.expertAssessment],['نظر کارشناس',r.expertOpinion],['دلیل ارجاع',r.referralReason],['اولویت',r.priority],['تاریخ ثبت',r.createdAt],['وضعیت',r.status]];
  $('managementRequestDetails').innerHTML=fields.map(([label,value])=>`<div class="request-detail-item${['پیام مشتری','ارزیابی کارشناس','نظر کارشناس','دلیل ارجاع'].includes(label)?' full':''}"><span>${safeText(label)}</span><p>${safeText(value)}</p></div>`).join('');
  openModal('managementRequestModal');
}
window.addEventListener('storage',event=>{if(event.key==='floraManagementRequests')renderManagementRequests();});
window.addEventListener('focus',renderManagementRequests);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderManagementRequests();});

renderDiscounts();renderProducts();renderOrders();renderDashboard();renderContents();renderCustomers();renderSupport();
renderManagementRequests();
