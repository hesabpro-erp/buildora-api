'use strict';
/* Engine-owned checkout for generated stores.
   The model may style a checkout, but the one that ships is this page: it reads
   the cart the shop page wrote, posts the order through the live data runtime,
   and shows the real order id or the real error. Nothing here can quietly do
   nothing. */

function checkoutHtml(project, tables) {
  const name = String(project.name || 'Store');
  const lang = project.lang === 'ar' ? 'ar' : 'en';
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const orderTable = (tables || []).find((t) => /order/i.test(t) && !/item/i.test(t)) || 'orders';
  const itemTable = (tables || []).find((t) => /order_?items?/i.test(t)) || null;
  const T = (en, ar) => (lang === 'ar' ? ar : en);
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} — ${T('Checkout', 'إتمام الطلب')}</title>
<link rel="stylesheet" href="assets/styles.css">
</head>
<body>
<header class="nav"><div class="container nav__inner" style="display:flex;justify-content:space-between;align-items:center;gap:16px">
  <a class="nav__brand" href="index.html">${name}</a>
  <nav class="nav__links"><a class="nav__link" href="shop.html">${T('Shop', 'المتجر')}</a>
  <a class="nav__link" href="cart.html">${T('Cart', 'السلة')}</a></nav>
</div></header>
<main class="container section" style="max-width:820px">
  <h1 class="section__title">${T('Checkout', 'إتمام الطلب')}</h1>
  <div class="card" style="padding:22px">
    <div id="summary" class="stack" style="gap:8px;margin-bottom:18px"></div>
    <form id="form" class="stack" style="gap:12px">
      <div class="field"><label class="field__label">${T('Full name', 'الاسم بالكامل')}</label><input class="input" id="customer_name" required></div>
      <div class="field"><label class="field__label">${T('Email', 'البريد')}</label><input class="input" id="customer_email" type="email" required></div>
      <div class="field"><label class="field__label">${T('Shipping address', 'عنوان الشحن')}</label><input class="input" id="shipping_address" required></div>
      <button class="btn btn--primary" id="submit" type="submit">${T('Place order', 'تأكيد الطلب')}</button>
    </form>
    <p id="msg" class="muted" style="margin-top:14px"></p>
  </div>
</main>
<script src="assets/buildora-data.js"></script>
<script>
(function () {
  var ORDER_TABLE = ${JSON.stringify(orderTable)};
  var ITEM_TABLE = ${JSON.stringify(itemTable)};
  var T = function (en, ar) { return document.documentElement.lang === 'ar' ? ar : en; };
  var msg = document.getElementById('msg');

  function findCart() {
    var keys = ['buildora_cart'];
    try { for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) {}
    for (var k = 0; k < keys.length; k++) {
      try {
        var raw = localStorage.getItem(keys[k]);
        if (!raw || raw.charAt(0) !== '[') continue;
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length && (arr[0].price != null || arr[0].unit_price != null)) return arr;
      } catch (e) {}
    }
    return [];
  }

  var cart = findCart();
  var total = cart.reduce(function (a, it) { return a + (Number(it.price || it.unit_price || 0) * Number(it.quantity || it.qty || 1)); }, 0);
  document.getElementById('summary').innerHTML = cart.length
    ? cart.map(function (it) {
        return '<div style="display:flex;justify-content:space-between"><span>' + (it.name || it.title || 'Item') +
          ' × ' + (it.quantity || it.qty || 1) + '</span><span>$' + (Number(it.price || it.unit_price || 0) * Number(it.quantity || it.qty || 1)).toFixed(2) + '</span></div>';
      }).join('') + '<div style="display:flex;justify-content:space-between;font-weight:700;border-top:1px solid var(--border,#e6e0d6);padding-top:8px"><span>' +
      T('Total', 'الإجمالي') + '</span><span>$' + total.toFixed(2) + '</span></div>'
    : '<p class="muted">' + T('Your cart is empty. Add something from the shop first.', 'سلتك فاضية. ضيف حاجة من المتجر الأول.') + '</p>';

  document.getElementById('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!cart.length) { msg.textContent = T('Your cart is empty.', 'سلتك فاضية.'); return; }
    var btn = document.getElementById('submit');
    btn.disabled = true;
    msg.textContent = T('Placing your order…', 'بنسجل طلبك…');
    window.Buildora.create(ORDER_TABLE, {
      customer_name: document.getElementById('customer_name').value,
      customer_email: document.getElementById('customer_email').value,
      shipping_address: document.getElementById('shipping_address').value,
      total_amount: total,
      items: cart,
      status: 'new'
    }).then(function (res) {
      var id = res.id;
      var chain = Promise.resolve();
      if (ITEM_TABLE) {
        cart.forEach(function (it) {
          chain = chain.then(function () {
            return window.Buildora.create(ITEM_TABLE, {
              order_id: id, product_id: String(it.id || ''), name: it.name || it.title || '',
              quantity: Number(it.quantity || it.qty || 1), unit_price: Number(it.price || it.unit_price || 0)
            });
          });
        });
      }
      return chain.then(function () {
        try { localStorage.removeItem('buildora_cart'); } catch (e) {}
        msg.innerHTML = '<strong>' + T('Order placed.', 'تم تسجيل الطلب.') + '</strong> ' + T('Reference', 'رقم الطلب') + ': <code>' + id + '</code>';
        btn.textContent = T('Order placed', 'تم الطلب');
      });
    }).catch(function (err) {
      btn.disabled = false;
      msg.textContent = T('The order did not go through: ', 'الطلب متمش: ') + (err.message || err);
    });
  });
})();
</script>
</body>
</html>
`;
}

module.exports = { checkoutHtml };
