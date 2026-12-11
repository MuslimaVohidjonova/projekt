(function () {
  const THEME_KEY = "mood_diary_theme";
  const NIGHT_KEY = "mood_diary_night";
  const BOARD_KEY = "mood_diary_board_items";

  // 1. Темы оформления
  const themeSelect = document.getElementById("themeSelect");
  const savedTheme = localStorage.getItem(THEME_KEY) || "coquette";
  document.documentElement.setAttribute("data-theme", savedTheme);
  if (themeSelect) {
    themeSelect.value = savedTheme;
    themeSelect.addEventListener("change", function (e) {
      const nextTheme = e.target.value;
      document.documentElement.setAttribute("data-theme", nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
    });
  }

  // 2. Ночной режим (вешаем на body)
  const nightBtn = document.getElementById("nightDraftBtn");

  function setNightMode(enabled) {
    document.body.classList.toggle("night-mode", enabled);
    localStorage.setItem(NIGHT_KEY, enabled ? "1" : "0");
    if (nightBtn) {
      nightBtn.textContent = enabled ? "🌙 Ночь: вкл" : "🌙 Ночной черновик";
    }
  }

  setNightMode(localStorage.getItem(NIGHT_KEY) === "1");

  if (nightBtn) {
    nightBtn.addEventListener("click", function () {
      const nextState = !document.body.classList.contains("night-mode");
      setNightMode(nextState);
    });
  }

  // 3. 10 милых звуков
  let audioCtx = null;
  let activeNodes = [];
  let soundTimers = [];

  function stopSound() {
    soundTimers.forEach(function (id) {
      clearInterval(id);
      clearTimeout(id);
    });
    soundTimers = [];

    activeNodes.forEach(function (node) {
      try {
        if (typeof node.stop === "function") node.stop();
        if (typeof node.disconnect === "function") node.disconnect();
      } catch (err) {}
    });
    activeNodes = [];
  }

  async function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      alert("Ваш браузер не поддерживает воспроизведение звука.");
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
    return audioCtx;
  }

  function playNote(ctx, freq, duration, volume, type, delaySec) {
    const startAt = ctx.currentTime + (delaySec || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startAt);
    osc.stop(startAt + duration + 0.04);
    activeNodes.push(osc, gain);
  }

  function createNoise(ctx, seconds) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  async function playCuteSound(mode) {
    stopSound();
    if (!mode || mode === "off") return;

    const ctx = await ensureAudioContext();
    if (!ctx) return;

    if (mode === "musicbox") {
      const seq = [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25];
      let i = 0;
      const runStep = function () {
        playNote(ctx, seq[i % seq.length], 0.75, 0.22, "sine", 0);
        i++;
      };
      runStep();
      soundTimers.push(setInterval(runStep, 460));
      return;
    }

    if (mode === "bubbles") {
      const runBubble = function () {
        const base = 360 + Math.random() * 380;
        playNote(ctx, base, 0.16, 0.24, "sine", 0);
        playNote(ctx, base * 1.4, 0.16, 0.2, "sine", 0.08);
      };
      runBubble();
      soundTimers.push(setInterval(runBubble, 450));
      return;
    }

    if (mode === "lullaby") {
      const seq = [392.0, 440.0, 493.88, 587.33, 493.88, 440.0];
      let i = 0;
      const runLullaby = function () {
        playNote(ctx, seq[i % seq.length], 1.2, 0.2, "sine", 0);
        i++;
      };
      runLullaby();
      soundTimers.push(setInterval(runLullaby, 780));
      return;
    }

    if (mode === "dew") {
      const notes = [783.99, 880.0, 1046.5, 1174.66];
      const runDew = function () {
        const n = notes[Math.floor(Math.random() * notes.length)];
        playNote(ctx, n, 0.5, 0.18, "sine", 0);
      };
      runDew();
      soundTimers.push(setInterval(runDew, 650));
      return;
    }

    if (mode === "sparkles") {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      const runSpark = function () {
        const n = notes[Math.floor(Math.random() * notes.length)];
        playNote(ctx, n, 0.25, 0.15, "triangle", 0);
      };
      runSpark();
      soundTimers.push(setInterval(runSpark, 250));
      return;
    }

    if (mode === "chime") {
      const seq = [659.25, 783.99, 987.77, 1318.51];
      let i = 0;
      const runChime = function () {
        playNote(ctx, seq[i % seq.length], 0.9, 0.18, "sine", 0);
        i++;
      };
      runChime();
      soundTimers.push(setInterval(runChime, 600));
      return;
    }

    if (mode === "harp") {
      const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25];
      const runHarp = function () {
        chord.forEach(function (freq, idx) {
          playNote(ctx, freq, 0.8, 0.14, "triangle", idx * 0.11);
        });
      };
      runHarp();
      soundTimers.push(setInterval(runHarp, 1500));
      return;
    }

    if (mode === "starlight") {
      const notes = [587.33, 783.99, 880.0, 1174.66, 1567.98];
      const runStar = function () {
        const n = notes[Math.floor(Math.random() * notes.length)];
        playNote(ctx, n, 0.65, 0.16, "sine", 0);
      };
      runStar();
      soundTimers.push(setInterval(runStar, 420));
      return;
    }

    if (mode === "rain") {
      const src = ctx.createBufferSource();
      src.buffer = createNoise(ctx, 3);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1200;
      filter.Q.value = 0.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.25;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      activeNodes.push(src, filter, gain);
      return;
    }

    if (mode === "ambient") {
      const runPad = function () {
        playNote(ctx, 220.0, 2.2, 0.14, "sine", 0);
        playNote(ctx, 277.18, 2.2, 0.12, "sine", 0.2);
        playNote(ctx, 329.63, 2.2, 0.12, "sine", 0.4);
      };
      runPad();
      soundTimers.push(setInterval(runPad, 2300));
    }
  }

  const soundSelect = document.getElementById("soundSelect");
  if (soundSelect) {
    soundSelect.addEventListener("change", function (e) {
      playCuteSound(e.target.value);
    });
  }

  function renderItemsIntoCanvas(targetCanvas, itemList, options) {
    const isEditable = Boolean(options && options.editable);
    const onChange = options && options.onChange;
    targetCanvas.innerHTML = "";

    function applyTransform(el, item) {
      const rot = item.rot || 0;
      const scale = item.scale || 1;
      el.style.transform = "rotate(" + rot + "deg) scale(" + scale + ")";
    }

    function notifyChange() {
      if (typeof onChange === "function") onChange();
    }

    itemList.forEach(function (item) {
      item.rot = item.rot || 0;
      item.scale = item.scale || 1;

      const el = document.createElement("div");
      el.className = "board-item" + (item.type === "decoration" ? " decoration" : "");
      el.style.left = (item.x || 20) + "px";
      el.style.top = (item.y || 20) + "px";
      applyTransform(el, item);

      if (item.type === "decoration") {
        const glyph = document.createElement("span");
        glyph.className = "decoration-glyph";
        glyph.textContent = (item.content || "").trim();
        el.appendChild(glyph);
      } else if (item.type === "image") {
        const img = document.createElement("img");
        img.src = item.content;
        img.alt = "Элемент момента";
        el.appendChild(img);
      } else {
        const txt = document.createElement("div");
        txt.textContent = item.content || "";
        el.appendChild(txt);
      }

      if (isEditable) {
        const tools = document.createElement("div");
        tools.className = "item-tools";

        const rotBtn = document.createElement("button");
        rotBtn.type = "button";
        rotBtn.className = "tool-btn";
        rotBtn.textContent = "↻";
        rotBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          item.rot = ((item.rot || 0) + 12) % 360;
          applyTransform(el, item);
          notifyChange();
        });

        const zoomBtn = document.createElement("button");
        zoomBtn.type = "button";
        zoomBtn.className = "tool-btn";
        zoomBtn.textContent = "+";
        zoomBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          item.scale = (item.scale || 1) >= 1.5 ? 1 : Number(((item.scale || 1) + 0.25).toFixed(2));
          applyTransform(el, item);
          notifyChange();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "tool-btn";
        delBtn.textContent = "×";
        delBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          const idx = itemList.indexOf(item);
          if (idx !== -1) {
            itemList.splice(idx, 1);
            notifyChange();
            renderItemsIntoCanvas(targetCanvas, itemList, options);
          }
        });

        tools.append(rotBtn, zoomBtn, delBtn);
        el.appendChild(tools);

        let offsetX = 0;
        let offsetY = 0;
        let dragging = false;

        function startDrag(clientX, clientY) {
          dragging = true;
          const rect = el.getBoundingClientRect();
          offsetX = clientX - rect.left;
          offsetY = clientY - rect.top;
        }

        function moveDrag(clientX, clientY) {
          if (!dragging) return;
          const canvasRect = targetCanvas.getBoundingClientRect();
          let x = clientX - canvasRect.left - offsetX;
          let y = clientY - canvasRect.top - offsetY;

          x = Math.max(0, Math.min(x, targetCanvas.clientWidth - el.offsetWidth));
          y = Math.max(0, Math.min(y, targetCanvas.clientHeight - el.offsetHeight));

          el.style.left = x + "px";
          el.style.top = y + "px";
          item.x = Math.round(x);
          item.y = Math.round(y);
        }

        function endDrag() {
          if (dragging) {
            dragging = false;
            notifyChange();
          }
        }

        el.addEventListener("mousedown", function (e) {
          if (e.target.closest(".tool-btn")) return;
          startDrag(e.clientX, e.clientY);
        });

        document.addEventListener("mousemove", function (e) {
          moveDrag(e.clientX, e.clientY);
        });

        document.addEventListener("mouseup", endDrag);

        el.addEventListener("touchstart", function (e) {
          if (e.target.closest(".tool-btn")) return;
          const t = e.touches[0];
          if (t) startDrag(t.clientX, t.clientY);
        }, { passive: true });

        document.addEventListener("touchmove", function (e) {
          if (!dragging) return;
          const t = e.touches[0];
          if (t) moveDrag(t.clientX, t.clientY);
        }, { passive: true });

        document.addEventListener("touchend", endDrag);
      }

      targetCanvas.appendChild(el);
    });
  }

  // 4. Кнопки и окно просмотра/исправления момента в дневнике
  const togglePlanBtn = document.getElementById("togglePlanBtn");
  const planBox = document.getElementById("planBox");
  if (togglePlanBtn && planBox) {
    togglePlanBtn.addEventListener("click", function () {
      planBox.classList.toggle("open");
    });
  }

  const openChangePinBtn = document.getElementById("openChangePinBtn");
  const changePinBox = document.getElementById("changePinBox");
  if (openChangePinBtn && changePinBox) {
    openChangePinBtn.addEventListener("click", function () {
      changePinBox.classList.toggle("open");
    });
  }

  const momentModal = document.getElementById("momentModal");
  const modalWindow = momentModal ? momentModal.querySelector(".modal-window") : null;
  const modalMomentTitle = document.getElementById("modalMomentTitle");
  const modalMomentMeta = document.getElementById("modalMomentMeta");
  const modalMomentText = document.getElementById("modalMomentText");
  const modalBoardCanvas = document.getElementById("modalBoardCanvas");
  const modalEditBtn = document.getElementById("modalEditBtn");
  const modalCancelEditBtn = document.getElementById("modalCancelEditBtn");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalSaveForm = document.getElementById("modalSaveForm");

  const modalEntryIdInput = document.getElementById("modalEntryIdInput");
  const modalTitleInput = document.getElementById("modalTitleInput");
  const modalWeatherInput = document.getElementById("modalWeatherInput");
  const modalContentTextarea = document.getElementById("modalContentTextarea");
  const modalBoardJsonInput = document.getElementById("modalBoardJsonInput");

  const modalNoteInput = document.getElementById("modalNoteInput");
  const modalAddNoteBtn = document.getElementById("modalAddNoteBtn");
  const modalDecoSelect = document.getElementById("modalDecoSelect");
  const modalAddDecoBtn = document.getElementById("modalAddDecoBtn");
  const modalImgInput = document.getElementById("modalImgInput");
  const modalAddImgBtn = document.getElementById("modalAddImgBtn");

  let activeModalItems = [];
  let initialModalItems = [];
  let initialModalContent = "";
  let isModalEditing = false;

  function syncModalHiddenFields() {
    if (modalBoardJsonInput) {
      modalBoardJsonInput.value = JSON.stringify(activeModalItems);
    }
  }

  function refreshModalCanvas() {
    if (!modalBoardCanvas) return;
    renderItemsIntoCanvas(modalBoardCanvas, activeModalItems, {
      editable: isModalEditing,
      onChange: syncModalHiddenFields,
    });
    syncModalHiddenFields();
  }

  function closeMomentModal() {
    if (!momentModal || !modalWindow) return;
    isModalEditing = false;
    modalWindow.classList.remove("editing");
    momentModal.classList.remove("open");
    momentModal.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".moment-open-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!momentModal || !modalWindow || !modalBoardCanvas) return;

      const id = btn.getAttribute("data-entry-id") || "";
      const title = btn.getAttribute("data-entry-title") || "Момент с доски настроения";
      const createdAt = btn.getAttribute("data-entry-date") || "";
      const weather = btn.getAttribute("data-entry-weather") || "stars";
      const weatherLabel = btn.getAttribute("data-entry-weather-label") || "✨ Звёздочки";
      const content = btn.getAttribute("data-entry-content") || "";
      const rawBoard = btn.getAttribute("data-entry-board") || "[]";

      let parsed = [];
      try {
        const temp = JSON.parse(rawBoard);
        if (Array.isArray(temp)) parsed = temp;
      } catch (err) {
        parsed = [];
      }

      initialModalItems = JSON.parse(JSON.stringify(parsed));
      activeModalItems = JSON.parse(JSON.stringify(parsed));
      initialModalContent = content;
      isModalEditing = false;
      modalWindow.classList.remove("editing");

      if (modalMomentTitle) modalMomentTitle.textContent = title;
      if (modalMomentMeta) modalMomentMeta.textContent = createdAt + " · " + weatherLabel;
      if (modalMomentText) {
        modalMomentText.textContent = content || "Описание момента отсутствует.";
      }
      if (modalEntryIdInput) modalEntryIdInput.value = id;
      if (modalTitleInput) modalTitleInput.value = title;
      if (modalWeatherInput) modalWeatherInput.value = weather;
      if (modalContentTextarea) modalContentTextarea.value = content;

      refreshModalCanvas();
      momentModal.classList.add("open");
      momentModal.setAttribute("aria-hidden", "false");
    });
  });

  if (modalEditBtn && modalWindow) {
    modalEditBtn.addEventListener("click", function () {
      isModalEditing = true;
      modalWindow.classList.add("editing");
      refreshModalCanvas();
    });
  }

  if (modalCancelEditBtn && modalWindow) {
    modalCancelEditBtn.addEventListener("click", function () {
      activeModalItems = JSON.parse(JSON.stringify(initialModalItems));
      if (modalContentTextarea) modalContentTextarea.value = initialModalContent;
      isModalEditing = false;
      modalWindow.classList.remove("editing");
      refreshModalCanvas();
    });
  }

  function addItemToModal(type, content) {
    if (!isModalEditing) return;
    const clean = (content || "").trim();
    if (!clean) return;
    activeModalItems.push({
      id: Date.now() + Math.random(),
      type: type,
      content: clean,
      x: 24 + ((activeModalItems.length * 30) % 240),
      y: 24 + ((activeModalItems.length * 24) % 180),
      rot: 0,
      scale: 1,
    });
    refreshModalCanvas();
  }

  if (modalAddNoteBtn && modalNoteInput) {
    modalAddNoteBtn.addEventListener("click", function () {
      addItemToModal("note", modalNoteInput.value);
      modalNoteInput.value = "";
    });
  }

  if (modalAddDecoBtn && modalDecoSelect) {
    modalAddDecoBtn.addEventListener("click", function () {
      addItemToModal("decoration", modalDecoSelect.value);
    });
  }

  if (modalAddImgBtn && modalImgInput) {
    modalAddImgBtn.addEventListener("click", function () {
      addItemToModal("image", modalImgInput.value);
      modalImgInput.value = "";
    });
  }

  if (modalSaveForm) {
    modalSaveForm.addEventListener("submit", function () {
      syncModalHiddenFields();
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeMomentModal);
  }

  if (momentModal) {
    momentModal.addEventListener("click", function (e) {
      if (e.target === momentModal) {
        closeMomentModal();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && momentModal && momentModal.classList.contains("open")) {
      closeMomentModal();
    }
  });

  // 5. Живая доска настроения на главной
  const canvas = document.getElementById("canvas");
  if (!canvas) return;

  let items = JSON.parse(localStorage.getItem(BOARD_KEY) || "[]");

  function saveItems() {
    localStorage.setItem(BOARD_KEY, JSON.stringify(items));
  }

  function spawnSparkle(x, y) {
    const sp = document.createElement("span");
    sp.className = "sparkle";
    const glyphs = ["✦", "✧", "⋆", "❀", "♡"];
    sp.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    sp.style.left = x + "px";
    sp.style.top = y + "px";
    canvas.appendChild(sp);
    setTimeout(function () {
      sp.remove();
    }, 750);
  }

  canvas.addEventListener("click", function (e) {
    if (e.target !== canvas) return;
    const rect = canvas.getBoundingClientRect();
    spawnSparkle(e.clientX - rect.left, e.clientY - rect.top);
  });

  function renderBoard() {
    renderItemsIntoCanvas(canvas, items, {
      editable: true,
      onChange: saveItems,
    });
  }

  function buildSummaryFromItems(list) {
    const notes = list
      .filter(function (it) { return it.type === "note"; })
      .map(function (it) { return "«" + it.content + "»"; });
    const decorations = list
      .filter(function (it) { return it.type === "decoration"; })
      .map(function (it) { return (it.content || "").trim(); });
    const imagesCount = list.filter(function (it) { return it.type === "image"; }).length;

    const parts = [];
    if (decorations.length) parts.push("Украшения на доске: " + decorations.join(" "));
    if (notes.length) parts.push("Мысли и цитаты: " + notes.join(", "));
    if (imagesCount > 0) parts.push("Картинок на холсте: " + imagesCount);
    if (!parts.length) parts.push("Момент с доски настроения.");
    return parts.join("\n");
  }

  function addItem(type, content) {
    const clean = (content || "").trim();
    if (!clean) return;
    items.push({
      id: Date.now() + Math.random(),
      type: type,
      content: clean,
      x: 28 + ((items.length * 32) % 260),
      y: 28 + ((items.length * 26) % 200),
      rot: 0,
      scale: 1,
    });
    saveItems();
    renderBoard();
  }

  const noteInput = document.getElementById("noteInput");
  const addNoteBtn = document.getElementById("addNoteBtn");
  const decorationSelect = document.getElementById("decorationSelect");
  const addDecorationBtn = document.getElementById("addDecorationBtn");
  const addRandomDecoBtn = document.getElementById("addRandomDecoBtn");
  const imgUrlInput = document.getElementById("imgUrlInput");
  const addImgBtn = document.getElementById("addImgBtn");
  const clearBoardBtn = document.getElementById("clearBoardBtn");
  const boardWeatherSelect = document.getElementById("boardWeatherSelect");
  const sendToDiaryBtn = document.getElementById("sendToDiaryBtn");

  if (addNoteBtn) {
    addNoteBtn.addEventListener("click", function () {
      addItem("note", noteInput.value);
      noteInput.value = "";
    });
  }

  if (addDecorationBtn && decorationSelect) {
    addDecorationBtn.addEventListener("click", function () {
      addItem("decoration", decorationSelect.value);
    });
  }

  if (addRandomDecoBtn && decorationSelect) {
    addRandomDecoBtn.addEventListener("click", function () {
      const options = Array.from(decorationSelect.options);
      if (!options.length) return;
      const pick = options[Math.floor(Math.random() * options.length)];
      addItem("decoration", pick.value);
    });
  }

  if (addImgBtn) {
    addImgBtn.addEventListener("click", function () {
      addItem("image", imgUrlInput.value);
      imgUrlInput.value = "";
    });
  }

  if (clearBoardBtn) {
    clearBoardBtn.addEventListener("click", function () {
      items = [];
      saveItems();
      renderBoard();
    });
  }

  if (sendToDiaryBtn) {
    sendToDiaryBtn.addEventListener("click", async function () {
      const payload = {
        title: "Момент с доски настроения",
        weather: boardWeatherSelect ? boardWeatherSelect.value : "stars",
        content: buildSummaryFromItems(items),
        board_items: items,
      };

      sendToDiaryBtn.disabled = true;
      const prevText = sendToDiaryBtn.textContent;
      sendToDiaryBtn.textContent = "Сохраняем...";

      try {
        const res = await fetch("/api/send_to_diary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data && data.ok) {
          items = [];
          saveItems();
          renderBoard();
          window.location.href = data.redirect_url || "/diary";
          return;
        }
      } catch (err) {
        alert("Не удалось отправить в дневник. Проверь, запущен ли сервер.");
      }

      sendToDiaryBtn.disabled = false;
      sendToDiaryBtn.textContent = prevText;
    });
  }

  renderBoard();
})();
