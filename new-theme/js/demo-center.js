/**
 * POSEIDON TECHNOLOGIES — Software Experience Center Engine (Phase 3.1)
 * Isolated under /new-theme/js/demo-center.js
 * Preserves all 4 live demos (Exper Pro, ERP Pro, Finance, Restaurant) with
 * TR/EN localization (poseidon_tech_lang), Demo Reset, and Fullscreen mode.
 */

(function () {
  "use strict";

  const VALID_APPS = ["exper", "erp", "finance", "restaurant"];
  const WHATSAPP_NUMBER = "905316640705";

  const i18n = window.PoseidonI18n;
  let currentLang = i18n ? i18n.init({ scope: "demoCenter" }) : "tr";
  let activeApp = "exper";
  let soundEnabled = true;
  let audioCtx = null;

  function t() {
    return i18n ? i18n.getDict("demoCenter", null, currentLang) : {};
  }

  const EC_DYNAMIC_MSG = {
    tr: {
      surplus: (d) => "+" + d + " Fazla",
      missing: (d) => d + " Eksik",
      toastSale: (l, o) => "Satış tamamlandı · " + o + " (" + l + ")",
      toastImported: (n) => n + " ürün kaydı CSV/Excel'den eklendi.",
      toastInvOk: (no) => no + " numaralı fatura oluşturuldu.",
      toastInvPaid: (no) => no + " tahsil edildi.",
      toastCollected: (n, a) => n + " — " + a + " tahsilat kaydedildi.",
      toastKdsSent: (tb) => tb + " mutfağa (KDS) iletildi.",
      toastBill: (tb) => tb + " için adisyon fişi hazırlandı.",
      toastClosed: (tb, m, tot) => tb + " (" + m + ") ile kapatıldı · " + tot,
      toastKdsReady: (tb) => tb + " siparişi servise hazır.",
      toastXlsxUnsupported: "Bu tarayıcı demosu yalnızca UTF-8 .csv dosyalarını destekler (.xlsx ikili formatı desteklenmez).",
      toastImportInvalid: "Dosya boş veya geçerli CSV satırı bulunamadı.",
      toastExperReloaded: "Exper Pro görünümü yenilendi (tarayıcıdaki kayıtlı eksper verileri korunur)."
    },
    en: {
      surplus: (d) => "+" + d + " Surplus",
      missing: (d) => d + " Missing",
      toastSale: (l, o) => "Sale completed · " + o + " (" + l + ")",
      toastImported: (n) => n + " product records imported from CSV/Excel.",
      toastInvOk: (no) => "Invoice " + no + " created.",
      toastInvPaid: (no) => no + " marked as paid.",
      toastCollected: (n, a) => n + " — " + a + " payment collected.",
      toastKdsSent: (tb) => tb + " sent to Kitchen Display (KDS).",
      toastBill: (tb) => "Bill preview generated for " + tb + ".",
      toastClosed: (tb, m, tot) => tb + " closed via " + m + " · " + tot,
      toastKdsReady: (tb) => tb + " order marked ready to serve.",
      toastXlsxUnsupported: "This browser demo supports UTF-8 .csv files only (binary .xlsx parsing is not supported).",
      toastImportInvalid: "The selected file is empty or contains no valid CSV rows.",
      toastExperReloaded: "Exper Pro view reloaded (saved browser inspection data is preserved)."
    },
    ru: {
      surplus: (d) => "+" + d + " Излишек",
      missing: (d) => d + " Недостача",
      toastSale: (l, o) => "Продажа завершена · " + o + " (" + l + ")",
      toastImported: (n) => "Импортировано позиций из CSV/Excel: " + n + ".",
      toastInvOk: (no) => "Счёт " + no + " создан.",
      toastInvPaid: (no) => no + " отмечен как оплаченный.",
      toastCollected: (n, a) => n + " — платёж " + a + " зафиксирован.",
      toastKdsSent: (tb) => tb + " отправлен на экран кухни (KDS).",
      toastBill: (tb) => "Сформирован пречек для " + tb + ".",
      toastClosed: (tb, m, tot) => tb + " закрыт (" + m + ") · " + tot,
      toastKdsReady: (tb) => "Заказ для " + tb + " готов к подаче.",
      toastXlsxUnsupported: "Демо поддерживает только файлы UTF-8 .csv (бинарный формат .xlsx не поддерживается).",
      toastImportInvalid: "Файл пуст или не содержит корректных строк CSV.",
      toastExperReloaded: "Окно Exper Pro обновлено (сохранённые данные осмотров в браузере сохраняются)."
    },
    ar: {
      surplus: (d) => "+" + d + " فائض",
      missing: (d) => d + " عجز",
      toastSale: (l, o) => "تم إتمام البيع · " + o + " (" + l + ")",
      toastImported: (n) => "تم استيراد " + n + " منتجًا من CSV/Excel.",
      toastInvOk: (no) => "تم إنشاء الفاتورة " + no + ".",
      toastInvPaid: (no) => "تم تحصيل الفاتورة " + no + ".",
      toastCollected: (n, a) => n + " — تم تسجيل تحصيل " + a + ".",
      toastKdsSent: (tb) => "تم إرسال " + tb + " إلى شاشة المطبخ (KDS).",
      toastBill: (tb) => "تم إعداد معاينة الفاتورة لـ " + tb + ".",
      toastClosed: (tb, m, tot) => "تم إغلاق " + tb + " عبر " + m + " · " + tot,
      toastKdsReady: (tb) => "طلب " + tb + " جاهز للتقديم.",
      toastXlsxUnsupported: "يدعم هذا العرض التجريبي ملفات .csv بترميز UTF-8 فقط (تنسيق .xlsx الثنائي غير مدعوم).",
      toastImportInvalid: "الملف فارغ أو لا يحتوي على صفوف CSV صالحة.",
      toastExperReloaded: "تمت إعادة تحميل عرض Exper Pro (تبقى بيانات الفحص المحفوظة في المتصفح كما هي)."
    }
  };

  function msgFmt(key, ...args) {
    const pack = EC_DYNAMIC_MSG[currentLang] || EC_DYNAMIC_MSG.en;
    const entry = pack[key];
    if (typeof entry === "function") return entry(...args);
    return entry || "";
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtMoney(v) {
    return "₺" + Number(v || 0).toLocaleString(t().locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("ecToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
  }

  function beep(freq = 2400, dur = 0.07) {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(0.14, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  // ===== App Metadata (Links to Product Pages, PDF Catalogs, Real Screenshots) =====
  const isNewThemeLang = /\/new-theme\/(?:tr|en|ru|ar)\//i.test(window.location.pathname);
  const isProdLang = /^\/(?:tr|en|ru|ar)\//i.test(window.location.pathname);
  const pfx = isNewThemeLang ? "../" : "";
  const rootAssetsPfx = isProdLang ? "../../new-theme/" : (isNewThemeLang ? "../../" : "../");
  const APP_META = {
    exper: {
      page: "../products/exper-pro.html",
      pdf: pfx + "../../kataloglar/Poseidon_Exper_Pro_Sunum.pdf",
      thumb: rootAssetsPfx + "assets/images/exper/exper-dashboard.webp",
      newTab: pfx + "../../demos/exper-pro/index.html?v=20261209c",
    },
    erp: {
      page: "../products/erp-pro.html",
      pdf: pfx + "../../kataloglar/Poseidon_ERP_Pro_Sunum.pdf",
      thumb: pfx + "../../assets/screens/depo-dashboard.png",
      newTab: null,
    },
    finance: {
      page: "../products/finance.html",
      pdf: pfx + "../../kataloglar/Poseidon_On_Muhasebe_Sunum.pdf",
      thumb: pfx + "../../assets/screens/arac-servis-kabul.png",
      newTab: null,
    },
    restaurant: {
      page: "../products/restaurant.html",
      pdf: pfx + "../../kataloglar/Poseidon_Restoran_Sunum.pdf",
      thumb: pfx + "../../assets/screens/resto-dashboard.png",
      newTab: null,
    },
  };

  // ===== State Initializers (Support Demo Reset) =====
  let erpInventory, erpMovements, erpCart, erpCount;
  let finBanks, finClients, finTxs, finInvoices, finInvSeq;
  let resMenu, resTables, resKds, resSelectedTable, resStats;

  function resetErpState() {
    erpInventory = [
      { barcode: "8690112", name: "Clear Packing Tape 45x100mm", category: "Ambalaj", location: "A-04", stock: 140, critical: 20, price: 45 },
      { barcode: "8690245", name: "Steel Bolt M8x40 (100 pcs)", category: "Hırdavat", location: "C-12", stock: 85, critical: 15, price: 120 },
      { barcode: "8690389", name: "Industrial Cleaner 5L", category: "Kimyasal", location: "B-02", stock: 24, critical: 10, price: 285 },
      { barcode: "8690512", name: "Extra Virgin Olive Oil 5L", category: "Gıda", location: "D-08", stock: 12, critical: 15, price: 950 },
      { barcode: "8690678", name: "Bearing 6204-2RS", category: "Hırdavat", location: "C-05", stock: 60, critical: 10, price: 75 },
      { barcode: "8690781", name: "Stretch Film 50cm", category: "Ambalaj", location: "A-08", stock: 95, critical: 25, price: 180 },
      { barcode: "8690892", name: "Silicone Sealant 310ml", category: "Kimyasal", location: "B-06", stock: 8, critical: 10, price: 65 },
      { barcode: "8690943", name: "Industrial Gloves No:10", category: "Hırdavat", location: "A-02", stock: 210, critical: 50, price: 35 },
    ];
    erpMovements = [
      { barcode: "8690112", name: "Clear Packing Tape 45x100mm", location: "A-04", qty: 3, price: 45 },
      { barcode: "8690245", name: "Steel Bolt M8x40 (100 pcs)", location: "C-12", qty: 2, price: 120 },
      { barcode: "8690389", name: "Industrial Cleaner 5L", location: "B-02", qty: 1, price: 285 },
    ];
    erpCart = [
      { barcode: "8690112", name: "Clear Packing Tape 45x100mm", qty: 2, price: 45 },
      { barcode: "8690245", name: "Steel Bolt M8x40 (100 pcs)", qty: 1, price: 120 },
    ];
    erpCount = [
      { barcode: "8690112", name: "Clear Packing Tape 45x100mm", location: "A-04", system: 140, counted: 140 },
      { barcode: "8690245", name: "Steel Bolt M8x40 (100 pcs)", location: "C-12", system: 85, counted: 84 },
      { barcode: "8690389", name: "Industrial Cleaner 5L", location: "B-02", system: 24, counted: 24 },
      { barcode: "8690512", name: "Extra Virgin Olive Oil 5L", location: "D-08", system: 12, counted: 14 },
      { barcode: "8690678", name: "Bearing 6204-2RS", location: "C-05", system: 60, counted: 60 },
    ];
  }

  function resetFinanceState() {
    finBanks = [
      { id: "b1", balance: 48500 },
      { id: "b2", balance: 184200 },
      { id: "b3", balance: 32600 },
    ];
    finClients = [
      { id: "c1", name: "Anadolu Lojistik A.Ş.", taxNo: "1020304050", balance: 28500 },
      { id: "c2", name: "Ege Gıda San. Ltd.", taxNo: "4512098731", balance: 14200 },
      { id: "c3", name: "Marmara Tekstil A.Ş.", taxNo: "7788990011", balance: 0 },
      { id: "c4", name: "Yıldız Otomotiv Ltd.", taxNo: "3344556677", balance: 9800 },
    ];
    finTxs = [
      { date: "19.11.2026", descKey: "t1", custom: null, type: "income", amount: 42000 },
      { date: "18.11.2026", descKey: "t2", custom: null, type: "expense", amount: 8400 },
      { date: "17.11.2026", descKey: "t3", custom: null, type: "income", amount: 18500 },
      { date: "15.11.2026", descKey: "t4", custom: null, type: "expense", amount: 16200 },
    ];
    finInvoices = [
      { no: "PSN2026000412", clientId: "c1", amount: 28500, paid: false },
      { no: "PSN2026000411", clientId: "c2", amount: 14200, paid: false },
      { no: "PSN2026000410", clientId: "c3", amount: 42000, paid: true },
    ];
    finInvSeq = 413;
  }

  function resetRestaurantState() {
    resMenu = [
      { id: "m1", price: 320, available: true },
      { id: "m2", price: 380, available: true },
      { id: "m3", price: 290, available: true },
      { id: "m4", price: 110, available: true },
      { id: "m5", price: 190, available: true },
      { id: "m6", price: 55, available: true },
      { id: "m7", price: 85, available: true },
      { id: "m8", price: 75, available: true },
    ];
    resTables = [
      { id: "M-01", zone: "salon", status: "occupied", items: [{ id: "m2", qty: 2 }, { id: "m6", qty: 2 }] },
      { id: "M-02", zone: "salon", status: "empty", items: [] },
      { id: "M-03", zone: "salon", status: "bill", items: [{ id: "m1", qty: 2 }, { id: "m5", qty: 1 }, { id: "m8", qty: 2 }] },
      { id: "M-04", zone: "salon", status: "empty", items: [] },
      { id: "M-05", zone: "teras", status: "occupied", items: [{ id: "m3", qty: 1 }, { id: "m7", qty: 2 }] },
      { id: "M-06", zone: "teras", status: "empty", items: [] },
      { id: "M-07", zone: "teras", status: "occupied", items: [{ id: "m4", qty: 2 }, { id: "m1", qty: 1 }] },
      { id: "M-08", zone: "teras", status: "empty", items: [] },
    ];
    resKds = [
      { tableId: "M-01", status: "preparing", items: [{ id: "m2", qty: 2 }, { id: "m6", qty: 2 }] },
      { tableId: "M-05", status: "preparing", items: [{ id: "m3", qty: 1 }, { id: "m7", qty: 2 }] },
    ];
    resSelectedTable = "M-01";
    resStats = { cash: 6420, card: 8430, closed: 19 };
  }

  resetErpState();
  resetFinanceState();
  resetRestaurantState();

  // ===== Exper Pro Loader & Reset =====
  const experFrame = document.getElementById("ecExperFrame");
  const experLoader = document.getElementById("ecExperLoader");
  const experGate = document.getElementById("ecExperGate");
  const launchExperBtn = document.getElementById("ecLaunchExperBtn");

  const EXPER_ORIGIN_ISOLATED = false;
  const EXPER_ISOLATION_MSG = {
    tr: "Güvenlik politikası gereği gömülü Exper Pro demosu ayrı origin (demo alt alan adı) aktif edilene kadar geçici olarak devre dışıdır; ürün sayfası ve PDF kataloğunu inceleyebilirsiniz.",
    en: "For storage isolation security, the embedded Exper Pro demo is temporarily paused until the separate-origin demo subdomain is active; please review the product page and PDF catalog.",
    ru: "В целях изоляции данных встроенное демо Exper Pro временно приостановлено до запуска отдельного поддомена; ознакомьтесь со страницей продукта и PDF-каталогом.",
    ar: "لأسباب تتعلق بعزل البيانات، تم إيقاف العرض المدمج لـ Exper Pro مؤقتًا حتى تفعيل النطاق الفرعي المنفصل؛ يمكنك استعراض صفحة المنتج وكتالوج PDF."
  };

  function loadExper(force = false) {
    if (!experFrame) return;
    if (!EXPER_ORIGIN_ISOLATED) {
      experFrame.removeAttribute("src");
      if (experGate) experGate.removeAttribute("hidden");
      showToast(EXPER_ISOLATION_MSG[currentLang] || EXPER_ISOLATION_MSG.en);
      return;
    }
    if (experGate) experGate.setAttribute("hidden", "");
    const baseSrc = experFrame.getAttribute("data-src");
    const currSrc = experFrame.getAttribute("src");
    if (!currSrc || force) {
      if (experLoader) experLoader.classList.remove("is-hidden");
      experFrame.setAttribute("src", force ? `${baseSrc}&_r=${Date.now()}` : baseSrc);
    }
  }

  if (launchExperBtn) {
    launchExperBtn.addEventListener("click", () => loadExper(false));
  }

  if (experFrame) {
    experFrame.addEventListener("load", () => {
      if (experFrame.getAttribute("src") && experLoader) experLoader.classList.add("is-hidden");
    });
  }

  // ===== ERP Renders =====
  function erpItemName(it) {
    return t().erpNames[it.barcode] || it.name;
  }

  function renderErp() {
    const d = t();
    document.getElementById("erpStatSkuVal").textContent = String(erpInventory.length);
    document.getElementById("erpStatCritVal").textContent = String(erpInventory.filter((i) => i.stock <= i.critical).length);
    document.getElementById("erpSoundBtn").textContent = soundEnabled ? d.erpSoundOn : d.erpSoundOff;

    // Movements
    const movBody = document.getElementById("erpMovementBody");
    if (erpMovements.length === 0) {
      movBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--ec-muted);padding:28px;">${d.emptyMovements}</td></tr>`;
    } else {
      movBody.innerHTML = erpMovements
        .map(
          (m) => `<tr>
          <td><code>${escapeHtml(m.barcode)}</code></td>
          <td><strong>${escapeHtml(erpItemName(m))}</strong></td>
          <td>${escapeHtml(m.location)}</td>
          <td><div class="ec-qty-ctrl">
            <button type="button" class="ec-qty-btn" data-mov="dec" data-code="${escapeHtml(m.barcode)}">-</button>
            <span>${m.qty}</span>
            <button type="button" class="ec-qty-btn" data-mov="inc" data-code="${escapeHtml(m.barcode)}">+</button>
          </div></td>
          <td>${fmtMoney(m.price)}</td>
          <td><strong>${fmtMoney(m.qty * m.price)}</strong></td>
          <td><button type="button" class="ec-btn" data-mov="del" data-code="${escapeHtml(m.barcode)}">${d.delBtn}</button></td>
        </tr>`
        )
        .join("");
    }
    document.getElementById("erpTotalLines").textContent = String(erpMovements.length);
    document.getElementById("erpTotalQty").textContent = String(erpMovements.reduce((s, i) => s + i.qty, 0));
    document.getElementById("erpTotalAmt").textContent = fmtMoney(erpMovements.reduce((s, i) => s + i.qty * i.price, 0));

    // Products
    const q = (document.getElementById("erpProdSearch")?.value || "").toLowerCase();
    const cat = document.getElementById("erpProdCat")?.value || "all";
    const prodBody = document.getElementById("erpProductsBody");
    prodBody.innerHTML = erpInventory
      .filter((i) => (cat === "all" || i.category === cat) && (erpItemName(i).toLowerCase().includes(q) || i.barcode.includes(q) || i.location.toLowerCase().includes(q)))
      .map((i) => {
        const cls = i.stock <= i.critical ? "danger" : i.stock < i.critical * 1.5 ? "warn" : "ok";
        const lbl = i.stock <= i.critical ? d.critStock : i.stock < i.critical * 1.5 ? d.lowStock : d.inStock;
        return `<tr>
          <td><code>${escapeHtml(i.barcode)}</code></td>
          <td><strong>${escapeHtml(erpItemName(i))}</strong></td>
          <td>${escapeHtml(d.cats[i.category] || i.category)}</td>
          <td>${escapeHtml(i.location)}</td>
          <td><span class="ec-badge ${cls}">${lbl} (${i.stock})</span></td>
          <td>${fmtMoney(i.price)}</td>
          <td><button type="button" class="ec-btn" data-lbl-code="${escapeHtml(i.barcode)}">${d.lblBtn}</button></td>
        </tr>`;
      })
      .join("");

    // POS
    document.getElementById("erpPosTiles").innerHTML = erpInventory
      .slice(0, 8)
      .map(
        (i) => `<button type="button" class="ec-tile" data-pos-add="${escapeHtml(i.barcode)}">
        <strong>${escapeHtml(erpItemName(i))}</strong>
        <span>${fmtMoney(i.price)}</span>
      </button>`
      )
      .join("");

    const cartEl = document.getElementById("erpPosCartList");
    if (erpCart.length === 0) {
      cartEl.innerHTML = `<div style="color:var(--ec-muted);font-size:0.85rem;padding:24px 0;text-align:center;">${d.emptyCart}</div>`;
    } else {
      cartEl.innerHTML = erpCart
        .map(
          (c, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#fff;border:1px solid var(--ec-border);border-radius:8px;">
          <div><strong style="font-size:0.84rem;color:var(--ec-navy);">${escapeHtml(erpItemName(c))}</strong><div style="font-size:0.76rem;color:var(--ec-muted);">${c.qty} × ${fmtMoney(c.price)}</div></div>
          <div style="display:flex;align-items:center;gap:8px;"><strong>${fmtMoney(c.qty * c.price)}</strong><button type="button" class="ec-btn" data-pos-rem="${idx}">×</button></div>
        </div>`
        )
        .join("");
    }
    document.getElementById("erpPosTotal").textContent = fmtMoney(erpCart.reduce((s, c) => s + c.qty * c.price, 0));

    // Count
    document.getElementById("erpCountBody").innerHTML = erpCount
      .map((c, idx) => {
        const diff = c.counted - c.system;
        const badge =
          diff === 0
            ? `<span class="ec-badge ok">${d.matchZero}</span>`
            : diff > 0
            ? `<span class="ec-badge info">${msgFmt("surplus", diff)}</span>`
            : `<span class="ec-badge danger">${msgFmt("missing", diff)}</span>`;
        return `<tr>
          <td><code>${c.barcode}</code></td>
          <td><strong>${erpItemName(c)}</strong></td>
          <td>${c.location}</td>
          <td>${c.system}</td>
          <td><div class="ec-qty-ctrl">
            <button type="button" class="ec-qty-btn" data-cnt="${idx}" data-delta="-1">-</button>
            <span>${c.counted}</span>
            <button type="button" class="ec-qty-btn" data-cnt="${idx}" data-delta="1">+</button>
          </div></td>
          <td>${badge}</td>
        </tr>`;
      })
      .join("");

    // Reports
    const totalUnits = erpInventory.reduce((s, i) => s + i.stock, 0);
    const totalVal = erpInventory.reduce((s, i) => s + i.stock * i.price, 0);
    const critCount = erpInventory.filter((i) => i.stock <= i.critical).length;
    document.getElementById("erpReportKpis").innerHTML = `
      <div class="ec-kpi-card"><span>${d.kpiSkuCount}</span><strong class="ocean">${erpInventory.length}</strong></div>
      <div class="ec-kpi-card"><span>${d.kpiTotalUnits}</span><strong>${totalUnits}</strong></div>
      <div class="ec-kpi-card"><span>${d.kpiCritItems}</span><strong class="danger">${critCount}</strong></div>
      <div class="ec-kpi-card"><span>${d.kpiVal}</span><strong class="ok">${fmtMoney(totalVal)}</strong></div>
    `;
  }

  function scanBarcode(code) {
    const clean = (code || "").trim();
    if (!clean) return;
    beep();
    const ex = erpMovements.find((m) => m.barcode === clean);
    if (ex) {
      ex.qty += 1;
    } else {
      const m = erpInventory.find((i) => i.barcode === clean) || { barcode: clean, name: `SKU #${clean.slice(-4)}`, location: "A-01", price: 95 };
      erpMovements.unshift({ barcode: clean, name: m.name, location: m.location, qty: 1, price: m.price });
    }
    showToast(`${t().toastScanned}: ${clean}`);
    renderErp();
  }

  function sanitizeCsvCell(val) {
    const str = String(val == null ? "" : val);
    const safe = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function exportCsv(filename, rows) {
    const csv = "\uFEFF" + rows.map((r) => r.map(sanitizeCsvCell).join(";")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`${t().toastCsv}: ${filename}`);
  }

  // ===== Finance Renders =====
  function renderFinance() {
    const d = t();
    const totalCash = finBanks.reduce((s, b) => s + b.balance, 0);
    const pending = finInvoices.filter((i) => !i.paid).reduce((s, i) => s + i.amount, 0);
    const inc = finTxs.filter((x) => x.type === "income").reduce((s, x) => s + x.amount, 0);
    const exp = finTxs.filter((x) => x.type === "expense").reduce((s, x) => s + x.amount, 0);

    document.getElementById("finStatCashVal").textContent = fmtMoney(totalCash);
    document.getElementById("finStatPendVal").textContent = fmtMoney(pending);

    document.getElementById("finKpiGrid").innerHTML = `
      <div class="ec-kpi-card"><span>${d.finKpiCash}</span><strong class="ocean">${fmtMoney(totalCash)}</strong></div>
      <div class="ec-kpi-card"><span>${d.finKpiInc}</span><strong class="ok">${fmtMoney(inc)}</strong></div>
      <div class="ec-kpi-card"><span>${d.finKpiExp}</span><strong class="danger">${fmtMoney(exp)}</strong></div>
      <div class="ec-kpi-card"><span>${d.finKpiNet}</span><strong class="${inc - exp >= 0 ? "ok" : "danger"}">${fmtMoney(inc - exp)}</strong></div>
    `;

    document.getElementById("finTxBody").innerHTML = finTxs
      .map(
        (tx) => `<tr>
        <td>${tx.date}</td>
        <td>${tx.custom || d.txDescs[tx.descKey]}</td>
        <td><span class="ec-badge ${tx.type === "income" ? "ok" : "danger"}">${tx.type === "income" ? d.finIncome : d.finExpense}</span></td>
        <td><strong>${tx.type === "income" ? "+" : "-"}${fmtMoney(tx.amount)}</strong></td>
      </tr>`
      )
      .join("");

    const sel = document.getElementById("finInvClient");
    if (sel && sel.options.length === 0) {
      sel.innerHTML = finClients.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
    }

    document.getElementById("finInvBody").innerHTML = finInvoices
      .map((inv, idx) => {
        const cl = finClients.find((c) => c.id === inv.clientId);
        return `<tr>
          <td><code>${escapeHtml(inv.no)}</code></td>
          <td>${cl ? cl.name : "-"}</td>
          <td>${fmtMoney(inv.amount)}</td>
          <td><span class="ec-badge ${inv.paid ? "ok" : "warn"}">${inv.paid ? d.invPaid : d.invPending}</span></td>
          <td>${inv.paid ? "✓" : `<button type="button" class="ec-btn" data-pay-inv="${idx}">${d.btnCollect}</button>`}</td>
        </tr>`;
      })
      .join("");

    const q = (document.getElementById("finClientSearch")?.value || "").toLowerCase();
    document.getElementById("finClientsBody").innerHTML = finClients
      .filter((c) => c.name.toLowerCase().includes(q) || c.taxNo.includes(q))
      .map(
        (c) => `<tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td><code>${c.taxNo}</code></td>
        <td><strong>${fmtMoney(c.balance)}</strong></td>
        <td>${c.balance > 0 ? `<button type="button" class="ec-btn" data-collect-cl="${c.id}">${d.btnCollect}</button>` : "✓"}</td>
      </tr>`
      )
      .join("");

    document.getElementById("finBanksGrid").innerHTML = finBanks
      .map((b) => `<div class="ec-bank-card"><span>${d.bankNames[b.id]}</span><strong>${fmtMoney(b.balance)}</strong></div>`)
      .join("");

    const net = parseFloat(document.getElementById("finInvNet")?.value || "0");
    document.getElementById("finInvGrand").textContent = fmtMoney(isNaN(net) ? 0 : net * 1.2);
  }

  // ===== Restaurant Renders =====
  function calcTableTotal(tb) {
    return tb.items.reduce((s, it) => {
      const m = resMenu.find((x) => x.id === it.id);
      return s + (m ? m.price * it.qty : 0);
    }, 0);
  }

  function renderRestaurant() {
    const d = t();
    document.getElementById("resStatOpenVal").textContent = `${resTables.filter((tb) => tb.status !== "empty").length} / ${resTables.length}`;
    document.getElementById("resStatKdsVal").textContent = String(resKds.filter((k) => k.status === "preparing").length);
    document.getElementById("resStatRevVal").textContent = fmtMoney(resStats.cash + resStats.card);

    document.getElementById("resTablesGrid").innerHTML = resTables
      .map((tb) => {
        const cls = tb.status === "occupied" ? "info" : tb.status === "bill" ? "warn" : "ok";
        const lbl = tb.status === "occupied" ? d.resOcc : tb.status === "bill" ? d.resBill : d.resEmpty;
        return `<button type="button" class="ec-table-card ${tb.id === resSelectedTable ? "is-selected" : ""}" data-res-tbl="${tb.id}">
          <div class="ec-table-card-top"><span>${tb.id}</span><span class="ec-badge ${cls}">${lbl}</span></div>
          <span style="font-size:0.78rem;color:var(--ec-muted);">${tb.zone === "salon" ? d.resSalon : d.resTeras}</span>
          <strong style="color:var(--ec-ocean);">${fmtMoney(calcTableTotal(tb))}</strong>
        </button>`;
      })
      .join("");

    const sel = resTables.find((tb) => tb.id === resSelectedTable) || resTables[0];
    document.getElementById("resSelTitle").textContent = `${sel.id} (${sel.zone === "salon" ? d.resSalon : d.resTeras})`;
    const selStatusEl = document.getElementById("resSelStatus");
    selStatusEl.textContent = sel.status === "occupied" ? d.resOcc : sel.status === "bill" ? d.resBill : d.resEmpty;
    selStatusEl.className = `ec-badge ${sel.status === "occupied" ? "info" : sel.status === "bill" ? "warn" : "ok"}`;

    document.getElementById("resQuickMenu").innerHTML = resMenu
      .filter((m) => m.available)
      .map((m) => `<button type="button" class="ec-chip-btn" data-res-add="${m.id}">+ ${d.menuNames[m.id].name} (${fmtMoney(m.price)})</button>`)
      .join("");

    const itemsEl = document.getElementById("resOrderItems");
    if (sel.items.length === 0) {
      itemsEl.innerHTML = `<div style="color:var(--ec-muted);font-size:0.84rem;padding:16px 0;">${d.emptyOrder}</div>`;
    } else {
      itemsEl.innerHTML = sel.items
        .map((it) => {
          const m = resMenu.find((x) => x.id === it.id);
          return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#fff;border:1px solid var(--ec-border);border-radius:8px;">
            <span style="font-size:0.84rem;font-weight:600;">${d.menuNames[it.id].name}</span>
            <div class="ec-qty-ctrl">
              <button type="button" class="ec-qty-btn" data-res-act="dec" data-id="${it.id}">-</button>
              <span>${it.qty}</span>
              <button type="button" class="ec-qty-btn" data-res-act="inc" data-id="${it.id}">+</button>
              <strong style="margin-left:6px;font-size:0.82rem;">${fmtMoney((m ? m.price : 0) * it.qty)}</strong>
            </div>
          </div>`;
        })
        .join("");
    }
    document.getElementById("resOrderTotalVal").textContent = fmtMoney(calcTableTotal(sel));

    // KDS
    const kdsEl = document.getElementById("resKdsGrid");
    if (resKds.length === 0) {
      kdsEl.innerHTML = `<div style="color:var(--ec-muted);">${d.kdsEmpty}</div>`;
    } else {
      kdsEl.innerHTML = resKds
        .map(
          (tk, idx) => `<div class="ec-kds-card ${tk.status === "ready" ? "is-ready" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${tk.tableId}</strong>
            <span class="ec-badge ${tk.status === "ready" ? "ok" : "warn"}">${tk.status === "ready" ? d.kdsReady : d.kdsPrep}</span>
          </div>
          <ul>${tk.items.map((it) => `<li>• ${it.qty}x ${d.menuNames[it.id].name}</li>`).join("")}</ul>
          <button type="button" class="ec-btn ${tk.status === "ready" ? "" : "ec-btn-primary"}" data-kds-idx="${idx}">
            ${tk.status === "ready" ? d.kdsServe : d.kdsMarkReady}
          </button>
        </div>`
        )
        .join("");
    }

    // Menu
    document.getElementById("resMenuBody").innerHTML = resMenu
      .map(
        (m) => `<tr>
        <td><strong>${d.menuNames[m.id].name}</strong></td>
        <td>${d.menuNames[m.id].cat}</td>
        <td>${fmtMoney(m.price)}</td>
        <td><span class="ec-badge ${m.available ? "ok" : "danger"}">${m.available ? d.menuAvail : d.menuSold}</span></td>
        <td><button type="button" class="ec-btn" data-toggle-menu="${m.id}">${d.btnToggle}</button></td>
      </tr>`
      )
      .join("");

    // Reports
    document.getElementById("resReportKpis").innerHTML = `
      <div class="ec-kpi-card"><span>${d.resKpiRev}</span><strong class="ok">${fmtMoney(resStats.cash + resStats.card)}</strong></div>
      <div class="ec-kpi-card"><span>${d.resKpiClosed}</span><strong class="ocean">${resStats.closed}</strong></div>
      <div class="ec-kpi-card"><span>${d.resKpiCash}</span><strong>${fmtMoney(resStats.cash)}</strong></div>
      <div class="ec-kpi-card"><span>${d.resKpiCard}</span><strong>${fmtMoney(resStats.card)}</strong></div>
    `;
  }

  // ===== App Switching, Language, Reset & Fullscreen =====
  function updateContextChrome() {
    const d = t();
    const meta = APP_META[activeApp];
    const appTxt = d.apps[activeApp];

    document.getElementById("ecContextBadge").textContent = appTxt.badge;
    document.getElementById("ecContextTitle").textContent = appTxt.title;
    document.getElementById("ecContextDesc").textContent = appTxt.desc;
    document.getElementById("ecFsTitle").textContent = `${appTxt.title} — ${d.ecFullscreen}`;

    document.getElementById("ecOverviewLink").href = meta.page;
    document.getElementById("ecCatalogLink").href = meta.pdf;
    document.getElementById("ecRefThumb").src = meta.thumb;
    document.getElementById("ecRefGalleryLink").href = `${meta.page}#interface`;
    document.getElementById("ecRefQuoteLink").href = `${meta.page}#quote`;

    const WA_MSGS = {
      tr: `Merhaba Poseidon Technologies, ${appTxt.waName} canlı demosunu inceledim. Bilgi ve teklif almak istiyorum.`,
      en: `Hello Poseidon Technologies, I tested the ${appTxt.waName} live demo and would like information and a quote.`,
      ru: `Здравствуйте, Poseidon Technologies! Я ознакомился(лась) с демо ${appTxt.waName} и хочу получить информацию и предложение.`,
      ar: `مرحبًا Poseidon Technologies، لقد اطلعت على العرض التجريبي المباشر لـ ${appTxt.waName} وأود الحصول على معلومات وعرض سعر.`
    };
    const waMsg = WA_MSGS[currentLang] || WA_MSGS.en;

    const experPanel = document.getElementById("ec-panel-exper");
    if (experPanel) {
      let notice = document.getElementById("ecExperLangNotice");
      if (!notice) {
        notice = document.createElement("div");
        notice.id = "ecExperLangNotice";
        notice.className = "ec-exper-lang-notice";
        notice.setAttribute("role", "status");
        notice.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span id="ecExperLangNoticeText"></span>';
        experPanel.insertBefore(notice, experPanel.firstChild);
      }
      const noticeText = document.getElementById("ecExperLangNoticeText");
      if (currentLang !== "tr" && d.ecExperLangNotice) {
        if (noticeText) noticeText.textContent = d.ecExperLangNotice;
        notice.hidden = false;
      } else {
        notice.hidden = true;
      }
    }
    document.getElementById("ecTopQuoteBtn").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`;

    const newTabBtn = document.getElementById("ecNewTabLink");
    if (meta.newTab && !(activeApp === "exper" && !EXPER_ORIGIN_ISOLATED)) {
      newTabBtn.style.display = "inline-flex";
      newTabBtn.href = meta.newTab;
    } else {
      newTabBtn.style.display = "none";
    }
  }

  function switchApp(appKey) {
    if (!VALID_APPS.includes(appKey)) return;
    activeApp = appKey;

    document.querySelectorAll("[data-app-tab]").forEach((btn) => {
      const isAct = btn.getAttribute("data-app-tab") === appKey;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    VALID_APPS.forEach((k) => {
      const p = document.getElementById(`ec-panel-${k}`);
      if (p) p.classList.toggle("is-active", k === appKey);
    });

    updateContextChrome();

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("app", appKey);
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
  }

  function syncLanguageView(lang) {
    currentLang = lang || (i18n ? i18n.getLanguage() : "tr");
    updateContextChrome();
    renderErp();
    renderFinance();
    renderRestaurant();
  }

  window.addEventListener("poseidon:langchange", (e) => {
    syncLanguageView(e.detail && e.detail.lang);
  });

  // Sub-tab switcher helper
  function bindSubTabs(containerId, panelPrefix) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-view]");
      if (!btn) return;
      const target = btn.getAttribute("data-view");
      wrap.querySelectorAll(".ec-ws-tab").forEach((b) => b.classList.toggle("is-active", b === btn));
      const panel = document.getElementById(`ec-panel-${panelPrefix}`);
      panel.querySelectorAll(".ec-ws-view").forEach((v) => v.classList.toggle("is-active", v.id === target));
    });
  }

  bindSubTabs("erpSubTabs", "erp");
  bindSubTabs("finSubTabs", "finance");
  bindSubTabs("resSubTabs", "restaurant");

  // Top App Tabs & Language Buttons
  document.querySelectorAll("[data-app-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchApp(btn.getAttribute("data-app-tab")));
  });


  // Reset Active Demo
  document.getElementById("ecResetBtn").addEventListener("click", () => {
    if (activeApp === "exper") {
      if (!EXPER_ORIGIN_ISOLATED) {
        showToast(EXPER_ISOLATION_MSG[currentLang] || EXPER_ISOLATION_MSG.en);
        return;
      }
      if (experFrame && experFrame.getAttribute("src")) {
        loadExper(true);
      } else {
        loadExper(false);
      }
      showToast(msgFmt("toastExperReloaded"));
      return;
    } else if (activeApp === "erp") {
      resetErpState();
      renderErp();
    } else if (activeApp === "finance") {
      resetFinanceState();
      renderFinance();
    } else if (activeApp === "restaurant") {
      resetRestaurantState();
      renderRestaurant();
    }
    showToast(t().toastReset);
  });

  // Fullscreen Workspace Mode (CSS Stage + Browser Fullscreen API)
  const stageEl = document.getElementById("ecStage");
  function setFullscreen(on) {
    stageEl.classList.toggle("is-fullscreen", on);
    if (on && stageEl.requestFullscreen && !document.fullscreenElement) {
      stageEl.requestFullscreen().catch(() => {});
    } else if (!on && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }
  document.getElementById("ecFullscreenBtn").addEventListener("click", () => setFullscreen(!stageEl.classList.contains("is-fullscreen")));
  document.getElementById("ecExitFsBtn").addEventListener("click", () => setFullscreen(false));
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) stageEl.classList.remove("is-fullscreen");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && stageEl.classList.contains("is-fullscreen")) setFullscreen(false);
  });

  // ===== ERP Event Bindings =====
  document.getElementById("erpSoundBtn").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    renderErp();
  });
  document.getElementById("erpScanBtn").addEventListener("click", () => {
    const inp = document.getElementById("erpScanInput");
    scanBarcode(inp.value || "8690112");
    inp.value = "";
  });
  document.getElementById("erpScanInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      scanBarcode(e.target.value);
      e.target.value = "";
    }
  });
  document.querySelectorAll("[data-barcode]").forEach((btn) => {
    btn.addEventListener("click", () => scanBarcode(btn.getAttribute("data-barcode")));
  });
  document.getElementById("erpMovementBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mov]");
    if (!btn) return;
    const act = btn.getAttribute("data-mov");
    const code = btn.getAttribute("data-code");
    const idx = erpMovements.findIndex((m) => m.barcode === code);
    if (idx < 0) return;
    if (act === "inc") {
      erpMovements[idx].qty += 1;
      beep();
    } else if (act === "dec") {
      if (erpMovements[idx].qty > 1) erpMovements[idx].qty -= 1;
      else erpMovements.splice(idx, 1);
    } else if (act === "del") {
      erpMovements.splice(idx, 1);
    }
    renderErp();
  });
  document.getElementById("erpClearMovBtn").addEventListener("click", () => {
    erpMovements = [];
    renderErp();
    showToast(t().toastCleared);
  });
  document.getElementById("erpSaveMovBtn").addEventListener("click", () => {
    beep(1800, 0.06);
    showToast(t().toastSavedMov);
  });

  // ERP Products & CSV
  document.getElementById("erpProdSearch").addEventListener("input", renderErp);
  document.getElementById("erpProdCat").addEventListener("change", renderErp);
  document.getElementById("erpNewProdBtn").addEventListener("click", () => {
    const code = "8690" + Math.floor(1000 + Math.random() * 9000);
    erpInventory.unshift({ barcode: code, name: `SKU #${code.slice(-4)}`, category: "Hırdavat", location: "B-12", stock: 50, critical: 10, price: 150 });
    renderErp();
    showToast(`${t().toastNewProd}: ${code}`);
  });
  document.getElementById("erpExportCsvBtn").addEventListener("click", () => {
    exportCsv("poseidon-erp-inventory.csv", [
      ["Barcode", "Name", "Category", "Rack", "Stock", "Price"],
      ...erpInventory.map((i) => [i.barcode, erpItemName(i), i.category, i.location, i.stock, i.price]),
    ]);
  });
  document.getElementById("erpRepExportBtn").addEventListener("click", () => {
    exportCsv("poseidon-warehouse-report.csv", [
      ["Barcode", "Name", "Stock", "Price", "Total"],
      ...erpInventory.map((i) => [i.barcode, erpItemName(i), i.stock, i.price, i.stock * i.price]),
    ]);
  });
  document.getElementById("erpRepPdfBtn").addEventListener("click", () => showToast(t().toastPdf));
  document.getElementById("erpSaveSetBtn").addEventListener("click", () => showToast(t().toastSetOk));

  // ERP POS & Count
  document.getElementById("erpPosTiles").addEventListener("click", (e) => {
    const tile = e.target.closest("[data-pos-add]");
    if (!tile) return;
    const item = erpInventory.find((i) => i.barcode === tile.getAttribute("data-pos-add"));
    if (!item) return;
    beep(2600, 0.05);
    const ex = erpCart.find((c) => c.barcode === item.barcode);
    if (ex) ex.qty += 1;
    else erpCart.push({ barcode: item.barcode, name: item.name, qty: 1, price: item.price });
    renderErp();
  });
  document.getElementById("erpPosCartList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pos-rem]");
    if (!btn) return;
    erpCart.splice(Number(btn.getAttribute("data-pos-rem")), 1);
    renderErp();
  });
  document.querySelectorAll(".erp-pay-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (erpCart.length === 0) return showToast(t().toastNeedItem);
      beep(1900, 0.08);
      const m = btn.getAttribute("data-method");
      const label = m === "cash" ? t().payCash : m === "card" ? t().payCard : t().payAccount;
      showToast(msgFmt("toastSale", label, "#POS-" + Math.floor(1000 + Math.random() * 9000)));
      erpCart = [];
      renderErp();
    });
  });
  document.getElementById("erpCountBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cnt]");
    if (!btn) return;
    const idx = Number(btn.getAttribute("data-cnt"));
    const delta = Number(btn.getAttribute("data-delta"));
    erpCount[idx].counted = Math.max(0, erpCount[idx].counted + delta);
    beep(2100, 0.04);
    renderErp();
  });
  document.getElementById("erpConfirmCountBtn").addEventListener("click", () => {
    erpCount.forEach((c) => (c.system = c.counted));
    renderErp();
    showToast(t().toastCountOk);
  });

  // Modals (Excel & Label)
  const excelModal = document.getElementById("ecExcelModal");
  const labelModal = document.getElementById("ecLabelModal");
  document.getElementById("erpImportOpenBtn").addEventListener("click", () => excelModal.removeAttribute("hidden"));
  document.getElementById("ecExcelCloseBtn").addEventListener("click", () => excelModal.setAttribute("hidden", ""));
  document.getElementById("ecExcelDrop").addEventListener("click", () => document.getElementById("ecExcelFileInput").click());
  document.getElementById("ecExcelFileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (ext === "xlsx" || ext === "xls") {
      showToast(msgFmt("toastXlsxUnsupported"));
      e.target.value = "";
      return;
    }
    if (file.size === 0) {
      showToast(msgFmt("toastImportInvalid"));
      e.target.value = "";
      return;
    }
    const r = new FileReader();
    r.onload = (ev) => {
      const lines = String(ev.target.result).split(/\r?\n/).filter((l) => l.trim());
      let added = 0;
      if (lines.length > 1) {
        for (let i = 1; i < lines.length; i++) {
          const p = lines[i].split(/[;,]/).map((x) => x.replace(/"/g, "").trim());
          if (p.length >= 2 && p[0] && p[1]) {
            erpInventory.unshift({ barcode: p[0], name: p[1], category: p[2] || "Genel", location: p[3] || "A-01", stock: parseInt(p[4], 10) || 25, critical: 10, price: parseFloat(p[5]) || 100 });
            added++;
          }
        }
      }
      e.target.value = "";
      if (added > 0) {
        renderErp();
        excelModal.setAttribute("hidden", "");
        showToast(msgFmt("toastImported", added));
      } else {
        showToast(msgFmt("toastImportInvalid"));
      }
    };
    r.readAsText(file, "UTF-8");
  });
  document.getElementById("ecExcelSimBtn").addEventListener("click", () => {
    for (let i = 1; i <= 8; i++) {
      erpInventory.unshift({ barcode: `869100${i}`, name: `Imported Item #${i}`, category: "Ambalaj", location: `A-0${i}`, stock: 40 + i * 5, critical: 15, price: 80 + i * 10 });
    }
    renderErp();
    excelModal.setAttribute("hidden", "");
    showToast(msgFmt("toastImported", 8));
  });
  document.getElementById("ecExcelTplBtn").addEventListener("click", () => {
    exportCsv("poseidon-import-template.csv", [
      ["Barcode", "Product_Name", "Category", "Rack", "Stock", "Price"],
      ["8690991", "Steel Nut M10", "Hırdavat", "C-02", "120", "18.50"],
    ]);
  });

  function openLabelModal(item) {
    document.getElementById("ecLblCode").textContent = item.barcode;
    document.getElementById("ecLblName").textContent = erpItemName(item);
    document.getElementById("ecLblLoc").textContent = item.location;
    document.getElementById("ecLblPrice").textContent = fmtMoney(item.price);
    labelModal.removeAttribute("hidden");
  }
  document.getElementById("erpLabelPreviewBtn").addEventListener("click", () => openLabelModal(erpMovements[0] || erpInventory[0]));
  document.getElementById("erpProductsBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lbl-code]");
    if (!btn) return;
    const item = erpInventory.find((i) => i.barcode === btn.getAttribute("data-lbl-code"));
    if (item) openLabelModal(item);
  });
  document.getElementById("ecLabelCloseBtn").addEventListener("click", () => labelModal.setAttribute("hidden", ""));
  document.getElementById("ecLabelPrintBtn").addEventListener("click", () => {
    labelModal.setAttribute("hidden", "");
    showToast(t().toastPrinted);
  });

  // ===== Finance Event Bindings =====
  document.getElementById("finAddTxBtn").addEventListener("click", () => {
    const descEl = document.getElementById("finTxDesc");
    const amtEl = document.getElementById("finTxAmount");
    const type = document.getElementById("finTxType").value;
    const desc = descEl.value.trim();
    const amt = parseFloat(amtEl.value);
    if (!desc || isNaN(amt) || amt <= 0) return showToast(t().toastTxBad);
    finTxs.unshift({ date: new Date().toLocaleDateString(t().locale), descKey: null, custom: desc, type, amount: amt });
    finBanks[0].balance += type === "income" ? amt : -amt;
    descEl.value = "";
    amtEl.value = "";
    showToast(t().toastTxOk);
    renderFinance();
  });
  document.getElementById("finInvNet").addEventListener("input", renderFinance);
  document.getElementById("finCreateInvBtn").addEventListener("click", () => {
    const cid = document.getElementById("finInvClient").value;
    const net = parseFloat(document.getElementById("finInvNet").value);
    if (isNaN(net) || net <= 0) return showToast(t().toastTxBad);
    const gross = Math.round(net * 1.2 * 100) / 100;
    const no = `PSN2026000${finInvSeq++}`;
    finInvoices.unshift({ no, clientId: cid, amount: gross, paid: false });
    const cl = finClients.find((c) => c.id === cid);
    if (cl) cl.balance += gross;
    showToast(msgFmt("toastInvOk", no));
    renderFinance();
  });
  document.getElementById("finInvBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pay-inv]");
    if (!btn) return;
    const inv = finInvoices[Number(btn.getAttribute("data-pay-inv"))];
    if (!inv || inv.paid) return;
    inv.paid = true;
    finBanks[1].balance += inv.amount;
    const cl = finClients.find((c) => c.id === inv.clientId);
    if (cl) cl.balance = Math.max(0, cl.balance - inv.amount);
    finTxs.unshift({ date: new Date().toLocaleDateString(t().locale), descKey: null, custom: `${escapeHtml(inv.no)}`, type: "income", amount: inv.amount });
    showToast(msgFmt("toastInvPaid", inv.no));
    renderFinance();
  });
  document.getElementById("finClientSearch").addEventListener("input", renderFinance);
  document.getElementById("finClientsBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-collect-cl]");
    if (!btn) return;
    const cl = finClients.find((c) => c.id === btn.getAttribute("data-collect-cl"));
    if (!cl || cl.balance <= 0) return;
    const amt = cl.balance;
    cl.balance = 0;
    finBanks[0].balance += amt;
    finTxs.unshift({ date: new Date().toLocaleDateString(t().locale), descKey: null, custom: cl.name, type: "income", amount: amt });
    showToast(msgFmt("toastCollected", cl.name, fmtMoney(amt)));
    renderFinance();
  });

  // ===== Restaurant Event Bindings =====
  document.getElementById("resTablesGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-res-tbl]");
    if (!card) return;
    resSelectedTable = card.getAttribute("data-res-tbl");
    renderRestaurant();
  });
  document.getElementById("resQuickMenu").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-res-add]");
    if (!chip) return;
    const mid = chip.getAttribute("data-res-add");
    const sel = resTables.find((tb) => tb.id === resSelectedTable);
    if (!sel) return;
    const ex = sel.items.find((x) => x.id === mid);
    if (ex) ex.qty += 1;
    else sel.items.push({ id: mid, qty: 1 });
    if (sel.status === "empty") sel.status = "occupied";
    renderRestaurant();
  });
  document.getElementById("resOrderItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-res-act]");
    if (!btn) return;
    const sel = resTables.find((tb) => tb.id === resSelectedTable);
    const it = sel?.items.find((x) => x.id === btn.getAttribute("data-id"));
    if (!it) return;
    if (btn.getAttribute("data-res-act") === "inc") it.qty += 1;
    else {
      it.qty -= 1;
      if (it.qty <= 0) sel.items = sel.items.filter((x) => x.id !== it.id);
    }
    if (sel.items.length === 0) sel.status = "empty";
    renderRestaurant();
  });
  document.getElementById("resSendKdsBtn").addEventListener("click", () => {
    const sel = resTables.find((tb) => tb.id === resSelectedTable);
    if (!sel || sel.items.length === 0) return showToast(t().toastNeedItem);
    sel.status = "occupied";
    const snap = sel.items.map((x) => ({ ...x }));
    const ex = resKds.find((k) => k.tableId === sel.id);
    if (ex) {
      ex.items = snap;
      ex.status = "preparing";
    } else resKds.push({ tableId: sel.id, status: "preparing", items: snap });
    showToast(msgFmt("toastKdsSent", sel.id));
    renderRestaurant();
  });
  document.getElementById("resBillBtn").addEventListener("click", () => {
    const sel = resTables.find((tb) => tb.id === resSelectedTable);
    if (!sel || sel.items.length === 0) return showToast(t().toastNeedItem);
    sel.status = "bill";
    showToast(msgFmt("toastBill", sel.id));
    renderRestaurant();
  });
  function closeResTable(method) {
    const sel = resTables.find((tb) => tb.id === resSelectedTable);
    if (!sel || sel.items.length === 0) return showToast(t().toastNeedItem);
    const total = calcTableTotal(sel);
    if (method === "cash") resStats.cash += total;
    else resStats.card += total;
    resStats.closed += 1;
    sel.items = [];
    sel.status = "empty";
    resKds = resKds.filter((k) => k.tableId !== sel.id);
    showToast(msgFmt("toastClosed", sel.id, method === "cash" ? t().payCash : t().payCard, fmtMoney(total)));
    renderRestaurant();
  }
  document.getElementById("resCashBtn").addEventListener("click", () => closeResTable("cash"));
  document.getElementById("resCardBtn").addEventListener("click", () => closeResTable("card"));
  document.getElementById("resKdsGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-kds-idx]");
    if (!btn) return;
    const idx = Number(btn.getAttribute("data-kds-idx"));
    const tk = resKds[idx];
    if (!tk) return;
    if (tk.status === "preparing") {
      tk.status = "ready";
      showToast(msgFmt("toastKdsReady", tk.tableId));
    } else resKds.splice(idx, 1);
    renderRestaurant();
  });
  document.getElementById("resMenuBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toggle-menu]");
    if (!btn) return;
    const m = resMenu.find((x) => x.id === btn.getAttribute("data-toggle-menu"));
    if (m) {
      m.available = !m.available;
      renderRestaurant();
    }
  });

  // ===== Init =====
  const params = new URLSearchParams(window.location.search);
  const reqApp = params.get("app") || params.get("system");
  const initialApp = VALID_APPS.includes(reqApp) ? reqApp : "exper";

  switchApp(initialApp);
  syncLanguageView(currentLang);
})();
