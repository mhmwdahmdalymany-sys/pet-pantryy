(function(){
"use strict";
var $=function(s){return document.querySelector(s)};
var T={
ar:{nav_shop:"المتجر",nav_about:"من نحن",nav_delivery:"التوصيل",nav_contact:"تواصل معنا",cart:"السلة",
slogan:"Happy Pets, Happy Homes",hero_sub:"كل ما تحتاجه قطتك من طعام ورمل وألعاب وإكسسوارات، يصلك إلى باب البيت.",
shop_now:"تسوق الآن",alex_only:"التوصيل داخل الإسكندرية فقط",search_ph:"ابحث عن منتج...",all:"الكل",
no_results:"لا توجد منتجات مطابقة. جرّب كلمة أخرى أو قسماً آخر.",loading:"جاري تحميل المنتجات...",load_err:"تعذر تحميل المنتجات الآن. أعد تحميل الصفحة أو تواصل معنا على واتساب.",no_products:"لا توجد منتجات متاحة حالياً.",add:"أضف إلى السلة",added:"تمت الإضافة إلى السلة",out_stock:"نفد من المخزون",stock_left:"المتاح: ",order_saved:"جاري فتح واتساب لإرسال طلبك...",stock_changed:"تم تحديث السلة حسب المخزون المتاح. راجع الكميات ثم أعد المحاولة.",
price_req:"السعر عند الطلب",currency:"ج.م",your_cart:"سلة المشتريات",total:"الإجمالي",
fee_note:"الإجمالي لا يشمل رسوم التوصيل، وسنؤكدها معك على واتساب.",
f_name:"الاسم",f_phone:"رقم الهاتف",f_addr:"عنوان التوصيل (الإسكندرية)",f_notes:"ملاحظات (اختياري)",
checkout:"إتمام الطلب عبر واتساب",clear:"إفراغ السلة",empty_cart:"سلتك فارغة. أضف منتجاً من المتجر.",remove:"حذف",
e_name:"من فضلك اكتب اسمك.",e_phone:"اكتب رقم هاتف مصري صحيح، مثل 01012345678.",e_addr:"اكتب عنوان التوصيل بالتفصيل داخل الإسكندرية.",
about_txt:"Pet Pantry متجر مصري متخصص في مستلزمات القطط. نختار المنتجات بعناية ليحصل كل قط على غذاء وراحة ولعب يستحقها، ولتكون حياتك مع قطتك أسهل وأسعد. شعارنا: Happy Pets, Happy Homes.",
del1:"نوصّل داخل الإسكندرية فقط.",del2:"عند إتمام الطلب نطلب منك عنوان التوصيل ورقم هاتفك.",del3:"يتم تأكيد الطلب ورسوم التوصيل ومواعيد التسليم معك على واتساب.",del4:"الدفع يتم عند الاستلام أو حسب ما نتفق عليه على واتساب.",
contact_txt:"لأي سؤال أو طلب خاص، راسلنا على واتساب وسنرد عليك في أقرب وقت.",chat_wa:"تحدث معنا على واتساب",phone:"الهاتف",email:"البريد",
msg_hi:"مرحباً Pet Pantry 🐾\nأود تقديم طلب جديد:",msg_qty:"الكمية",msg_total:"الإجمالي",msg_nofee:"(بدون رسوم التوصيل)",
msg_name:"الاسم",msg_phone:"الهاتف",msg_addr:"العنوان (الإسكندرية)",msg_notes:"ملاحظات",msg_req:"السعر عند الطلب",msg_each:"للقطعة",
msg_contact:"مرحباً Pet Pantry 🐾\nلدي استفسار."},
en:{nav_shop:"Shop",nav_about:"About Us",nav_delivery:"Delivery",nav_contact:"Contact Us",cart:"Cart",
slogan:"Happy Pets, Happy Homes",hero_sub:"Food, litter, toys and accessories your cat will love, delivered to your door.",
shop_now:"Shop now",alex_only:"Delivery within Alexandria only",search_ph:"Search products...",all:"All",
no_results:"No matching products. Try another word or category.",loading:"Loading products...",load_err:"Could not load products right now. Reload the page or contact us on WhatsApp.",no_products:"No products are available right now.",add:"Add to Cart",added:"Added to cart",out_stock:"Out of stock",stock_left:"Available: ",order_saved:"Opening WhatsApp to send your order...",stock_changed:"Your cart was updated to match available stock. Please review and try again.",
price_req:"Price on request",currency:"EGP",your_cart:"Your Cart",total:"Total",
fee_note:"Total does not include delivery fee, which we confirm with you on WhatsApp.",
f_name:"Name",f_phone:"Phone number",f_addr:"Delivery address (Alexandria)",f_notes:"Notes (optional)",
checkout:"Order via WhatsApp",clear:"Clear cart",empty_cart:"Your cart is empty. Add a product from the shop.",remove:"Remove",
e_name:"Please enter your name.",e_phone:"Enter a valid Egyptian phone number, e.g. 01012345678.",e_addr:"Please enter your full delivery address in Alexandria.",
about_txt:"Pet Pantry is an Egyptian shop dedicated to cat supplies. We choose our products with care so every cat gets the food, comfort and play it deserves, and life with your cat is easier and happier. Our promise: Happy Pets, Happy Homes.",
del1:"We deliver within Alexandria only.",del2:"At checkout we ask for your delivery address and phone number.",del3:"We confirm your order, delivery fee and delivery time with you on WhatsApp.",del4:"Payment is on delivery, or as agreed with you on WhatsApp.",
contact_txt:"For any question or special request, message us on WhatsApp and we will reply as soon as possible.",chat_wa:"Chat on WhatsApp",phone:"Phone",email:"Email",
msg_hi:"Hello Pet Pantry 🐾\nI would like to place an order:",msg_qty:"Qty",msg_total:"Total",msg_nofee:"(excluding delivery fee)",
msg_name:"Name",msg_phone:"Phone",msg_addr:"Address (Alexandria)",msg_notes:"Notes",msg_req:"Price on request",msg_each:"each",
msg_contact:"Hello Pet Pantry 🐾\nI have a question."}
};
var PRODS=[],byId={},state="loading";
var lang=lsGet("pp_lang")==="en"?"en":"ar", cat="all", q="", cart={};

function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function loadCart(){var c={};try{var r=JSON.parse(lsGet("pp_cart"));
 if(r&&typeof r==="object")Object.keys(r).forEach(function(id){var n=parseInt(r[id],10);if(byId[id]&&n>0&&byId[id].stock>0)c[id]=Math.min(n,byId[id].stock,99)})}catch(e){}return c}
function saveCart(){lsSet("pp_cart",JSON.stringify(cart))}
function t(k){return T[lang][k]}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function nm(p){return p["name_"+lang]||p.name_en||p.name_ar}
function num(n){return Number(n).toLocaleString(lang==="ar"?"ar-EG":"en-US")}
function money(n){return num(n)+" "+t("currency")}
function priceOf(p){return p.price>0?(p.old?"<s>"+money(p.old)+"</s> ":"")+money(p.price):t("price_req")}
function ph(p){var c=CATEGORIES.filter(function(x){return x.id===p.category})[0];
 var l=c?c[lang]:"";var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#E6F3F3"/><g fill="#129395" opacity=".6"><ellipse cx="150" cy="170" rx="46" ry="36"/><ellipse cx="94" cy="128" rx="17" ry="24"/><ellipse cx="128" cy="94" rx="17" ry="24"/><ellipse cx="172" cy="94" rx="17" ry="24"/><ellipse cx="206" cy="128" rx="17" ry="24"/></g></svg>';
 return "data:image/svg+xml,"+encodeURIComponent(svg)}
function img(p){return p.image?p.image:ph(p)}
function catName(id){var c=CATEGORIES.filter(function(x){return x.id===id})[0];return c?c[lang]:""}

/* ---- language / static text ---- */
function applyLang(){
 var h=document.documentElement;h.lang=lang;h.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(function(e){e.textContent=t(e.getAttribute("data-i18n"))});
 document.querySelectorAll("[data-i18n-ph]").forEach(function(e){e.placeholder=t(e.getAttribute("data-i18n-ph"))});
 $("#langBtn").textContent=lang==="ar"?"EN":"العربية";
 $("#contactWa").href=waLink(t("msg_contact"));
 var info=[];info.push(t("phone")+": "+'<a href="tel:+'+esc(SITE.whatsappNumber)+'" dir="ltr">'+esc(SITE.phoneDisplay)+"</a>");
 if(SITE.email)info.push(t("email")+": "+'<a href="mailto:'+esc(SITE.email)+'">'+esc(SITE.email)+"</a>");
 $("#contactInfo").innerHTML=info.join("<br>");
 var names={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",youtube:"YouTube",x:"X"};
 $("#socials").innerHTML=Object.keys(SITE.social||{}).filter(function(k){return SITE.social[k]}).map(function(k){
  return '<a href="'+esc(SITE.social[k])+'" target="_blank" rel="noopener">'+(names[k]||esc(k))+"</a>"}).join("");
 renderCats();renderGrid();renderCart();
}
function waLink(text){return "https://wa.me/"+String(SITE.whatsappNumber).replace(/\D/g,"")+"?text="+encodeURIComponent(text)}

/* ---- shop ---- */
function renderCats(){
 var all=[{id:"all"}].concat(CATEGORIES);
 $("#cats").innerHTML=all.map(function(c){
  return '<button class="cat" role="tab" type="button" data-cat="'+esc(c.id)+'" aria-selected="'+(c.id===cat)+'">'+esc(c.id==="all"?t("all"):c[lang])+"</button>"}).join("");
}
function renderGrid(){
 var s=q.trim().toLowerCase();
 var list=PRODS.filter(function(p){
  if(cat!=="all"&&p.category!==cat)return false;
  if(!s)return true;
  return [p.name_ar,p.name_en,p.desc_ar,p.desc_en,catName(p.category)].join(" ").toLowerCase().indexOf(s)>-1});
 $("#grid").innerHTML=list.map(function(p){
  return '<article class="card"><img src="'+img(p)+'" alt="'+esc(nm(p))+'" loading="lazy" width="300" height="300" data-ph="1">'+
  '<div class="cbody"><span class="ctag">'+esc(catName(p.category))+"</span><h3>"+esc(nm(p))+"</h3><p>"+esc(p["desc_"+lang]||"")+
  '</p><div class="price">'+priceOf(p)+'</div><small class="stock-note">'+t("stock_left")+num(p.stock)+'</small><button class="add" type="button" data-add="'+esc(p.id)+'" '+(p.stock<1?'disabled':'')+'>'+(p.stock<1?t("out_stock"):t("add"))+"</button></div></article>"}).join("");
 var em=$("#empty");em.hidden=list.length>0;em.textContent=t(state==="ok"?(PRODS.length?"no_results":"no_products"):state==="loading"?"loading":"load_err");
}

/* ---- cart ---- */
function count(){return Object.keys(cart).reduce(function(a,k){return a+cart[k]},0)}
function totals(){var s=0;Object.keys(cart).forEach(function(id){s+=(byId[id].price>0?byId[id].price:0)*cart[id]});return s}
function renderCart(){
 var ids=Object.keys(cart);
 $("#cartCount").textContent=num(count());
 $("#cartFoot").hidden=!ids.length;
 $("#cartItems").innerHTML=ids.length?ids.map(function(id){var p=byId[id],n=cart[id];
  return '<div class="crow"><img src="'+img(p)+'" alt="" width="60" height="60" data-ph="1"><div class="cinfo"><b>'+esc(nm(p))+"</b><span>"+priceOf(p)+
  '</span><div class="qty"><button type="button" data-dec="'+esc(id)+'" aria-label="-">−</button><b>'+num(n)+'</b><button type="button" data-inc="'+esc(id)+'" aria-label="+">+</button><button type="button" class="rm" data-rm="'+esc(id)+'">'+t("remove")+"</button></div></div>"+
  '<b>'+(p.price>0?money(p.price*n):"")+"</b></div>"}).join(""):'<p class="empty">'+t("empty_cart")+"</p>";
 $("#totalVal").textContent=money(totals());
}
function change(id,d){if(!byId[id])return;var n=(cart[id]||0)+d;if(n<=0)delete cart[id];else cart[id]=Math.min(n,byId[id].stock,99);saveCart();renderCart()}
function toast(m){var e=$("#toast");e.textContent=m;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove("show")},1600)}
function openCart(o){var d=$("#drawer");d.classList.toggle("open",o);d.setAttribute("aria-hidden",!o);$("#overlay").hidden=!o;document.body.style.overflow=o?"hidden":"";if(o)$("#closeCart").focus()}

/* ---- WhatsApp checkout ---- */
function buildMessage(f){
 var L=[t("msg_hi"),""];
 Object.keys(cart).forEach(function(id,i){var p=byId[id],n=cart[id];
  var price=p.price>0?(p.price+" EGP "+t("msg_each")+" = "+(p.price*n)+" EGP"):t("msg_req");
  L.push((i+1)+") "+nm(p)+"\n   "+t("msg_qty")+": "+n+" × "+price)});
 L.push("","*"+t("msg_total")+": "+totals()+" EGP* "+t("msg_nofee"),"");
 L.push(t("msg_name")+": "+f.name,t("msg_phone")+": "+f.phone,t("msg_addr")+": "+f.addr);
 if(f.notes)L.push(t("msg_notes")+": "+f.notes);
 return L.join("\n");
}
function checkout(){
 var f={name:$("#fName").value.trim(),phone:$("#fPhone").value.trim(),addr:$("#fAddr").value.trim(),notes:$("#fNotes").value.trim()};
 var digits=f.phone.replace(/[\s\-()]/g,"").replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632});
 var err="";
 if(!count())return;
 if(!f.name)err=t("e_name");
 else if(!/^(\+?20|0)?1[0125]\d{8}$/.test(digits))err=t("e_phone");
 else if(f.addr.length<8)err=t("e_addr");
 $("#formErr").textContent=err;if(err)return;
 f.phone=digits;
 var btn=$("#checkout"),before=JSON.stringify(cart);btn.disabled=true;
 /* Re-check the latest stock right before opening WhatsApp */
 loadProducts().then(function(ok){
  if(!ok){$("#formErr").textContent=t("load_err");return}
  if(JSON.stringify(cart)!==before||!count()){$("#formErr").textContent=t("stock_changed");return}
  var url=waLink(buildMessage(f));
  cart={};saveCart();renderCart();toast(t("order_saved"));
  var w=window.open(url,"_blank");if(!w)location.href=url;
 }).then(function(){btn.disabled=false},function(){btn.disabled=false});
}

/* ---- events ---- */
document.addEventListener("click",function(e){
 var b=e.target.closest("button,a");if(!b)return;
 if(b.dataset.add){if(byId[b.dataset.add]&&(cart[b.dataset.add]||0)>=byId[b.dataset.add].stock){toast(t("out_stock"));return}change(b.dataset.add,1);toast(t("added"))}
 else if(b.dataset.inc)change(b.dataset.inc,1);
 else if(b.dataset.dec)change(b.dataset.dec,-1);
 else if(b.dataset.rm){delete cart[b.dataset.rm];saveCart();renderCart()}
 else if(b.dataset.cat){cat=b.dataset.cat;renderCats();renderGrid()}
 else if(b.id==="cartBtn")openCart(true);
 else if(b.id==="closeCart")openCart(false);
 else if(b.id==="checkout")checkout();
 else if(b.id==="clearCart"){cart={};saveCart();renderCart()}
 else if(b.id==="langBtn"){lang=lang==="ar"?"en":"ar";lsSet("pp_lang",lang);applyLang()}
 else if(b.id==="menuBtn"){var o=$("#nav").classList.toggle("open");b.setAttribute("aria-expanded",o)}
 else if(b.closest("#nav"))$("#nav").classList.remove("open");
});
$("#overlay").addEventListener("click",function(){openCart(false)});
document.addEventListener("keydown",function(e){if(e.key==="Escape")openCart(false)});
$("#search").addEventListener("input",function(e){q=e.target.value;renderGrid()});
$("#yr").textContent=new Date().getFullYear();
$("#overlay").hidden=true;
document.addEventListener("error",function(e){var i=e.target;if(i&&i.tagName==="IMG"&&i.dataset.ph&&!i.dataset.done){i.dataset.done="1";i.src=ph({})}},true);
function loadProducts(){
 return fetch("data/products.json?t="+Date.now(),{cache:"no-store"})
 .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
 .then(function(data){
  var rows=(data&&data.products)||[];
  PRODS=rows.filter(function(r){return r.available!==false}).map(function(r){var pr=Number(r.price)||0,sp=r.sale_price!=null?Number(r.sale_price):0,sale=sp>0&&sp<pr;
   return{id:String(r.id),category:r.category,name_ar:r.name_ar||"",name_en:r.name_en||"",desc_ar:r.desc_ar||"",desc_en:r.desc_en||"",price:sale?sp:pr,old:sale?pr:0,stock:Math.max(0,parseInt(r.stock,10)||0),
    image:r.image?String(r.image):""}});
  byId={};PRODS.forEach(function(p){byId[p.id]=p});
  cart=loadCart();saveCart();state="ok";renderGrid();renderCart();return true;
 }).catch(function(){state="err";renderGrid();return false});
}
applyLang();loadProducts();
})();
