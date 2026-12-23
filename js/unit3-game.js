/* === 單元三專屬邏輯：影片、簡報、《微波主廚上菜秀》與實作精算機 === */

function loadVideo(btn) {
  btn.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/j7kRGz2EdZY?autoplay=1&controls=0" title="單元三教學影片" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

function loadCanvaSlides3() {
  const card = document.getElementById("canvaCard3");
  card.innerHTML = `
    <div class="slides-iframe-wrap">
      <iframe
        loading="lazy"
        src="https://www.canva.com/design/DAHclujA8GE/CQXQ4c7EhAN4zCA4tttBOA/view?embed"
        allowfullscreen="allowfullscreen"
        allow="fullscreen"
        title="單元三簡報">
      </iframe>
    </div>
  `;
}

/* === 《微波主廚上菜秀》：送走 5 位客人 ＋ 計時 ＋ 干擾雷按鈕 ＋ 隨機洗牌 === */
const serveCustomers = [
  { avatar: "🧑‍🎓", name: "第 1 位｜餓扁大學生", needRice: 1, needEgg: 0 },
  { avatar: "👩‍💼", name: "第 2 位｜趕開會上班族", needRice: 0, needEgg: 1 },
  { avatar: "🧔", name: "第 3 位｜宵夜工程師", needRice: 1, needEgg: 1 },
  { avatar: "👧", name: "第 4 位｜放學小學生", needRice: 1, needEgg: 0 },
  { avatar: "👩‍🍳", name: "第 5 位｜挑嘴美食家", needRice: 1, needEgg: 1 }
];

let serveIdx = 0;
let curRiceDone = 0;
let curEggDone = 0;
let serveStartTime = 0;
let elapsedSec = 0;
let penaltySec = 0;
let mistakeCount = 0;
let serveTimerId = null;

let riceState = 0;
let riceProg = 0;
let riceCookTimer = null;

let eggState = 0;
let eggProg = 0;
let eggCookTimer = null;

function spawnFloat(station, text, type = "ok") {
  const card = document.getElementById(station === "rice" ? "riceCard" : "eggCard");
  if (!card) return;
  const pop = document.createElement("div");
  pop.className = `float-pop ${type}`;
  pop.textContent = text;
  card.appendChild(pop);
  setTimeout(() => pop.remove(), 700);
}

function shuffleGridButtons(gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const serveBtn = grid.querySelector(".serve-btn");
  const btns = Array.from(grid.querySelectorAll(".step-btn:not(.serve-btn)"));
  for (let i = btns.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [btns[i], btns[j]] = [btns[j], btns[i]];
  }
  btns.forEach(b => grid.insertBefore(b, serveBtn));
}

function showServeBriefing() {
  const box = document.getElementById("serveGameContainer");
  box.innerHTML = `
    <div class="briefing-panel">
      <div class="briefing-title">📋 玩法說明：雙線同時出餐！</div>
      <div class="briefing-sub">
        共 <strong>5 位客人</strong>，用碼表紀錄你的完成時間！趁白飯在微波爐裡加熱的空檔，可以同時去幫蒸蛋備料喔。
      </div>
      <div class="briefing-grid">
        <div class="briefing-col">
          <h4>🍚 左線：微波白飯（4 步驟）</h4>
          <ol>
            <li>💧 米量＋0.5杯溫水（浸泡）</li>
            <li>♨️ 覆膜並戳洞排氣</li>
            <li>⏱️ 送進 700W 微波爐</li>
            <li>🛎️ 叮聲完成 → 按「燜好出餐！」</li>
          </ol>
        </div>
        <div class="briefing-col">
          <h4>🍮 右線：鏡面蒸蛋（5 步驟）</h4>
          <ol>
            <li>🥚 蛋液×2.2倍溫水＋垂直打散</li>
            <li>🕸️ 過篩倒入先溫過的碗</li>
            <li>🪡 覆膜並戳洞排氣</li>
            <li>⏱️ 360W 分段微波</li>
            <li>🛎️ 完成 → 按「靜置出餐！」</li>
          </ol>
        </div>
      </div>
      <div class="trap-note">
        ⚠️ 小心干擾雷按鈕！「🔒 盒蓋密封」、「🌪️ 快速繞圈打發」、「🥫 不鏽鋼碗」按下去會觸發失敗並 <strong>罰時 +3 秒</strong>！
      </div>
      <button type="button" class="open-game-btn" onclick="startServeGame()">
        🔥 開始營業計時！送走 5 位客人
      </button>
    </div>
  `;
}

function clearServeTimers() {
  if (serveTimerId) clearInterval(serveTimerId);
  if (riceCookTimer) clearInterval(riceCookTimer);
  if (eggCookTimer) clearInterval(eggCookTimer);
  serveTimerId = null;
  riceCookTimer = null;
  eggCookTimer = null;
}

function startServeGame() {
  clearServeTimers();
  serveIdx = 0;
  curRiceDone = 0;
  curEggDone = 0;
  serveStartTime = performance.now();
  elapsedSec = 0;
  penaltySec = 0;
  mistakeCount = 0;
  riceState = 0;
  riceProg = 0;
  eggState = 0;
  eggProg = 0;

  const box = document.getElementById("serveGameContainer");
  box.innerHTML = `
    <div class="serve-hud">
      <span class="hud-pill count" id="hudCustCount">👥 客人：第 1 / 5 位</span>
      <span class="hud-pill timer" id="hudElapsed">⏱️ 計時：0.0 秒</span>
      <span class="hud-pill penalty" id="hudPenalty">⚠️ 踩雷罰時：+0 秒</span>
    </div>
    <div class="serve-feed" id="serveFeed" aria-live="polite">
      看上方客人訂單，依正確順序點擊下方按鈕開始出餐！
    </div>
    <div class="customer-bar" id="customerBar"></div>
    <div class="stations-grid">
      <div class="station-card" id="riceCard">
        <div class="station-header">
          <span>🍚 微波白飯料理台</span>
          <span class="station-status-badge" id="riceBadge">待命</span>
        </div>
        <div class="station-visual" id="riceVisual"></div>
        <div class="step-btn-grid" id="riceBtnGrid">
          <button type="button" class="step-btn" onclick="riceAction('soak')">💧 米量+0.5杯<br>溫水浸泡</button>
          <button type="button" class="step-btn" onclick="riceAction('film')">♨️ 蓋保鮮膜<br>並戳洞</button>
          <button type="button" class="step-btn trap" onclick="triggerTrap('rice', '💥 盒蓋密封扣緊會讓蒸氣無處宣洩，容易爆裂！')">🔒 盒蓋完全<br>密封扣緊</button>
          <button type="button" class="step-btn" onclick="riceAction('cook')">🔥 700W 高火<br>微波加熱</button>
          <button type="button" class="step-btn serve-btn" id="riceServeBtn" onclick="riceAction('serve')" disabled>🛎️ 燜一下，端出白飯！</button>
        </div>
      </div>

      <div class="station-card" id="eggCard">
        <div class="station-header">
          <span>🍮 鏡面蒸蛋料理台</span>
          <span class="station-status-badge" id="eggBadge">待命</span>
        </div>
        <div class="station-visual" id="eggVisual"></div>
        <div class="step-btn-grid" id="eggBtnGrid">
          <button type="button" class="step-btn" onclick="eggAction('mix')">🥚 ×2.2 溫水<br>垂直打散</button>
          <button type="button" class="step-btn" onclick="eggAction('sieve')">🕸️ 過篩倒入<br>溫熱碗中</button>
          <button type="button" class="step-btn trap" onclick="triggerTrap('egg', '🫧 繞圈打發會打入大量空氣，蒸蛋表面會變蜂窩洞！')">🌪️ 快速繞圈<br>打發起泡</button>
          <button type="button" class="step-btn" onclick="eggAction('film')">🪡 蓋保鮮膜<br>並戳洞</button>
          <button type="button" class="step-btn trap" onclick="triggerTrap('egg', '⚡ 不鏽鋼碗是金屬，進微波爐會產生電弧火花！')">🥫 換成不鏽鋼<br>碗加熱</button>
          <button type="button" class="step-btn" onclick="eggAction('cook')">🔥 360W 分段<br>微波加熱</button>
          <button type="button" class="step-btn serve-btn" id="eggServeBtn" onclick="eggAction('serve')" disabled>🛎️ 餘熱靜置，端出蒸蛋！</button>
        </div>
      </div>
    </div>
  `;

  serveTimerId = setInterval(() => {
    elapsedSec = (performance.now() - serveStartTime) / 1000;
    const tEl = document.getElementById("hudElapsed");
    if (tEl) tEl.textContent = `⏱️ 計時：${elapsedSec.toFixed(1)} 秒`;
  }, 100);

  renderCustomer(true);
  renderRiceUI(false);
  renderEggUI(false);
  shuffleGridButtons("riceBtnGrid");
  shuffleGridButtons("eggBtnGrid");
}

function setFeed(msg, type = "") {
  const el = document.getElementById("serveFeed");
  if (!el) return;
  el.textContent = msg;
  el.className = "serve-feed" + (type ? " " + type : "");
}

function renderCustomer(animate = false) {
  const c = serveCustomers[serveIdx];
  document.getElementById("hudCustCount").textContent = `👥 客人：第 ${serveIdx + 1} / ${serveCustomers.length} 位`;
  let chips = "";
  if (c.needRice > 0) {
    const doneCls = curRiceDone >= c.needRice ? " done" : "";
    chips += `<span class="order-chip${doneCls}">${doneCls ? "✅ " : ""}🍚 微波白飯 ×${c.needRice}</span>`;
  }
  if (c.needEgg > 0) {
    const doneCls = curEggDone >= c.needEgg ? " done" : "";
    chips += `<span class="order-chip${doneCls}">${doneCls ? "✅ " : ""}🍮 鏡面蒸蛋 ×${c.needEgg}</span>`;
  }
  const bar = document.getElementById("customerBar");
  bar.innerHTML = `
    <div class="cust-info">
      <div class="cust-face">${c.avatar}</div>
      <div>
        <div class="cust-name">${c.name}</div>
        <div class="cust-order-chips">${chips}</div>
      </div>
    </div>
    <div style="font-size:13.5px; font-weight:800; color:#6B5648;">
      ${c.needRice && c.needEgg ? "💡 套餐可雙線同時做！" : "依順序點擊下方按鈕即可"}
    </div>
  `;
  if (animate) {
    bar.classList.remove("slide-in");
    void bar.offsetWidth;
    bar.classList.add("slide-in");
  }
}

function triggerTrap(station, msg) {
  mistakeCount++;
  penaltySec += 3;
  document.getElementById("hudPenalty").textContent = `⚠️ 踩雷罰時：+${penaltySec} 秒`;
  setFeed(`${msg}（罰時 +3 秒）`, "warn");
  spawnFloat(station, "💥 +3 秒！", "bad");
  const card = document.getElementById(station === "rice" ? "riceCard" : "eggCard");
  if (card) {
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  }
  if (window.MicrowaveAudio) MicrowaveAudio.playBoom();
}

function renderRiceUI(pop = true) {
  const vis = document.getElementById("riceVisual");
  const badge = document.getElementById("riceBadge");
  const btn = document.getElementById("riceServeBtn");
  vis.className = "station-visual";
  const popCls = pop ? " pop" : "";

  if (riceState === 0) {
    badge.textContent = "步驟 1/4"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">🥣</div><div class="vis-label">空玻璃盒（高度≤2/3）</div>`;
    btn.disabled = true;
  } else if (riceState === 1) {
    badge.textContent = "步驟 2/4"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">💧🍚</div><div class="vis-label">已浸泡溫水，準備覆膜戳洞</div>`;
    btn.disabled = true;
  } else if (riceState === 2) {
    badge.textContent = "步驟 3/4"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">♨️🍚</div><div class="vis-label">已覆膜戳洞，可進 700W 微波！</div>`;
    btn.disabled = true;
  } else if (riceState === 3) {
    vis.className = "station-visual cooking";
    badge.textContent = "微波中…"; badge.className = "station-status-badge cooking";
    vis.innerHTML = `<div class="vis-emoji">🔥</div><div class="vis-label">700W 加熱中 ${Math.round(riceProg)}%</div><div class="cook-bar-wrap"><div class="cook-bar-fill" style="width:${riceProg}%"></div></div>`;
    btn.disabled = true;
  } else {
    vis.className = "station-visual ready";
    badge.textContent = "可出餐！"; badge.className = "station-status-badge ready";
    vis.innerHTML = `<div class="vis-emoji${popCls}">✨🍚</div><div class="vis-label">叮！快按「燜一下出餐」</div><div class="cook-bar-wrap"><div class="cook-bar-fill done" style="width:100%"></div></div>`;
    btn.disabled = false;
  }
}

function riceAction(act) {
  let didPop = false;
  if (act === "soak") {
    if (riceState !== 0) { setFeed("白飯目前不需要重新浸泡喔！", "warn"); return; }
    riceState = 1; didPop = true;
    setFeed("🍚 白飯已浸泡溫水，下一步：覆膜並戳洞排氣！");
    spawnFloat("rice", "💧 浸泡完成!", "ok");
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  } else if (act === "film") {
    if (riceState !== 1) { setFeed("白飯要先「米量+0.5杯溫水浸泡」喔！", "warn"); return; }
    riceState = 2; didPop = true;
    setFeed("♨️ 保鮮膜已覆蓋並戳洞，快送進 700W 微波爐！");
    spawnFloat("rice", "♨️ 已覆膜戳洞!", "ok");
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  } else if (act === "cook") {
    if (riceState !== 2) { setFeed("白飯要先浸泡並覆膜戳洞，才能微波！", "warn"); return; }
    riceState = 3; riceProg = 0;
    setFeed("🔥 白飯進入 700W 加熱！趁現在可以去弄右邊的蒸蛋～");
    spawnFloat("rice", "🔥 開始加熱!", "ok");
    riceCookTimer = setInterval(() => {
      riceProg += 5;
      if (riceProg >= 100) {
        riceProg = 100;
        clearInterval(riceCookTimer);
        riceCookTimer = null;
        riceState = 4;
        if (window.MicrowaveAudio) MicrowaveAudio.playDing();
        setFeed("🛎️ 白飯叮聲響起！記得按「燜一下，端出白飯！」", "good");
        spawnFloat("rice", "🛎️ 叮！好了!", "serve");
        renderRiceUI(true);
        return;
      }
      renderRiceUI(false);
    }, 150);
  } else if (act === "serve") {
    if (riceState !== 4) return;
    const c = serveCustomers[serveIdx];
    if (curRiceDone >= c.needRice) {
      setFeed("這位客人不用白飯（或已經給過囉）！", "warn");
      return;
    }
    curRiceDone++;
    riceState = 0;
    riceProg = 0;
    didPop = true;
    setFeed("✅ 送出 Q 彈微波白飯！", "good");
    spawnFloat("rice", "🍚 上菜囉!", "serve");
    if (window.MicrowaveAudio) MicrowaveAudio.playDing();
    shuffleGridButtons("riceBtnGrid");
    checkCustomerComplete();
    if (serveIdx >= serveCustomers.length) return;
  }
  renderRiceUI(didPop);
}

function renderEggUI(pop = true) {
  const vis = document.getElementById("eggVisual");
  const badge = document.getElementById("eggBadge");
  const btn = document.getElementById("eggServeBtn");
  vis.className = "station-visual";
  const popCls = pop ? " pop" : "";

  if (eggState === 0) {
    badge.textContent = "步驟 1/5"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">🥣</div><div class="vis-label">空碗，準備調配蛋液</div>`;
    btn.disabled = true;
  } else if (eggState === 1) {
    badge.textContent = "步驟 2/5"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">🥚💧</div><div class="vis-label">已垂直拌勻，下一步：過篩入溫碗</div>`;
    btn.disabled = true;
  } else if (eggState === 2) {
    badge.textContent = "步驟 3/5"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">🕸️🍮</div><div class="vis-label">已過篩，下一步：覆膜戳洞</div>`;
    btn.disabled = true;
  } else if (eggState === 3) {
    badge.textContent = "步驟 4/5"; badge.className = "station-status-badge";
    vis.innerHTML = `<div class="vis-emoji${popCls}">🪡🍮</div><div class="vis-label">已覆膜戳洞，可 360W 分段微波！</div>`;
    btn.disabled = true;
  } else if (eggState === 4) {
    vis.className = "station-visual cooking";
    badge.textContent = "分段微波中…"; badge.className = "station-status-badge cooking";
    vis.innerHTML = `<div class="vis-emoji">🔥</div><div class="vis-label">360W 分段加熱中 ${Math.round(eggProg)}%</div><div class="cook-bar-wrap"><div class="cook-bar-fill" style="width:${eggProg}%"></div></div>`;
    btn.disabled = true;
  } else {
    vis.className = "station-visual ready";
    badge.textContent = "可出餐！"; badge.className = "station-status-badge ready";
    vis.innerHTML = `<div class="vis-emoji${popCls}">✨🍮</div><div class="vis-label">邊緣凝固！快按「靜置出餐」</div><div class="cook-bar-wrap"><div class="cook-bar-fill done" style="width:100%"></div></div>`;
    btn.disabled = false;
  }
}

function eggAction(act) {
  let didPop = false;
  if (act === "mix") {
    if (eggState !== 0) { setFeed("蛋液已經調好囉！", "warn"); return; }
    eggState = 1; didPop = true;
    setFeed("🥚 垂直攪拌不打入空氣，下一步：過篩倒入溫碗！");
    spawnFloat("egg", "🥚 垂直拌勻!", "ok");
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  } else if (act === "sieve") {
    if (eggState !== 1) { setFeed("蒸蛋要先「×2.2溫水垂直打散」喔！", "warn"); return; }
    eggState = 2; didPop = true;
    setFeed("🕸️ 已過篩去掉氣泡，下一步：蓋保鮮膜並戳洞！");
    spawnFloat("egg", "🕸️ 過篩去泡!", "ok");
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  } else if (act === "film") {
    if (eggState !== 2) { setFeed("請先完成打散並過篩入碗，再蓋保鮮膜！", "warn"); return; }
    eggState = 3; didPop = true;
    setFeed("🪡 保鮮膜已覆蓋戳洞，快按「360W 分段微波」！");
    spawnFloat("egg", "🪡 已覆膜戳洞!", "ok");
    if (window.MicrowaveAudio) MicrowaveAudio.playBeep();
  } else if (act === "cook") {
    if (eggState !== 3) { setFeed("蒸蛋要先完成垂直拌勻、過篩與覆膜戳洞！", "warn"); return; }
    eggState = 4; eggProg = 0;
    setFeed("🔥 蒸蛋 360W 分段加熱中！不會沸騰起蜂窩洞～");
    spawnFloat("egg", "🔥 分段加熱!", "ok");
    eggCookTimer = setInterval(() => {
      eggProg += 4;
      if (eggProg >= 100) {
        eggProg = 100;
        clearInterval(eggCookTimer);
        eggCookTimer = null;
        eggState = 5;
        if (window.MicrowaveAudio) MicrowaveAudio.playDing();
        setFeed("🛎️ 蒸蛋邊緣凝固了！快按「餘熱靜置，端出蒸蛋！」", "good");
        spawnFloat("egg", "🛎️ 叮！凝固了!", "serve");
        renderEggUI(true);
        return;
      }
      renderEggUI(false);
    }, 150);
  } else if (act === "serve") {
    if (eggState !== 5) return;
    const c = serveCustomers[serveIdx];
    if (curEggDone >= c.needEgg) {
      setFeed("這位客人不用蒸蛋（或已經給過囉）！", "warn");
      return;
    }
    curEggDone++;
    eggState = 0;
    eggProg = 0;
    didPop = true;
    setFeed("✅ 送出零氣孔滑嫩鏡面蒸蛋！", "good");
    spawnFloat("egg", "🍮 上菜囉!", "serve");
    if (window.MicrowaveAudio) MicrowaveAudio.playDing();
    shuffleGridButtons("eggBtnGrid");
    checkCustomerComplete();
    if (serveIdx >= serveCustomers.length) return;
  }
  renderEggUI(didPop);
}

function checkCustomerComplete() {
  const c = serveCustomers[serveIdx];
  renderCustomer(false);
  if (curRiceDone >= c.needRice && curEggDone >= c.needEgg) {
    serveIdx++;
    if (serveIdx >= serveCustomers.length) {
      finishServeGame();
    } else {
      curRiceDone = 0;
      curEggDone = 0;
      setFeed(`🎉 第 ${serveIdx} 位客人超滿意離開！下一位客人來點餐囉～`, "good");
      renderCustomer(true);
    }
  }
}

function finishServeGame() {
  clearServeTimers();
  if (window.MicrowaveAudio) MicrowaveAudio.playWin();
  const totalTime = elapsedSec + penaltySec;
  let rank = "👑 神手無明火微波大師";
  if (totalTime > 55) rank = "🍳 穩健出餐小當家";
  else if (totalTime > 38) rank = "⭐ 五星微波主廚";

  const box = document.getElementById("serveGameContainer");
  box.innerHTML = `
    <div class="closing-card">
      <div class="closing-sign">🎉 5 位客人全數送走！</div>
      <h3>${rank}</h3>
      <p>
        總成績＝實際操作時間 ＋ 干擾雷按鈕罰時。你已經熟練掌握白飯與鏡面蒸蛋的黃金流程了！
      </p>
      <div class="stats-row">
        <div class="stat-box"><div class="sv">${elapsedSec.toFixed(1)}s</div><div class="sl">實際操作時間</div></div>
        <div class="stat-box"><div class="sv">+${penaltySec}s</div><div class="sl">踩雷罰時（${mistakeCount} 次）</div></div>
        <div class="stat-box"><div class="sv">${totalTime.toFixed(1)}s</div><div class="sl">最終總成績</div></div>
      </div>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button type="button" class="open-game-btn" onclick="startServeGame()">🔄 再挑戰一次，刷新紀錄！</button>
        <button type="button" class="load-slide-btn" onclick="showServeBriefing()">📋 重看操作順序</button>
      </div>
    </div>
  `;
}

/* === 實作精算機 === */
function formatSec(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = Math.round(totalSec % 60);
  if (s === 0) return `${m} 分鐘`;
  return `${m} 分 ${s} 秒`;
}

function switchCalcMode(mode, btnEl) {
  document.querySelectorAll("#recipeTabs .recipe-pill").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  const body = document.getElementById("calcBody");
  if (mode === "rice") {
    body.innerHTML = `
      <div class="calc-inputs-grid">
        <div class="input-card">
          <label for="riceCups">1️⃣ 你要煮幾杯白米？（1人份約 0.5 杯）</label>
          <input type="number" id="riceCups" min="0.5" max="3" step="0.5" value="0.5" oninput="calcRice()" />
          <div class="input-hint">建議範圍 0.5 ～ 2 杯（以標準 180ml 量米杯計算）</div>
        </div>
        <div class="input-card">
          <label for="riceWatt">2️⃣ 你家微波爐高火是多少瓦（W）？</label>
          <select id="riceWatt" onchange="calcRice()">
            <option value="500">500W（一般小功率機型）</option>
            <option value="600">600W（常見家用／日系機型）</option>
            <option value="700" selected>700W（簡報標準基準）</option>
            <option value="800">800W（中高功率機型）</option>
            <option value="900">900W（大功率機型）</option>
            <option value="1000">1000W（高功率商用／家用）</option>
          </select>
          <div class="input-hint">自動套用公式：700W × 7 分鐘 ÷ 自家瓦數（以 0.5 杯為基準）</div>
        </div>
      </div>
      <div class="recipe-output" id="riceResult"></div>
    `;
    calcRice();
  } else {
    body.innerHTML = `
      <div class="calc-inputs-grid">
        <div class="input-card">
          <label for="eggGrams">1️⃣ 蛋打散後秤重是幾克（g）？</label>
          <input type="number" id="eggGrams" min="40" max="500" step="5" value="205" oninput="calcEgg()" />
          <div class="input-hint">1顆蛋約 50g；簡報範例 4 顆蛋＝205g</div>
        </div>
        <div class="input-card">
          <label for="eggTexture">2️⃣ 喜歡的蒸蛋軟嫩度比例：</label>
          <select id="eggTexture" onchange="calcEgg()">
            <option value="2.0">1 : 2.0（口感最穩固、零失敗）</option>
            <option value="2.2" selected>1 : 2.2（簡報黃金比例：滑嫩剛剛好）</option>
            <option value="2.5">1 : 2.5（極致水嫩，像布丁般入口即化）</option>
          </select>
          <div class="input-hint">公式：液體總量（含醬油＋40～50°C溫水）＝蛋液重 × 倍數</div>
        </div>
      </div>
      <div class="recipe-output" id="eggResult"></div>
    `;
    calcEgg();
  }
}

function calcRice() {
  let cups = parseFloat(document.getElementById("riceCups").value);
  if (isNaN(cups) || cups <= 0) cups = 0.5;
  const watt = parseInt(document.getElementById("riceWatt").value, 10);
  const waterCups = +(cups + 0.5).toFixed(2);
  const waterMl = Math.round(waterCups * 180);
  const totalSec = (700 * 420) / watt;
  document.getElementById("riceResult").innerHTML = `
    <div class="spec-card">
      <div class="spec-title">💧 溫水份量（米量＋0.5杯）</div>
      <div class="spec-val">${waterCups} 杯（約 ${waterMl} ml）</div>
      <div class="spec-sub">洗米 2～3 次後加溫水，靜置浸泡 30 分鐘；加少許橄欖油</div>
    </div>
    <div class="spec-card">
      <div class="spec-title">⏱️ ${watt}W 高火微波時間</div>
      <div class="spec-val">${formatSec(totalSec)}</div>
      <div class="spec-sub">蓋耐熱保鮮膜並戳洞（不碰到米），叮聲後<strong>務必再燜 3 分鐘</strong>（時間以 0.5 杯為基準，米量增加時建議視熟度適度延長）</div>
    </div>
    <div class="spec-card">
      <div class="spec-title">🥣 容器容量建議</div>
      <div class="spec-val">至少 ${Math.round((cups * 180 + waterMl) * 1.6)} ml 以上</div>
      <div class="spec-sub">米加水的高度不要超過保鮮盒 2/3，避免沸騰溢出</div>
    </div>
  `;
}

function calcEgg() {
  let grams = parseFloat(document.getElementById("eggGrams").value);
  if (isNaN(grams) || grams <= 0) grams = 100;
  const mult = parseFloat(document.getElementById("eggTexture").value);
  const totalLiquid = Math.round(grams * mult);
  const soySauce = Math.round(grams * 0.075);
  const mirin = Math.round(grams * 0.075);
  const warmWater = Math.max(0, totalLiquid - soySauce - mirin);
  const estMinutes = Math.max(4, Math.round((grams / 205) * 12));
  const segCount = estMinutes >= 9 ? 3 : 2;
  const perSeg = (estMinutes / segCount).toFixed(1).replace(".0", "");
  document.getElementById("eggResult").innerHTML = `
    <div class="spec-card">
      <div class="spec-title">💧 液體總量（${grams}g × ${mult}）</div>
      <div class="spec-val">共 ${totalLiquid} g</div>
      <div class="spec-sub">量杯先加鰹魚醬油約 ${soySauce}g＋味醂 ${mirin}g，再補40～50°C溫水約<strong>${warmWater}g</strong></div>
    </div>
    <div class="spec-card">
      <div class="spec-title">🔥 360W 分段加熱建議</div>
      <div class="spec-val">分 ${segCount} 次、每次約 ${perSeg} 分鐘</div>
      <div class="spec-sub">每段之間停 5～10 秒；邊緣凝固、中心微水嫩即取出蓋膜靜置</div>
    </div>
    <div class="spec-card">
      <div class="spec-title">🥢 零氣孔關鍵提醒</div>
      <div class="spec-val">垂直攪拌 ＋ 過篩溫碗</div>
      <div class="spec-sub">碗先用熱水溫過，過篩倒入後覆蓋保鮮膜並戳洞</div>
    </div>
  `;
}

switchCalcMode("rice");