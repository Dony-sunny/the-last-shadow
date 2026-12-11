(() => {
  "use strict";
  const pages = [
    ["Power cut", "My shadow waved first", "Both my hands were on the lantern. On the wall, my shadow lifted one of hers. Then my phone lit up.", "Lift the phone", "surprised"],
    ["Morning · Lab reminder", "Don’t forget the notebook", "I tried to swipe the reminder away. Nizhal caught one corner and dug her boots in. My lab notebook was still on the table.", "Pack my notebook", "angry"],
    ["At the bus stop", "A hat made of paper", "The notebook was in my bag. Nizhal folded the reminder twice, put it on her head, and rode the last digit of the clock all the way to class.", "Open my presentation notes", "happy"],
    ["Outside the classroom", "Two breaths together", "It was the sixth time I’d opened my notes. Nizhal took off her hat and raised her lantern. I could follow her light.", "Breathe with Nizhal", "sad"],
    ["My turn", "My name was called", "Two breaths later I tapped the glass. She covered the light with her coat. I put my phone away and began.", "Give my presentation", "happy"],
    ["Evening · To do", "One thing left to tick", "My presentation was over. Nizhal was waiting beside its little empty box.", "✓ Check off presentation", "surprised"],
    ["At home", "My sister leaned closer", "Nizhal bowed, tripped on the tick, and landed on her bottom. My sister heard me laugh. I tipped the screen toward her.", "Wave first", "surprised"],
    ["End of the day", "This time, I waved first.", "Nizhal straightened her paper hat and waved back.", "Play the day again", "happy"]
  ];
  const book = document.createElement("dialog");
  book.className = "day-book";
  book.setAttribute("aria-labelledby", "day-title");
  book.innerHTML = `<header><span class="day-time"></span><button type="button" autofocus>Close</button></header>
    <div class="day-portrait" role="img"></div>
    <div aria-live="polite" aria-atomic="true"><h2 id="day-title"></h2><p></p></div>
    <button class="day-next" type="button"></button>`;
  document.body.append(book);
  const art = book.querySelector(".day-portrait");
  const next = book.querySelector(".day-next");
  const text = book.querySelector("p");
  let page = 0;
  let timer;
  function render() {
    const [time, title, story, button, face] = pages[page];
    book.querySelector(".day-time").textContent = time;
    book.querySelector("h2").textContent = title;
    text.textContent = story;
    art.dataset.face = face;
    art.setAttribute("aria-label", "Nizhal looks " + face);
    delete art.dataset.glow;
    next.disabled = false;
    next.textContent = button;
  }
  function breathe(phase) {
    if (phase === 4) {
      page++;
      render();
      next.focus();
      return;
    }
    const inhale = phase % 2 === 0;
    next.disabled = true;
    text.textContent = (phase < 2 ? "First breath. " : "Second breath. ") +
      (inhale ? "Breathe in as she lifts the light." : "Breathe out as she lowers it.");
    art.dataset.glow = inhale ? "in" : "out";
    timer = setTimeout(() => breathe(phase + 1), 2500);
  }
  next.addEventListener("click", () => {
    if (page === 3) breathe(0);
    else {
      page = (page + 1) % pages.length;
      render();
      const moment = {1:"reminder", 3:"notes", 6:"checkmark", 7:"wave"}[page];
      if (moment) window.dispatchEvent(new CustomEvent("pet-care", {detail:moment}));
    }
  });
  book.querySelector("header button").addEventListener("click", () => book.close());
  book.addEventListener("close", () => clearTimeout(timer));
  document.querySelector(".day-open").addEventListener("click", () => {
    render();
    book.showModal();
  });
})();
