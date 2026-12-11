(() => {
  "use strict";
  const panel = document.querySelector(".household");
  if (!document.querySelector('meta[name="household-service"]')) {
    panel.insertAdjacentHTML("beforeend", "<p>For two devices, run <code>serve_pet.py</code> on your computer and open its private-network address on both. The project README has the launch steps.</p>");
    return;
  }
  panel.insertAdjacentHTML("beforeend", `<p>Open this address on both devices using the same Wi-Fi. Enter the code shown by the computer running Nizhal.</p>
    <form><label>Household code <input required type="password" autocomplete="off" spellcheck="false"></label>
    <button type="submit">Join household</button></form>
    <p class="sync-status" role="status"></p><p class="shared-state"></p>`);
  const form = panel.querySelector("form");
  const status = panel.querySelector(".sync-status");
  const record = panel.querySelector(".shared-state");
  const key = "nizhal.household.v1";
  let member, busy = false, seen = -1;
  try { member = JSON.parse(localStorage.getItem(key)); } catch { /* Solo play is available. */ }
  const actionNames = {play:"Caught paper stars", comfort:"Shared the lantern light", break:"Took a breathing break",
    reminder:"Caught the lab reminder", notes:"Opened the presentation notes", checkmark:"Tripped on the tick mark", wave:"Waved across the glass"};
  function apply(state) {
    if (state.petId !== member.petId || state.version <= seen) return;
    seen = state.version;
    record.textContent = `Nizhal feels ${state.mood}. ${actionNames[state.lastAction] || "Waiting for her first visit"}. Version ${seen}.`;
    window.dispatchEvent(new CustomEvent("household-pet", {detail:{...state, caption:actionNames[state.lastAction]}}));
  }
  async function request(code, action) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const reply = await fetch(action ? "/api/pet/actions" : "/api/pet", {
        method:action ? "POST" : "GET", cache:"no-store", signal:controller.signal,
        headers:{Authorization:"Bearer " + code, "Content-Type":"application/json"},
        body:action ? JSON.stringify(action) : undefined
      });
      if (!reply.ok) throw new Error(String(reply.status));
      return await reply.json();
    } finally { clearTimeout(timeout); }
  }
  function pending() {
    const prefix = key + "." + member.petId + ".";
    return Object.keys(localStorage).filter(entry => entry.startsWith(prefix)).sort();
  }
  async function sync() {
    if (!member || busy) return;
    busy = true;
    try {
      for (const entry of pending()) {
        const action = JSON.parse(localStorage.getItem(entry));
        if (!action) continue; // Another tab may have delivered it.
        apply(await request(member.code, action));
        localStorage.removeItem(entry);
      }
      const state = await request(member.code);
      if (state.petId !== member.petId) throw new Error("401");
      apply(state);
      status.textContent = "Connected to your household.";
      form.hidden = true;
    } catch (error) {
      if (error.message === "401") {
        status.textContent = "Enter the current household code to reconnect.";
        form.hidden = false;
      } else {
        status.textContent = "Waiting for the household. Saved care actions will retry automatically.";
      }
    } finally { busy = false; }
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    const input = form.querySelector("input");
    const code = input.value.trim();
    try {
      const state = await request(code);
      const joined = {code, petId:state.petId};
      localStorage.setItem(key, JSON.stringify(joined));
      member = joined;
      seen = -1;
      apply(state);
      input.value = "";
      form.hidden = true;
    } catch (error) {
      status.textContent = error.message === "401" ? "That code didn’t match. Check the host computer." : "Couldn’t join. Check Wi-Fi and allow browser storage.";
      return;
    } finally { busy = false; }
    sync();
  });
  window.addEventListener("pet-care", event => {
    if (!member) return;
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const id = Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("");
    try {
      const entry = key + "." + member.petId + "." + Date.now() + "." + id;
      localStorage.setItem(entry, JSON.stringify({id, kind:event.detail}));
    } catch {
      status.textContent = "Browser storage is full or unavailable. This action stayed on this device.";
      return;
    }
    sync();
  });
  window.addEventListener("online", sync);
  window.addEventListener("pageshow", sync);
  setInterval(sync, 2000);
  if (member) {
    form.hidden = true;
    sync();
  }
})();
