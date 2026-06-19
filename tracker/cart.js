/* ── Shared cart logic (localStorage) ── */
var Cart = (function () {
  var KEY = "cf_cart";

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
  }

  function add(product) {
    var items = load();
    var existing = items.find(function (i) { return i.id === product.id; });
    if (existing) {
      existing.qty += (product.qty || 1);
    } else {
      items.push(Object.assign({}, product, { qty: product.qty || 1 }));
    }
    save(items);
    updateBadge();
  }

  function remove(id) {
    save(load().filter(function (i) { return i.id !== id; }));
    updateBadge();
  }

  function updateQty(id, qty) {
    var items = load();
    var item = items.find(function (i) { return i.id === id; });
    if (item) { item.qty = Math.max(1, qty); }
    save(items);
    updateBadge();
  }

  function count() {
    return load().reduce(function (s, i) { return s + i.qty; }, 0);
  }

  function total() {
    return load().reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  }

  function updateBadge() {
    var el = document.getElementById("cart-count");
    if (el) { el.textContent = count(); el.style.display = count() > 0 ? "inline-flex" : "none"; }
  }

  function showToast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.style.display = "none"; }, 2800);
  }

  // Auto-init badge on page load
  document.addEventListener("DOMContentLoaded", updateBadge);

  return { add: add, remove: remove, updateQty: updateQty, load: load, count: count, total: total, updateBadge: updateBadge, showToast: showToast };
})();
