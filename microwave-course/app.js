/* === 1. Tone.js 音效管理器（預設靜音，開啟後記住偏好） === */
const MicrowaveAudio = {
  enabled: localStorage.getItem("mw_sound") === "on",
  initialized: false,
  beepSynth: null,
  dingSynth: null,
  boomSynth: null,
  melodySynth: null,
  _last: {},

  _ok(name) {
    const t = performance.now();
    if (t - (this._last[name] || 0) < 80) return false;
    this._last[name] = t;
    return true;
  },

  init() {
    if (this.initialized || typeof Tone === "undefined") return;
    this.beepSynth = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: { attack: 0.005, decay: 0.05, sustain: 0, release: 0.05 },
      volume: -12
    }).toDestination();

    this.dingSynth = new Tone.MetalSynth({
      frequency: 1180,
      envelope: { attack: 0.001, decay: 0.55, release: 0.25 },
      harmonicity: 5.1,
      modulationIndex: 18,
      resonance: 3500,
      octaves: 1,
      volume: -10
    }).toDestination();

    this.boomSynth = new Tone.MembraneSynth({
      pitchDecay: 0.08,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.28, sustain: 0.01, release: 0.2 },
      volume: -8
    }).toDestination();

    this.melodySynth = new Tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.01, decay: 0.12, sustain: 0.2, release: 0.25 },
      volume: -10
    }).toDestination();

    this.initialized = true;
  },

  async unlock() {
    if (this.initialized || typeof Tone === "undefined") return;
    try {
      await Tone.start();
      this.init();
    } catch {
      // 忽略自動播放限制或載入錯誤，避免中斷畫面互動
    }
  },

  async toggle(btnEl) {
    this.enabled = !this.enabled;
    localStorage.setItem("mw_sound", this.enabled ? "on" : "off");
    if (this.enabled) {
      await this.unlock();
      this.playBeep();
    }
    if (btnEl) this.updateButtonUI(btnEl);
  },

  updateButtonUI(btnEl) {
    if (!btnEl) return;
    btnEl.classList.toggle("on", this.enabled);
    btnEl.textContent = this.enabled ? "🔊 音效開" : "🔇 音效關";
  },

  async playBeep() {
    if (!this.enabled || !this._ok("beep")) return;
    await this.unlock();
    this.beepSynth?.triggerAttackRelease("C6", "0.06");
  },

  async playDing() {
    if (!this.enabled || !this._ok("ding")) return;
    await this.unlock();
    this.dingSynth?.triggerAttackRelease(1180, "16n");
  },

  async playBoom() {
    if (!this.enabled || !this._ok("boom")) return;
    await this.unlock();
    this.boomSynth?.triggerAttackRelease("C2", "0.22");
  },

  async playWin() {
    if (!this.enabled || !this._ok("win")) return;
    await this.unlock();
    if (!this.melodySynth) return;
    const now = Tone.now();
    this.melodySynth.triggerAttackRelease("C5", "0.12", now);
    this.melodySynth.triggerAttackRelease("E5", "0.12", now + 0.12);
    this.melodySynth.triggerAttackRelease("G5", "0.12", now + 0.24);
    this.melodySynth.triggerAttackRelease("C6", "0.28", now + 0.36);
  }
};

// 掛載到 window，讓各單元遊戲腳本能正常呼叫
window.MicrowaveAudio = MicrowaveAudio;

/* === 2. 頁面載入後初始化 === */
document.addEventListener("DOMContentLoaded", () => {
  // 初始化導覽列音效開關按鈕
  const soundBtn = document.getElementById("soundToggleBtn");
  if (soundBtn) {
    MicrowaveAudio.updateButtonUI(soundBtn);
    soundBtn.addEventListener("click", () => MicrowaveAudio.toggle(soundBtn));
  }

  // 手機版自動將目前頁面導覽連結捲進畫面
  document.querySelector(".nav-link.active")?.scrollIntoView({
    inline: "center",
    block: "nearest"
  });

  // 全站按鈕點擊自動發出輕巧「嗶」聲（不含音效開關本身）
  document.addEventListener("click", (e) => {
    const target = e.target.closest("button, .next-page-btn, .nav-link");
    if (!target || target.id === "soundToggleBtn") return;
    MicrowaveAudio.playBeep();
  });

  // 頂部加熱進度條
  const progressBar = document.getElementById("scrollProgress");
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = pct + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  // 捲動上浮進場動畫（Scroll Reveal）
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
});