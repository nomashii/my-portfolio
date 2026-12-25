// Hidden mini-games (easter eggs), one per work page.
// Usage: <script src="hidden-games.js" data-game="runner"></script>
// Games: runner / omikuji / puzzle / projection / bubbles
// The invite button follows the ColorinPallet paint easter egg:
// a small tab peeking from the bottom-right corner with a "TOUCH ME!" bubble.
// Exceptions: bubbles (dream remnants) uses the small in-page orb marked
// data-bubble-game and plays across the whole page; runner (game archive)
// puts its pixel hero at the very bottom of the page (data-runner-game) and,
// when tapped, the road stretches out and the game starts in place;
// projection (projection mapping) uses the room light switch near the title
// (data-light-switch): flipping it turns the lights off with a flicker and
// starts the light-spot mode, and closing turns the lights back on.
(function () {
  "use strict";
  var script = document.currentScript;
  var game = script && script.dataset ? script.dataset.game : "";
  var GAMES = {
    runner: { icon: "▦", label: "隠しゲームを開く" },
    omikuji: { icon: "籤", label: "御神籤を引く" },
    puzzle: { icon: "🧩", label: "隠しパズルを開く" },
    projection: { icon: "◐", label: "光当てモードを開く" },
    bubbles: { icon: "○", label: "シャボン玉ゲームを開く" }
  };
  if (!GAMES[game]) return;

  var css = [
    ".hg-invite{position:fixed;right:-14px;bottom:25px;z-index:4900;margin:0;padding:0}",
    ".hg-invite-button{position:relative;display:flex;align-items:center;justify-content:center;width:64px;height:64px;border:2px solid #29264a;border-radius:50% 0 0 50%;background:#fff;box-shadow:3px 3px 0 #29264a;cursor:pointer;font-size:26px;color:#29264a;transition:transform .25s ease;animation:hg-float 2.5s ease-in-out infinite}",
    ".hg-invite-button:hover,.hg-invite-button:focus-visible{transform:translateX(-12px)}",
    ".hg-invite-message{position:absolute;top:-16px;left:-58px;padding:8px 12px;border:2px solid #29264a;border-radius:14px;background:#fff;box-shadow:3px 3px 0 #29264a;white-space:nowrap;font-family:Bungee,sans-serif;font-size:12px;color:#ff6699;pointer-events:none}",
    "@keyframes hg-float{0%,100%{translate:0 0}50%{translate:0 -6px}}",
    "@media(max-width:520px){.hg-invite{right:-18px;bottom:18px}.hg-invite-button{width:54px;height:54px;font-size:22px}.hg-invite-message{left:-52px;font-size:10px;padding:6px 9px}}",
    ".hg-overlay{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;background:rgba(24,22,45,.72);padding:16px;box-sizing:border-box}",
    ".hg-panel{position:relative;width:min(560px,100%);max-height:92vh;overflow:auto;background:#fbfbf7;border:2px solid #29264a;border-radius:18px;box-shadow:8px 8px 0 #29264a;padding:26px 24px 24px;box-sizing:border-box;color:#26283b;font-family:inherit;text-align:center}",
    ".hg-panel h2{margin:0 36px 6px;font-size:22px;letter-spacing:.02em}",
    ".hg-panel p{margin:6px 0;font-size:13px;line-height:1.9;color:#555b70}",
    ".hg-close{position:absolute;top:12px;right:12px;width:36px;height:36px;border:2px solid #29264a;border-radius:50%;background:#fff;cursor:pointer;font-size:16px;line-height:1}",
    ".hg-btn{display:inline-block;margin:12px 4px 0;padding:10px 22px;border:2px solid #29264a;border-radius:999px;background:#ffdf6b;box-shadow:3px 3px 0 #29264a;cursor:pointer;font-weight:800;font-size:14px;color:#26283b}",
    ".hg-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #29264a}",
    ".hg-score{font-family:monospace;font-size:14px;font-weight:700}",
    ".hg-canvas{display:block;width:100%;max-width:500px;height:auto;margin:12px auto 4px;border:2px solid #29264a;border-radius:10px;background:#eaf4ff;image-rendering:pixelated;touch-action:none;cursor:pointer}",
    ".hg-omikuji-box{font-size:64px;margin:14px 0 2px;display:inline-block}",
    ".hg-shake{animation:hg-shake .5s ease-in-out}",
    "@keyframes hg-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}",
    ".hg-fortune{font-size:40px;font-weight:900;letter-spacing:.18em;margin:10px 0 2px;color:#b03a5b}",
    ".hg-shino{margin:12px auto 0;max-width:420px;padding:14px 16px;border:1px solid #d8c9e8;border-radius:12px;background:#f5effc;font-size:14px;line-height:2;color:#4a3f63}",
    ".hg-puzzle{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:min(440px,86vw);aspect-ratio:5/4;margin:14px auto 4px}",
    ".hg-tile{border:2px solid #29264a;border-radius:8px;background-color:#cfd8ff;background-image:url('images/noshi-sweets-box.svg');background-size:300% 300%;cursor:pointer;padding:0;min-height:0}",
    ".hg-tile.selected{outline:4px solid #ff6699;outline-offset:-4px}",
    ".hg-dark{position:fixed;inset:0;z-index:5000;cursor:none;touch-action:none}",
    ".hg-dark-hint{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:5001;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font-size:12px;pointer-events:none;white-space:nowrap}",
    ".hg-flicker{position:fixed;inset:0;z-index:4999;background:#050514;pointer-events:none;animation:hg-flicker .45s steps(1,end) forwards}",
    "@keyframes hg-flicker{0%{opacity:0}18%{opacity:.85}32%{opacity:.15}48%{opacity:.92}62%{opacity:.35}100%{opacity:1}}",
    ".hg-dark-close{position:fixed;top:16px;right:16px;z-index:5002;width:46px;height:72px;border:1px solid rgba(255,255,255,.5);border-radius:9px;background:linear-gradient(160deg,#f4f1e8,#cfc9ba);cursor:pointer;box-shadow:0 0 22px rgba(255,240,180,.95)}",
    ".hg-dark-switch-toggle{position:absolute;left:50%;top:24px;width:24px;height:34px;border-radius:5px;transform:translateX(-50%);background:linear-gradient(180deg,#b9b2a1,#e7e1d2 45%,#fffdf6);box-shadow:0 4px 7px rgba(0,0,0,.35)}",
    ".hg-bubble-full{position:fixed;inset:0;z-index:5000;overflow:hidden;background:rgba(23,21,54,.16);touch-action:none}",
    ".hg-bubble-hud{position:absolute;top:18px;left:50%;transform:translateX(-50%);z-index:2;max-width:min(92vw,520px);padding:12px 22px;border:1px solid rgba(255,255,255,.45);border-radius:999px;background:rgba(35,30,70,.55);backdrop-filter:blur(8px);color:#fff8ff;text-align:center;pointer-events:none;box-sizing:border-box}",
    ".hg-bubble-hud p{margin:4px 0 0;font-size:13px;line-height:1.7}",
    ".hg-bubble-hud .hg-btn{pointer-events:auto;margin-top:8px}",
    ".hg-bubble-hud [hidden]{display:none!important}",
    ".hg-bubble-close{position:absolute;top:16px;right:16px;z-index:3;width:44px;height:44px;border:1px solid rgba(255,255,255,.65);border-radius:50%;background:rgba(35,30,70,.5);color:#fff;cursor:pointer;font-size:18px;box-shadow:0 0 18px rgba(255,220,255,.55)}",
    ".hg-bubble{position:absolute;z-index:1;border:1px solid rgba(255,255,255,.65);border-radius:50%;background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.9),transparent 14%),radial-gradient(circle at 35% 30%,rgba(255,221,249,.5),transparent 45%),radial-gradient(circle at 65% 75%,rgba(135,139,220,.55),transparent 60%),rgba(202,178,232,.2);box-shadow:inset -8px -10px 22px rgba(50,43,100,.25),inset 4px 4px 16px rgba(255,255,255,.25),0 0 26px rgba(220,190,255,.3);cursor:pointer;padding:0;touch-action:none}",
    ".hg-pop{position:absolute;z-index:2;color:#fff;font-weight:700;pointer-events:none;text-shadow:0 0 10px rgba(255,220,255,.9);animation:hg-pop .5s ease-out forwards}",
    "@keyframes hg-pop{to{transform:translateY(-26px);opacity:0}}",
    ".hg-runner-strip{position:relative;height:104px;background:#302d26;overflow:hidden;transition:height .6s ease}",
    ".hg-runner-strip.hg-runner-open{height:330px}",
    ".hg-runner-road{position:absolute;left:9%;bottom:20px;width:130px;height:5px;border-radius:3px;background:repeating-linear-gradient(90deg,#d8cfbf 0 14px,transparent 14px 24px);transition:width .65s ease,left .65s ease}",
    ".hg-runner-strip.hg-runner-open .hg-runner-road{left:2%;width:96%}",
    ".hg-runner-char{position:absolute;left:calc(9% + 34px);bottom:25px;margin:0;padding:4px;border:0;background:transparent;cursor:pointer;transition:opacity .3s ease,transform .2s ease;animation:hg-float 2.5s ease-in-out infinite}",
    ".hg-runner-char:hover,.hg-runner-char:focus-visible{transform:translateY(-6px)}",
    ".hg-runner-char canvas{display:block;image-rendering:pixelated}",
    ".hg-runner-strip.hg-runner-open .hg-runner-char{opacity:0;pointer-events:none}",
    ".hg-runner-game{position:relative;width:min(680px,94vw);margin:0 auto;padding:14px 0 0;box-sizing:border-box;text-align:center;color:#f2ead9;animation:hg-runner-in .45s ease}",
    "@keyframes hg-runner-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
    ".hg-runner-game .hg-canvas{max-width:640px;margin-top:6px}",
    ".hg-runner-game p{margin:6px 0;font-size:13px;color:#d8cfbf}",
    ".hg-runner-close{position:absolute;top:10px;right:2px;width:36px;height:36px;border:2px solid #d8cfbf;border-radius:50%;background:transparent;color:#f2ead9;cursor:pointer;font-size:16px;line-height:1}",
    "@media(max-width:520px){.hg-runner-strip.hg-runner-open{height:300px}.hg-runner-char{left:calc(6% + 24px)}.hg-runner-road{left:6%}}"
  ].join("\n");

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // 夢の跡地では、ページ内の小さなシャボンそのものが入口になる。
  var gameOrb = game === "bubbles" ? document.querySelector("[data-bubble-game]") : null;
  var runnerStrip = game === "runner" ? document.querySelector("[data-runner-game]") : null;
  var lightSwitch = game === "projection" ? document.querySelector("[data-light-switch]") : null;
  var invite = null;
  var inviteButton = null;
  if (!gameOrb && !runnerStrip && !lightSwitch) {
    invite = document.createElement("section");
    invite.className = "hg-invite";
    invite.innerHTML =
      '<button type="button" class="hg-invite-button" aria-label="' + GAMES[game].label + '">' +
      '<span aria-hidden="true">' + GAMES[game].icon + "</span>" +
      '<span class="hg-invite-message">TOUCH ME!</span></button>';
    document.body.appendChild(invite);
    inviteButton = invite.querySelector("button");
  }
  var triggerButton = gameOrb || lightSwitch || inviteButton;

  var cleanup = null;
  function closeAll() {
    if (cleanup) { cleanup(); cleanup = null; }
    document.querySelectorAll(".hg-overlay,.hg-dark,.hg-dark-hint,.hg-dark-close,.hg-flicker,.hg-bubble-full").forEach(function (el) { el.remove(); });
    if (invite) invite.style.display = "";
    if (triggerButton) triggerButton.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && (cleanup || document.querySelector(".hg-overlay,.hg-dark,.hg-flicker,.hg-bubble-full"))) closeAll();
  });

  function openPanel(title, bodyHtml) {
    if (invite) invite.style.display = "none";
    var overlay = document.createElement("div");
    overlay.className = "hg-overlay";
    overlay.innerHTML =
      '<div class="hg-panel" role="dialog" aria-modal="true" aria-label="' + title + '">' +
      '<button type="button" class="hg-close" aria-label="閉じる">×</button>' +
      "<h2>" + title + "</h2>" + bodyHtml + "</div>";
    document.body.appendChild(overlay);
    overlay.querySelector(".hg-close").addEventListener("click", closeAll);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeAll(); });
    overlay.querySelector(".hg-close").focus();
    return overlay.querySelector(".hg-panel");
  }

  /* ---------- 1. Pixel runner (game archive) ---------- */
  function openRunner() {
    var panel = openPanel("ドット絵ラン",
      "<p>スペースキー / クリック / タップでジャンプ。ブロックを飛び越えよう。</p>" +
      '<div class="hg-score">SCORE <span data-score>0</span></div>' +
      '<canvas class="hg-canvas" width="500" height="200"></canvas>' +
      '<p data-msg>クリックかスペースでスタート</p>');
    var canvas = panel.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var scoreEl = panel.querySelector("[data-score]");
    var msg = panel.querySelector("[data-msg]");
    var raf = 0, running = false, over = false;
    var y, vy, obstacles, frame, score, speed, ground = 168;
    function reset() {
      y = ground; vy = 0; obstacles = []; frame = 0; score = 0; speed = 4.2; over = false;
      scoreEl.textContent = "0";
    }
    function drawHero(x, top) {
      // Original 8x8-ish pixel hero drawn with rectangles.
      var p = 4, rows = [
        "..XXXX..", ".XXXXXX.", ".XWXXWX.", ".XXXXXX.",
        "..XXXX..", ".XXXXXX.", "X.XXXX.X", "..X..X.."
      ];
      rows.forEach(function (row, r) {
        for (var c = 0; c < row.length; c++) {
          if (row[c] === ".") continue;
          ctx.fillStyle = row[c] === "W" ? "#ffffff" : "#3b5bdb";
          ctx.fillRect(x + c * p, top + r * p, p, p);
        }
      });
    }
    function draw() {
      ctx.fillStyle = "#eaf4ff"; ctx.fillRect(0, 0, 500, 200);
      ctx.fillStyle = "#bcd3f5";
      for (var i = 0; i < 6; i++) ctx.fillRect(((i * 110 - frame * 1.2) % 560 + 560) % 560 - 30, 26 + (i % 3) * 16, 34, 8);
      ctx.fillStyle = "#8a94b8"; ctx.fillRect(0, ground + 32, 500, 4);
      ctx.fillStyle = "#c3cbE6";
      for (var g = 0; g < 14; g++) ctx.fillRect(((g * 42 - frame * speed) % 540 + 540) % 540 - 20, ground + 42, 18, 4);
      drawHero(56, y);
      obstacles.forEach(function (o) {
        ctx.fillStyle = "#e05260";
        ctx.fillRect(o.x, ground + 32 - o.h, o.w, o.h);
        ctx.fillStyle = "#ffd6da";
        ctx.fillRect(o.x + 4, ground + 38 - o.h, o.w - 8, 6);
      });
    }
    function step() {
      frame++;
      vy += 0.75; y += vy;
      if (y >= ground) { y = ground; vy = 0; }
      if (frame % Math.max(52, 92 - Math.floor(score / 120)) === 0) {
        obstacles.push({ x: 510, w: 22 + Math.random() * 14, h: 26 + Math.random() * 26 });
      }
      obstacles.forEach(function (o) { o.x -= speed; });
      obstacles = obstacles.filter(function (o) { return o.x > -50; });
      score += 1; speed += 0.0016;
      scoreEl.textContent = String(Math.floor(score / 6));
      var hit = obstacles.some(function (o) {
        return o.x < 56 + 28 && o.x + o.w > 56 + 4 && y + 32 > ground + 32 - o.h + 4;
      });
      draw();
      if (hit) {
        running = false; over = true;
        msg.textContent = "ゲームオーバー！ SCORE " + Math.floor(score / 6) + "　もう一度クリックで再挑戦";
        return;
      }
      raf = requestAnimationFrame(step);
    }
    function jump() {
      if (!running) {
        reset(); running = true; msg.textContent = "ジャンプでブロックを回避！";
        cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
        return;
      }
      if (y >= ground) vy = -13.5;
    }
    function onKey(e) {
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); jump(); }
    }
    canvas.addEventListener("pointerdown", jump);
    document.addEventListener("keydown", onKey);
    reset(); draw();
    cleanup = function () {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
    };
  }


  /* ---------- 1b. Pixel runner in place (game archive, page bottom) ---------- */
  function drawPixelHero(ctx, x, top, p) {
    var rows = [
      "..XXXX..", ".XXXXXX.", ".XWXXWX.", ".XXXXXX.",
      "..XXXX..", ".XXXXXX.", "X.XXXX.X", "..X..X.."
    ];
    rows.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) {
        if (row[c] === ".") continue;
        ctx.fillStyle = row[c] === "W" ? "#ffffff" : "#3b5bdb";
        ctx.fillRect(x + c * p, top + r * p, p, p);
      }
    });
  }
  function setupRunnerStrip() {
    runnerStrip.classList.add("hg-runner-strip");
    runnerStrip.innerHTML =
      '<button type="button" class="hg-runner-char" aria-label="ドット絵ランを始める">' +
      '<canvas width="56" height="56" aria-hidden="true"></canvas></button>' +
      '<div class="hg-runner-road" aria-hidden="true"></div>';
    var charBtn = runnerStrip.querySelector(".hg-runner-char");
    drawPixelHero(charBtn.querySelector("canvas").getContext("2d"), 4, 4, 6);
    var open = false, startTimer = 0;

    function startGame() {
      if (open) return;
      open = true;
      // まず道が伸びて、それからゲーム画面がその場に現れる。
      runnerStrip.classList.add("hg-runner-open");
      runnerStrip.scrollIntoView({ behavior: "smooth", block: "end" });
      startTimer = setTimeout(function () {
        var area = document.createElement("div");
        area.className = "hg-runner-game";
        area.setAttribute("role", "dialog");
        area.setAttribute("aria-label", "ドット絵ラン。スペースキー、クリック、タップでジャンプしてブロックを飛び越えます。");
        area.innerHTML =
          '<button type="button" class="hg-runner-close" aria-label="ドット絵ランを閉じる">×</button>' +
          '<div class="hg-score">SCORE <span data-score>0</span></div>' +
          '<canvas class="hg-canvas" width="500" height="200" tabindex="0"></canvas>' +
          '<p data-msg aria-live="polite">ジャンプでブロックを回避！</p>';
        runnerStrip.appendChild(area);
        var canvas = area.querySelector("canvas");
        var ctx = canvas.getContext("2d");
        var scoreEl = area.querySelector("[data-score]");
        var msg = area.querySelector("[data-msg]");
        var raf = 0, running = false;
        var y, vy, obstacles, frame, score, speed, ground = 168;
        function reset() {
          y = ground; vy = 0; obstacles = []; frame = 0; score = 0; speed = 4.2;
          scoreEl.textContent = "0";
        }
        function draw() {
          ctx.fillStyle = "#eaf4ff"; ctx.fillRect(0, 0, 500, 200);
          ctx.fillStyle = "#bcd3f5";
          for (var i = 0; i < 6; i++) ctx.fillRect(((i * 110 - frame * 1.2) % 560 + 560) % 560 - 30, 26 + (i % 3) * 16, 34, 8);
          ctx.fillStyle = "#8a94b8"; ctx.fillRect(0, ground + 32, 500, 4);
          ctx.fillStyle = "#c3cbe6";
          for (var g = 0; g < 14; g++) ctx.fillRect(((g * 42 - frame * speed) % 540 + 540) % 540 - 20, ground + 42, 18, 4);
          drawPixelHero(ctx, 56, y, 4);
          obstacles.forEach(function (o) {
            ctx.fillStyle = "#e05260";
            ctx.fillRect(o.x, ground + 32 - o.h, o.w, o.h);
            ctx.fillStyle = "#ffd6da";
            ctx.fillRect(o.x + 4, ground + 38 - o.h, o.w - 8, 6);
          });
        }
        function step() {
          frame++;
          vy += 0.75; y += vy;
          if (y >= ground) { y = ground; vy = 0; }
          if (frame % Math.max(52, 92 - Math.floor(score / 120)) === 0) {
            obstacles.push({ x: 510, w: 22 + Math.random() * 14, h: 26 + Math.random() * 26 });
          }
          obstacles.forEach(function (o) { o.x -= speed; });
          obstacles = obstacles.filter(function (o) { return o.x > -50; });
          score += 1; speed += 0.0016;
          scoreEl.textContent = String(Math.floor(score / 6));
          var hit = obstacles.some(function (o) {
            return o.x < 56 + 28 && o.x + o.w > 56 + 4 && y + 32 > ground + 32 - o.h + 4;
          });
          draw();
          if (hit) {
            running = false;
            msg.textContent = "ゲームオーバー！ SCORE " + Math.floor(score / 6) + "　もう一度タップで再挑戦";
            return;
          }
          raf = requestAnimationFrame(step);
        }
        function jump() {
          if (!running) {
            reset(); running = true; msg.textContent = "ジャンプでブロックを回避！";
            cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
            return;
          }
          if (y >= ground) vy = -13.5;
        }
        function onKey(e) {
          if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); jump(); }
        }
        canvas.addEventListener("pointerdown", jump);
        document.addEventListener("keydown", onKey);
        area.querySelector(".hg-runner-close").addEventListener("click", closeAll);
        reset(); draw();
        running = true;
        raf = requestAnimationFrame(step);
        canvas.focus();
        cleanup = function () {
          cancelAnimationFrame(raf);
          document.removeEventListener("keydown", onKey);
          area.remove();
          open = false;
          runnerStrip.classList.remove("hg-runner-open");
          charBtn.focus();
        };
      }, 520);
      // 道が伸びているあいだに閉じられた場合の後始末。
      cleanup = function () {
        clearTimeout(startTimer);
        open = false;
        runnerStrip.classList.remove("hg-runner-open");
        charBtn.focus();
      };
    }
    charBtn.addEventListener("click", startGame);
  }

  /* ---------- 2. Omikuji (ART MEMORY / Shino) ---------- */
  function openOmikuji() {
    var fortunes = [
      { name: "大吉", line: "今日描いた一線は、きっと誰かの記憶に残りますよ。" },
      { name: "中吉", line: "急がずとも大丈夫。あなたの歩幅で進んでくださいね。" },
      { name: "小吉", line: "小さな幸せほど、忘れずに拾っておきたいものですね。" },
      { name: "吉", line: "いつもの場所に、いつもと違う景色が隠れていますよ。" },
      { name: "末吉", line: "甘いものをひとつ。気持ちがほぐれると、良い案も浮かびます。" },
      { name: "半吉", line: "半分でも、進んだことには変わりありません。続きは明日で。" }
    ];
    var panel = openPanel("志乃の御神籤",
      "<p>心を落ち着けて、籤を引いてみてください。</p>" +
      '<span class="hg-omikuji-box" data-box aria-hidden="true">🎋</span>' +
      '<div data-result aria-live="polite"></div>' +
      '<button type="button" class="hg-btn" data-draw>御神籤を引く</button>');
    var box = panel.querySelector("[data-box]");
    var result = panel.querySelector("[data-result]");
    var button = panel.querySelector("[data-draw]");
    button.addEventListener("click", function () {
      box.classList.remove("hg-shake");
      void box.offsetWidth;
      box.classList.add("hg-shake");
      var f = fortunes[Math.floor(Math.random() * fortunes.length)];
      result.innerHTML =
        '<div class="hg-fortune">' + f.name + "</div>" +
        '<div class="hg-shino">志乃より — 「' + f.line + "」</div>";
      button.textContent = "もう一度引く";
    });
  }

  /* ---------- 3. Puzzle (noshi / package design) ---------- */
  function openPuzzle() {
    var panel = openPanel("ピースパズル",
      "<p>ピースを2つ選ぶと入れ替わります。デザインを元通りに並べてみましょう。</p>" +
      '<div class="hg-score">手数 <span data-moves>0</span></div>' +
      '<div class="hg-puzzle" data-board></div>' +
      '<p data-msg aria-live="polite"></p>' +
      '<button type="button" class="hg-btn" data-shuffle>シャッフル</button>');
    var board = panel.querySelector("[data-board]");
    var movesEl = panel.querySelector("[data-moves]");
    var msg = panel.querySelector("[data-msg]");
    var order = [], selected = -1, moves = 0;
    function render() {
      board.innerHTML = "";
      order.forEach(function (piece, i) {
        var tile = document.createElement("button");
        tile.type = "button";
        tile.className = "hg-tile" + (i === selected ? " selected" : "");
        tile.setAttribute("aria-label", "ピース " + (piece + 1));
        tile.style.backgroundPosition = (piece % 3) * 50 + "% " + Math.floor(piece / 3) * 50 + "%";
        tile.addEventListener("click", function () { pick(i); });
        board.appendChild(tile);
      });
    }
    function pick(i) {
      if (selected === -1) { selected = i; render(); return; }
      if (selected === i) { selected = -1; render(); return; }
      var tmp = order[selected]; order[selected] = order[i]; order[i] = tmp;
      selected = -1; moves++; movesEl.textContent = String(moves);
      render();
      if (order.every(function (v, idx) { return v === idx; })) {
        msg.textContent = "完成です！ " + moves + "手で元通りになりました。";
      } else {
        msg.textContent = "";
      }
    }
    function shuffle() {
      order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      do {
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = order[i]; order[i] = order[j]; order[j] = t;
        }
      } while (order.every(function (v, idx) { return v === idx; }));
      selected = -1; moves = 0; movesEl.textContent = "0"; msg.textContent = "";
      render();
    }
    panel.querySelector("[data-shuffle]").addEventListener("click", shuffle);
    shuffle();
  }

  /* ---------- 4. Projection light (projection mapping) ---------- */
  function openProjection() {
    if (document.querySelector(".hg-dark,.hg-flicker")) return;
    if (invite) invite.style.display = "none";
    // まずスイッチが下がって、蛍光灯みたいにちらついてから真っ暗になる。
    if (lightSwitch) {
      lightSwitch.classList.add("is-off");
      lightSwitch.setAttribute("aria-pressed", "true");
      lightSwitch.setAttribute("aria-label", "部屋の電気を点ける");
    }
    var flicker = document.createElement("div");
    flicker.className = "hg-flicker";
    flicker.setAttribute("aria-hidden", "true");
    document.body.appendChild(flicker);
    var timer = setTimeout(function () {
      flicker.remove();
      var dark = document.createElement("div");
      dark.className = "hg-dark";
      dark.setAttribute("aria-label", "光当てモード。ポインターを動かすと、その部分だけ画面が見えます。");
      var hint = document.createElement("div");
      hint.className = "hg-dark-hint";
      hint.textContent = "電気を消しました。光を当てて探してみてください（Escで点灯）";
      var close = document.createElement("button");
      close.type = "button";
      close.className = "hg-dark-close";
      close.setAttribute("aria-label", "電気を点けて光当てモードを閉じる");
      close.innerHTML = '<span class="hg-dark-switch-toggle" aria-hidden="true"></span>';
      close.addEventListener("click", closeAll);
      function move(x, y) {
        dark.style.background =
          "radial-gradient(circle 150px at " + x + "px " + y + "px," +
          "rgba(5,5,20,0) 0%,rgba(5,5,20,.25) 55%,rgba(5,5,20,.97) 100%)";
      }
      move(window.innerWidth / 2, window.innerHeight / 2);
      function onMove(e) { move(e.clientX, e.clientY); }
      dark.addEventListener("pointermove", onMove);
      dark.addEventListener("pointerdown", onMove);
      document.body.appendChild(dark);
      document.body.appendChild(hint);
      document.body.appendChild(close);
      close.focus();
    }, 450);
    cleanup = function () {
      // ちらついている途中で閉じられても、電気は点いた状態に戻す。
      clearTimeout(timer);
      flicker.remove();
      if (lightSwitch) {
        lightSwitch.classList.remove("is-off");
        lightSwitch.setAttribute("aria-pressed", "false");
        lightSwitch.setAttribute("aria-label", "部屋の電気を消す");
      }
    };
  }

  /* ---------- 5. Bubble popping (dream remnants, whole page) ---------- */
  function openBubbles() {
    if (document.querySelector(".hg-bubble-full")) return;
    // 別パネルは開かず、夢の跡地のページ全体をそのまま遊び場にする。
    var field = document.createElement("div");
    field.className = "hg-bubble-full";
    field.setAttribute("role", "dialog");
    field.setAttribute("aria-label", "シャボン玉割り。30秒のあいだに、浮かんでくるシャボン玉を割ってみましょう。");
    field.innerHTML =
      '<div class="hg-bubble-hud">' +
      '<div class="hg-score">のこり <span data-time>30</span>秒　割った数 <span data-score>0</span></div>' +
      '<p data-msg aria-live="polite">シャボン玉を割ってみましょう</p>' +
      '<button type="button" class="hg-btn" data-restart hidden>もう一度</button>' +
      "</div>" +
      '<button type="button" class="hg-bubble-close" aria-label="シャボン玉ゲームを閉じる">×</button>';
    document.body.appendChild(field);

    var timeEl = field.querySelector("[data-time]");
    var scoreEl = field.querySelector("[data-score]");
    var msg = field.querySelector("[data-msg]");
    var restartBtn = field.querySelector("[data-restart]");
    var closeBtn = field.querySelector(".hg-bubble-close");
    var timers = [], playing = false, score = 0;
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function clearTimers() {
      timers.forEach(clearInterval);
      timers = [];
    }
    function clearBubbles() {
      field.querySelectorAll(".hg-bubble,.hg-pop").forEach(function (el) { el.remove(); });
    }
    function spawn() {
      if (!playing) return;
      if (field.querySelectorAll(".hg-bubble").length >= 70) return;
      var size = 36 + Math.random() * 56;
      var bubble = document.createElement("button");
      bubble.type = "button";
      bubble.className = "hg-bubble";
      bubble.setAttribute("aria-label", "シャボン玉");
      bubble.style.width = size + "px";
      bubble.style.height = size + "px";
      bubble.style.left = Math.random() * Math.max(10, window.innerWidth - size) + "px";
      bubble.style.top = window.innerHeight + 10 + "px";
      field.appendChild(bubble);
      var speed = 1 + Math.random() * 1.7;
      var drift = Math.random() * Math.PI * 2;
      var baseLeft = parseFloat(bubble.style.left);
      function rise() {
        if (!bubble.isConnected) return;
        var top = parseFloat(bubble.style.top) - speed;
        bubble.style.top = top + "px";
        bubble.style.left = baseLeft + Math.sin(drift += 0.03) * 14 + "px";
        if (top < -size - 10) { bubble.remove(); return; }
        requestAnimationFrame(rise);
      }
      requestAnimationFrame(rise);
      bubble.addEventListener("pointerdown", function () {
        if (!playing) return;
        score++;
        scoreEl.textContent = String(score);
        var pop = document.createElement("span");
        pop.className = "hg-pop";
        pop.textContent = "+1";
        pop.style.left = bubble.style.left;
        pop.style.top = bubble.style.top;
        field.appendChild(pop);
        setTimeout(function () { pop.remove(); }, 550);
        bubble.remove();
      });
    }
    function start() {
      clearTimers();
      clearBubbles();
      score = 0;
      scoreEl.textContent = "0";
      var remain = 30;
      timeEl.textContent = "30";
      msg.textContent = "シャボン玉を割ってみましょう";
      restartBtn.hidden = true;
      playing = true;
      for (var i = 0; i < 14; i++) spawn();
      timers.push(setInterval(spawn, 300));
      timers.push(setInterval(function () {
        remain--;
        timeEl.textContent = String(Math.max(0, remain));
        if (remain <= 0) {
          playing = false;
          clearTimers();
          clearBubbles();
          msg.textContent = "おしまい。" + score + "個割れました。夢の欠片、集まりましたね。";
          restartBtn.hidden = false;
          restartBtn.focus();
        }
      }, 1000));
    }
    restartBtn.addEventListener("click", start);
    closeBtn.addEventListener("click", closeAll);
    cleanup = function () {
      playing = false;
      clearTimers();
      document.body.style.overflow = prevOverflow;
    };
    start();
    closeBtn.focus();
  }

  var openers = {
    runner: openRunner,
    omikuji: openOmikuji,
    puzzle: openPuzzle,
    projection: openProjection,
    bubbles: openBubbles
  };
  if (runnerStrip) {
    setupRunnerStrip();
  } else if (triggerButton) {
    triggerButton.addEventListener("click", openers[game]);
  }
})();
