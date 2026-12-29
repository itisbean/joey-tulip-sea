(function () {
  "use strict";

  var PALETTES = {
    another: {
      name: "ANOTHER SIDE",
      accent: "#ff8a2a",
      colors: ["#ff5a00", "#ff7a1a", "#ff9a3c", "#ffb15a", "#e84800", "#ffd089"]
    },
    pink: {
      name: "粉红",
      accent: "#ff5d9a",
      colors: ["#ff3d86", "#ff5d9a", "#ff86b4", "#ffb3d0", "#e02870", "#ffd0e2"]
    },
    white: {
      name: "白色",
      accent: "#f3e6d4",
      colors: ["#fffdf8", "#fff4e4", "#ffe7c8", "#f7f1ea", "#ffd9a8", "#ffffff"]
    },
    rainbow: {
      name: "彩虹",
      accent: "#c45dff",
      rainbow: true,
      colors: ["#ff5a5a", "#ffb347", "#ffe066", "#5dff9a", "#5ad0ff", "#c45dff"]
    },
    gold: {
      name: "金色",
      accent: "#e8c36a",
      colors: ["#d4a017", "#e8c36a", "#f3dd9a", "#fff1c9", "#c4892a", "#ffe9a8"]
    }
  };

  var canvas = document.getElementById("sea");
  var ctx = canvas.getContext("2d", { alpha: true });
  var stick = document.getElementById("stick");
  var hint = document.getElementById("hint");
  var statusEl = document.getElementById("status");
  var btnStick = document.getElementById("btn-stick");
  var btnWake = document.getElementById("btn-wake");
  var btnFull = document.getElementById("btn-full");
  var btnShake = document.getElementById("btn-shake");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));

  var paletteId = "another";
  var colorIndex = 0;
  var hueShift = 0;
  var stickOn = false;
  var tulips = [];
  var dpr = 1;
  var width = 0;
  var height = 0;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wakeLock = null;
  var wakeWanted = false;
  var motionOn = false;
  var lastShake = 0;
  var lastMag = 0;
  var hintGone = false;
  var running = true;

  function palette() {
    return PALETTES[paletteId];
  }

  function currentColor(tulip) {
    var p = palette();
    if (p.rainbow) {
      var hue = (tulip.hue * 360 + hueShift) % 360;
      return "hsl(" + hue.toFixed(1) + " 92% 62%)";
    }
    return p.colors[colorIndex % p.colors.length];
  }

  function stickColor() {
    var p = palette();
    if (p.rainbow) return "hsl(" + (hueShift % 360) + " 92% 58%)";
    return p.colors[colorIndex % p.colors.length];
  }

  function setStatus(text) {
    statusEl.textContent = text || "";
    if (width) layout();
  }

  function applyAccent() {
    document.documentElement.style.setProperty("--accent", palette().accent);
  }

  function hideHint() {
    if (hintGone) return;
    hintGone = true;
    hint.classList.add("is-gone");
  }

  function cycleColor() {
    var p = palette();
    if (p.rainbow) hueShift = (hueShift + 42) % 360;
    else colorIndex = (colorIndex + 1) % p.colors.length;
    if (stickOn) paintStick();
    hideHint();
  }

  function paintStick() {
    var color = stickColor();
    stick.style.setProperty("--stick", color);
    document.documentElement.style.setProperty("--accent", color);
  }

  function setPalette(id) {
    if (!PALETTES[id]) return;
    paletteId = id;
    colorIndex = 0;
    hueShift = 0;
    chips.forEach(function (chip) {
      var on = chip.getAttribute("data-palette") === id;
      chip.classList.toggle("is-on", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyAccent();
    if (stickOn) paintStick();
    try { localStorage.setItem("tulip-palette", id); } catch (e) {}
  }

  function layout() {
    tulips = [];
    var rows = width < 520 ? 9 : 11;
    var topBox = document.querySelector(".top");
    var dockBox = document.getElementById("dock");
    var horizon = (topBox ? topBox.getBoundingClientRect().bottom : height * 0.2) + 6;
    var floor = (dockBox ? dockBox.getBoundingClientRect().top : height * 0.72) - 4;
    if (floor - horizon < 160) {
      horizon = height * 0.22;
      floor = height * 0.7;
    }
    for (var r = 0; r < rows; r++) {
      var depth = rows === 1 ? 1 : r / (rows - 1);
      var y = horizon + depth * (floor - horizon);
      var scale = 0.42 + depth * 0.95;
      var count = Math.round(5 + depth * (width < 520 ? 7 : 11));
      var spread = width * (0.92 + depth * 0.16);
      var origin = (width - spread) / 2;
      for (var i = 0; i < count; i++) {
        var x = origin + ((i + 0.5) / count) * spread;
        x += Math.sin(r * 12.3 + i * 4.7) * (8 + depth * 10);
        tulips.push({
          x: x,
          y: y + Math.sin(i * 2.1 + r) * 4,
          scale: scale * (0.92 + ((i * 17 + r * 9) % 10) / 50),
          phase: (i * 0.7 + r * 1.3) % (Math.PI * 2),
          tint: (i + r * 2) % 6,
          hue: ((i * 0.13 + r * 0.07) % 1)
        });
      }
    }
    tulips.sort(function (a, b) { return a.y - b.y; });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout();
  }

  function drawTulip(t, time) {
    var swayAmp = reduced ? 0.025 : 0.07;
    var sway = Math.sin(time * 0.0011 + t.phase) * swayAmp;
    var bob = Math.sin(time * 0.0009 + t.phase * 1.4) * (reduced ? 1 : 2.4) * t.scale;
    var wave = 0.72 + 0.28 * Math.sin(time * 0.0014 + t.x * 0.012 + t.phase);
    var color = currentColor(t);
    var s = t.scale;

    ctx.save();
    ctx.translate(t.x, t.y + bob);
    ctx.rotate(sway);
    ctx.scale(s, s);

    var glow = ctx.createRadialGradient(0, -22, 2, 0, -20, 34);
    glow.addColorStop(0, color);
    glow.addColorStop(0.35, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.22 + wave * 0.28;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -20, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "rgba(46, 92, 48, 0.9)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(1.2, 4, 0, -6);
    ctx.stroke();

    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-8, 10, -11, 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(7, 9, 10, 14);
    ctx.stroke();

    ctx.globalAlpha = 0.55 + wave * 0.4;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.bezierCurveTo(-13, -6, -15, -18, -9, -26);
    ctx.quadraticCurveTo(-5, -18, -3.2, -14);
    ctx.quadraticCurveTo(0, -32, 3.2, -14);
    ctx.quadraticCurveTo(5, -18, 9, -26);
    ctx.bezierCurveTo(15, -18, 13, -6, 0, -4);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#fff6ea";
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(-2.2, -16, 0, -24);
    ctx.quadraticCurveTo(2.2, -16, 0, -8);
    ctx.fill();

    ctx.restore();
  }

  function frame(time) {
    if (!running) return;
    if (!stickOn) {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < tulips.length; i++) drawTulip(tulips[i], time);
    }
    requestAnimationFrame(frame);
  }

  function setStick(on) {
    stickOn = on;
    stick.hidden = !on;
    document.body.classList.toggle("stick-on", on);
    btnStick.setAttribute("aria-pressed", on ? "true" : "false");
    btnStick.classList.toggle("is-on", on);
    btnStick.querySelector("b").textContent = on ? "离开灯棒" : "灯棒模式";
    if (on) paintStick();
    else applyAccent();
    resize();
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function syncFullButton() {
    var on = !!fullscreenElement();
    btnFull.setAttribute("aria-pressed", on ? "true" : "false");
    btnFull.classList.toggle("is-on", on);
  }

  function toggleFullscreen() {
    var root = document.documentElement;
    if (fullscreenElement()) {
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
      return;
    }
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req) {
      setStatus("此浏览器不支持全屏 · Fullscreen unavailable");
      return;
    }
    Promise.resolve(req.call(root)).catch(function () {
      setStatus("无法进入全屏，可把页面加到主屏幕 · Add to Home Screen");
    });
  }

  async function requestWake() {
    if (!("wakeLock" in navigator)) {
      setStatus("此浏览器不支持保持亮屏 · Wake lock unavailable");
      wakeWanted = false;
      btnWake.setAttribute("aria-pressed", "false");
      btnWake.classList.remove("is-on");
      return;
    }
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", function () {
        if (!wakeWanted) {
          btnWake.setAttribute("aria-pressed", "false");
          btnWake.classList.remove("is-on");
        }
      });
      btnWake.setAttribute("aria-pressed", "true");
      btnWake.classList.add("is-on");
      setStatus("屏幕会保持亮着 · Screen stays awake");
    } catch (err) {
      wakeWanted = false;
      btnWake.setAttribute("aria-pressed", "false");
      btnWake.classList.remove("is-on");
      setStatus("无法保持亮屏 · Could not keep the screen awake");
    }
  }

  async function releaseWake() {
    wakeWanted = false;
    btnWake.setAttribute("aria-pressed", "false");
    btnWake.classList.remove("is-on");
    if (wakeLock) {
      try { await wakeLock.release(); } catch (e) {}
      wakeLock = null;
    }
    setStatus("");
  }

  function onMotion(event) {
    var a = event.accelerationIncludingGravity || event.acceleration;
    if (!a || a.x == null) return;
    var mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    var delta = Math.abs(mag - lastMag);
    lastMag = mag;
    var now = Date.now();
    if (delta > 14 && now - lastShake > 450) {
      lastShake = now;
      cycleColor();
    }
  }

  function startMotion() {
    if (motionOn) return;
    motionOn = true;
    window.addEventListener("devicemotion", onMotion);
    btnShake.hidden = true;
    setStatus("摇一摇已开启 · Shake to change colour");
    resize();
  }

  function setupShake() {
    if (!window.DeviceMotionEvent) {
      btnShake.hidden = true;
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      btnShake.hidden = false;
      return;
    }
    startMotion();
  }

  function enableShake() {
    if (typeof DeviceMotionEvent.requestPermission !== "function") {
      startMotion();
      return;
    }
    DeviceMotionEvent.requestPermission().then(function (state) {
      if (state === "granted") startMotion();
      else setStatus("未允许动作感应，仍可点按换色 · Motion denied, tap still works");
    }).catch(function () {
      setStatus("无法开启摇一摇 · Could not enable shake");
    });
  }

  function isControl(target) {
    return !!(target && target.closest && target.closest(".dock, button, a"));
  }

  document.getElementById("app").addEventListener("pointerup", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (isControl(event.target)) return;
    cycleColor();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setPalette(chip.getAttribute("data-palette"));
    });
  });

  btnStick.addEventListener("click", function () {
    setStick(!stickOn);
  });

  btnWake.addEventListener("click", function () {
    if (wakeWanted) releaseWake();
    else {
      wakeWanted = true;
      requestWake();
    }
  });

  btnFull.addEventListener("click", toggleFullscreen);
  btnShake.addEventListener("click", enableShake);

  document.addEventListener("fullscreenchange", syncFullButton);
  document.addEventListener("webkitfullscreenchange", syncFullButton);

  document.addEventListener("visibilitychange", function () {
    running = document.visibilityState !== "hidden";
    if (running) requestAnimationFrame(frame);
    if (wakeWanted && document.visibilityState === "visible") requestWake();
  });

  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", function () {
    setTimeout(resize, 150);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resize);
  }

  try {
    var saved = localStorage.getItem("tulip-palette");
    if (saved && PALETTES[saved]) paletteId = saved;
  } catch (e) {}

  setPalette(paletteId);
  setupShake();
  resize();
  requestAnimationFrame(function () { resize(); });
  requestAnimationFrame(frame);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

})();
