/* === 單元一專屬邏輯：影片、簡報、《深夜微波小店 2.0：自動換客版》與瓦數換算器 === */

function loadVideo(btn) {
  btn.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/tie_YqzmC-I?autoplay=1" title="單元一教學影片" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

function loadCanvaSlides() {
  const card = document.getElementById("canvaCard");
  card.innerHTML = `
    <div class="slides-iframe-wrap">
      <iframe
        loading="lazy"
        src="https://www.canva.com/design/DAHclpGVPCk/WNana4rSu5yiHfMlg7eCIA/view?embed"
        allowfullscreen="allowfullscreen"
        allow="fullscreen"
        title="單元一圖解簡報">
      </iframe>
    </div>
  `;
}

const orders = [
  {
    type: "cook",
    shortName: "厚便當",
    machine: "店內目前使用：800W 一般微波爐",
    avatar: "🧑‍🎓",
    idleEmoji: "🍱",
    food: "🍱 超商厚切雞腿便當（包裝寫 800W，但飯菜疊了 5cm 厚）",
    quote: "「老闆！我每次熱這種厚便當都外面超燙、中間白飯還冰冰的，幫我處理一下！」",
    required: ["flatten"],
    goodEmoji: "♨️🍱✨",
    badEmoji: "🔥🍱🧊",
    goodReply: "⭐⭐⭐⭐⭐ 客人大讚：「太神啦！中間的白飯完全熱透了！」（準備迎接下一位客人…）",
    extraReply: "👍 客人說：「鋪平挖洞做對了！不過這台是一般微波爐且不用解凍，把多按的步驟取消掉，直接加熱就完美囉！」",
    badReply: "😅 熱像顯示外圍燙紅、正中間還是冰藍色的…（提示：厚度超過 3cm，記得選「🥄 鋪平／中間挖空洞」喔！）"
  },
  {
    type: "cook",
    shortName: "隔夜水餃",
    machine: "店內目前使用：800W 微波爐",
    avatar: "🧔",
    idleEmoji: "🥟",
    food: "🥟 冰在冰箱一晚的乾扁水餃（表皮乾乾硬硬的）",
    quote: "「這盤水餃昨晚沒吃完冰在冰箱，皮都風乾了，拜託別幫我微波成水餃餅乾！」",
    required: ["moisture"],
    goodEmoji: "💧🥟✨",
    badEmoji: "🪨🥟",
    goodReply: "⭐⭐⭐⭐⭐ 客人大讚：「哇！水餃皮變回軟 Q 多汁了！」（準備迎接下一位客人…）",
    extraReply: "👍 客人說：「補水保濕做對了！這盤不厚也不用切低火，把多按的步驟取消再出餐試試！」",
    badReply: "🪨 嗚嗚，水餃皮硬到咬不動啦…（提示：表皮太乾沒有水分子，記得選「💧 噴水／蓋濕廚房紙巾」！）"
  },
  {
    type: "cook",
    shortName: "冷凍白飯",
    machine: "店內目前使用：600W 微波爐",
    avatar: "👧",
    idleEmoji: "🧊🍚",
    food: "🍚 一大碗結成硬球的冷凍白飯 ＋ 包裝標示 900W",
    quote: "「這碗冷凍白飯又大坨（超過 4cm）又結冰，而且包裝寫 900W，你們店裡只有 600W 喔！」",
    required: ["flatten", "moretime"],
    goodEmoji: "♨️🍚✨",
    badEmoji: "🧊🍚",
    goodReply: "⭐⭐⭐⭐⭐ 客人大讚：「雙重神操作！整碗飯熱騰騰超鬆軟！」（準備迎接下一位客人…）",
    extraReply: "👍 客人說：「鋪平跟拉長秒數都選對了！取消多餘步驟再按出餐就過關囉！」",
    badReply: "🤔 好像少了一個關鍵動作喔！想想看這碗飯又厚（＞3cm）、店裡瓦數又比較小，需要哪兩個步驟？"
  },
  {
    type: "cook",
    shortName: "冷凍牛排",
    machine: "店內目前使用：變頻微波爐（可調低功率）",
    avatar: "👩‍🍳",
    idleEmoji: "🥩🧊",
    food: "🥩 冷凍庫剛拿出的厚切牛排（急著下鍋煎，需要解凍）",
    quote: "「幫我把這塊冷凍牛排解凍！千萬別用大火把邊緣直接煮熟變灰白喔！」",
    required: ["lowpower"],
    goodEmoji: "🥩✨",
    badEmoji: "🔥🥩🧊",
    goodReply: "⭐⭐⭐⭐⭐ 客人大讚：「解凍得超均勻！裡外都還是漂亮的鮮紅色！」（準備迎接下一位客人…）",
    extraReply: "👍 客人說：「切換變頻低火做對了！生牛排不用挖洞也不必噴水，取消多餘步驟再出餐吧！」",
    badReply: "😅 邊緣一圈都變灰白熟透了，正中間卻還是硬邦邦的冰塊！（提示：解凍肉類需要選「❄️ 切換變頻低火慢熱」！）"
  },
  {
    type: "buy",
    shortName: "選購：單身族",
    machine: "家電行諮詢台｜預算有限、套房使用",
    avatar: "🧑‍💼",
    food: "🏠 單身套房上班族（1 人住、預算親民、只熱圓碗泡麵與便當）",
    quote: "「我只有自己一個人住，預算有限，平常只熱圓碗泡麵和普通便當，幫我挑最省錢實用的！」",
    answer: { cap: "small", power: "fixed", plate: "turn" },
    goodReply: "⭐⭐⭐⭐⭐ 客人超滿意：「20L 以下不佔空間、定頻＋轉盤式又親民！」（準備迎接最後一位客人…）",
    badReply: "🤔 再對照一下需求：1 人住（20L 以下）、預算有限（定頻／轉盤式價格較親民）喔！"
  },
  {
    type: "buy",
    shortName: "選購：四口家",
    machine: "家電行諮詢台｜家庭採購、重品質",
    avatar: "👨‍👩‍👧‍👦",
    food: "🏡 四口之家（4 人以上、常熱方形大便當、想解凍肉類跟做蒸蛋）",
    quote: "「我們家有 4 個人，常要熱大盤子或方形便當，而且我常解凍肉類、不想邊緣熟掉，該怎麼選？」",
    answer: { cap: "large", power: "inv", plate: "flat" },
    goodReply: "⭐⭐⭐⭐⭐ 客人超滿意：「25L 以上＋變頻＋平台式超完美！」（準備打烊收店…）",
    badReply: "😅 哎呀，方形便當在轉盤裡可能會卡住，或容量太小不夠 4 人用喔！（提示：25L 以上＋變頻＋平台式！）"
  }
];

let orderIdx = 0;
let completedFlags = [false, false, false, false, false, false];
let buySelection = { cap: null, power: null, plate: null };
let isHeating = false;
let isSwitching = false;

function openMidnightShop() {
  orderIdx = 0;
  completedFlags = [false, false, false, false, false, false];
  isHeating = false;
  isSwitching = false;
  const container = document.getElementById("shopContainer");
  container.innerHTML = `
    <div class="shift-progress-card">
      <div class="shift-top-row">
        <span id="shiftText">🏪 營業中｜目前服務：第 1 / 6 位客人</span>
        <span class="rating-pill" id="starBadge">⭐ 已送走：0 / 6 位客人</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="shiftProgressBar"></div>
      </div>
      <div class="customer-dots" id="customerDots"></div>
    </div>
    <div id="orderArea"></div>
    <div class="shop-actions">
      <button type="button" class="action-btn serve" id="btnServe" onclick="submitOrder()">🛎️ 叮！確認送出！</button>
    </div>
    <div class="review-box" id="reviewBox" aria-live="polite"></div>
  `;
  renderOrder(0);
}

function updateShiftUI() {
  const doneCount = completedFlags.filter(Boolean).length;
  const pct = Math.round((doneCount / orders.length) * 100);
  document.getElementById("shiftText").textContent = `🏪 營業中｜目前服務：第 ${orderIdx + 1} / ${orders.length} 位客人`;
  document.getElementById("starBadge").textContent = `⭐ 已送走：${doneCount} / ${orders.length} 位客人`;
  document.getElementById("shiftProgressBar").style.width = pct + "%";
  const dotsContainer = document.getElementById("customerDots");
  dotsContainer.innerHTML = orders.map((o, i) => {
    const isDone = completedFlags[i];
    const isCurr = (i === orderIdx);
    const cls = isDone ? "c-dot done" : (isCurr ? "c-dot current" : "c-dot");
    const icon = isDone ? "✅" : o.avatar;
    return `<div class="${cls}">${icon} ${o.shortName}</div>`;
  }).join("");
}

function shuffleCookTools() {
  const grid = document.getElementById("toolGrid");
  if (!grid) return;
  const btns = Array.from(grid.querySelectorAll(".tool-chip"));
  for (let i = btns.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [btns[i], btns[j]] = [btns[j], btns[i]];
  }
  btns.forEach(b => grid.appendChild(b));
}

function renderOrder(idx) {
  isHeating = false;
  isSwitching = false;
  const serveBtn = document.getElementById("btnServe");
  if (serveBtn) serveBtn.disabled = false;

  const o = orders[idx];
  const area = document.getElementById("orderArea");
  const modeBadge = o.type === "cook"
    ? `<span class="mode-tag">🔥 熱像診斷</span>`
    : `<span class="mode-tag buy">🛒 選購顧問</span>`;

  let bodyHtml = `
    <div class="order-ticket slide-in" id="currentTicket">
      <div class="ticket-top">
        <span>${modeBadge} ORDER #0${idx + 1}｜${o.machine}</span>
        <span id="ticketStatus">狀態：等待處理中 🛎️</span>
      </div>
      <div class="ticket-body">
        <div class="customer-avatar">${o.avatar}</div>
        <div>
          <div class="order-food-name">${o.food}</div>
          <div class="customer-quote">${o.quote}</div>
        </div>
      </div>
    </div>
  `;

  if (o.type === "cook") {
    bodyHtml += `
      <div class="thermal-stage" id="thermalStage">
        <div class="thermal-visual" id="thermalVisual">${o.idleEmoji}</div>
        <div class="thermal-status" id="thermalStatus">先選好下方處理步驟，再按下「叮！加熱檢測」</div>
      </div>
      <div class="prep-label">👨‍🍳 點選你要做的處理步驟（可複選，選項已隨機洗牌）：</div>
      <div class="tool-grid" id="toolGrid">
        <button type="button" class="tool-chip" data-tool="flatten" onclick="toggleTool(this)">
          <span class="tool-chip-title">🥄 鋪平／中間挖空洞</span>
          <span class="tool-chip-sub">讓厚度 ≤ 3cm，熱度穿透中心</span>
        </button>
        <button type="button" class="tool-chip" data-tool="moisture" onclick="toggleTool(this)">
          <span class="tool-chip-title">💧 噴水／蓋濕廚房紙巾</span>
          <span class="tool-chip-sub">幫乾燥表皮補充水分子防乾硬</span>
        </button>
        <button type="button" class="tool-chip" data-tool="moretime" onclick="toggleTool(this)">
          <span class="tool-chip-title">⏱️ 拉長加熱秒數</span>
          <span class="tool-chip-sub">店裡瓦數較低，需增加時間補熱能</span>
        </button>
        <button type="button" class="tool-chip" data-tool="lowpower" onclick="toggleTool(this)">
          <span class="tool-chip-title">❄️ 切換「變頻低火慢熱」</span>
          <span class="tool-chip-sub">持續低功率，解凍均勻不熟邊</span>
        </button>
        <button type="button" class="tool-chip" data-tool="direct" onclick="toggleTool(this)">
          <span class="tool-chip-title">✅ 不需加工，直接加熱</span>
          <span class="tool-chip-sub">水量足、厚度薄且瓦數相符</span>
        </button>
      </div>
    `;
    if (serveBtn) serveBtn.textContent = "🛎️ 叮！加熱檢測並出餐";
  } else {
    buySelection = { cap: null, power: null, plate: null };
    bodyHtml += `
      <div class="prep-label">🛒 幫這位客人挑選最適合的 3 項規格：</div>
      <div class="buy-grid">
        <div class="buy-group">
          <div class="buy-group-title">1️⃣ 挑選容量</div>
          <button type="button" class="buy-opt" data-group="cap" data-val="small" onclick="selectBuyOpt(this)">20L 以下（適合 1 人）</button>
          <button type="button" class="buy-opt" data-group="cap" data-val="mid" onclick="selectBuyOpt(this)">20～25L（適合 2～3 人）</button>
          <button type="button" class="buy-opt" data-group="cap" data-val="large" onclick="selectBuyOpt(this)">25L 以上（適合 4 人以上）</button>
        </div>
        <div class="buy-group">
          <div class="buy-group-title">2️⃣ 火力控制</div>
          <button type="button" class="buy-opt" data-group="power" data-val="fixed" onclick="selectBuyOpt(this)">定頻（走走停停、價格親民）</button>
          <button type="button" class="buy-opt" data-group="power" data-val="inv" onclick="selectBuyOpt(this)">變頻（持續輸出、解凍均勻）</button>
        </div>
        <div class="buy-group">
          <div class="buy-group-title">3️⃣ 內部構造</div>
          <button type="button" class="buy-opt" data-group="plate" data-val="turn" onclick="selectBuyOpt(this)">轉盤式（技術成熟、價格親民）</button>
          <button type="button" class="buy-opt" data-group="plate" data-val="flat" onclick="selectBuyOpt(this)">平台式（方盒不卡住、好清理）</button>
        </div>
      </div>
    `;
    if (serveBtn) serveBtn.textContent = "🛒 推薦這台給客人！";
  }

  area.innerHTML = bodyHtml;
  if (o.type === "cook") shuffleCookTools();

  const rev = document.getElementById("reviewBox");
  rev.className = "review-box";
  rev.textContent = "";
  updateShiftUI();
}

function toggleTool(btn) {
  if (isHeating || isSwitching) return;
  const tool = btn.dataset.tool;
  if (tool === "direct") {
    document.querySelectorAll("#toolGrid .tool-chip").forEach(b => {
      if (b !== btn) b.classList.remove("selected");
    });
  } else {
    const directBtn = document.querySelector('#toolGrid .tool-chip[data-tool="direct"]');
    if (directBtn) directBtn.classList.remove("selected");
  }
  btn.classList.toggle("selected");
  if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
}

function selectBuyOpt(btn) {
  if (isSwitching) return;
  const g = btn.dataset.group;
  const v = btn.dataset.val;
  buySelection[g] = v;
  document.querySelectorAll(`.buy-opt[data-group="${g}"]`).forEach(b => b.classList.remove("selected"));
  btn.classList.add("selected");
  if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
}

function submitOrder() {
  if (isHeating || isSwitching) return;
  const o = orders[orderIdx];
  const rev = document.getElementById("reviewBox");
  const ticket = document.getElementById("currentTicket");
  const serveBtn = document.getElementById("btnServe");

  if (o.type === "cook") {
    const selected = Array.from(document.querySelectorAll("#toolGrid .tool-chip.selected")).map(b => b.dataset.tool);
    if (selected.length === 0) {
      rev.className = "review-box show bad";
      rev.textContent = "⚠️ 老闆，你還沒點選任何處理步驟喔！至少選一個再按加熱。";
      ticket.classList.remove("shake"); void ticket.offsetWidth; ticket.classList.add("shake");
      if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
      return;
    }

    isHeating = true;
    if (serveBtn) serveBtn.disabled = true;

    const stage = document.getElementById("thermalStage");
    stage.className = "thermal-stage heating";
    stage.innerHTML = `
      <div class="thermal-visual">🔥</div>
      <div class="thermal-status">微波加熱掃描中…</div>
      <div class="thermal-bar"><div class="thermal-bar-fill" id="thFill"></div></div>
    `;
    setTimeout(() => {
      const fill = document.getElementById("thFill");
      if (fill) fill.style.width = "100%";
    }, 30);

    setTimeout(() => {
      isHeating = false;
      const hasAllRequired = o.required.every(req => selected.includes(req));
      const hasExtra = selected.length > o.required.length;
      if (hasAllRequired && !hasExtra) {
        completedFlags[orderIdx] = true;
        stage.className = "thermal-stage ok";
        stage.innerHTML = `<div class="thermal-visual pop">${o.goodEmoji}</div><div class="thermal-status">✅ 受熱均勻！即將迎接下一位客人…</div>`;
        document.getElementById("ticketStatus").textContent = "狀態：已滿意離開 ⭐";
        rev.className = "review-box show good";
        rev.textContent = o.goodReply;
        if (window.MicrowaveAudio) MicrowaveAudio.playDing();
        updateShiftUI();
        isSwitching = true;
        setTimeout(() => nextOrder(), 1600);
      } else if (hasAllRequired && hasExtra) {
        if (serveBtn) serveBtn.disabled = false;
        stage.className = "thermal-stage";
        stage.innerHTML = `<div class="thermal-visual pop">${o.idleEmoji}</div><div class="thermal-status">⚠️ 核心做對了，但有多按不需要的步驟</div>`;
        rev.className = "review-box show warn";
        rev.textContent = o.extraReply;
      } else {
        if (serveBtn) serveBtn.disabled = false;
        stage.className = "thermal-stage fail";
        stage.innerHTML = `<div class="thermal-visual pop">${o.badEmoji}</div><div class="thermal-status">❌ 外圍過熱、中心還是冷的！</div>`;
        ticket.classList.remove("shake"); void ticket.offsetWidth; ticket.classList.add("shake");
        rev.className = "review-box show bad";
        rev.textContent = o.badReply;
        if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
      }
    }, 680);
  } else {
    if (!buySelection.cap || !buySelection.power || !buySelection.plate) {
      rev.className = "review-box show bad";
      rev.textContent = "⚠️ 還有規格沒選喔！請把「容量、火力控制、內部構造」三項都選完。";
      ticket.classList.remove("shake"); void ticket.offsetWidth; ticket.classList.add("shake");
      if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
      return;
    }
    const isOk = (
      buySelection.cap === o.answer.cap &&
      buySelection.power === o.answer.power &&
      buySelection.plate === o.answer.plate
    );
    if (isOk) {
      completedFlags[orderIdx] = true;
      document.getElementById("ticketStatus").textContent = "狀態：成交！已滿意離開 ⭐";
      rev.className = "review-box show good";
      rev.textContent = o.goodReply;
      if (window.MicrowaveAudio) MicrowaveAudio.playDing();
      updateShiftUI();
      isSwitching = true;
      if (serveBtn) serveBtn.disabled = true;
      setTimeout(() => nextOrder(), 1600);
    } else {
      ticket.classList.remove("shake"); void ticket.offsetWidth; ticket.classList.add("shake");
      rev.className = "review-box show bad";
      rev.textContent = o.badReply;
      if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
    }
  }
}

function nextOrder() {
  const nextUnfinished = completedFlags.findIndex(done => !done);
  if (nextUnfinished === -1) {
    showClosingScreen();
    return;
  }
  orderIdx = nextUnfinished;
  renderOrder(orderIdx);
}

function showClosingScreen() {
  if (window.MicrowaveAudio) MicrowaveAudio.playWin();
  const container = document.getElementById("shopContainer");
  container.innerHTML = `
    <div class="closing-card">
      <div class="closing-sign">🌙 CLOSED｜今日順利打烊收店</div>
      <h3>🎉 恭喜店長！6 位客人全數五星好評送走！</h3>
      <p>
        你已經完全掌握微波爐的「穿透深度與補水」、「瓦數換算」、「變頻低火解凍」以及「容量／定變頻／轉盤與平台式」的選購心法！
      </p>
      <button type="button" class="open-shop-btn" onclick="openMidnightShop()">
        🔄 重新開張，再挑戰一次！
      </button>
    </div>
  `;
}

/* === 超商瓦數時間換算器 === */
function setPkgWatt(w, btnEl) {
  document.getElementById("calcPkgW").value = w;
  document.querySelectorAll("#pkgWattPills .w-pill").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  syncCalc();
}

function setMyWatt(w, btnEl) {
  document.getElementById("calcMyW").value = w;
  document.querySelectorAll("#myWattPills .w-pill").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  syncCalc();
}

function syncCalc() {
  const rawPkgW = parseInt(document.getElementById("calcPkgW").value, 10);
  const rawMyW = parseInt(document.getElementById("calcMyW").value, 10);
  const pkgW = (!isNaN(rawPkgW) && rawPkgW > 0) ? Math.max(100, rawPkgW) : 700;
  const myW = (!isNaN(rawMyW) && rawMyW > 0) ? Math.max(100, rawMyW) : 700;
  const pkgMin = Math.max(0, parseInt(document.getElementById("calcPkgMin").value, 10) || 0);
  const pkgSec = Math.max(0, parseInt(document.getElementById("calcPkgSec").value, 10) || 0);
  document.querySelectorAll("#pkgWattPills .w-pill").forEach(b => {
    b.classList.toggle("active", b.textContent.includes(pkgW + "W"));
  });
  document.querySelectorAll("#myWattPills .w-pill").forEach(b => {
    b.classList.toggle("active", b.textContent === myW + "W");
  });
  const totalPkgSec = pkgMin * 60 + pkgSec;
  const outTotalSec = Math.round((pkgW * totalPkgSec) / myW);
  const outM = Math.floor(outTotalSec / 60);
  const outS = outTotalSec % 60;
  document.getElementById("calcOutLed").textContent =
    String(outM).padStart(2, "0") + ":" + String(outS).padStart(2, "0");
  const noteEl = document.getElementById("calcOutNote");
  if (myW < pkgW) {
    noteEl.innerHTML = `你家功率（<strong>${myW}W</strong>）比包裝標示（<strong>${pkgW}W</strong>）小，時間要拉長為 <strong>${outM} 分 ${outS} 秒</strong>！`;
  } else if (myW > pkgW) {
    noteEl.innerHTML = `你家功率（<strong>${myW}W</strong>）比包裝標示（<strong>${pkgW}W</strong>）大，時間要縮短為 <strong>${outM} 分 ${outS} 秒</strong>才不會過熱！`;
  } else {
    noteEl.innerHTML = `包裝（<strong>${pkgW}W</strong>）與你家（<strong>${myW}W</strong>）功率相同，直接按 <strong>${outM} 分 ${outS} 秒</strong> 即可！`;
  }
}

syncCalc();