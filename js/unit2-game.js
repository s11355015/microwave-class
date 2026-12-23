/* === 單元二專屬邏輯：影片、簡報、《瘋狂微波爐：極限爆破接接樂》與 3 秒安全快篩 === */

function loadVideo(btn) {
  btn.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/3YW6J_bM0P4?autoplay=1&controls=0" title="單元二教學影片" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

function loadCanvaSlides2() {
  const card = document.getElementById("canvaCard2");
  card.innerHTML = `
    <div class="slides-iframe-wrap">
      <iframe
        loading="lazy"
        src="https://www.canva.com/design/DAHclphbqew/r_svKF9Kw7mxOJFbTMkeZg/view?embed"
        allowfullscreen="allowfullscreen"
        allow="fullscreen"
        title="單元二圖解簡報">
      </iframe>
    </div>
  `;
}

const dropCatalog = [
  { emoji: "🥚", label: "整顆茶葉蛋", dangerType: "red", fixNote: "", reason: "💥 爆破成功！帶殼茶葉蛋就算戳洞，蛋黃裡的蒸氣還是可能爆開！（現實中請勿嘗試）" },
  { emoji: "🥄", label: "忘拿鐵湯匙", dangerType: "red", fixNote: "", reason: "⚡ 爆破成功！鐵湯匙金屬放電，會冒出藍色電弧火花！" },
  { emoji: "🧃", label: "鋁箔包飲料", dangerType: "red", fixNote: "", reason: "⚡ 爆破成功！鋁箔包內層含鋁箔金屬，會產生火花冒煙！" },
  { emoji: "🥫", label: "鐵罐玉米粒", dangerType: "red", fixNote: "", reason: "💥 爆破成功！鐵罐金屬反射微波＋密封膨脹雙重危險！" },
  { emoji: "🍽️", label: "金邊陶瓷盤", dangerType: "red", fixNote: "", reason: "⚡ 爆破成功！盤緣金邊含金屬成分，會高壓放電起火！" },
  { emoji: "🌭", label: "未戳洞香腸", dangerType: "yellow", fixNote: "需先戳幾個洞讓蒸氣有出口", reason: "💥 爆破成功！香腸表皮密閉沒戳洞會爆裂（處理：先戳洞）" },
  { emoji: "🥔", label: "未戳洞馬鈴薯", dangerType: "yellow", fixNote: "需先用叉子戳洞排氣", reason: "💥 爆破成功！整顆馬鈴薯外皮密封會爆開（處理：先戳洞）" },
  { emoji: "🍱", label: "沒掀蓋便當盒", dangerType: "yellow", fixNote: "需先確認標示並取下盒蓋", reason: "💥 爆破成功！透明盒蓋多為 1 號 PET 不可微波，密閉還會彈飛！" },
  { emoji: "☕", label: "光滑杯純水", dangerType: "yellow", fixNote: "加熱前放木筷等非金屬物、勿過度加熱", reason: "🌋 爆破成功！光滑杯純水易發生「突沸」噴出！（預防：加熱前放木筷）" },
  { emoji: "🥣", label: "純白陶瓷碗", dangerType: "green", fixNote: "", reason: "💧 這是安全物品，誤接扣分！（-50）無金屬裝飾的純白陶瓷碗很安全。" },
  { emoji: "📦", label: "可微波5號PP盒", dangerType: "green", fixNote: "", reason: "💧 這是安全物品，誤接扣分！（-50）5 號 PP 且標示「可微波」可安心用。" },
  { emoji: "🥗", label: "耐熱玻璃盒", dangerType: "green", fixNote: "", reason: "💧 這是安全物品，誤接扣分！（-50）耐熱玻璃最穩定安全。" },
  { emoji: "🥦", label: "切塊花椰菜", dangerType: "green", fixNote: "", reason: "💧 這是安全物品，誤接扣分！（-50）切塊蔬菜可以直接微波烹煮。" }
];

let gameLoopId = null;
let countdownId = null;
let spawnTimeoutId = null;
let gameScore = 0;
let comboCount = 0;
let maxCombo = 0;
let timeLeft = 30;
let ovenX = 50;
let activeDrops = [];
let explodedRedSet = new Set();
let explodedYellowSet = new Set();
let isPlaying = false;
let lastT = 0;

function getOvenBoundsPct(stage, oven) {
  const stageW = stage ? stage.clientWidth : 0;
  const ovenW = oven ? oven.offsetWidth : 0;
  if (!stageW || !ovenW) return { min: 14, max: 86 };
  const halfPct = (ovenW / 2 / stageW) * 100;
  const padPct = (4 / stageW) * 100;
  return { min: Math.min(50, halfPct + padPct), max: Math.max(50, 100 - halfPct - padPct) };
}

function clampOvenX(targetPct) {
  const stage = document.getElementById("arcadeStage");
  const oven = document.getElementById("playerOven");
  if (!stage || !oven) return;
  const { min, max } = getOvenBoundsPct(stage, oven);
  ovenX = Math.max(min, Math.min(max, targetPct));
  oven.style.left = ovenX + "%";
}

function showBoomBriefing() {
  const catchChips = dropCatalog
    .filter(d => d.dangerType !== "green")
    .map(d => `<span class="item-chip">${d.emoji} ${d.label}</span>`)
    .join("");
  const avoidChips = dropCatalog
    .filter(d => d.dangerType === "green")
    .map(d => `<span class="item-chip">${d.emoji} ${d.label}</span>`)
    .join("");
  const container = document.getElementById("boomGameContainer");
  container.innerHTML = `
    <div class="briefing-panel">
      <div class="briefing-title">📋 極限爆破任務：30 秒內專接「危險物品」！</div>
      <div class="briefing-sub">
        左右滑動底部微波爐，<strong>故意接住</strong>會起火、爆裂或突沸的危險物品賺取連擊爆破分（+100 起），閃開安全可微波物品（誤接 -50 分並中斷連擊）。<br />
        <small>※ 本遊戲為反常規安全辨識練習，現實中請勿將危險物品放入微波爐嘗試。</small>
      </div>
      <div class="briefing-grid">
        <div class="briefing-col catch-col">
          <h4>💥 要接住（危險／未處理，+100 分）</h4>
          <div class="chip-list">${catchChips}</div>
        </div>
        <div class="briefing-col avoid-col">
          <h4>💧 要閃開（安全可微波，誤接 -50 分）</h4>
          <div class="chip-list">${avoidChips}</div>
        </div>
      </div>
      <button type="button" class="open-game-btn" onclick="startBoomGame()">
        💥 我看懂規則了，開始 30 秒極限爆破！
      </button>
    </div>
  `;
}

function startBoomGame() {
  clearAllGameTimers();
  gameScore = 0;
  comboCount = 0;
  maxCombo = 0;
  timeLeft = 30;
  ovenX = 50;
  activeDrops = [];
  explodedRedSet.clear();
  explodedYellowSet.clear();
  isPlaying = true;
  const container = document.getElementById("boomGameContainer");
  container.innerHTML = `
    <div class="arcade-hud">
      <span class="hud-pill timer" id="hudTimer">⏱️ 剩餘：30 秒</span>
      <span class="hud-pill combo" id="hudCombo">🔥 連擊：0 Combo</span>
      <span class="hud-pill score" id="hudScore">💥 爆破分數：0 分</span>
    </div>
    <div class="live-feed" id="liveFeed" aria-live="polite">
      接住「茶葉蛋、鐵湯匙、鋁箔包、未戳洞香腸、光滑杯純水」累積爆破連擊！（現實中請勿嘗試）
    </div>
    <div class="arcade-stage" id="arcadeStage">
      <div class="player-oven" id="playerOven" style="left: 50%;" aria-label="極限爆破微波爐">
        <div class="oven-window" id="ovenWindow">💥</div>
        <div class="oven-side">
          <div class="oven-mini-led"></div>
          <div class="oven-mini-dial"></div>
        </div>
      </div>
    </div>
    <div class="arcade-hint">
      📱 手機請在黑框內左右滑動手指｜💻 電腦可用滑鼠移動或按鍵盤 ← → 鍵
    </div>
  `;
  const stage = document.getElementById("arcadeStage");
  stage.addEventListener("mousemove", (e) => {
    if (!isPlaying) return;
    const rect = stage.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    clampOvenX(relX);
  });
  stage.addEventListener("touchmove", (e) => {
    if (!isPlaying) return;
    e.preventDefault();
    const touch = e.touches[0];
    const rect = stage.getBoundingClientRect();
    const relX = ((touch.clientX - rect.left) / rect.width) * 100;
    clampOvenX(relX);
  }, { passive: false });
  window.onkeydown = (e) => {
    if (!isPlaying) return;
    if (e.key === "ArrowLeft") {
      clampOvenX(ovenX - 7);
    } else if (e.key === "ArrowRight") {
      clampOvenX(ovenX + 7);
    }
  };
  countdownId = setInterval(() => {
    timeLeft--;
    const tEl = document.getElementById("hudTimer");
    if (tEl) tEl.textContent = `⏱️ 剩餘：${timeLeft} 秒`;
    if (timeLeft <= 0) {
      finishBoomGame();
    }
  }, 1000);
  scheduleNextDrop();
  lastT = performance.now();
  gameLoopId = requestAnimationFrame(updateBoomPhysics);
}

function scheduleNextDrop() {
  if (!isPlaying) return;
  spawnDropItem();
  const delay = timeLeft > 15 ? 760 : 580;
  spawnTimeoutId = setTimeout(scheduleNextDrop, delay);
}

function spawnDropItem() {
  const stage = document.getElementById("arcadeStage");
  if (!stage) return;
  const spec = dropCatalog[Math.floor(Math.random() * dropCatalog.length)];
  const xPct = 14 + Math.random() * 72;
  const speed = 2.6 + Math.random() * 1.4;
  const el = document.createElement("div");
  el.className = "falling-item";
  el.style.left = xPct + "%";
  el.style.top = "0";
  el.style.transform = "translate(-50%, -55px)";
  el.innerHTML = `
    <div class="falling-emoji">${spec.emoji}</div>
    <div class="falling-tag">${spec.label}</div>
  `;
  stage.appendChild(el);
  activeDrops.push({ el, spec, xPct, yPx: -55, speed });
}

function updateBoomPhysics(now) {
  const k = Math.max(0, Math.min((now - lastT) / 16.7, 3));
  lastT = now;
  if (!isPlaying) return;
  const stage = document.getElementById("arcadeStage");
  if (!stage) return;
  const stageH = stage.clientHeight;
  const stageW = stage.clientWidth;
  const catchTop = stageH - 86;
  const catchBottom = stageH - 12;
  for (let i = activeDrops.length - 1; i >= 0; i--) {
    const d = activeDrops[i];
    d.yPx += d.speed * k;
    d.el.style.transform = `translate(-50%, ${d.yPx}px)`;
    if (d.yPx + 45 >= catchTop && d.yPx <= catchBottom) {
      const distPx = Math.abs((d.xPct - ovenX) / 100 * stageW);
      if (distPx < 62) {
        handleCatch(d.spec, d.xPct);
        d.el.remove();
        activeDrops.splice(i, 1);
        continue;
      }
    }
    if (d.yPx > stageH + 20) {
      d.el.remove();
      activeDrops.splice(i, 1);
    }
  }
  gameLoopId = requestAnimationFrame(updateBoomPhysics);
}

function handleCatch(spec, xPct) {
  const stage = document.getElementById("arcadeStage");
  const win = document.getElementById("ovenWindow");
  const feed = document.getElementById("liveFeed");
  const scoreEl = document.getElementById("hudScore");
  const comboEl = document.getElementById("hudCombo");
  const pop = document.createElement("div");
  pop.className = "float-pop";
  pop.style.left = xPct + "%";
  if (spec.dangerType === "red" || spec.dangerType === "yellow") {
    comboCount++;
    if (comboCount > maxCombo) maxCombo = comboCount;
    const bonus = (comboCount - 1) * 20;
    const gained = 100 + bonus;
    gameScore += gained;
    if (spec.dangerType === "red") {
      explodedRedSet.add(`${spec.emoji} ${spec.label}`);
    } else {
      explodedYellowSet.add(`${spec.emoji} ${spec.label}（${spec.fixNote}）`);
    }
    pop.style.color = "#FFD43B";
    pop.textContent = comboCount > 1 ? `💥 +${gained} (${comboCount}連擊!)` : `💥 +100`;
    win.textContent = "🔥";
    win.classList.add("boom-flash");
    stage.classList.remove("shake");
    void stage.offsetWidth;
    stage.classList.add("shake");
    feed.style.color = "#FFD43B";
    if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
  } else {
    comboCount = 0;
    gameScore = Math.max(0, gameScore - 50);
    pop.style.color = "#69DB7C";
    pop.textContent = "誤接 -50";
    win.textContent = "⚠️";
    win.classList.add("safe-flash");
    feed.style.color = "#8CE99A";
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  }
  feed.textContent = spec.reason;
  scoreEl.textContent = `💥 爆破分數：${gameScore} 分`;
  comboEl.textContent = `🔥 連擊：${comboCount} Combo`;
  stage.appendChild(pop);
  setTimeout(() => {
    pop.remove();
    if (win) {
      win.textContent = "💥";
      win.classList.remove("boom-flash", "safe-flash");
    }
  }, 450);
}

function clearAllGameTimers() {
  isPlaying = false;
  if (gameLoopId) cancelAnimationFrame(gameLoopId);
  if (countdownId) clearInterval(countdownId);
  if (spawnTimeoutId) clearTimeout(spawnTimeoutId);
  window.onkeydown = null;
}

function finishBoomGame() {
  clearAllGameTimers();
  if (window.MicrowaveAudio) MicrowaveAudio.playWin();
  const container = document.getElementById("boomGameContainer");
  let rankTitle = "💥 初級爆破實習生";
  if (gameScore >= 1500) rankTitle = "👑 傳奇極限爆破大師";
  else if (gameScore >= 850) rankTitle = "🔥 實驗室資深爆破王";
  const redText = explodedRedSet.size > 0
    ? Array.from(explodedRedSet).join("、")
    : "（本局未引爆紅燈禁品）";
  const yellowText = explodedYellowSet.size > 0
    ? Array.from(explodedYellowSet).join("<br>")
    : "（本局未引爆黃燈未處理物）";
  container.innerHTML = `
    <div class="closing-card pop-success">
      <div class="closing-sign">⏱️ TIME'S UP｜最高連擊 ${maxCombo} Combo</div>
      <h3>${rankTitle}：${gameScore} 分！</h3>
      <p>
        結算清單已自動幫你區分「絕對禁止放入」與「處理後即可安全微波」的日常物品，實際下廚時別搞混囉！
      </p>
      <div class="recap-grid">
        <div class="boom-recap red-list">
          <strong>🔴 絕對禁止放入（爆破紀錄）：</strong><br />
          ${redText}
        </div>
        <div class="boom-recap yellow-list">
          <strong>🟡 未處理禁入（處理後可微波）：</strong><br />
          ${yellowText}
        </div>
      </div>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button type="button" class="open-game-btn" onclick="startBoomGame()">
          🔄 再玩 30 秒，刷新最高連擊分！
        </button>
        <button type="button" class="load-slide-btn" onclick="showBoomBriefing()">
          📋 重看物品規則圖鑑
        </button>
      </div>
    </div>
  `;
}

function evaluateSafetyCombo() {
  const food = document.getElementById("selFood").value;
  const cont = document.getElementById("selContainer").value;
  const out = document.getElementById("comboVerdict");
  if (food === "shelled_egg") {
    out.innerHTML = `
      <div class="verdict-card danger">
        <div class="verdict-banner">🔴 絕對禁止！帶殼的蛋千萬不要直接微波</div>
        <div class="verdict-detail"><strong>就算在蛋殼上戳洞，蛋黃裡的蒸氣還是可能爆開！</strong>如果是水煮蛋／茶葉蛋，請先剝殼並切半再加熱。</div>
      </div>`;
    return;
  }
  if (cont === "metal") {
    out.innerHTML = `
      <div class="verdict-card danger">
        <div class="verdict-banner">🔴 絕對禁止！金屬與金銀邊裝飾會產生電弧火花</div>
        <div class="verdict-detail">金屬會反射微波並引起火花甚至起火！請立刻把食物換到<strong>耐熱玻璃</strong>或<strong>無金屬裝飾的陶瓷碗盤</strong>中。</div>
      </div>`;
    return;
  }
  if (cont === "pet1_ps6") {
    out.innerHTML = `
      <div class="verdict-card danger">
        <div class="verdict-banner">🔴 不建議微波！1 號 PET 與 6 號 PS（含保麗龍）不耐高溫</div>
        <div class="verdict-detail">三角形回收編號 ≠ 可以微波！常見透明塑膠盒蓋（1 號 PET）與保麗龍（6 號 PS）遇熱易變形溶出有害物質，請取下盒蓋並換裝碗盤。</div>
      </div>`;
    return;
  }
  if (cont === "paper_pe") {
    out.innerHTML = `
      <div class="verdict-card danger">
        <div class="verdict-banner">🔴 不建議微波！一般 PE 淋膜紙餐盒／紙杯易遇熱軟化</div>
        <div class="verdict-detail">一般紙餐盒內層的 PE 淋膜不耐高溫加熱，建議換成耐熱玻璃或純白陶瓷碗盤再放進微波爐。</div>
      </div>`;
    return;
  }
  if (food === "oily" && cont === "pp5_ok") {
    out.innerHTML = `
      <div class="verdict-card warn">
        <div class="verdict-banner">🟡 建議換容器！湯多、油多、糖多的食物換玻璃或陶瓷更安全</div>
        <div class="verdict-detail">雖然 5 號 PP 標示可微波（通常耐熱 120°C），但高油、高糖食物加熱時局部溫度容易超過 120°C，換成<strong>耐熱玻璃或陶瓷碗</strong>最安心！</div>
      </div>`;
    return;
  }
  if (food === "water") {
    out.innerHTML = `
      <div class="verdict-card warn">
        <div class="verdict-banner">🟡 小心「突沸」！加熱前放一根木筷等非金屬物</div>
        <div class="verdict-detail">光滑杯子裡的水氣泡找不到「起點」，水溫超過 100°C 卻沒沸騰，一晃動會瞬間噴出！<strong>加熱前可放入木筷等非金屬物、避免過度加熱，取出前也先靜置一下。</strong></div>
      </div>`;
    return;
  }
  if (food === "sealed_food") {
    out.innerHTML = `
      <div class="verdict-card warn">
        <div class="verdict-banner">🟡 需先戳洞排氣！蒸氣要有出口才不會爆裂</div>
        <div class="verdict-detail">香腸、馬鈴薯、荷包蛋的蛋黃都屬於密閉食物，加熱前務必<strong>用叉子或牙籤戳幾個洞</strong>，並確認容器有留排氣縫隙（別密封扣緊盒蓋）。</div>
      </div>`;
    return;
  }
  const extraTip = cont === "pp5_ok"
    ? "請確認容器底部明確寫著「可微波」並注意耐熱溫度（如 120°C），加熱前先取下盒蓋或留縫排氣。"
    : "耐熱玻璃與無金屬裝飾的陶瓷碗是最穩定的選擇！加熱完成後記得別放超過 2 小時以免細菌滋生。";
  out.innerHTML = `
    <div class="verdict-card safe">
      <div class="verdict-banner">🟢 安全可用！這個食物與容器組合可以安心微波</div>
      <div class="verdict-detail">${extraTip}</div>
    </div>`;
}

const safetyKnowledgeItems = [
  { level: "ok", badge: "🟢 安全可用", title: "耐熱玻璃、陶瓷（沒有金屬裝飾的）", desc: "最安全的微波容器！只要確認碗盤邊緣沒有金色或銀色金屬線條即可安心使用。", keys: "玻璃 陶瓷 碗盤 安全" },
  { level: "caution", badge: "🟡 看標示再用", title: "PP（5 號）、植物纖維餐盒", desc: "三角形回收編號 ≠ 可以微波！要明確寫著「可微波」並確認耐熱溫度（如 120°C）與是否先取下盒蓋。", keys: "pp 5號 塑膠 餐盒 標示 植物纖維" },
  { level: "caution", badge: "🟡 建議換碗", title: "湯多、油多、糖多的食物", desc: "高油高糖食物局部溫度容易飆升，改用耐熱玻璃或陶瓷碗會比塑膠餐盒更安全。", keys: "湯多 油多 糖多 咖哩 濃湯" },
  { level: "no", badge: "🔴 不建議", title: "PET（1 號透明盒蓋）、PS（6 號含保麗龍）", desc: "超商便當常見的透明塑膠盒蓋多為 1 號 PET，6 號 PS 包含保麗龍，皆不耐微波高溫。", keys: "pet 1號 ps 6號 保麗龍 透明蓋" },
  { level: "no", badge: "🔴 不建議", title: "PE 淋膜紙餐盒、金屬、鋁箔紙", desc: "金屬會產生電弧火花甚至起火；一般 PE 淋膜紙餐盒也不建議直接進微波爐加熱。", keys: "紙餐盒 pe 淋膜 金屬 鋁箔 鐵湯匙" },
  { level: "no", badge: "🔴 絕對禁止", title: "帶殼的蛋（生蛋、水煮蛋、茶葉蛋）", desc: "就算在蛋殼上戳洞，蛋黃裡的蒸氣還是可能爆開！務必完全去殼並切開再加熱。", keys: "雞蛋 帶殼蛋 水煮蛋 茶葉蛋 爆裂" },
  { level: "caution", badge: "🟡 需先戳洞", title: "香腸、馬鈴薯、荷包蛋的蛋黃", desc: "這類有外皮或薄膜包覆的密閉食物，微波前務必先戳幾個洞，讓蒸氣有出口。", keys: "香腸 熱狗 馬鈴薯 荷包蛋 蛋黃 戳洞" },
  { level: "caution", badge: "🟡 突沸預防", title: "光滑杯子加熱純水／飲料", desc: "水超過 100°C 卻沒沸騰，一晃動會瞬間噴出！加熱前可放入木筷等非金屬物、避免過度加熱，並先靜置一下再取出。", keys: "突沸 純水 開水 咖啡 牛奶 光滑杯 木筷" },
  { level: "no", badge: "🔴 使用禁忌", title: "不要空轉、加熱後別放超過 2 小時", desc: "裡面沒放東西空轉會讓微波反射損壞零件甚至冒火花；加熱好忘記拿出來超過 2 小時就要丟掉以免食物中毒。", keys: "空轉 火花 水滴 2小時 食物中毒 擦乾" }
];

function renderSafetyCards() {
  const kw = document.getElementById("safetySearchInput").value.trim().toLowerCase();
  const listEl = document.getElementById("safetyList");
  const filtered = safetyKnowledgeItems.filter(item => {
    if (!kw) return true;
    const text = (item.title + " " + item.desc + " " + item.keys).toLowerCase();
    return text.includes(kw);
  });
  if (filtered.length === 0) {
    listEl.innerHTML = "";
    const empty = document.createElement("div");
    empty.style.cssText = "grid-column:1/-1; text-align:center; padding:18px; color:#7A6352; font-weight:700;";
    empty.textContent = `找不到符合「${kw}」的項目，試試看搜尋：玻璃、5號、雞蛋、香腸、突沸、紙餐盒`;
    listEl.appendChild(empty);
    return;
  }
  listEl.innerHTML = filtered.map(item => `
    <div class="safety-item">
      <span class="safety-badge ${item.level}">${item.badge}</span>
      <h4>${item.title}</h4>
      <p>${item.desc}</p>
    </div>
  `).join("");
}

evaluateSafetyCombo();
renderSafetyCards();