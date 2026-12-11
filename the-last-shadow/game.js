(() => {
  "use strict";

  const canvas = document.querySelector("#room");
  const context = canvas.getContext("2d");
  const stage = canvas.closest(".stage");
  const companion = window.roomCompanion;
  const replay = document.querySelector("#replay");
  const status = document.querySelector("#status");
  const activeCharacter = document.querySelector("#active-character");
  const lanternRange = document.querySelector("#lantern-range");
  const win = document.querySelector("#win");
  const taleMenu = document.querySelector("#tale");
  const nextTale = document.querySelector("#next-tale");
  const tales = [
    {name:"The Moth", color:"#ebbd87", opening:"A moth stirs in the dust above the lantern.", ending:"The moth unfolds its wings. For a moment the dark room is full of tiny suns.", par:2},
    {name:"The Fox", color:"#f4a480", target:605, opening:"A fox sleeps in the plaster. Its pawprint hangs over the gap.", ending:"The fox shakes the dust from its coat and trots into the painted woods.", par:4},
    {name:"The Heron", color:"#99dfd5", target:569, opening:"A heron stands in the moonlight with its beak tucked under one wing.", ending:"The heron lifts its head. Beyond the window, another bird answers.", par:4}
  ];
  const saveKey = "the-last-shadow.best-swaps.v1";
  let best = [];
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (Array.isArray(saved)) best = saved.slice(0,tales.length).map(n => Number.isInteger(n) && n > 0 ? n : null);
  } catch { /* Play also works when browser storage is unavailable. */ }
  let taleIndex = 0;
  let currentTale = tales[0];
  const swap = document.querySelector("#swap");
  const interact = document.querySelector("#interact");
  const walkButtons = [...document.querySelectorAll("[data-walk]")];

  const geometry = Object.freeze({
    width: 1120,
    height: 504,
    nearEdge: 470,
    farEdge: 676,
    floorY: 402,
    shadowY: 325,
    lanternY: 378,
    lanternRailY: 403,
    lanternMin: 96,
    lanternMax: 302,
    lanternStart: 130,
    chairX: 360,
    shadowStart: 352,
    shadowEndMin: 515,
    shadowEndMax: 748,
    switchX: 806,
    switchReach: 34,
    doorX: 1010,
    leftLimit: 52,
    rightLimit: 1062,
  });

  const walkSpeed = { girl: 155, nizhal: 176 };
  const lanternSpeed = 140;
  const openingTime = 3.4;
  const loweringTime = 0.9;
  const celebrationTime = 1.35;
  const movementKeys = ["arrowleft", "a", "arrowright", "d"];
  const lanternKeys = ["j", "l"];
  const gameKeys = new Set([...movementKeys, ...lanternKeys, "q", "e"]);
  const heldKeys = new Set();
  const nativeControls = "button, input, select, textarea, a[href], [contenteditable]";
  let state;
  let drag;
  let walkPointer;
  let lastFrame = performance.now();

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function shadowEndAt(lanternX) {
    const fraction = (lanternX - geometry.lanternMin) /
      (geometry.lanternMax - geometry.lanternMin);
    return geometry.shadowEndMin + fraction * (geometry.shadowEndMax - geometry.shadowEndMin);
  }

  function makeCharacter(x) {
    return { x, direction: 1, gait: 0, moving: false };
  }

  function reset() {
    companion.reset();
    endDrag();
    stopPointerWalk();
    heldKeys.clear();
    const lanternX = geometry.lanternStart;
    const shadowEnd = shadowEndAt(lanternX);
    stage.style.setProperty("--lantern-x", `${100 * lanternX / geometry.width}%`);
    state = {
      tale: currentTale,
      taleIndex,
      swaps: 0,
      sealLit: false,
      girl: makeCharacter(229),
      nizhal: makeCharacter(303),
      active: "girl",
      lanternX,
      shadowEnd,
      shadowConnected: shadowEnd >= geometry.farEdge,
      plank: "raised",
      plankProgress: 0,
      plankElapsed: 0,
      openingProgress: 0,
      celebration: 0,
      dragging: false,
      won: false,
      elapsed: 0,
      hint: null,
      started: false,
    };
    lastFrame = performance.now();
    for (const [i, option] of Array.from(taleMenu.options).entries()) {
      option.textContent = tales[i].name + (best[i] ? " ✓" : "");
    }
    updateJournal();
  }

  function showHint(message, seconds) {
    state.hint = { message, until: state.elapsed + seconds };
  }

  function positionLantern(x) {
    if (state.active !== "girl" || state.won) return;
    const nextX = clamp(x, geometry.lanternMin, geometry.lanternMax);
    if (nextX === state.lanternX) return;
    state.started = true;

    // The renderer and the crossing rule both read this one projected endpoint.
    state.lanternX = nextX;
    stage.style.setProperty("--lantern-x", `${100 * nextX / geometry.width}%`);
    state.shadowEnd = shadowEndAt(nextX);
    const wasConnected = state.shadowConnected;
    state.shadowConnected = state.shadowEnd >= geometry.farEdge;

    if (state.nizhal.x > geometry.nearEdge && state.nizhal.x < geometry.farEdge) {
      state.nizhal.x = geometry.nearEdge;
      state.nizhal.moving = false;
      companion.react("sad", "My path slipped away. I’m back by the chair.");
      showHint("Nizhal slipped back to the near ledge.", 2.8);
    } else if (state.shadowConnected && !wasConnected) {
      companion.react("happy", "Look! The chair’s shadow reaches the other side.");
      if (state.hint?.message === "Try moving the lantern.") state.hint = null;
    }
  }

  function nearSwitch() {
    return Math.abs(state.nizhal.x - geometry.switchX) <= geometry.switchReach;
  }

  function updateJournal() {
    document.querySelector("#star-map").textContent = tales.map((_, i) => best[i] ? "◆" : "◇").join(" ");
    document.querySelector("#tale-count").textContent = best.filter(Boolean).length + " of 3 tales awakened";
    document.querySelector("#duet-count").textContent = `Swaps ${state.swaps} · Goal ${state.tale.par}`;
  }

  function aligned() {
    return Math.abs(state.shadowEnd - state.tale.target) <= 16;
  }

  function canWakeFox() {
    return taleIndex === 1 && !state.sealLit && aligned() && Math.abs(state.nizhal.x - state.tale.target) <= 23;
  }

  function switchReady() {
    if (taleIndex === 1) return state.sealLit;
    if (taleIndex === 2) return aligned();
    return true;
  }

  function useSwitch() {
    if (state.active !== "nizhal" || state.plank !== "raised") return;
    if (canWakeFox()) {
      state.sealLit = true;
      showHint("The fox opens its eyes. Press Q and stretch the shadow the rest of the way.", 4);
    } else if (nearSwitch() && switchReady()) {
      state.plank = "lowering";
      state.hint = null;
    }
  }

  function moveActive(direction, seconds) {
    const character = state[state.active];
    const previousX = character.x;
    const isGirl = state.active === "girl";
    const canCross = isGirl ? state.plank === "lowered" : state.shadowConnected;
    let left = geometry.leftLimit;
    let right = geometry.rightLimit;
    if (!canCross) {
      if (previousX < geometry.farEdge) {
        right = isGirl ? geometry.nearEdge : state.shadowEnd;
      } else {
        left = geometry.farEdge;
      }
    }

    character.direction = direction;
    character.x = clamp(previousX + direction * walkSpeed[state.active] * seconds, left, right);
    character.moving = character.x !== previousX;
    character.gait += Math.abs(character.x - previousX) * 0.068;

    if (isGirl && state.plank === "lowered" && character.x >= geometry.doorX) {
      character.x = geometry.doorX;
      character.moving = false;
      state.won = true;
      companion.celebrate();
      best[taleIndex] = Math.min(best[taleIndex] ?? Infinity, state.swaps);
      try { localStorage.setItem(saveKey, JSON.stringify(best)); } catch { /* Keep the session record. */ }
      document.querySelector("#ending").textContent = state.tale.ending;
      document.querySelector("#record").textContent = `${state.swaps} swaps · Best ${best[taleIndex]} · ${state.swaps === state.tale.par ? "Perfect duet" : "Duet goal: " + state.tale.par + " swaps"}`;
      nextTale.textContent = "Play " + tales[(taleIndex + 1) % tales.length].name + " →";
      document.querySelector("#new-mark").hidden = !state.tale.target;
      taleMenu.selectedOptions[0].textContent = state.tale.name + " ✓";
      updateJournal();
      heldKeys.clear();
      endDrag();
    }
  }

  function swapCharacters() {
    if (state.won) return;
    endDrag();
    stopPointerWalk();
    heldKeys.clear();
    state.hint = null;
    state.started = true;
    state.swaps += 1;
    updateJournal();
    state[state.active].moving = false;
    state.active = state.active === "girl" ? "nizhal" : "girl";
    canvas.focus({ preventScroll: true });
  }

  function walkAxis() {
    if (walkPointer) return walkPointer.direction;
    const left = heldKeys.has("arrowleft") || heldKeys.has("a");
    const right = heldKeys.has("arrowright") || heldKeys.has("d");
    return Number(right) - Number(left);
  }

  function lanternAxis() {
    return Number(heldKeys.has("l")) - Number(heldKeys.has("j"));
  }

  function update(seconds) {
    state.elapsed += seconds;
    state.openingProgress = Math.min(1, state.elapsed / openingTime);
    state.celebration = Math.max(0, state.celebration - seconds / celebrationTime);
    if (state.plank === "lowering") {
      state.plankElapsed += seconds;
      const fraction = Math.min(1, state.plankElapsed / loweringTime);
      state.plankProgress = fraction * fraction * (3 - 2 * fraction);
      if (fraction === 1) {
        state.plank = "lowered";
        companion.react("happy", "The plank is down! Your turn to cross.");
        state.celebration = 1;
      }
    }
    if (state.won) return;

    const lanternDirection = lanternAxis();
    if (lanternDirection) positionLantern(state.lanternX + lanternDirection * lanternSpeed * seconds);
    const direction = walkAxis();
    if (direction) {
      moveActive(direction, seconds);
    } else {
      state[state.active].moving = false;
    }
  }

  function currentStatus() {
    if (state.won) return "You and Nizhal made it across.";
    if (state.hint && state.elapsed < state.hint.until) return state.hint.message;
    if (state.plank === "lowering") return "The plank is lowering.";
    if (state.plank === "lowered") {
      return state.active === "girl" ? "Follow the plank to the door." : "Press Q to send the girl across.";
    }
    if (!state.started && state.openingProgress < 1) return state.tale.opening;
    const across = state.nizhal.x >= geometry.farEdge;
    if (taleIndex === 1 && !state.sealLit) {
      if (across) {
        if (!state.shadowConnected) return state.active === "girl" ? "Extend the shadow all the way so Nizhal can come back." : "Swap to the girl and extend the shadow so Nizhal can return.";
        return state.active === "girl" ? "Swap to Nizhal and bring her back to the left ledge for the pawprint." : "Walk left across the shadow and return to the chair to wake the fox.";
      }
      if (state.active === "girl") return aligned() ? "The pawprint glows. Swap to Nizhal and walk to it." : "Slide the lantern until the shadow tip touches the amber pawprint.";
      if (canWakeFox()) return "Press E or choose Wake fox while standing at the glowing pawprint.";
      return aligned() ? "Walk to the amber pawprint on the shadow." : "Swap to the girl and line the shadow tip up with the pawprint.";
    }
    if (taleIndex === 2 && across) {
      if (!aligned()) return state.active === "girl" ? "Draw the lantern back until the shadow tip touches the feather." : "Stay on this ledge. Swap to the girl and draw the shadow back to the feather.";
      if (state.active === "girl") return "The feather glows. Swap to Nizhal and use the far switch.";
    }
    if (state.active === "girl") {
      if (across) return "Nizhal is across. Press Q, then use the wall switch as Nizhal.";
      if (state.shadowConnected) return "The shadow reaches. Press Q to send Nizhal.";
      return "Try moving the lantern. Drag it right or hold L to stretch the chair’s shadow.";
    }
    if (nearSwitch()) return "Press E or choose Use switch to lower the plank.";
    if (across || state.shadowConnected) {
      const direction = state.nizhal.x < geometry.switchX ? "right" : "left";
      return `Walk ${direction} to the purple switch on the wall.`;
    }
    return "The shadow stops short. Press Q for the girl, then slide the lantern right.";
  }

  function render() {
    state.tipAligned = aligned();
    state.switchPowered = switchReady();
    window.drawLastShadow(context, geometry, state);
    const foxTask = taleIndex === 1 && !state.sealLit;
    const action = foxTask ? "Wake fox" : "Use switch";
    if (interact.textContent !== action) interact.textContent = action;
    interact.disabled = state.won || state.active !== "nizhal" || state.plank !== "raised" || !(canWakeFox() || (nearSwitch() && switchReady()));
    swap.disabled = state.won;
    for (const button of walkButtons) button.disabled = state.won;

    const message = currentStatus();
    if (status && status.textContent !== message) status.textContent = message;
    const activeName = state.active === "girl" ? "Girl" : "Nizhal";
    if (activeCharacter && activeCharacter.textContent !== activeName) activeCharacter.textContent = activeName;
    if (win && win.hidden !== !state.won) win.hidden = !state.won;
    if (lanternRange) {
      lanternRange.disabled = state.active !== "girl" || state.won;
      const roundedX = String(Math.round(state.lanternX));
      if (lanternRange.value !== roundedX) lanternRange.value = roundedX;
      const rangeFraction = (state.lanternX - geometry.lanternMin) /
        (geometry.lanternMax - geometry.lanternMin);
      const reach = state.shadowConnected ? "Shadow reaches the far ledge" : "Shadow stops short";
      const rangeDescription = `${Math.round(100 * rangeFraction)}% along the track. ${reach}.`;
      if (lanternRange.getAttribute("aria-valuetext") !== rangeDescription) {
        lanternRange.setAttribute("aria-valuetext", rangeDescription);
      }
    }

    // These attributes also expose the current room state for local browser checks.
    const readout = {
      tale: String(taleIndex),
      shadowMark: state.tale.target ? String(state.tale.target) : "",
      sealLit: String(state.sealLit),
      active: state.active,
      plank: state.plank,
      won: String(state.won),
      lantern: state.lanternX.toFixed(2),
      shadowEnd: state.shadowEnd.toFixed(2),
      shadowConnected: String(state.shadowConnected),
      girlX: state.girl.x.toFixed(2),
      nizhalX: state.nizhal.x.toFixed(2),
    };
    for (const [property, value] of Object.entries(readout)) {
      if (canvas.dataset[property] !== value) canvas.dataset[property] = value;
    }
  }

  function frame(now) {
    const seconds = clamp((now - lastFrame) / 1000, 0, 0.05);
    lastFrame = now;
    update(seconds);
    render();
    requestAnimationFrame(frame);
  }

  function canUseKeys(event, key) {
    if (document.querySelector("dialog[open]")) return false;
    if (!gameKeys.has(key) || event.altKey || event.ctrlKey || event.metaKey || state.won) return false;
    if (event.target === lanternRange) return key !== "arrowleft" && key !== "arrowright";
    if (event.target instanceof Element && event.target.closest("#replay, #controls button, .companion-choices button, #target")) return true;
    return !(event.target instanceof Element && event.target.closest(nativeControls));
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (!canUseKeys(event, key)) return;
    event.preventDefault();
    if (event.repeat || heldKeys.has(key)) return;
    state.started = true;

    if (key === "q") {
      swapCharacters();
    } else if (key === "e") {
      useSwitch();
    } else {
      heldKeys.add(key);
      // A quick tap can finish before the next animation frame.
      if (movementKeys.includes(key)) {
        const direction = walkAxis();
        if (direction) moveActive(direction, 1 / 60);
      } else {
        positionLantern(state.lanternX + lanternAxis() * 7);
      }
    }
  });

  window.addEventListener("keyup", (event) => {
    heldKeys.delete(event.key.toLowerCase());
  });
  window.addEventListener("blur", () => {
    heldKeys.clear();
    stopPointerWalk();
    endDrag();
  });
  document.addEventListener("focusin", (event) => {
    if (event.target instanceof Element && event.target.closest(nativeControls)) heldKeys.clear();
  });

  function pointerInRoom(event) {
    const bounds = canvas.getBoundingClientRect();
    const scale = geometry.width / bounds.width;
    return {
      x: (event.clientX - bounds.left) * scale,
      y: (event.clientY - bounds.top) * geometry.height / bounds.height,
      scale,
    };
  }

  function lanternPart(point) {
    const railDistance = Math.abs(point.y - geometry.lanternRailY);
    const onRail = point.x >= geometry.lanternMin - 6 && point.x <= geometry.lanternMax + 6;
    if (onRail && railDistance <= 5) return "rail";
    // Keep the lamp easy to pick up even when the whole room is scaled down.
    const radius = Math.max(28, 22 * point.scale);
    if (Math.abs(point.x - state.lanternX) <= radius &&
        Math.abs(point.y - geometry.lanternY) <= Math.max(32, radius)) return "lamp";
    if (onRail && railDistance <= Math.max(10, 12 * point.scale)) return "rail";
    return null;
  }

  function endDrag() {
    if (!drag) return;
    const pointerId = drag.pointerId;
    drag = null;
    state.dragging = false;
    canvas.style.cursor = "";
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag || state.won) return;
    const point = pointerInRoom(event);
    const part = lanternPart(point);
    if (!part) return;
    if (state.active !== "girl") {
      showHint("Only the girl can move the lantern. Press Q or choose Swap character.", 3);
      return;
    }

    canvas.focus({ preventScroll: true });
    drag = { pointerId: event.pointerId, offsetX: part === "lamp" ? point.x - state.lanternX : 0 };
    state.dragging = true;
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture(event.pointerId);
    positionLantern(point.x - drag.offsetX);
    event.preventDefault();
  });

  canvas.addEventListener("pointermove", (event) => {
    const point = pointerInRoom(event);
    if (drag?.pointerId === event.pointerId) {
      positionLantern(point.x - drag.offsetX);
    } else if (!drag) {
      canvas.style.cursor = !state.won && state.active === "girl" && lanternPart(point) ? "grab" : "";
    }
  });

  canvas.addEventListener("pointerup", event => {
    if (drag?.pointerId !== event.pointerId) return;
    positionLantern(pointerInRoom(event).x - drag.offsetX);
    endDrag();
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, (event) => {
      if (drag?.pointerId === event.pointerId) endDrag();
    });
  }
  canvas.addEventListener("pointerleave", () => {
    if (!drag) canvas.style.cursor = "";
  });

  if (lanternRange) {
    lanternRange.min = String(geometry.lanternMin);
    lanternRange.max = String(geometry.lanternMax);
    lanternRange.step = "1";
    lanternRange.addEventListener("input", () => positionLantern(lanternRange.valueAsNumber));
    lanternRange.addEventListener("pointerup", () => canvas.focus({ preventScroll: true }));
  }
  function stopPointerWalk() {
    if (!walkPointer) return;
    const {button, id} = walkPointer;
    walkPointer = null;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }
  for (const button of walkButtons) {
    const direction = Number(button.dataset.walk);
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0 || walkPointer || state.won) return;
      event.preventDefault();
      state.started = true;
      walkPointer = {button, id: event.pointerId, direction};
      button.setPointerCapture(event.pointerId);
      moveActive(direction, 1 / 60);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, event => {
        if (walkPointer?.id === event.pointerId) stopPointerWalk();
      });
    }
    button.addEventListener("click", event => {
      if (!event.detail && !state.won) {
        state.started = true;
        moveActive(direction, .12);
      }
    });
  }
  swap.addEventListener("click", swapCharacters);
  interact.addEventListener("click", () => {
    useSwitch();
    canvas.focus({ preventScroll: true });
  });
  replay.addEventListener("click", () => {
    reset();
    canvas.focus({ preventScroll: true });
  });
  function startTale(index, varyMark = false) {
    taleIndex = index;
    currentTale = tales[index];
    if (varyMark && currentTale.target) {
      const positions = [545, 570, 595, 620, 645].filter(x => Math.abs(x - state.tale.target) >= 22);
      const target = positions[Math.floor(Math.random() * positions.length)];
      currentTale = {...currentTale, target};
    }
    taleMenu.value = String(index);
    reset();
    render();
    canvas.focus({ preventScroll: true });
  }
  taleMenu.addEventListener("change", () => startTale(Number(taleMenu.value)));
  document.querySelector("#new-mark").addEventListener("click", () => startTale(taleIndex, true));
  nextTale.addEventListener("click", () => startTale((taleIndex + 1) % tales.length));

  reset();
  render();
  requestAnimationFrame(frame);
})();
