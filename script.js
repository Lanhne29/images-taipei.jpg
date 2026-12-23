/* =========================================================
   拾味 · 菜單經營實驗室 — 前端邏輯 (純原生 JS，零外部依賴)
   支援 GitHub Pages 靜態部署與瀏覽器 localStorage 自動存檔
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "shiwei_menu_lab_v1";
  const CATEGORIES = ["全部", "主食料理", "手作輕食", "精品茶飲", "季節甜點"];

  const QUADRANT_META = {
    star: {
      key: "star",
      label: "明星菜",
      en: "Stars",
      color: "#3F624D",
      bg: "#ECF4EF",
      desc: "高毛利 × 高銷量｜門市獲利核心，維持穩定品質並置於視覺焦點。",
    },
    plowhorse: {
      key: "plowhorse",
      label: "金牛菜",
      en: "Plowhorses",
      color: "#A96B16",
      bg: "#FCF4E6",
      desc: "低毛利 × 高銷量｜引流主力，可嘗試微調售價、控管損耗或搭配加購。",
    },
    puzzle: {
      key: "puzzle",
      label: "問號菜",
      en: "Puzzles",
      color: "#3F5D7D",
      bg: "#EDF2F7",
      desc: "高毛利 × 低銷量｜具獲利潛力，適合透過主廚推薦、改名或套餐曝光。",
    },
    dog: {
      key: "dog",
      label: "瘦狗菜",
      en: "Dogs",
      color: "#9B3F3F",
      bg: "#FAEDED",
      desc: "低毛利 × 低銷量｜耗損人力與庫存，建議評估汰換、重塑或季節限定。",
    },
  };

  // 預設台灣餐飲範例資料（四個象限皆有代表品項）
  const DEFAULT_ITEMS = [
    { id: "m1", name: "黑松露野菇燉飯", category: "主食料理", price: 320, cost: 88, volume: 185, note: "招牌主打，香氣濃郁且毛利佳" },
    { id: "m2", name: "台式紅燒慢燉牛腱麵", category: "主食料理", price: 240, cost: 102, volume: 220, note: "回購率最高，牛肉成本較高" },
    { id: "m3", name: "炙燒舒肥雞胸溫沙拉", category: "主食料理", price: 260, cost: 74, volume: 165, note: "平日午間健身族群熱銷" },
    { id: "m4", name: "海鹽香煎鮭魚茶泡飯", category: "主食料理", price: 340, cost: 92, volume: 68, note: "高單價高毛利，適合加強推薦" },
    { id: "m5", name: "鹽之花酸種酪梨早午餐", category: "手作輕食", price: 280, cost: 78, volume: 152, note: "週末打卡主力餐點" },
    { id: "m6", name: "煙燻火腿可頌三明治", category: "手作輕食", price: 150, cost: 62, volume: 190, note: "早餐外帶熱賣款" },
    { id: "m7", name: "酥炸松露地瓜條", category: "手作輕食", price: 120, cost: 54, volume: 58, note: "出餐等待久、毛利偏低" },
    { id: "m8", name: "宇治焙茶歐蕾", category: "精品茶飲", price: 140, cost: 34, volume: 215, note: "飲品線明星款" },
    { id: "m9", name: "紅烏龍柚香冷萃", category: "精品茶飲", price: 130, cost: 28, volume: 82, note: "清爽解膩，適合綁定主餐" },
    { id: "m10", name: "手刷靜岡抹茶拿鐵", category: "精品茶飲", price: 155, cost: 42, volume: 198, note: "回頭客指定款" },
    { id: "m11", name: "蜜桃氣泡冰美式", category: "精品茶飲", price: 125, cost: 46, volume: 62, note: "季節果露損耗率偏高" },
    { id: "m12", name: "焦糖巴斯克乳酪蛋糕", category: "季節甜點", price: 185, cost: 46, volume: 174, note: "可整模預購，毛利結構優良" },
    { id: "m13", name: "伯爵茶生乳捲", category: "季節甜點", price: 160, cost: 52, volume: 74, note: "下午茶問號款，建議推雙人組" },
    { id: "m14", name: "桂花釀手作豆花", category: "季節甜點", price: 95, cost: 36, volume: 52, note: "銷量與單份毛利皆偏低" },
  ];

  // 預設配方成本表（示範用）
  const DEFAULT_RECIPES = {
    m1: [
      { name: "義大利卡納羅利米", packPrice: 420, packQty: 1000, useQty: 95, waste: 2 },
      { name: "綜合野菇 (杏鮑菇/鴻喜菇)", packPrice: 120, packQty: 600, useQty: 110, waste: 8 },
      { name: "黑松露醬", packPrice: 680, packQty: 500, useQty: 12, waste: 3 },
      { name: "鮮奶油與帕瑪森起司", packPrice: 260, packQty: 1000, useQty: 65, waste: 5 },
    ],
    m10: [
      { name: "靜岡一番茶抹茶粉", packPrice: 540, packQty: 100, useQty: 3.5, waste: 4 },
      { name: "台灣鮮乳", packPrice: 92, packQty: 936, useQty: 200, waste: 3 },
      { name: "二砂手作糖漿", packPrice: 80, packQty: 1000, useQty: 20, waste: 2 },
    ],
    m12: [
      { name: "法國奶油乳酪", packPrice: 430, packQty: 1000, useQty: 68, waste: 5 },
      { name: "動物性鮮奶油", packPrice: 255, packQty: 1000, useQty: 35, waste: 4 },
      { name: "放牧雞蛋與上白糖", packPrice: 150, packQty: 10, useQty: 0.4, waste: 3 },
    ],
  };

  // 全域狀態
  const state = {
    items: [],
    activeTab: "overview",
    overviewCategory: "全部",
    popularityRule: 0.7,
    sortField: "totalMargin",
    sortDir: "desc",
    recipeRows: [],
    selectedPricingId: "m1",
    toastTimer: null,
  };

  /* -------------------- 工具函式 -------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeDiv(a, b, fallback = 0) {
    return b > 0 && Number.isFinite(a / b) ? a / b : fallback;
  }

  function fmtNT(val, decimals = 0) {
    const n = Number(val) || 0;
    const sign = n < 0 ? "-" : "";
    return `${sign}NT$ ${Math.abs(n).toLocaleString("zh-TW", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }

  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(normalizeItem);
        }
      }
    } catch (e) {
      console.warn("讀取 localStorage 失敗，改用預設資料", e);
    }
    return DEFAULT_ITEMS.map((item) => ({ ...item }));
  }

  function normalizeItem(item) {
    return {
      id: String(item.id || `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
      name: String(item.name || "未命名品項").trim(),
      category: CATEGORIES.includes(item.category) && item.category !== "全部" ? item.category : "主食料理",
      price: Math.max(1, Number(item.price) || 100),
      cost: Math.max(0, Number(item.cost) || 0),
      volume: Math.max(0, Math.round(Number(item.volume) || 0)),
      note: String(item.note || "").trim(),
    };
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch (e) {
      console.warn("儲存 localStorage 失敗", e);
    }
  }

  /* -------------------- 菜單工程計算核心 -------------------- */
  function analyzeItems(items, popularityRule = state.popularityRule) {
    if (!items.length) {
      return {
        enriched: [],
        totalRevenue: 0,
        totalCost: 0,
        totalMargin: 0,
        totalVolume: 0,
        avgCostPct: 0,
        avgUnitMargin: 0,
        popThreshold: 0,
        marginThreshold: 0,
        counts: { star: 0, plowhorse: 0, puzzle: 0, dog: 0 },
      };
    }

    const totalRevenue = items.reduce((s, d) => s + d.price * d.volume, 0);
    const totalCost = items.reduce((s, d) => s + d.cost * d.volume, 0);
    const totalMargin = totalRevenue - totalCost;
    const totalVolume = items.reduce((s, d) => s + d.volume, 0);

    const avgUnitMargin = safeDiv(totalMargin, totalVolume, 0);
    const popThreshold = safeDiv(totalVolume, items.length, 0) * popularityRule;
    const avgCostPct = safeDiv(totalCost, totalRevenue, 0) * 100;

    const counts = { star: 0, plowhorse: 0, puzzle: 0, dog: 0 };

    const enriched = items.map((d) => {
      const margin = d.price - d.cost;
      const costPct = safeDiv(d.cost, d.price, 0) * 100;
      const itemRevenue = d.price * d.volume;
      const itemTotalMargin = margin * d.volume;
      const highPop = d.volume >= popThreshold;
      const highMargin = margin >= avgUnitMargin;

      let quadrant = "dog";
      if (highPop && highMargin) quadrant = "star";
      else if (highPop && !highMargin) quadrant = "plowhorse";
      else if (!highPop && highMargin) quadrant = "puzzle";
      counts[quadrant] += 1;

      return {
        ...d,
        margin,
        costPct,
        revenue: itemRevenue,
        totalMargin: itemTotalMargin,
        quadrant,
      };
    });

    return {
      enriched,
      totalRevenue,
      totalCost,
      totalMargin,
      totalVolume,
      avgCostPct,
      avgUnitMargin,
      popThreshold,
      marginThreshold: avgUnitMargin,
      counts,
    };
  }

  /* -------------------- 分頁切換 -------------------- */
  function switchTab(tabName) {
    state.activeTab = tabName;
    $$(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    $$(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    if (tabName === "pricing") renderPricingDishSelect();
    if (tabName === "simulator") renderSimulatorAll();
  }

  /* -------------------- 渲染：分頁一 總覽與矩陣 -------------------- */
  function renderOverview() {
    const filtered =
      state.overviewCategory === "全部"
        ? state.items
        : state.items.filter((d) => d.category === state.overviewCategory);

    const analysis = analyzeItems(filtered, state.popularityRule);

    // KPI Cards
    $("#kpiRevenue").textContent = fmtNT(analysis.totalRevenue);
    $("#kpiUnitsMeta").textContent = `總銷售 ${analysis.totalVolume.toLocaleString("zh-TW")} 份（${filtered.length} 項）`;
    $("#kpiFoodCostPct").textContent = `${analysis.avgCostPct.toFixed(1)}%`;

    const badge = $("#kpiFoodCostBadge");
    if (analysis.avgCostPct <= 30) {
      badge.textContent = "健康優良";
      badge.className = "badge badge-good";
    } else if (analysis.avgCostPct <= 35) {
      badge.textContent = "略高留意";
      badge.className = "badge badge-warn";
    } else {
      badge.textContent = "成本過高";
      badge.className = "badge badge-bad";
    }

    $("#kpiTotalMargin").textContent = fmtNT(analysis.totalMargin);
    $("#kpiAvgMarginMeta").textContent = `平均單份毛利 ${fmtNT(analysis.avgUnitMargin, 0)}`;

    const starMarginSum = analysis.enriched
      .filter((d) => d.quadrant === "star")
      .reduce((s, d) => s + d.totalMargin, 0);
    const starShare = safeDiv(starMarginSum, analysis.totalMargin, 0) * 100;
    $("#kpiStarCount").textContent = `${analysis.counts.star} / ${filtered.length}`;
    $("#kpiStarMeta").textContent = `明星菜貢獻總毛利 ${starShare.toFixed(0)}%`;

    // Category Pills
    const pillsWrap = $("#overviewCategoryPills");
    pillsWrap.innerHTML = CATEGORIES.map(
      (cat) =>
        `<button type="button" class="pill ${cat === state.overviewCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    ).join("");
    pillsWrap.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.overviewCategory = btn.dataset.cat;
        renderOverview();
      });
    });

    renderMatrixSvg(analysis);
    renderInsights(analysis);
    renderQuadrantCards(analysis);
  }

  function renderMatrixSvg(analysis) {
    const svg = $("#matrixChart");
    const tooltip = $("#chartTooltip");
    const W = 760, H = 460;
    const pad = { top: 34, right: 34, bottom: 54, left: 68 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    if (!analysis.enriched.length) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#9A9086" font-size="16">此篩選條件目前沒有品項資料</text>`;
      return;
    }

    const vols = analysis.enriched.map((d) => d.volume);
    const margins = analysis.enriched.map((d) => d.margin);
    const maxVol = Math.max(...vols, analysis.popThreshold, 10) * 1.15;
    const minVol = Math.max(0, Math.min(...vols, analysis.popThreshold) * 0.6 - 10);
    const maxMar = Math.max(...margins, analysis.marginThreshold, 20) * 1.18;
    const minMar = Math.min(0, Math.min(...margins, analysis.marginThreshold) * 0.85);

    const xScale = (v) => pad.left + safeDiv(v - minVol, Math.max(1, maxVol - minVol), 0.5) * plotW;
    const yScale = (m) => pad.top + plotH - safeDiv(m - minMar, Math.max(1, maxMar - minMar), 0.5) * plotH;

    const tx = Math.max(pad.left, Math.min(pad.left + plotW, xScale(analysis.popThreshold)));
    const ty = Math.max(pad.top, Math.min(pad.top + plotH, yScale(analysis.marginThreshold)));

    const maxRev = Math.max(...analysis.enriched.map((d) => d.revenue), 1);

    let html = "";
    // 四象限背景區塊
    html += `<rect x="${tx}" y="${pad.top}" width="${pad.left + plotW - tx}" height="${ty - pad.top}" fill="#ECF4EF" opacity="0.68"/>`;
    html += `<rect x="${pad.left}" y="${pad.top}" width="${tx - pad.left}" height="${ty - pad.top}" fill="#EDF2F7" opacity="0.68"/>`;
    html += `<rect x="${tx}" y="${ty}" width="${pad.left + plotW - tx}" height="${pad.top + plotH - ty}" fill="#FCF4E6" opacity="0.68"/>`;
    html += `<rect x="${pad.left}" y="${ty}" width="${tx - pad.left}" height="${pad.top + plotH - ty}" fill="#FAEDED" opacity="0.68"/>`;

    // 網格線與刻度
    const xTicks = 5;
    for (let i = 0; i <= xTicks; i++) {
      const val = minVol + ((maxVol - minVol) * i) / xTicks;
      const x = xScale(val);
      html += `<line x1="${x}" y1="${pad.top}" x2="${x}" y2="${pad.top + plotH}" stroke="#E6DFD3" stroke-width="1"/>`;
      html += `<text x="${x}" y="${pad.top + plotH + 20}" text-anchor="middle" fill="#7D746B" font-size="11">${Math.round(val)}</text>`;
    }
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
      const val = minMar + ((maxMar - minMar) * i) / yTicks;
      const y = yScale(val);
      html += `<line x1="${pad.left}" y1="${y}" x2="${pad.left + plotW}" y2="${y}" stroke="#E6DFD3" stroke-width="1"/>`;
      html += `<text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#7D746B" font-size="11">${Math.round(val)}</text>`;
    }

    // 門檻十字虛線
    html += `<line x1="${tx}" y1="${pad.top}" x2="${tx}" y2="${pad.top + plotH}" stroke="#5F564D" stroke-width="1.6" stroke-dasharray="5 5"/>`;
    html += `<line x1="${pad.left}" y1="${ty}" x2="${pad.left + plotW}" y2="${ty}" stroke="#5F564D" stroke-width="1.6" stroke-dasharray="5 5"/>`;

    // 外框
    html += `<rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="none" stroke="#CEC4B4" stroke-width="1.2"/>`;

    // 象限標籤文字
    html += `<text x="${pad.left + plotW - 10}" y="${pad.top + 20}" text-anchor="end" fill="#3F624D" font-weight="700" font-size="12.5">明星菜 Stars</text>`;
    html += `<text x="${pad.left + 10}" y="${pad.top + 20}" text-anchor="start" fill="#3F5D7D" font-weight="700" font-size="12.5">問號菜 Puzzles</text>`;
    html += `<text x="${pad.left + plotW - 10}" y="${pad.top + plotH - 10}" text-anchor="end" fill="#A96B16" font-weight="700" font-size="12.5">金牛菜 Plowhorses</text>`;
    html += `<text x="${pad.left + 10}" y="${pad.top + plotH - 10}" text-anchor="start" fill="#9B3F3F" font-weight="700" font-size="12.5">瘦狗菜 Dogs</text>`;

    // 門檻註記
    html += `<text x="${tx}" y="${pad.top - 10}" text-anchor="middle" fill="#5F564D" font-size="11" font-weight="600">人氣基準 ${Math.round(analysis.popThreshold)} 份</text>`;
    html += `<text x="${pad.left + plotW}" y="${ty - 6}" text-anchor="end" fill="#5F564D" font-size="10.5" font-weight="600">平均毛利 ${fmtNT(analysis.marginThreshold, 0)}</text>`;

    // 軸標題
    html += `<text x="${pad.left + plotW / 2}" y="${H - 12}" text-anchor="middle" fill="#4A4139" font-size="12.5" font-weight="700">月銷售份數（人氣度）</text>`;
    html += `<text x="19" y="${pad.top + plotH / 2}" text-anchor="middle" fill="#4A4139" font-size="12.5" font-weight="700" transform="rotate(-90 19 ${pad.top + plotH / 2})">單份貢獻毛利（NT$）</text>`;

    // 資料氣泡（大圓在底、小圓在上以免遮擋）
    const sortedForDraw = [...analysis.enriched].sort((a, b) => b.revenue - a.revenue);
    sortedForDraw.forEach((d) => {
      const cx = xScale(d.volume);
      const cy = yScale(d.margin);
      const r = 8 + Math.sqrt(d.revenue / maxRev) * 14;
      const meta = QUADRANT_META[d.quadrant];
      const shortName = d.name.length > 6 ? d.name.slice(0, 6) + "…" : d.name;

      html += `<g class="bubble-group" data-id="${escapeHtml(d.id)}">`;
      html += `<circle class="chart-bubble" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${meta.color}" fill-opacity="0.82" stroke="#FFFFFF" stroke-width="1.8" data-id="${escapeHtml(d.id)}"/>`;
      html += `<text x="${cx.toFixed(1)}" y="${(cy + r + 12).toFixed(1)}" text-anchor="middle" fill="#3B332C" font-size="10.5" font-weight="600" pointer-events="none">${escapeHtml(shortName)}</text>`;
      html += `</g>`;
    });

    svg.innerHTML = html;

    // 綁定 hover 與 click 事件
    const wrap = svg.parentElement;
    svg.querySelectorAll(".chart-bubble").forEach((circle) => {
      const dish = analysis.enriched.find((x) => x.id === circle.dataset.id);
      if (!dish) return;
      const meta = QUADRANT_META[dish.quadrant];

      circle.addEventListener("mouseenter", () => {
        tooltip.hidden = false;
        tooltip.innerHTML = `
          <div class="tt-title">${escapeHtml(dish.name)}<span class="tt-tag" style="background:${meta.color};color:#fff">${meta.label}</span></div>
          <div>類別：${escapeHtml(dish.category)}</div>
          <div>售價：${fmtNT(dish.price)} ｜ 成本：${fmtNT(dish.cost)} (${dish.costPct.toFixed(1)}%)</div>
          <div>單份毛利：<strong>${fmtNT(dish.margin)}</strong></div>
          <div>月銷量：${dish.volume} 份（月毛利 ${fmtNT(dish.totalMargin)}）</div>
        `;
      });

      circle.addEventListener("mousemove", (e) => {
        const rect = wrap.getBoundingClientRect();
        let left = e.clientX - rect.left + 14;
        let top = e.clientY - rect.top - 16;
        if (left + 230 > rect.width) left = e.clientX - rect.left - 220;
        if (top < 0) top = 12;
        tooltip.style.left = `${Math.max(8, left)}px`;
        tooltip.style.top = `${top}px`;
      });

      circle.addEventListener("mouseleave", () => {
        tooltip.hidden = true;
      });

      circle.addEventListener("click", () => {
        tooltip.hidden = true;
        openItemModal(dish.id);
      });
    });
  }

  function renderInsights(analysis) {
    const barsWrap = $("#quadrantSummaryBars");
    const total = Math.max(1, analysis.enriched.length);

    barsWrap.innerHTML = ["star", "plowhorse", "puzzle", "dog"]
      .map((key) => {
        const meta = QUADRANT_META[key];
        const count = analysis.counts[key];
        const pct = Math.round((count / total) * 100);
        return `
          <div class="qbar-row">
            <span><i class="dot" style="background:${meta.color};margin-right:6px;"></i>${meta.label}</span>
            <div class="qbar-track"><div class="qbar-fill" style="width:${pct}%;background:${meta.color}"></div></div>
            <span class="qbar-val tabular">${count} 項 (${pct}%)</span>
          </div>
        `;
      })
      .join("");

    const insights = [];
    const plowList = analysis.enriched.filter((d) => d.quadrant === "plowhorse").sort((a, b) => b.volume - a.volume);
    const puzzleList = analysis.enriched.filter((d) => d.quadrant === "puzzle").sort((a, b) => b.margin - a.margin);
    const dogList = analysis.enriched.filter((d) => d.quadrant === "dog").sort((a, b) => a.totalMargin - b.totalMargin);
    const starList = analysis.enriched.filter((d) => d.quadrant === "star").sort((a, b) => b.totalMargin - a.totalMargin);

    if (starList[0]) {
      insights.push({
        cls: "star",
        title: `優先守護獲利王「${starList[0].name}」`,
        body: `單月貢獻 ${fmtNT(starList[0].totalMargin)}，請確保備料品質穩定並置於菜單首頁顯眼位置。`,
      });
    }
    if (plowList[0]) {
      const lift = plowList[0].volume * 15;
      insights.push({
        cls: "plow",
        title: `金牛提價空間「${plowList[0].name}」`,
        body: `月銷 ${plowList[0].volume} 份但成本率達 ${plowList[0].costPct.toFixed(1)}%。若微調售價 +NT$15，單月可望多出 ${fmtNT(lift)} 毛利。`,
      });
    }
    if (puzzleList[0]) {
      insights.push({
        cls: "puzzle",
        title: `加強曝光潛力股「${puzzleList[0].name}」`,
        body: `單份毛利高達 ${fmtNT(puzzleList[0].margin)}，建議搭配主廚推薦標籤或放入「套餐組合」提升點餐率。`,
      });
    }
    if (dogList[0]) {
      insights.push({
        cls: "dog",
        title: `檢視是否汰換「${dogList[0].name}」`,
        body: `單月僅賣 ${dogList[0].volume} 份、月貢獻 ${fmtNT(dogList[0].totalMargin)}，建議簡化食材共用或改為季節限定測試。`,
      });
    }
    if (!insights.length) {
      insights.push({ cls: "", title: "尚無足夠資料", body: "請新增至少 2–3 項菜單品項，系統將自動產生策略建議。" });
    }

    $("#insightList").innerHTML = insights
      .map(
        (i) => `
        <div class="insight-item ${i.cls}">
          <strong>${escapeHtml(i.title)}</strong>
          <span>${escapeHtml(i.body)}</span>
        </div>
      `
      )
      .join("");
  }

  function renderQuadrantCards(analysis) {
    const wrap = $("#quadrantCards");
    wrap.innerHTML = ["star", "plowhorse", "puzzle", "dog"]
      .map((key) => {
        const meta = QUADRANT_META[key];
        const list = analysis.enriched
          .filter((d) => d.quadrant === key)
          .sort((a, b) => b.totalMargin - a.totalMargin);
        const chips = list.length
          ? list
              .map(
                (d) =>
                  `<li class="q-dish-chip" data-id="${escapeHtml(d.id)}" title="點擊編輯">
                    <span>${escapeHtml(d.name)}</span>
                    <span class="tabular" style="color:${meta.color};font-weight:700">${fmtNT(d.margin)}</span>
                  </li>`
              )
              .join("")
          : `<li class="q-dish-chip" style="color:var(--ink-subtle);cursor:default">目前無品項</li>`;
        return `
          <article class="q-card ${key}">
            <div class="q-card-head">
              <h3 class="q-card-title" style="color:${meta.color}">${meta.label} <small style="font-weight:500;opacity:0.75">${meta.en}</small></h3>
              <span class="q-card-count tabular">${list.length} 項</span>
            </div>
            <p class="q-card-desc">${meta.desc}</p>
            <ul class="q-dish-list">${chips}</ul>
          </article>
        `;
      })
      .join("");

    wrap.querySelectorAll(".q-dish-chip[data-id]").forEach((el) => {
      el.addEventListener("click", () => openItemModal(el.dataset.id));
    });
  }

  /* -------------------- 渲染：分頁二 菜單品項管理表 -------------------- */
  function renderMenuTable() {
    const analysis = analyzeItems(state.items, state.popularityRule);
    const q = ($("#menuSearchInput").value || "").trim().toLowerCase();
    const cat = $("#menuCategoryFilter").value;
    const quad = $("#menuQuadrantFilter").value;

    let rows = analysis.enriched.filter((d) => {
      if (cat !== "全部" && d.category !== cat) return false;
      if (quad !== "全部" && d.quadrant !== quad) return false;
      if (q && !`${d.name} ${d.category} ${d.note}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const f = state.sortField;
    const dir = state.sortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (typeof a[f] === "string") return a[f].localeCompare(b[f], "zh-Hant") * dir;
      return (a[f] - b[f]) * dir;
    });

    $("#menuResultCount").textContent = `顯示 ${rows.length} / ${state.items.length} 項`;

    const tbody = $("#menuTableBody");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:var(--ink-subtle);padding:32px">找不到符合條件的菜單品項</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((d) => {
        const meta = QUADRANT_META[d.quadrant];
        const costColor = d.costPct > 35 ? "color:var(--dog);font-weight:700" : d.costPct <= 28 ? "color:var(--star);font-weight:600" : "";
        return `
          <tr>
            <td>
              <div class="dish-name-cell">${escapeHtml(d.name)}</div>
              ${d.note ? `<div class="dish-note-cell">${escapeHtml(d.note)}</div>` : ""}
            </td>
            <td><span class="cat-chip">${escapeHtml(d.category)}</span></td>
            <td class="num-col">${fmtNT(d.price)}</td>
            <td class="num-col">${fmtNT(d.cost, d.cost % 1 !== 0 ? 1 : 0)}</td>
            <td class="num-col"><strong>${fmtNT(d.margin, d.margin % 1 !== 0 ? 1 : 0)}</strong></td>
            <td class="num-col" style="${costColor}">${d.costPct.toFixed(1)}%</td>
            <td class="num-col">${d.volume.toLocaleString("zh-TW")}</td>
            <td class="num-col"><strong>${fmtNT(d.totalMargin)}</strong></td>
            <td><span class="q-pill ${d.quadrant}"><i class="dot" style="background:${meta.color}"></i>${meta.label}</span></td>
            <td class="actions-col">
              <button type="button" class="row-action-btn" data-edit="${escapeHtml(d.id)}">編輯</button>
              <button type="button" class="row-action-btn delete" data-del="${escapeHtml(d.id)}">刪除</button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => openItemModal(btn.dataset.edit));
    });
    tbody.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => deleteItem(btn.dataset.del));
    });
  }

  /* -------------------- 新增 / 編輯 / 刪除 -------------------- */
  function openItemModal(id = null) {
    const modal = $("#itemModal");
    const isEdit = Boolean(id);
    $("#itemModalTitle").textContent = isEdit ? "編輯菜單品項" : "新增菜單品項";
    $("#editItemId").value = id || "";

    if (isEdit) {
      const item = state.items.find((d) => d.id === id);
      if (!item) return;
      $("#fieldName").value = item.name;
      $("#fieldCategory").value = item.category;
      $("#fieldPrice").value = item.price;
      $("#fieldCost").value = item.cost;
      $("#fieldVolume").value = item.volume;
      $("#fieldNote").value = item.note;
    } else {
      $("#itemForm").reset();
      $("#fieldCategory").value = "主食料理";
      $("#fieldPrice").value = 220;
      $("#fieldCost").value = 66;
      $("#fieldVolume").value = 100;
    }

    updateModalPreview();
    modal.hidden = false;
    $("#fieldName").focus();
  }

  function closeItemModal() {
    $("#itemModal").hidden = true;
  }

  function updateModalPreview() {
    const price = Math.max(0, Number($("#fieldPrice").value) || 0);
    const cost = Math.max(0, Number($("#fieldCost").value) || 0);
    const volume = Math.max(0, Number($("#fieldVolume").value) || 0);
    const margin = price - cost;
    const costPct = safeDiv(cost, price, 0) * 100;
    $("#prevMargin").textContent = fmtNT(margin, margin % 1 !== 0 ? 1 : 0);
    $("#prevCostPct").textContent = `${costPct.toFixed(1)}%`;
    $("#prevTotalMargin").textContent = fmtNT(margin * volume);
  }

  function handleSaveItem(e) {
    e.preventDefault();
    const id = $("#editItemId").value;
    const payload = normalizeItem({
      id: id || `m_${Date.now()}`,
      name: $("#fieldName").value,
      category: $("#fieldCategory").value,
      price: $("#fieldPrice").value,
      cost: $("#fieldCost").value,
      volume: $("#fieldVolume").value,
      note: $("#fieldNote").value,
    });

    if (id) {
      const idx = state.items.findIndex((d) => d.id === id);
      if (idx !== -1) state.items[idx] = payload;
      showToast(`已更新「${payload.name}」`);
    } else {
      state.items.unshift(payload);
      showToast(`已新增「${payload.name}」並重新計算矩陣`);
    }

    saveData();
    closeItemModal();
    refreshAll();
  }

  function deleteItem(id) {
    const item = state.items.find((d) => d.id === id);
    if (!item) return;
    if (!window.confirm(`確定要刪除「${item.name}」嗎？此動作無法復原。`)) return;
    state.items = state.items.filter((d) => d.id !== id);
    saveData();
    refreshAll();
    showToast(`已刪除「${item.name}」`);
  }

  /* -------------------- 匯出 CSV / JSON / 還原 -------------------- */
  function exportCsv() {
    const analysis = analyzeItems(state.items, state.popularityRule);
    const headers = ["品項名稱", "類別", "內用售價", "食材成本", "單份毛利", "成本率(%)", "月銷量", "月貢獻毛利", "象限診斷", "備註"];
    const escCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escCsv).join(","),
      ...analysis.enriched.map((d) =>
        [
          d.name,
          d.category,
          d.price,
          d.cost,
          d.margin.toFixed(1),
          d.costPct.toFixed(1),
          d.volume,
          d.totalMargin.toFixed(0),
          QUADRANT_META[d.quadrant].label,
          d.note,
        ]
          .map(escCsv)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, "拾味_菜單工程報表.csv");
    showToast("已匯出 CSV（Excel 可直接開啟）");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state.items, null, 2)], { type: "application/json;charset=utf-8;" });
    triggerDownload(blob, "拾味_菜單備份.json");
    showToast("已下載 JSON 備份檔");
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || !parsed.length) throw new Error("格式錯誤");
        state.items = parsed.map(normalizeItem);
        saveData();
        refreshAll();
        showToast(`已成功匯入 ${state.items.length} 項菜單品項`);
      } catch (err) {
        window.alert("匯入失敗：請確認檔案為本系統匯出的有效 JSON 陣列格式。");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* -------------------- 分頁三：成本與定價實驗室 -------------------- */
  function renderPricingDishSelect() {
    const sel = $("#pricingDishSelect");
    if (!state.items.length) {
      sel.innerHTML = `<option value="">（無品項）</option>`;
      return;
    }
    if (!state.items.some((d) => d.id === state.selectedPricingId)) {
      state.selectedPricingId = state.items[0].id;
    }
    sel.innerHTML = state.items
      .map((d) => `<option value="${escapeHtml(d.id)}" ${d.id === state.selectedPricingId ? "selected" : ""}>載入：${escapeHtml(d.name)}（現售 ${fmtNT(d.price)}）</option>`)
      .join("");
  }

  function loadRecipeForDish(id) {
    state.selectedPricingId = id;
    const dish = state.items.find((d) => d.id === id);
    if (DEFAULT_RECIPES[id]) {
      state.recipeRows = DEFAULT_RECIPES[id].map((r) => ({ ...r }));
    } else if (dish) {
      const approx = Math.max(10, Math.round(dish.cost * 0.85));
      state.recipeRows = [
        { name: `${dish.name}主原料`, packPrice: approx * 8, packQty: 10, useQty: 1, waste: 5 },
        { name: "配菜 / 醬料耗用", packPrice: 150, packQty: 20, useQty: 1, waste: 3 },
      ];
    } else {
      state.recipeRows = [{ name: "核心原料", packPrice: 200, packQty: 1000, useQty: 100, waste: 5 }];
    }
    renderRecipeRows();
    recalcPricing();
  }

  function renderRecipeRows() {
    const tbody = $("#recipeRowsBody");
    tbody.innerHTML = state.recipeRows
      .map((r, idx) => {
        const unitCost = calcRowCost(r);
        return `
          <tr data-idx="${idx}">
            <td><input type="text" value="${escapeHtml(r.name)}" data-field="name" placeholder="原料名稱"></td>
            <td><input type="number" min="0" step="1" value="${r.packPrice}" data-field="packPrice"></td>
            <td><input type="number" min="0.1" step="0.1" value="${r.packQty}" data-field="packQty"></td>
            <td><input type="number" min="0" step="0.1" value="${r.useQty}" data-field="useQty"></td>
            <td><input type="number" min="0" max="80" step="1" value="${r.waste}" data-field="waste"></td>
            <td class="num-col tabular" data-cost-cell>${fmtNT(unitCost, 1)}</td>
            <td><button type="button" class="icon-btn" data-remove="${idx}" aria-label="刪除此列" title="刪除此列">&times;</button></td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("input").forEach((input) => {
      input.addEventListener("input", () => {
        const tr = input.closest("tr");
        const idx = Number(tr.dataset.idx);
        const field = input.dataset.field;
        state.recipeRows[idx][field] = field === "name" ? input.value : Number(input.value) || 0;
        tr.querySelector("[data-cost-cell]").textContent = fmtNT(calcRowCost(state.recipeRows[idx]), 1);
        recalcPricing();
      });
    });

    tbody.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.recipeRows.length <= 1) {
          showToast("至少需保留一項原料列");
          return;
        }
        state.recipeRows.splice(Number(btn.dataset.remove), 1);
        renderRecipeRows();
        recalcPricing();
      });
    });
  }

  function calcRowCost(r) {
    const base = safeDiv(Number(r.packPrice) || 0, Math.max(0.0001, Number(r.packQty) || 1), 0) * (Number(r.useQty) || 0);
    const wasteFactor = 1 + Math.max(0, Number(r.waste) || 0) / 100;
    return base * wasteFactor;
  }

  function applyPsychologicalRounding(price, mode) {
    const p = Math.max(1, price);
    if (mode === "5") return Math.ceil(p / 5) * 5;
    if (mode === "10") return Math.ceil(p / 10) * 10;
    if (mode === "8") {
      const tens = Math.floor(p / 10) * 10;
      return tens + 8 >= p ? tens + 8 : tens + 18;
    }
    return Math.round(p);
  }

  function recalcPricing() {
    const foodCost = state.recipeRows.reduce((s, r) => s + calcRowCost(r), 0);
    const packCost = Math.max(0, Number($("#packagingCostInput").value) || 0);
    const platformPct = Math.min(60, Math.max(0, Number($("#platformFeeInput").value) || 0)) / 100;
    const totalUnitCost = foodCost + packCost;
    const targetPct = Number($("#targetCostSlider").value) / 100;
    const rounding = $("#roundingSelect").value;

    $("#targetCostLabel").textContent = `${Math.round(targetPct * 100)}%`;
    $("#calcFoodCost").textContent = fmtNT(foodCost, 1);
    $("#calcPackCost").textContent = fmtNT(packCost, 1);
    $("#calcTotalUnitCost").textContent = fmtNT(totalUnitCost, 1);

    const dineInRaw = safeDiv(totalUnitCost, targetPct, 0);
    const dineInPrice = applyPsychologicalRounding(dineInRaw, rounding);
    const dineInMargin = dineInPrice - totalUnitCost;
    const dineInRealCostPct = safeDiv(totalUnitCost, dineInPrice, 0) * 100;

    // 外送售價需確保「實收金額 - 成本 >= 內用目標毛利」
    const desiredNet = totalUnitCost + dineInMargin;
    const deliveryRaw = safeDiv(desiredNet, Math.max(0.2, 1 - platformPct), 0);
    const deliveryPrice = applyPsychologicalRounding(deliveryRaw, rounding);
    const deliveryNetMargin = deliveryPrice * (1 - platformPct) - totalUnitCost;

    $("#recDineInPrice").textContent = fmtNT(dineInPrice);
    $("#recDineInDetail").textContent = `單份毛利 ${fmtNT(dineInMargin, 0)}｜實質成本率 ${dineInRealCostPct.toFixed(1)}%`;
    $("#recDeliveryPrice").textContent = fmtNT(deliveryPrice);
    $("#recDeliveryDetail").textContent = `扣 ${Math.round(platformPct * 100)}% 抽成後淨毛利 ${fmtNT(deliveryNetMargin, 0)}`;

    // 常見成本率對照格
    const tiers = [0.22, 0.28, 0.32, 0.38];
    $("#priceTierGrid").innerHTML = tiers
      .map((t) => {
        const tp = applyPsychologicalRounding(safeDiv(totalUnitCost, t, 0), rounding);
        return `<div class="tier-cell"><span>成本率 ${Math.round(t * 100)}%</span><strong>${fmtNT(tp)}</strong></div>`;
      })
      .join("");

    return { totalUnitCost, dineInPrice };
  }

  /* -------------------- 分頁四：套餐與損益模擬 -------------------- */
  function renderSimulatorAll() {
    populateComboSelectors();
    recalcCombo();
    recalcBreakEvenAndWhatIf();
  }

  function populateComboSelectors() {
    const mainSel = $("#comboMainSelect");
    const drinkSel = $("#comboDrinkSelect");
    const sideSel = $("#comboSideSelect");

    const prevMain = mainSel.value;
    const prevDrink = drinkSel.value;
    const prevSide = sideSel.value;

    const mains = state.items.filter((d) => d.category === "主食料理");
    const drinks = state.items.filter((d) => d.category === "精品茶飲");
    const sides = state.items.filter((d) => d.category === "手作輕食" || d.category === "季節甜點");

    const buildOpts = (arr, includeNone = false) =>
      (includeNone ? `<option value="">（不加購）</option>` : "") +
      arr.map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)} — ${fmtNT(d.price)}</option>`).join("");

    mainSel.innerHTML = buildOpts(mains.length ? mains : state.items);
    drinkSel.innerHTML = buildOpts(drinks.length ? drinks : state.items, true);
    sideSel.innerHTML = buildOpts(sides.length ? sides : state.items, true);

    if (prevMain && [...mainSel.options].some((o) => o.value === prevMain)) mainSel.value = prevMain;
    if (prevDrink && [...drinkSel.options].some((o) => o.value === prevDrink)) drinkSel.value = prevDrink;
    else if (drinks[0]) drinkSel.value = drinks[0].id;
    if (prevSide && [...sideSel.options].some((o) => o.value === prevSide)) sideSel.value = prevSide;
    else if (sides[0]) sideSel.value = sides[0].id;
  }

  function recalcCombo() {
    const picked = [$("#comboMainSelect").value, $("#comboDrinkSelect").value, $("#comboSideSelect").value]
      .filter(Boolean)
      .map((id) => state.items.find((d) => d.id === id))
      .filter(Boolean);

    const discountPct = Number($("#comboDiscountSlider").value);
    const fold = ((100 - discountPct) / 10).toFixed(discountPct % 10 === 0 ? 0 : 1);
    $("#comboDiscountLabel").textContent = discountPct === 0 ? "原價無折讓" : `${fold} 折（省 ${discountPct}%）`;

    const origPrice = picked.reduce((s, d) => s + d.price, 0);
    const totalCost = picked.reduce((s, d) => s + d.cost, 0);
    const origMargin = origPrice - totalCost;
    const finalPrice = Math.round((origPrice * (1 - discountPct / 100)) / 5) * 5;
    const finalMargin = finalPrice - totalCost;
    const comboCostPct = safeDiv(totalCost, finalPrice, 0) * 100;
    const requiredLift = finalMargin > 0 ? Math.max(0, (safeDiv(origMargin, finalMargin, 1) - 1) * 100) : Infinity;

    $("#comboOrigPrice").textContent = fmtNT(origPrice);
    $("#comboFinalPrice").textContent = fmtNT(finalPrice);
    $("#comboCostSummary").textContent = `${fmtNT(totalCost)} (${comboCostPct.toFixed(1)}%)`;
    $("#comboLiftSummary").textContent = Number.isFinite(requiredLift)
      ? `${fmtNT(finalMargin)} (+${requiredLift.toFixed(0)}%)`
      : `${fmtNT(finalMargin)}（已虧損）`;

    const note = $("#comboAdviceText");
    if (finalMargin <= 0) {
      note.textContent = "⚠️ 折讓過深，套餐已呈現負毛利！建議降低折扣或改搭低成本飲品。";
    } else if (comboCostPct <= 30) {
      note.textContent = `✅ 綜合成本率僅 ${comboCostPct.toFixed(1)}%，非常健康的組合！只需帶動約 +${requiredLift.toFixed(0)}% 銷售量即可超過單點總毛利。`;
    } else if (comboCostPct <= 35) {
      note.textContent = `💡 成本率 ${comboCostPct.toFixed(1)}% 尚在可控範圍，建議鎖定平日離峰時段限時販售以放大總體毛利。`;
    } else {
      note.textContent = `⚠️ 綜合成本率偏高 (${comboCostPct.toFixed(1)}%)，建議換成高毛利問號菜或飲品來平衡利潤。`;
    }
  }

  function recalcBreakEvenAndWhatIf() {
    const analysis = analyzeItems(state.items, state.popularityRule);
    const rent = Math.max(0, Number($("#fixedRentInput").value) || 0);
    const labor = Math.max(0, Number($("#fixedLaborInput").value) || 0);
    const util = Math.max(0, Number($("#fixedUtilInput").value) || 0);
    const days = Math.max(1, Number($("#openDaysInput").value) || 26);

    const fixedTotal = rent + labor + util;
    const cmRatio = safeDiv(analysis.totalMargin, analysis.totalRevenue, 0);
    const beRevenue = cmRatio > 0 ? fixedTotal / cmRatio : 0;
    const avgPrice = safeDiv(analysis.totalRevenue, analysis.totalVolume, 0);
    const beDailyRev = beRevenue / days;
    const beDailyUnits = avgPrice > 0 ? Math.ceil(beDailyRev / avgPrice) : 0;
    const currentProfit = analysis.totalMargin - fixedTotal;

    $("#beFixedTotal").textContent = fmtNT(fixedTotal);
    $("#beRevenueNeed").textContent = cmRatio > 0 ? fmtNT(beRevenue) : "無法計算";
    $("#beDailyNeed").textContent = `${fmtNT(beDailyRev)} / ${beDailyUnits} 份`;
    const profitEl = $("#beCurrentProfit");
    profitEl.textContent = fmtNT(currentProfit);
    profitEl.className = `tabular ${currentProfit >= 0 ? "be-positive" : "be-negative"}`;

    // What-If 情境模擬
    const pChg = Number($("#wiPriceSlider").value) / 100;
    const cChg = Number($("#wiCostSlider").value) / 100;
    const vChg = Number($("#wiVolSlider").value) / 100;

    $("#wiPriceVal").textContent = `${pChg > 0 ? "+" : ""}${Math.round(pChg * 100)}%`;
    $("#wiCostVal").textContent = `${cChg > 0 ? "+" : ""}${Math.round(cChg * 100)}%`;
    $("#wiVolVal").textContent = `${vChg > 0 ? "+" : ""}${Math.round(vChg * 100)}%`;

    const simRev = analysis.totalRevenue * (1 + pChg) * (1 + vChg);
    const simCost = analysis.totalCost * (1 + cChg) * (1 + vChg);
    const simMargin = simRev - simCost;
    const simProfit = simMargin - fixedTotal;

    const metrics = [
      { label: "月營業額", base: analysis.totalRevenue, sim: simRev },
      { label: "月總貢獻毛利", base: analysis.totalMargin, sim: simMargin },
      { label: "預估月淨利（扣固定成本）", base: currentProfit, sim: simProfit },
    ];

    $("#whatIfCompare").innerHTML = metrics
      .map((m) => {
        const diff = m.sim - m.base;
        const pct = m.base !== 0 ? (diff / Math.abs(m.base)) * 100 : 0;
        const cls = diff > 1 ? "up" : diff < -1 ? "down" : "flat";
        const sign = diff > 0 ? "+" : "";
        const maxBar = Math.max(Math.abs(m.base), Math.abs(m.sim), 1);
        const baseW = Math.max(2, (Math.max(0, m.base) / maxBar) * 100);
        const simW = Math.max(2, (Math.max(0, m.sim) / maxBar) * 100);
        return `
          <div class="wi-metric-card">
            <div class="wi-head">
              <strong>${m.label}</strong>
              <span class="wi-delta tabular ${cls}">${sign}${fmtNT(diff)} (${sign}${pct.toFixed(1)}%)</span>
            </div>
            <div class="wi-bars">
              <div class="wi-bar-line">
                <span>現況</span>
                <div class="wi-track"><div class="wi-fill-base" style="width:${baseW}%"></div></div>
                <span class="num-col">${fmtNT(m.base)}</span>
              </div>
              <div class="wi-bar-line">
                <span>模擬</span>
                <div class="wi-track"><div class="wi-fill-sim" style="width:${simW}%;background:${diff < 0 ? "var(--dog)" : "var(--star)"}"></div></div>
                <span class="num-col"><strong>${fmtNT(m.sim)}</strong></span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* -------------------- 統一重繪 -------------------- */
  function refreshAll() {
    renderOverview();
    renderMenuTable();
    renderPricingDishSelect();
    if (state.activeTab === "simulator") renderSimulatorAll();
  }

  /* -------------------- 事件綁定 -------------------- */
  function bindEvents() {
    // 主導覽切換
    $$(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // 頁首按鈕
    $("#btnQuickAdd").addEventListener("click", () => openItemModal(null));
    $("#btnOpenGuide").addEventListener("click", () => ($("#guideModal").hidden = false));
    $("#btnCloseGuideModal").addEventListener("click", () => ($("#guideModal").hidden = true));

    // 人氣基準切換
    $("#popularityRuleSelect").addEventListener("change", (e) => {
      state.popularityRule = Number(e.target.value);
      refreshAll();
    });

    // 品項表篩選與排序
    $("#menuSearchInput").addEventListener("input", renderMenuTable);
    $("#menuCategoryFilter").addEventListener("change", renderMenuTable);
    $("#menuQuadrantFilter").addEventListener("change", renderMenuTable);
    $$(".data-table th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const field = th.dataset.sort;
        if (state.sortField === field) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortField = field;
          state.sortDir = field === "name" || field === "category" ? "asc" : "desc";
        }
        renderMenuTable();
      });
    });

    // 匯出 / 匯入 / 還原
    $("#btnExportCsv").addEventListener("click", exportCsv);
    $("#btnExportJson").addEventListener("click", exportJson);
    $("#inputImportJson").addEventListener("change", (e) => {
      importJsonFile(e.target.files[0]);
      e.target.value = "";
    });
    $("#btnResetData").addEventListener("click", () => {
      if (!window.confirm("確定要還原成拾味預設的 14 道範例菜單嗎？")) return;
      state.items = DEFAULT_ITEMS.map((item) => ({ ...item }));
      saveData();
      refreshAll();
      loadRecipeForDish(state.items[0].id);
      showToast("已還原預設範例菜單");
    });

    // 品項彈窗
    $("#btnCloseItemModal").addEventListener("click", closeItemModal);
    $("#btnCancelItemModal").addEventListener("click", closeItemModal);
    $("#itemForm").addEventListener("submit", handleSaveItem);
    ["#fieldPrice", "#fieldCost", "#fieldVolume"].forEach((sel) => {
      $(sel).addEventListener("input", updateModalPreview);
    });

    // 點擊遮罩或 Esc 關閉彈窗
    $$(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal-backdrop").forEach((b) => (b.hidden = true));
      }
    });

    // 成本與定價實驗室
    $("#pricingDishSelect").addEventListener("change", (e) => loadRecipeForDish(e.target.value));
    $("#btnAddIngredient").addEventListener("click", () => {
      state.recipeRows.push({ name: "新增原料", packPrice: 150, packQty: 500, useQty: 40, waste: 5 });
      renderRecipeRows();
      recalcPricing();
    });
    ["#packagingCostInput", "#platformFeeInput", "#targetCostSlider", "#roundingSelect"].forEach((sel) => {
      $(sel).addEventListener("input", recalcPricing);
      $(sel).addEventListener("change", recalcPricing);
    });
    $("#btnApplyPricing").addEventListener("click", () => {
      const targetId = $("#pricingDishSelect").value;
      const dish = state.items.find((d) => d.id === targetId);
      if (!dish) return;
      const { totalUnitCost, dineInPrice } = recalcPricing();
      dish.cost = Number(totalUnitCost.toFixed(1));
      dish.price = dineInPrice;
      saveData();
      refreshAll();
      showToast(`已更新「${dish.name}」為成本 ${fmtNT(dish.cost, 1)}、售價 ${fmtNT(dish.price)}`);
    });

    // 套餐與損益模擬
    ["#comboMainSelect", "#comboDrinkSelect", "#comboSideSelect", "#comboDiscountSlider"].forEach((sel) => {
      $(sel).addEventListener("input", recalcCombo);
      $(sel).addEventListener("change", recalcCombo);
    });
    ["#fixedRentInput", "#fixedLaborInput", "#fixedUtilInput", "#openDaysInput", "#wiPriceSlider", "#wiCostSlider", "#wiVolSlider"].forEach((sel) => {
      $(sel).addEventListener("input", recalcBreakEvenAndWhatIf);
    });
    $("#btnResetWhatIf").addEventListener("click", () => {
      $("#wiPriceSlider").value = 0;
      $("#wiCostSlider").value = 0;
      $("#wiVolSlider").value = 0;
      recalcBreakEvenAndWhatIf();
      showToast("已重設情境模擬滑桿");
    });
  }

  /* -------------------- 初始化 -------------------- */
  function init() {
    state.items = loadData();
    bindEvents();
    refreshAll();
    if (state.items[0]) {
      loadRecipeForDish(state.items[0].id);
    }
    renderSimulatorAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
