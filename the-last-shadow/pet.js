(() => {
  "use strict";
  const phone = document.querySelector("#phone");
  const petArt = document.querySelector("#pet-art");
  const moodLabel = document.querySelector("#mood");
  const response = document.querySelector("#response");
  const target = document.querySelector("#target");
  const buttons = [...document.querySelectorAll("[data-action]")];
  const inRoom = !!document.querySelector("#room");
  const saveKey = "nizhal.phone-pet.last-moment.v1";
  const memories = {
    play: "Nizhal kept one of your paper stars. She holds it up to the glass.",
    comfort: "Nizhal remembers your hand by her lantern. She gives you a little wave.",
    break: "Nizhal sits beside the clock again. There’s room for another quiet moment."
  };
  const stars = inRoom ? [[24, 42], [49, 24], [84, 51]] : [[27, 37], [68, 22], [32, 74]];
  let activity = null;
  let caught = 0;
  let breathTimer;

  function show(mood, message) {
    phone.dataset.mood = mood;
    petArt.setAttribute("aria-label", "Nizhal looks " + mood + " and holds her lantern.");
    moodLabel.textContent = mood[0].toUpperCase() + mood.slice(1);
    response.textContent = message;
  }

  function select(action) {
    clearTimeout(breathTimer);
    delete phone.dataset.breath;
    target.hidden = true;
    activity = action;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.action === action));
      if (button.dataset.action === "break") {
        button.querySelector("strong").textContent = action === "break" ? "End break" : "Take a break";
      }
    }
  }

  function finish(message) {
    const completed = activity;
    const restoreFocus = document.activeElement === target;
    select(null);
    show("happy", message);
    try { localStorage.setItem(saveKey, completed); } catch { /* Session-only play. */ }
    window.dispatchEvent(new CustomEvent("pet-care", {detail: completed}));
    if (restoreFocus) buttons.find(button => button.dataset.action === completed).focus();
  }

  function placeTarget(symbol, label, x, y) {
    target.textContent = symbol;
    target.setAttribute("aria-label", label);
    target.style.setProperty("--x", x === null ? "var(--lantern-x)" : x + "%");
    target.style.setProperty("--y", y + "%");
    target.hidden = false;
    target.focus({preventScroll:!inRoom});
  }

  function breathe(phase) {
    if (phase === 4) {
      finish("Two quiet breaths. Nizhal lowers her lantern and gives you a wave.");
      return;
    }
    const inhale = phase % 2 === 0;
    phone.dataset.breath = inhale ? "in" : "out";
    show("happy", inhale ? "Breathe in as her lantern brightens." : "Breathe out as its light grows small.");
    breathTimer = setTimeout(() => breathe(phase + 1), 3000);
  }

  function begin(action) {
    if (action === "break" && activity === "break") {
      finish("Nizhal tucks the light away. She’s ready when you are.");
      return;
    }
    select(action);
    if (action === "play") {
      caught = 0;
      show("surprised", inRoom ? "My paper stars blew across the room! Catch the one by the window." : "Three paper stars escaped her hat! Tap the first star to catch it.");
      placeTarget("✦", "Catch paper star 1 of 3", ...stars[caught]);
    } else if (action === "comfort") {
      show("sad", inRoom ? "It’s dark on my side. Tap the spark on your lantern and send me a little light." : "Her lantern has gone dark. Tap the little light to help her relight it.");
      placeTarget("☀", "Relight Nizhal’s lantern", inRoom ? null : 74, inRoom ? 75 : 68);
    } else {
      breathe(0);
    }
  }

  target.addEventListener("click", () => {
    if (activity === "comfort") {
      finish(inRoom ? "There it is! I can see your light all the way over here." : "The wick catches. Nizhal cups the light in both hands and smiles at you.");
    } else if (activity === "play") {
      caught++;
      if (caught === stars.length) {
        finish("All three stars! She folds one into her paper hat and bows so low it falls off.");
        return;
      }
      const clues = inRoom
        ? ["That second star is stuck on the wall! Can you loosen it?", "One more! I saw it drift toward the door."]
        : ["One caught. The second is snagged on her coat! Tap it to untangle it.", "Two caught. The last one is hiding by her boots."];
      show(caught === 1 ? "angry" : "surprised", clues[caught - 1]);
      placeTarget("✦", "Catch paper star " + (caught + 1) + " of 3", ...stars[caught]);
    }
  });

  for (const button of buttons) button.addEventListener("click", () => begin(button.dataset.action));
  window.addEventListener("household-pet", event => {
    const {mood, lastAction, caption} = event.detail;
    if (!activity && !buttons[0].disabled && caption) {
      show(mood, memories[lastAction] || caption + ".");
    }
  });
  window.addEventListener("pagehide", () => {
    if (activity) {
      select(null);
      show("surprised", "Nizhal peeks around the edge of the clock. What shall we do?");
    }
  });
  function greet() {
    select(null);
    if (inRoom) show("surprised", "I can see you from this side of the wall!");
    try {
      const last = localStorage.getItem(saveKey);
      if (Object.hasOwn(memories, last)) show("happy", memories[last]);
    } catch { /* The greeting also works offline without storage. */ }
  }
  if (inRoom) {
    window.roomCompanion = {
      reset() {
        for (const button of buttons) button.disabled = false;
        greet();
      },
      react(mood, message) {
        if (!activity) show(mood, message);
      },
      celebrate() {
        select(null);
        for (const button of buttons) button.disabled = true;
        show("happy", "We made it! Did you see our two shadows meet at the door?");
      }
    };
  } else {
    greet();
  }
})();
