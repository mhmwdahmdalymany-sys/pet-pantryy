(function(){
"use strict";
var $=function(s){return document.querySelector(s)};
var API="https://api.github.com",DATA_PATH="data/products.json",IMG_DIR="images/products/",KEY="pp_admin";
var S={token:"",repo:"",branch:"",rows:[],editing:null,busy:false};
var CAT={};CATEGORIES.forEach(function(c){CAT[c.id]=c.ar+" / "+c.en});

/* ---------- helpers ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m,ms){var e=$("#toast");e.textContent=m;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove("show")},ms||2600)}
function egp(n){return Number(n).toLocaleString("ar-EG")+" ج.م"}
function uid(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
function toB64(str){var b=new TextEncoder().encode(str),s="";for(var i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
function fromB64(b){var s=atob(String(b).replace(/\s/g,"")),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new TextDecoder().decode(a)}
function blobToB64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(",")[1])};r.onerror=function(){rej(new Error("تعذر قراءة الصورة"))};r.readAsDataURL(blob)})}
function show(ok){$("#login").hidden=ok;$("#app").hidden=!ok}
function guessRepo(){
 var h=location.hostname;if(!/\.github\.io$/i.test(h))return "";
 var owner=h.split(".")[0],parts=location.pathname.split("/").filter(Boolean);
 var first=parts[0];if(!first||first==="admin"||/\.html?$/i.test(first))return owner+"/"+owner+".github.io";
 return owner+"/"+first;
}
function saveSession(remember){
 var v=JSON.stringify({token:S.token,repo:S.repo});
 try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY)}catch(e){}
 try{(remember?localStorage:sessionStorage).setItem(KEY,v)}catch(e){}
}
function loadSession(){
 try{var v=localStorage.getItem(KEY)||sessionStorage.getItem(KEY);return v?JSON.parse(v):null}catch(e){return null}
}
function clearSession(){try{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY)}catch(e){}}

/* ---------- GitHub API ---------- */
function gh(method,path,body){
 return fetch(API+path,{method:method,cache:"no-store",headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+S.token,"X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:body?JSON.stringify(body):undefined})
 .then(function(r){return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null}catch(e){}
  if(!r.ok){var e=new Error((d&&d.message)||("HTTP "+r.status));e.status=r.status;throw e}return d})});
}
function ghErr(e){
 if(e&&e.status===401)return "الـ Token غير صحيح أو منتهي. اعمل Token جديد.";
 if(e&&e.status===403)return "GitHub رفض العملية (صلاحيات ناقصة أو عدد طلبات كبير). تأكد أن الـ Token عنده Contents: Read and write.";
 if(e&&e.status===404)return "المستودع أو الملف غير موجود، أو الـ Token ليس له صلاحية على هذا المستودع.";
 if(e instanceof TypeError)return "مشكلة اتصال بالإنترنت.";
 return (e&&e.message)||String(e);
}
function contentsPath(p){return "/repos/"+S.repo+"/contents/"+p.split("/").map(encodeURIComponent).join("/")}

/* Read products.json fresh from the repo */
function readData(){
 return gh("GET",contentsPath(DATA_PATH)+"?ref="+encodeURIComponent(S.branch)+"&t="+Date.now()).then(function(f){
  var d;try{d=JSON.parse(fromB64(f.content))}catch(e){throw new Error("ملف data/products.json تالف")}
  if(!d||!Array.isArray(d.products))d={products:[]};
  return{data:d,sha:f.sha};
 },function(e){if(e&&e.status===404)return{data:{products:[]},sha:null};throw e});
}
/* Read-modify-write with automatic retry if someone else changed the file meanwhile */
function mutate(fn,message){
 var tries=0;
 function once(){
  return readData().then(function(cur){
   fn(cur.data);
   var body={message:message,content:toB64(JSON.stringify(cur.data,null,2)+"\n"),branch:S.branch};
   if(cur.sha)body.sha=cur.sha;
   return gh("PUT",contentsPath(DATA_PATH),body).then(function(){S.rows=cur.data.products;return cur.data});
  }).catch(function(e){
   if((e.status===409||e.status===422)&&++tries<4)return once();
   throw e;
  });
 }
 return once();
}
function uploadImage(name,blob){
 return blobToB64(blob).then(function(b64){return gh("PUT",contentsPath(IMG_DIR+name),{message:"Add product image",content:b64,branch:S.branch})});
}
function deleteImage(path){
 if(!path||path.indexOf(IMG_DIR)!==0)return Promise.resolve();
 return gh("GET",contentsPath(path)+"?ref="+encodeURIComponent(S.branch)).then(function(f){
  return gh("DELETE",contentsPath(path),{message:"Remove product image",sha:f.sha,branch:S.branch})
 }).catch(function(){});
}

/* ---------- login ---------- */
$("#repo").value=guessRepo();
function login(token,repo,remember,silent){
 S.token=token.trim();S.repo=repo.trim().replace(/^https?:\/\/github\.com\//i,"").replace(/\.git$/i,"").replace(/\/$/,"");
 if(!/^[\w.-]+\/[\w.-]+$/.test(S.repo)){$("#loginErr").textContent="اكتب المستودع بالشكل: username/repo-name";return Promise.resolve()}
 return gh("GET","/repos/"+S.repo).then(function(r){
  if(!r.permissions||!r.permissions.push)throw new Error("الـ Token للقراءة فقط. لازم صلاحية Contents: Read and write.");
  S.branch=r.default_branch||"main";
  saveSession(remember);
  $("#who").textContent=S.repo;show(true);return load();
 }).catch(function(e){
  if(silent){clearSession();show(false);return}
  $("#loginErr").textContent=ghErr(e);show(false);
 });
}
$("#loginForm").addEventListener("submit",function(e){
 e.preventDefault();$("#loginErr").textContent="";var b=$("#loginBtn");b.disabled=true;
 login($("#token").value,$("#repo").value,$("#remember").checked,false).then(function(){b.disabled=false;$("#token").value=""});
});
$("#logout").addEventListener("click",function(){clearSession();S.token="";S.rows=[];show(false)});
var sess=loadSession();
if(sess&&sess.token&&sess.repo){$("#repo").value=sess.repo;login(sess.token,sess.repo,!!localStorage.getItem(KEY),true)}

/* ---------- list ---------- */
$("#fcat").innerHTML='<option value="">كل الأقسام</option>'+CATEGORIES.map(function(c){return'<option value="'+c.id+'">'+esc(CAT[c.id])+"</option>"}).join("");
$("#category").innerHTML='<option value="">اختر القسم…</option>'+CATEGORIES.map(function(c){return'<option value="'+c.id+'">'+esc(CAT[c.id])+"</option>"}).join("");

function load(){
 return readData().then(function(cur){S.rows=cur.data.products;render()}).catch(function(e){toast("تعذر تحميل المنتجات: "+ghErr(e),5000)});
}
function imgSrc(p){return p.image?"../"+p.image:"../images/favicon.png"}
function stockState(n){n=Number(n)||0;return n<1?"out":n<=3?"low":"ok"}
function render(){
 var q=$("#q").value.trim().toLowerCase(),c=$("#fcat").value,st=$("#fstock").value;
 var out=0,low=0;S.rows.forEach(function(p){var s=stockState(p.stock);if(s==="out")out++;else if(s==="low")low++});
 $("#sTotal").textContent=S.rows.length;$("#sOut").textContent=out;$("#sLow").textContent=low;
 var list=S.rows.filter(function(p){
  if(c&&p.category!==c)return false;
  if(st&&stockState(p.stock)!==st)return false;
  return !q||[p.name_ar,p.name_en,p.desc_ar,p.desc_en].join(" ").toLowerCase().indexOf(q)>-1});
 $("#count").textContent=list.length+" من "+S.rows.length+" منتج";
 $("#list").innerHTML=list.length?list.map(function(p){
  var price=p.price>0?(p.sale_price?"<s>"+egp(p.price)+"</s> "+egp(p.sale_price):egp(p.price)):"السعر عند الطلب";
  var ss=stockState(p.stock),sl=ss==="out"?'<span class="tag out">نفد</span> ':ss==="low"?'<span class="tag low">منخفض</span> ':"";
  return'<div class="item"><img src="'+esc(imgSrc(p))+'" alt="" width="72" height="72" loading="lazy"><div><b>'+esc(p.name_ar)+'</b><span class="en">'+esc(p.name_en)+'</span><div class="meta">'+esc(CAT[p.category]||p.category)+' · <span class="pr">'+price+'</span> · '+sl+'<span class="tag'+(p.available?"":" off")+'">'+(p.available?"ظاهر":"مخفي")+'</span></div></div>'+
  '<div class="acts"><div class="stk" title="الكمية في المخزون"><button type="button" data-dec="'+esc(p.id)+'" aria-label="-">−</button><input type="number" min="0" step="1" inputmode="numeric" value="'+Number(p.stock||0)+'" data-stk="'+esc(p.id)+'" aria-label="الكمية"><button type="button" data-inc="'+esc(p.id)+'" aria-label="+">+</button></div>'+
  '<button class="btn ghost sm" data-tog="'+esc(p.id)+'" type="button">'+(p.available?"إخفاء":"إظهار")+'</button><button class="btn ghost sm" data-edit="'+esc(p.id)+'" type="button">تعديل</button><button class="btn del sm" data-del="'+esc(p.id)+'" type="button">حذف</button></div></div>'}).join(""):'<p class="muted">'+(S.rows.length?"لا توجد منتجات مطابقة للبحث.":"لا توجد منتجات بعد. اضغط «+ إضافة منتج» لإضافة أول منتج.")+"</p>";
}
["#q","#fcat","#fstock"].forEach(function(s){$(s).addEventListener("input",render)});

/* ---------- quick stock / hide / delete ---------- */
function find(id){return S.rows.filter(function(x){return x.id===id})[0]}
function setBusy(b){S.busy=b;document.querySelectorAll("#list button,#list input").forEach(function(e){e.disabled=b})}
function run(promise,okMsg){
 setBusy(true);
 return promise.then(function(){render();if(okMsg)toast(okMsg)},function(e){toast("تعذر الحفظ: "+ghErr(e),5000);return load()}).then(function(){setBusy(false)});
}
function stockDelta(id,d){
 var p=find(id);if(!p)return;
 return run(mutate(function(data){var x=data.products.filter(function(y){return y.id===id})[0];if(!x)throw new Error("المنتج غير موجود");x.stock=Math.max(0,(parseInt(x.stock,10)||0)+d)},"Stock: "+p.name_en+" ("+(d>0?"+":"")+d+")"),"تم تحديث المخزون ✓");
}
function stockSet(id,n){
 var p=find(id);if(!p)return;
 if(!Number.isInteger(n)||n<0){toast("اكتب كمية صحيحة (٠ أو أكثر)");render();return}
 return run(mutate(function(data){var x=data.products.filter(function(y){return y.id===id})[0];if(!x)throw new Error("المنتج غير موجود");x.stock=n},"Stock: "+p.name_en+" = "+n),"تم تحديث المخزون ✓");
}
$("#list").addEventListener("click",function(e){
 if(S.busy)return;
 var b=e.target.closest("button");if(!b)return;
 var id=b.dataset.edit||b.dataset.del||b.dataset.tog||b.dataset.inc||b.dataset.dec,p=find(id);if(!p)return;
 if(b.dataset.edit)openForm(p);
 else if(b.dataset.inc)stockDelta(id,1);
 else if(b.dataset.dec)stockDelta(id,-1);
 else if(b.dataset.tog){run(mutate(function(data){var x=data.products.filter(function(y){return y.id===id})[0];if(x)x.available=!x.available},(p.available?"Hide: ":"Show: ")+p.name_en),p.available?"تم إخفاء المنتج":"المنتج ظاهر الآن")}
 else if(b.dataset.del&&confirm("حذف «"+p.name_ar+"» نهائياً؟ لا يمكن التراجع.")){
  var img=p.image;
  run(mutate(function(data){data.products=data.products.filter(function(y){return y.id!==id})},"Delete: "+p.name_en).then(function(){return deleteImage(img)}),"تم حذف المنتج");
 }
});
$("#list").addEventListener("change",function(e){
 var i=e.target.closest("input[data-stk]");if(!i||S.busy)return;
 stockSet(i.dataset.stk,Number(i.value));
});

/* ---------- add / edit form ---------- */
function openForm(p){
 S.editing=p||null;$("#dtitle").textContent=p?"تعديل منتج":"إضافة منتج";$("#ferr").textContent="";$("#file").value="";$("#rmImg").checked=false;
 ["name_ar","name_en","desc_ar","desc_en","category"].forEach(function(k){$("#"+k).value=p?(p[k]||""):""});
 $("#price").value=p?p.price:"";$("#sale_price").value=p&&p.sale_price?p.sale_price:"";$("#stock").value=p?Number(p.stock||0):0;$("#available").checked=p?p.available!==false:true;
 var has=!!(p&&p.image);$("#prev").hidden=!has;$("#rmWrap").hidden=!has;if(has)$("#prev").src=imgSrc(p);
 $("#dlg").showModal();
}
$("#addBtn").addEventListener("click",function(){openForm(null)});
$("#cancel").addEventListener("click",function(){$("#dlg").close()});
$("#file").addEventListener("change",function(){var f=this.files[0];if(f){$("#prev").src=URL.createObjectURL(f);$("#prev").hidden=false}});

function resize(file){return new Promise(function(res,rej){
 var i=new Image(),u=URL.createObjectURL(file);
 i.onload=function(){var s=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement("canvas");
  c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
  URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(new Error("تعذر معالجة الصورة"))},"image/jpeg",.82)};
 i.onerror=function(){rej(new Error("الملف ليس صورة صالحة"))};i.src=u})}
function num(v){return v===""?null:Number(v)}

$("#pform").addEventListener("submit",function(e){
 e.preventDefault();var err=$("#ferr");err.textContent="";
 var rec={name_ar:$("#name_ar").value.trim(),name_en:$("#name_en").value.trim(),desc_ar:$("#desc_ar").value.trim(),desc_en:$("#desc_en").value.trim(),
  category:$("#category").value,price:num($("#price").value),sale_price:num($("#sale_price").value),stock:Number($("#stock").value),available:$("#available").checked};
 if(!rec.name_ar||!rec.name_en)return err.textContent="اكتب اسم المنتج بالعربي والإنجليزي.";
 if(!rec.category)return err.textContent="اختر القسم.";
 if(!Number.isInteger(rec.stock)||rec.stock<0)return err.textContent="اكتب كمية صحيحة (٠ أو أكثر).";
 if(rec.price==null||isNaN(rec.price)||rec.price<0)return err.textContent="اكتب سعراً صحيحاً (٠ أو أكثر).";
 if(rec.sale_price!=null&&!(rec.sale_price>0&&rec.sale_price<rec.price))return err.textContent="سعر الخصم لازم يكون أكبر من ٠ وأقل من السعر. اتركه فارغاً لو مفيش خصم.";
 var btn=$("#saveBtn"),file=$("#file").files[0],editing=S.editing,old=editing?editing.image:"",imgPath=old,uploaded=null;btn.disabled=true;
 var chain=Promise.resolve();
 if(file){chain=resize(file).then(function(blob){var name=uid()+".jpg";uploaded=IMG_DIR+name;return uploadImage(name,blob)}).then(function(){imgPath=uploaded})}
 else if($("#rmImg").checked)imgPath="";
 chain.then(function(){
  rec.image=imgPath||"";
  return mutate(function(data){
   if(editing){var x=data.products.filter(function(y){return y.id===editing.id})[0];if(!x)throw new Error("المنتج لم يعد موجوداً");Object.keys(rec).forEach(function(k){x[k]=rec[k]})}
   else{rec.id=uid();rec.created_at=new Date().toISOString();data.products.unshift(rec)}
  },(editing?"Edit: ":"Add: ")+rec.name_en);
 }).then(function(){
  if(old&&old!==imgPath)deleteImage(old);
  $("#dlg").close();render();toast("تم الحفظ ✓ — هيظهر في المتجر خلال دقيقة تقريباً",4000);
 }).catch(function(x){
  if(uploaded)deleteImage(uploaded);
  err.textContent="تعذر الحفظ: "+ghErr(x);
 }).then(function(){btn.disabled=false});
});

/* ---------- backup ---------- */
$("#exportBtn").addEventListener("click",function(){
 var blob=new Blob([JSON.stringify({products:S.rows},null,2)],{type:"application/json"}),a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download="products-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();
});
})();
