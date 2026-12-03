
document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.getElementById("paint-start");
  if (!startButton) return;

  let paintMode = false;
    // ペイントモード中に一時停止するリンク・動画を管理
  const lockedLinks = [];
  const videoStates = [];

  function lockPageControls() {
    // トップページへのリンク以外を一時的に無効化
    document.querySelectorAll("a").forEach(link => {
      const href = link.getAttribute("href") || "";

      if (href.startsWith("index.html")) return;

      lockedLinks.push({
        element: link,
        pointerEvents: link.style.pointerEvents,
        opacity: link.style.opacity,
        ariaDisabled: link.getAttribute("aria-disabled")
      });

      link.style.opacity = "0.4";
      link.setAttribute("aria-disabled", "true");
    });

    // 動画を停止して操作できなくする
    document.querySelectorAll("video").forEach(video => {
      videoStates.push({
        element: video,
        controls: video.controls,
        opacity: video.closest(".video-panel")?.style.opacity ?? ""
      });

      video.pause();
      video.controls = false;

      const panel = video.closest(".video-panel");
      if (panel) panel.style.opacity = "0.45";
    });

    // ペイント開始ボタンを無効化
    startButton.disabled = true;
  }

  function unlockPageControls() {
    // リンクを元の状態に戻す
    lockedLinks.forEach(item => {
      item.element.style.opacity = item.opacity;

      if (item.ariaDisabled === null) {
        item.element.removeAttribute("aria-disabled");
      } else {
        item.element.setAttribute("aria-disabled", item.ariaDisabled);
      }
    });

    lockedLinks.length = 0;

    // 動画を元の状態に戻す
    videoStates.forEach(item => {
      item.element.controls = item.controls;

      const panel = item.element.closest(".video-panel");
      if (panel) panel.style.opacity = item.opacity;
    });

    videoStates.length = 0;

    startButton.disabled = false;
  }

  // インクの色
  const inkColors = [
    "#ff477e",
    "#ffb52e",
    "#45b9ff",
    "#8c65ed",
    "#45d6a0",
    "#ff6b35"
  ];

  // インクを保存する配列
  const splashes = [];

  // ===== キャンバスを作成 =====
  const canvas = document.createElement("canvas");
  canvas.id = "paint-canvas";

  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "5000"
  });

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    redrawSplashes();
  }

  // ===== インクの描画 =====
  function drawSplash(splash) {
    const x = splash.x - window.scrollX;
    const y = splash.y - window.scrollY;
    const r = splash.radius;

    ctx.fillStyle = splash.color;

    // 中心の大きなインク
    ctx.beginPath();
    ctx.ellipse(
      x, y,
      r, r * 0.82,
      splash.rotation,
      0, Math.PI * 2
    );
    ctx.fill();

    // 周囲の不規則な飛び散り
    splash.blobs.forEach(blob => {
      ctx.beginPath();
      ctx.arc(
        x + blob.x,
        y + blob.y,
        blob.r,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // 小さな飛沫
    splash.droplets.forEach(drop => {
      ctx.beginPath();
      ctx.arc(
        x + drop.x,
        y + drop.y,
        drop.r,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });
  }

  function redrawSplashes() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    splashes.forEach(drawSplash);
  }

  // ===== インクを作成 =====
  function createSplash(x, y) {
    const radius = 25 + Math.random() * 20;

    const blobs = [];
    const droplets = [];

    // 大きめの飛沫
    for (let i = 0; i < 9; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = radius * (0.65 + Math.random() * 0.65);

      blobs.push({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        r: 5 + Math.random() * 13
      });
    }

    // 小さな飛沫
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = radius * (1.1 + Math.random() * 1.5);

      droplets.push({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        r: 2 + Math.random() * 5
      });
    }

    const splash = {
      x: x + window.scrollX,
      y: y + window.scrollY,
      radius,
      rotation: Math.random() * Math.PI,
      color: inkColors[Math.floor(Math.random() * inkColors.length)],
      blobs,
      droplets
    };

    splashes.push(splash);
    drawSplash(splash);
  }

  // ===== 操作パネル =====
  const toolbar = document.createElement("div");

  toolbar.innerHTML = `
    <span>🎨 PAINT MODE ON!</span>
    <button type="button" id="paint-clear">CLEAR</button>
    <button type="button" id="paint-exit">EXIT</button>
  `;

  Object.assign(toolbar.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: "9999",
    display: "none",
    alignItems: "center",
    gap: "15px",
    padding: "12px 18px",
    background: "#fff",
    border: "3px solid #29264a",
    borderRadius: "15px",
    boxShadow: "4px 4px 0 #29264a",
    fontWeight: "bold"
  });

  document.body.appendChild(toolbar);

  const exitButton = document.getElementById("paint-exit");
  const clearButton = document.getElementById("paint-clear");

    clearButton.addEventListener("click", () => {
    splashes.length = 0;
    redrawSplashes();
    });

  function startPaintMode() {
  paintMode = true;

  lockPageControls();

  toolbar.style.display = "flex";
  startButton.style.opacity = "0.65";
  startButton.setAttribute("aria-pressed", "true");
}

function endPaintMode() {
  paintMode = false;

  unlockPageControls();

  toolbar.style.display = "none";
  startButton.style.opacity = "1";
  startButton.setAttribute("aria-pressed", "false");
}

  startButton.addEventListener("click", startPaintMode);
  exitButton.addEventListener("click", endPaintMode);

  // ===== ページをクリックして塗る =====
    // ===== ページをクリックして塗る =====
  toolbar.id = "paint-toolbar";

  document.addEventListener("click", event => {
    if (!paintMode) return;

    // ペイント操作パネルは塗らない
    if (event.target.closest("#paint-toolbar")) return;

    // トップページ以外へのリンク移動を防止
    const link = event.target.closest("a");

    if (link) {
      const href = link.getAttribute("href") || "";

      if (!href.startsWith("index.html")) {
        event.preventDefault();
      }
    }

    // ペイント開始ボタンなどは塗るだけで操作させない
    if (event.target.closest("button, input, textarea, select")) {
      createSplash(event.clientX, event.clientY);
      return;
    }

    // クリックした場所にインクを1つ作成
    createSplash(event.clientX, event.clientY);
  });

  // スクロールしてもインクをページ上に残す
  window.addEventListener("scroll", redrawSplashes);
  window.addEventListener("resize", resizeCanvas);

  // Escapeキーで終了
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && paintMode) {
      endPaintMode();
    }
  });

  resizeCanvas();
});
