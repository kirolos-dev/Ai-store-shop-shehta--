var defProds = [
    { id: 1, name: "IPhone 15 Pro Max", cat: "devices", brand: "", desc: "مساحة 512 جيجا، بطارية 100% كسر زيرو", price: 55000, discount: 2000, img: "" },
    { id: 2, name: "Anker PowerLine C to C", cat: "cables", brand: "anker", desc: "كابل متين شحن سريع", price: 850, discount: 100, img: "" }
];
var fbURL = "https://firebaseio.com", clicks = 0;
var products = defProds; fetch(fbURL + "products.json").then(r => r.json()).then(d => { if(d) { products = Object.values(d); renderProducts(); } });
var ordersLog = []; fetch(fbURL + "orders.json").then(r => r.json()).then(d => { if(d) { ordersLog = Object.values(d); renderAdminOrders(); updateOrderCount(); } });
var ownerPhone = "201108134126"; 
var currentCategory = 'all', currentBrandFilter = '';

function updateOrderCount() {
    var b = document.getElementById('order-count-badge'); if (b) b.innerText = ordersLog.length + " طلبات";
}
function checkAutoLogin() {
    if (localStorage.getItem('ai_store_session')) {
        if (document.getElementById('auth-section')) document.getElementById('auth-section').style.display = 'none';
        if (document.getElementById('store-section')) document.getElementById('store-section').style.display = 'block';
    }
}
function renderProducts() {
    var d = document.getElementById('products-display'); if (!d) return; d.innerHTML = '';
    var f = products.filter(function(p) { return currentCategory === 'all' || p.cat === currentCategory; });
    if (currentBrandFilter !== '') { f = f.filter(function(p) { return p.brand === currentBrandFilter; }); }
    if (f.length === 0) { d.innerHTML = '<p style="text-align:center; grid-column:1/-1; color:#888; padding:40px;">لا يوجد معروضات حالياً.</p>'; return; }
    f.forEach(function(p) {
        var finalPrice = p.price - p.discount;
        var imgTag = p.img ? '<img src="' + p.img + '" class="product-image" style="width:100%; max-height:200px; object-fit:contain; border-radius:6px; margin-bottom:10px;">' : '';
        var discText = p.discount > 0 ? '<span style="position:absolute; top:10px; left:10px; background:red; color:#fff; padding:2px 8px; border-radius:5px; font-size:0.8rem; z-index:10;">خصم ' + p.discount + ' ج.م</span>' : '';
        var bText = p.brand ? '<span class="product-brand-tag">' + p.brand.toUpperCase() + '</span>' : '';
        var card = document.createElement('div'); card.className = 'product-card'; card.style.position = 'relative';
        card.innerHTML = discText + imgTag + '<div class="product-details">' + bText + '<h4 style="color:var(--gold);">' + p.name + '</h4><p style="font-size:0.85rem; color:#ccc;">' + p.desc + '</p><div class="price-container"><div><span class="current-price">' + finalPrice + ' ج.م</span></div><button class="btn-premium" style="width:auto; padding:5px 12px; font-size:0.85rem;" onclick="openOrderModal(\'' + p.name + '\', ' + finalPrice + ')">اطلب الآن</button></div></div>';
        d.appendChild(card);
    });
}
function renderAdminOrders() {
    var l = document.getElementById('orders-log-list'); if (!l) return; l.innerHTML = '';
    if (ordersLog.length === 0) { l.innerHTML = '<p style="text-align:center; color:#666;">لا توجد طلبات.</p>'; return; }
    JSON.parse(JSON.stringify(ordersLog)).reverse().forEach(function(o) {
        if(o && o.name) {
            var div = document.createElement('div'); div.style.cssText = "background:#000; padding:12px; margin-bottom:10px; border-radius:6px; border-right:4px solid #00ffcc;";
            div.innerHTML = '<p><strong>العميل:</strong> ' + o.name + '</p><p><strong>التلفون:</strong> ' + o.phone + '</p><p><strong>العنوان:</strong> ' + o.address + '</p><p style="color:var(--gold);"><strong>الطلب:</strong> ' + o.item + '</p>';
            l.appendChild(div);
        }
    });
}
function openOrderModal(n, pr) {
    if (document.getElementById('ordered-item-details')) document.getElementById('ordered-item-details').value = n + ' - السعر: ' + pr + ' ج.م';
    if (document.getElementById('order-modal')) document.getElementById('order-modal').style.display = 'flex';
}
function closeOrderModal() { if (document.getElementById('order-modal')) document.getElementById('order-modal').style.display = 'none'; }
function closeAdmin() { if (document.getElementById('secret-admin')) document.getElementById('secret-admin').style.display = 'none'; }
function toggleAdminBrandSelect() {
    var cat = document.getElementById('prod-cat').value;
    if (document.getElementById('admin-brand-group')) {
        document.getElementById('admin-brand-group').style.display = (cat !== 'devices' && cat !== 'cases') ? 'block' : 'none';
    }
}
function saveOwnerPhone() {
    var p = document.getElementById('config-owner-phone').value;
    if (p) { ownerPhone = p; localStorage.setItem('ai_store_owner_phone', p); if (document.getElementById('display-owner-phone')) document.getElementById('display-owner-phone').innerText = "اتصل بنا: " + p; alert("تم الحفظ!"); }
}
function addNewProduct() {
    var cat = document.getElementById('prod-cat').value, brand = (cat !== 'devices' && cat !== 'cases') ? document.getElementById('prod-brand').value : '', name = document.getElementById('prod-name').value, img = document.getElementById('prod-img').value, desc = document.getElementById('prod-desc').value, price = parseFloat(document.getElementById('prod-price').value) || 0, discount = parseFloat(document.getElementById('prod-discount').value) || 0;
    if (!name || price <= 0) { alert("أدخل البيانات صحيحة!"); return; }
    var newP = { id: Date.now(), name: name, cat: cat, brand: brand, desc: desc, price: price, discount: discount, img: img };
    fetch(fbURL + "products.json", { method: "POST", body: JSON.stringify(newP) }).then(() => { products.push(newP); alert("تم الرفع للجميع!"); renderProducts(); });
}
window.onload = function() {
    document.body.onclick = function() { clicks++; setTimeout(() => { clicks = 0; }, 1000); if(clicks === 3) { clicks = 0; var pass = prompt("أدخل كلمة سر المدير:"); if(pass === "444000" && document.getElementById('secret-admin')) document.getElementById('secret-admin').style.display = 'block'; } };
    if (document.getElementById('display-owner-phone')) document.getElementById('display-owner-phone').innerText = "اتصل بنا: " + ownerPhone;
    if (document.getElementById('config-owner-phone')) document.getElementById('config-owner-phone').value = ownerPhone;
    var cats = ['all', 'devices', 'cases', 'speakers', 'cables', 'chargers'];
    cats.forEach(function(c) {
        var el = document.getElementById('btn-cat-' + c);
        if (el) el.onclick = function() {
            currentCategory = c; currentBrandFilter = ''; document.querySelectorAll('.cat-btn').forEach(function(b) { b.classList.remove('active'); }); el.classList.add('active');
            if (document.getElementById('brands-section')) {
                document.getElementById('brands-section').style.display = (c !== 'devices' && c !== 'cases' && c !== 'all') ? 'grid' : 'none';
            }
            renderProducts();
        };
    });
    var brnds = ["sia", "oraimo", "anker", "acefast", "ugreen", "snzou", "foneng", "sikenai", "green", "momo", "momax", "joyroom", "xscoot", "belkin", "ravpower"];
    brnds.forEach(function(b) {
        var btn = document.getElementById('brnd-' + b);
        if (btn) btn.onclick = function() { currentBrandFilter = b; document.querySelectorAll('.brand-item-btn').forEach(function(x) { x.classList.remove('active'); }); btn.classList.add('active'); renderProducts(); };
    });
    if (document.getElementById('btn-close-modal')) document.getElementById('btn-close-modal').onclick = closeOrderModal;
    if (document.getElementById('btn-admin-close')) document.getElementById('btn-admin-close').onclick = closeAdmin;
    if (document.getElementById('btn-save-phone')) document.getElementById('btn-save-phone').onclick = saveOwnerPhone;
    if (document.getElementById('btn-add-product')) document.getElementById('btn-add-product').onclick = addNewProduct;
    if (document.getElementById('prod-cat')) document.getElementById('prod-cat').onchange = toggleAdminBrandSelect;
    if (document.getElementById('login-form')) { document.getElementById('login-form').onsubmit = function(e) { e.preventDefault(); localStorage.setItem('ai_store_session', document.getElementById('user-identifier').value); checkAutoLogin(); }; }
    if (document.getElementById('google-login-btn')) document.getElementById('google-login-btn').onclick = function() { localStorage.setItem('ai_store_session', 'Google_User'); checkAutoLogin(); };
    if (document.getElementById('order-form')) {
        document.getElementById('order-form').onsubmit = function(e) {
            e.preventDefault(); 
            var n = document.getElementById('client-name').value, ph = document.getElementById('client-phone').value, ad = document.getElementById('client-address').value, it = document.getElementById('ordered-item-details').value;
            var newO = { name: n, phone: ph, address: ad, item: it };
            var msg = "طلب جديد من متجرك 🛍️\n\n👤 الاسم: " + n + "\n📞 التليفون: " + ph + "\n📍 العنوان: " + ad + "\n📦 المنتج المطلوب:\n" + it;
            
            var waUrl = new URL("https://whatsapp.com");
            waUrl.searchParams.append("phone", "201108134126");
            waUrl.searchParams.append("text", msg);
            window.open(waUrl.toString(), "_blank");
            
            fetch(fbURL + "orders.json", { method: "POST", body: JSON.stringify(newO) }).then(() => { 
                ordersLog.push(newO); updateOrderCount(); renderAdminOrders(); closeOrderModal();
            });
        };
    }
    checkAutoLogin();
};
