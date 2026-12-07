(function() {
  const CATALOGUE = window.CATALOGUE_DATA || [];
  const WA_NUMBER = "27816050700";
  const SALES_EMAIL = "sales@badgerairsport.co.za";
  const STORAGE_KEY = "badger_shooting_quote_v1";

  let activeCategory = "";
  let activeBrand = "";
  let searchQuery = "";
  let sortMode = "brand";
  let viewMode = window.DEFAULT_VIEW_MODE || "grid";
  let visibleLimit = 60;
  const quoteCart = new Map();

  // Restore saved quote list across page navigations
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    saved.forEach(entry => { if (entry && entry.item && entry.item.r) quoteCart.set(entry.item.r, entry); });
  } catch (e) {}

  function persistQuote() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(quoteCart.values()))); } catch (e) {}
  }

  const fmtRand = (n) => "R" + Number(n).toLocaleString("en-ZA");

  const DEPT_ICONS = {
    "Reloading Presses, Dies & Brass": "⚙",
    "Stocks, Magazines & Rifle Spares": "🛠",
    "Air Rifles, Pistols & Pellets": "🎯",
    "Bore Cleaning Rods, Jags & Solvents": "🧪",
    "Self-Defense, Holsters & Safes": "🛡",
    "Rifle Scopes, Thermal & Optics": "🔭",
    "Knives, Multi-Tools & Axes": "🗡",
    "Scope Mounts, Rings & Rails": "⊕",
    "Rifle Cases, Bags & Range Protection": "🎧",
    "Chronographs, Bipods, Rests & Targets": "📐",
    "Apparel, Lighting & Outdoor Gear": "🔦",
    "Silencers & Gunsmithing Tools": "🔇"
  };

  const CALIBRE_CHIPS = [
    { label: "4.5mm / .177", q: "4.5mm" },
    { label: "5.5mm / .22", q: "5.5mm" },
    { label: ".223 / 5.56", q: "223" },
    { label: "6.5mm", q: "6.5" },
    { label: ".308 / 7.62", q: "308" },
    { label: "9mm", q: "9mm" },
    { label: "12 GA", q: "12" },
    { label: "30mm Mounts", q: "30mm" },
    { label: "34mm Mounts", q: "34mm" },
    { label: "1/2x20 UNF", q: "1/2x20" },
    { label: "1/2x28", q: "1/2x28" }
  ];

  const catCounts = {};
  const brandCounts = {};
  CATALOGUE.forEach(item => {
    catCounts[item.c] = (catCounts[item.c] || 0) + 1;
    brandCounts[item.b] = (brandCounts[item.b] || 0) + 1;
  });

  const elSkus = document.getElementById("statTotalSkus");
  const elBrands = document.getElementById("statTotalBrands");
  if (elSkus) elSkus.textContent = CATALOGUE.length.toLocaleString("en-ZA");
  if (elBrands) elBrands.textContent = Object.keys(brandCounts).length;

  const brandSelect = document.getElementById("brandSelect");
  if (brandSelect) {
    Object.keys(brandCounts).sort((a, b) => a.localeCompare(b)).forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b + " (" + brandCounts[b] + ")";
      brandSelect.appendChild(opt);
    });
  }

  function showToast(txt) {
    const t = document.getElementById("toastMsg");
    if (!t) return;
    t.textContent = txt;
    t.style.display = "block";
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => { t.style.display = "none"; }, 2200);
  }

  function copySku(sku) {
    if (navigator.clipboard) navigator.clipboard.writeText(sku);
    showToast("Copied SKU: " + sku);
  }

  function renderDepartments() {
    const deptGrid = document.getElementById("deptGrid");
    if (!deptGrid) return;
    deptGrid.innerHTML = "";
    Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, cnt]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dept-card" + (activeCategory === cat ? " active" : "");
      const icon = DEPT_ICONS[cat] || "⊕";
      btn.innerHTML =
        '<div class="dept-top"><span class="dept-icon">' + icon + '</span><span class="dept-count">' + cnt.toLocaleString("en-ZA") + ' SKUs</span></div>' +
        '<div class="dept-title">' + cat + '</div>';
      btn.onclick = () => {
        activeCategory = (activeCategory === cat ? "" : cat);
        visibleLimit = 60;
        renderDepartments();
        renderPills();
        renderCatalogue();
        const shell = document.getElementById("armoury");
        if (shell && activeCategory) shell.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      deptGrid.appendChild(btn);
    });
  }

  function renderPills() {
    const catWrap = document.getElementById("categoryPills");
    if (catWrap) {
      catWrap.innerHTML = '<span class="pill-label">Department:</span>';
      const allPill = document.createElement("button");
      allPill.className = "pill" + (activeCategory === "" ? " active" : "");
      allPill.textContent = "All (" + CATALOGUE.length.toLocaleString("en-ZA") + ")";
      allPill.onclick = () => { activeCategory = ""; visibleLimit = 60; renderDepartments(); renderPills(); renderCatalogue(); };
      catWrap.appendChild(allPill);

      Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeCategory === cat ? " active" : "");
        p.textContent = cat + " (" + cnt + ")";
        p.onclick = () => { activeCategory = (activeCategory === cat ? "" : cat); visibleLimit = 60; renderDepartments(); renderPills(); renderCatalogue(); };
        catWrap.appendChild(p);
      });
    }

    const calWrap = document.getElementById("calibrePills");
    if (calWrap) {
      calWrap.innerHTML = '<span class="pill-label">Quick Calibre / Spec:</span>';
      CALIBRE_CHIPS.forEach(ch => {
        const p = document.createElement("button");
        const isAct = searchQuery.toLowerCase().trim() === ch.q.toLowerCase();
        p.className = "pill" + (isAct ? " active" : "");
        p.textContent = ch.label;
        p.onclick = () => {
          const sInput = document.getElementById("searchInput");
          const cBtn = document.getElementById("clearSearchBtn");
          searchQuery = isAct ? "" : ch.q;
          if (sInput) sInput.value = searchQuery;
          if (cBtn) cBtn.style.display = searchQuery ? "block" : "none";
          visibleLimit = 60;
          renderPills();
          renderCatalogue();
        };
        calWrap.appendChild(p);
      });
    }

    const brandWrap = document.getElementById("topBrandPills");
    if (brandWrap) {
      brandWrap.innerHTML = '<span class="pill-label">Popular Brands:</span>';
      Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([br, cnt]) => {
        const p = document.createElement("button");
        p.className = "pill" + (activeBrand === br ? " active" : "");
        p.textContent = br + " (" + cnt + ")";
        p.onclick = () => {
          activeBrand = (activeBrand === br ? "" : br);
          if (brandSelect) brandSelect.value = activeBrand;
          visibleLimit = 60;
          renderPills();
          renderCatalogue();
        };
        brandWrap.appendChild(p);
      });
    }
  }

  function getFiltered() {
    const tokens = searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let list = CATALOGUE.filter(item => {
      if (activeCategory && item.c !== activeCategory) return false;
      if (activeBrand && item.b !== activeBrand) return false;
      if (tokens.length > 0) {
        const hay = (item.b + " " + item.s + " " + item.t + " " + item.c).toLowerCase();
        for (const tk of tokens) { if (!hay.includes(tk)) return false; }
      }
      return true;
    });
    if (sortMode === "price-asc") list.sort((a, b) => a.p - b.p);
    else if (sortMode === "price-desc") list.sort((a, b) => b.p - a.p);
    return list;
  }

  function singleItemWaUrl(item) {
    const qtyTxt = item.m > 1 ? item.m + " (Min Order)" : "1";
    const msg = "Hi BadgerShooting.co.za! Please confirm stock & lead time:\n" +
                "• " + item.b + " — " + item.t + "\n" +
                "• Ref: [" + item.r + "] | Qty: " + qtyTxt + "\n" +
                "• Listed Price: " + fmtRand(item.p) + " Incl. VAT each";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function renderCatalogue() {
    const tbody = document.getElementById("catalogueBody");
    const gridWrap = document.getElementById("cardsGrid");
    const tableWrap = document.getElementById("tableWrap");
    if (!tbody) return;

    const filtered = getFiltered();
    tbody.innerHTML = "";
    if (gridWrap) gridWrap.innerHTML = "";

    const banner = document.getElementById("brandBanner");
    if (banner) {
      if (activeBrand && filtered.length > 0) {
        const prices = filtered.map(x => x.p);
        const minP = Math.min(...prices), maxP = Math.max(...prices);
        document.getElementById("brandBannerTitle").textContent = activeBrand + " South Africa Price List";
        document.getElementById("brandBannerMeta").textContent = " • " + filtered.length + " SKUs (" + fmtRand(minP) + " to " + fmtRand(maxP) + " Incl. VAT)";
        const seoPageLink = document.getElementById("brandSeoPageLink");
        if (seoPageLink && filtered[0].g) seoPageLink.href = "/brands/" + filtered[0].g + ".html";
        banner.style.display = "flex";
      } else {
        banner.style.display = "none";
      }
    }

    document.getElementById("resultsCountText").textContent =
      "Showing " + Math.min(visibleLimit, filtered.length).toLocaleString("en-ZA") + " of " + filtered.length.toLocaleString("en-ZA") + " verified SKUs";

    const slice = filtered.slice(0, visibleLimit);

    if (gridWrap && tableWrap) {
      if (viewMode === "grid") {
        gridWrap.style.display = "grid";
        tableWrap.style.display = "none";
      } else {
        gridWrap.style.display = "none";
        tableWrap.style.display = "block";
      }
    }

    if (slice.length === 0) {
      if (gridWrap && viewMode === "grid") {
        gridWrap.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:42px;color:var(--text-muted);">No matching SKUs found. Try clearing a filter or searching a shorter part number.</div>';
      } else {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:42px;color:var(--text-muted);">No matching SKUs found. Try clearing a filter or searching a shorter part number.</td></tr>';
      }
    } else if (gridWrap && viewMode === "grid") {
      const frag = document.createDocumentFragment();
      slice.forEach(item => {
        const card = document.createElement("article");
        card.className = "sku-card";

        const top = document.createElement("div");
        top.className = "sku-card-top";
        const bBadge = document.createElement("span");
        bBadge.className = "brand-badge";
        bBadge.textContent = item.b;
        bBadge.onclick = () => { activeBrand = item.b; if (brandSelect) brandSelect.value = item.b; visibleLimit = 60; renderPills(); renderCatalogue(); };

        const sPill = document.createElement("span");
        sPill.className = "sku-copy-pill";
        sPill.title = "Click to copy SKU";
        sPill.textContent = item.s;
        sPill.onclick = () => copySku(item.s);
        top.appendChild(bBadge);
        top.appendChild(sPill);

        const mid = document.createElement("div");
        const tEl = document.createElement("div");
        tEl.className = "sku-card-title";
        tEl.textContent = item.t;
        const sub = document.createElement("div");
        sub.className = "item-sub";
        sub.style.marginTop = "8px";
        const cTag = document.createElement("span");
        cTag.className = "cat-tag";
        cTag.textContent = item.c;
        sub.appendChild(cTag);
        if (item.m > 1) {
          const mq = document.createElement("span");
          mq.className = "min-qty-badge";
          mq.textContent = "Min Qty: " + item.m;
          sub.appendChild(mq);
        }
        mid.appendChild(tEl);
        mid.appendChild(sub);

        const bot = document.createElement("div");
        bot.className = "sku-card-bottom";
        const pr = document.createElement("div");
        pr.innerHTML = '<span class="price-val">' + fmtRand(item.p) + '</span><span class="price-vat">Incl. 15% VAT</span>';

        const acts = document.createElement("div");
        const inQ = quoteCart.has(item.r);
        const addB = document.createElement("button");
        addB.className = "btn-add" + (inQ ? " in-quote" : "");
        addB.textContent = inQ ? "✓ Added" : "+ Quote";
        addB.onclick = () => addToQuote(item);

        const waA = document.createElement("a");
        waA.className = "btn-wa-row";
        waA.href = singleItemWaUrl(item);
        waA.target = "_blank";
        waA.rel = "noopener";
        waA.textContent = "WA";
        waA.title = "Instant WhatsApp Stock Check";

        acts.appendChild(addB);
        acts.appendChild(waA);
        bot.appendChild(pr);
        bot.appendChild(acts);

        card.appendChild(top);
        card.appendChild(mid);
        card.appendChild(bot);
        frag.appendChild(card);
      });
      gridWrap.appendChild(frag);
    } else {
      const frag = document.createDocumentFragment();
      slice.forEach(item => {
        const tr = document.createElement("tr");

        const tdBrand = document.createElement("td");
        tdBrand.className = "col-brand";
        const bSpan = document.createElement("div");
        bSpan.className = "brand-chip";
        bSpan.textContent = item.b;
        bSpan.onclick = () => { activeBrand = item.b; if (brandSelect) brandSelect.value = item.b; visibleLimit = 60; renderPills(); renderCatalogue(); };
        const sSpan = document.createElement("span");
        sSpan.className = "sku-code";
        sSpan.title = "Click to copy SKU";
        sSpan.textContent = "SKU: " + item.s;
        sSpan.onclick = () => copySku(item.s);
        tdBrand.appendChild(bSpan);
        tdBrand.appendChild(sSpan);

        const tdDesc = document.createElement("td");
        const titleDiv = document.createElement("div");
        titleDiv.className = "item-title";
        titleDiv.textContent = item.t;
        const subDiv = document.createElement("div");
        subDiv.className = "item-sub";
        const catSpan = document.createElement("span");
        catSpan.className = "cat-tag";
        catSpan.textContent = item.c;
        subDiv.appendChild(catSpan);
        if (item.m > 1) {
          const mq = document.createElement("span");
          mq.className = "min-qty-badge";
          mq.textContent = "Min Order Qty: " + item.m;
          subDiv.appendChild(mq);
        }
        tdDesc.appendChild(titleDiv);
        tdDesc.appendChild(subDiv);

        const tdPrice = document.createElement("td");
        tdPrice.className = "col-price";
        tdPrice.innerHTML = '<span class="price-val">' + fmtRand(item.p) + '</span><span class="price-vat">Incl. 15% VAT</span>';

        const tdAct = document.createElement("td");
        tdAct.className = "col-actions";
        const inQ = quoteCart.has(item.r);
        const addBtn = document.createElement("button");
        addBtn.className = "btn-add" + (inQ ? " in-quote" : "");
        addBtn.textContent = inQ ? "✓ In Quote" : "+ Add Quote";
        addBtn.onclick = () => addToQuote(item);

        const waLink = document.createElement("a");
        waLink.className = "btn-wa-row";
        waLink.href = singleItemWaUrl(item);
        waLink.target = "_blank";
        waLink.rel = "noopener";
        waLink.textContent = "WhatsApp";

        tdAct.appendChild(addBtn);
        tdAct.appendChild(waLink);

        tr.appendChild(tdBrand);
        tr.appendChild(tdDesc);
        tr.appendChild(tdPrice);
        tr.appendChild(tdAct);
        frag.appendChild(tr);
      });
      tbody.appendChild(frag);
    }

    const lmWrap = document.getElementById("loadMoreWrap");
    if (lmWrap) {
      if (filtered.length > visibleLimit) {
        lmWrap.style.display = "block";
        document.getElementById("loadMoreBtn").textContent = "Load Next 60 SKUs (" + (filtered.length - visibleLimit).toLocaleString("en-ZA") + " more)";
      } else {
        lmWrap.style.display = "none";
      }
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "bas-catalogue-resize", height: document.body.scrollHeight }, "*");
    }
  }

  function addToQuote(item) {
    if (quoteCart.has(item.r)) {
      quoteCart.get(item.r).qty += 1;
    } else {
      quoteCart.set(item.r, { item, qty: Math.max(1, item.m) });
    }
    persistQuote();
    updateQuoteBar();
    renderCatalogue();
    showToast("Added to Quote Crate: " + item.b);
  }

  function changeQty(ref, delta) {
    if (!quoteCart.has(ref)) return;
    const entry = quoteCart.get(ref);
    entry.qty += delta;
    if (entry.qty < Math.max(1, entry.item.m)) quoteCart.delete(ref);
    persistQuote();
    updateQuoteBar();
    renderCatalogue();
  }

  function updateQuoteBar() {
    const bar = document.getElementById("quoteBar");
    if (!bar) return;
    if (quoteCart.size === 0) { bar.style.display = "none"; return; }
    bar.style.display = "block";
    let totalItems = 0, totalRand = 0;
    const lines = [];
    const drawer = document.getElementById("quoteDrawer");
    drawer.innerHTML = "";

    quoteCart.forEach(({ item, qty }, ref) => {
      totalItems += qty;
      const sub = item.p * qty;
      totalRand += sub;
      lines.push("• " + qty + "x [" + item.r + "] " + item.b + " - " + item.t + " @ " + fmtRand(item.p) + " = " + fmtRand(sub));

      const row = document.createElement("div");
      row.className = "q-item";
      row.innerHTML = '<div><strong>' + item.b + '</strong> — ' + item.t + ' <small style="color:var(--text-muted);">[' + item.r + ']</small></div>';
      const ctrl = document.createElement("div");
      ctrl.style.display = "flex";
      ctrl.style.alignItems = "center";
      ctrl.style.gap = "8px";

      const minus = document.createElement("button");
      minus.className = "q-qty-btn"; minus.textContent = "−"; minus.onclick = () => changeQty(ref, -1);
      const qSpan = document.createElement("span"); qSpan.textContent = qty + " × " + fmtRand(item.p);
      const plus = document.createElement("button");
      plus.className = "q-qty-btn"; plus.textContent = "+"; plus.onclick = () => changeQty(ref, 1);

      ctrl.appendChild(minus); ctrl.appendChild(qSpan); ctrl.appendChild(plus);
      row.appendChild(ctrl);
      drawer.appendChild(row);
    });

    document.getElementById("quoteCount").textContent = totalItems;
    document.getElementById("quoteTotal").textContent = fmtRand(totalRand);

    const fullMsg = "Hi BadgerShooting.co.za! Please check live importer stock & send a quote for:\n\n" +
                    lines.join("\n") + "\n\nEstimated Total (Incl. 15% VAT): " + fmtRand(totalRand);
    document.getElementById("sendWhatsappQuoteBtn").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(fullMsg);
    document.getElementById("sendEmailQuoteBtn").href = "mailto:" + SALES_EMAIL + "?subject=" + encodeURIComponent("BadgerShooting Quote Request (" + totalItems + " items)") + "&body=" + encodeURIComponent(fullMsg);
  }

  // Controls & Keyboard Shortcuts
  const sInput = document.getElementById("searchInput");
  const cBtn = document.getElementById("clearSearchBtn");
  const kbdHint = document.getElementById("kbdHint");

  document.addEventListener("keydown", (e) => {
    if ((e.key === "/" || (e.ctrlKey && e.key.toLowerCase() === "k")) && document.activeElement !== sInput) {
      if (sInput) { e.preventDefault(); sInput.focus(); }
    }
  });

  if (sInput) {
    sInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      if (cBtn) cBtn.style.display = searchQuery ? "block" : "none";
      if (kbdHint) kbdHint.style.display = searchQuery ? "none" : "block";
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  if (cBtn) {
    cBtn.addEventListener("click", () => {
      searchQuery = "";
      sInput.value = "";
      cBtn.style.display = "none";
      if (kbdHint) kbdHint.style.display = "block";
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  if (brandSelect) {
    brandSelect.addEventListener("change", (e) => {
      activeBrand = e.target.value;
      visibleLimit = 60;
      renderPills();
      renderCatalogue();
    });
  }
  const sortEl = document.getElementById("sortSelect");
  if (sortEl) sortEl.addEventListener("change", (e) => { sortMode = e.target.value; renderCatalogue(); });

  const btnGrid = document.getElementById("viewGridBtn");
  const btnTable = document.getElementById("viewTableBtn");
  if (btnGrid && btnTable) {
    const syncViewBtns = () => {
      btnGrid.classList.toggle("active", viewMode === "grid");
      btnTable.classList.toggle("active", viewMode === "table");
    };
    btnGrid.onclick = () => { viewMode = "grid"; syncViewBtns(); renderCatalogue(); };
    btnTable.onclick = () => { viewMode = "table"; syncViewBtns(); renderCatalogue(); };
    syncViewBtns();
  }

  const lmBtn = document.getElementById("loadMoreBtn");
  if (lmBtn) lmBtn.addEventListener("click", () => { visibleLimit += 60; renderCatalogue(); });
  const tdBtn = document.getElementById("toggleDrawerBtn");
  if (tdBtn) tdBtn.addEventListener("click", () => {
    const d = document.getElementById("quoteDrawer");
    d.style.display = d.style.display === "block" ? "none" : "block";
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("brand")) {
    const match = Object.keys(brandCounts).find(b => b.toLowerCase() === params.get("brand").toLowerCase());
    if (match) { activeBrand = match; if (brandSelect) brandSelect.value = match; }
  }
  if (params.get("q") && sInput) {
    searchQuery = params.get("q");
    sInput.value = searchQuery;
    if (cBtn) cBtn.style.display = "block";
    if (kbdHint) kbdHint.style.display = "none";
  }

  renderDepartments();
  renderPills();
  updateQuoteBar();
  renderCatalogue();
})();