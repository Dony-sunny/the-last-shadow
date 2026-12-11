# The Last Shadow

## TASK 1 — TELL A STORY

The power went out, and the room went dark. I lit my lantern, and my shadow waved before I moved my hand. I called her Nizhal.

There was a gap in the floor between us and the door. I could see a raised plank on the other side and a switch on the wall beside it. I walked to the edge with **Left and Right** or **A and D**. The chair cast a shadow across the wall, but it stopped short. I dragged my lantern sideways, or slid it with **J and L**, until the shadow reached the far side.

I pressed **Q** to take over as Nizhal and used the same movement keys to cross along the chair’s shadow. Beside the switch’s shadow, I pressed **E**. The wooden plank swung down over the gap. I pressed **Q** again to return to the girl, walked across the plank, and reached the door. I gave Nizhal a way across the wall. She gave me a way across the floor.

## TASK 2 — MAKE A PROTOTYPE

[Open the playable one-room prototype](puzzle.html). Open `puzzle.html` in a browser from the game folder. The playable room is our creative addition to the PDF’s example. It puts the character studies into a puzzle where the lantern and the two characters change how each route works.

The Moth tells the original story. Two optional retellings use the same room. The Fox asks Nizhal to wake a pawprint partway across. The Heron asks the girl to shorten the shadow after Nizhal reaches the far side. Each ending awakens a different constellation. Players can revisit a tale to improve their swap count or try a different pawprint or feather position.

### Prototype screenshot

![The one-room playable puzzle with the lantern, characters, floor gap, plank, and exit visible](prototype.png)

### Character sheet

![The girl and Nizhal, with happy, sad, surprised, and angry expressions for Nizhal](character-sheet.svg)

[Open the standalone character sheet](character-sheet.svg).

### Design instructions used

1. **Character design.** Draw the lantern-carrying girl and Nizhal from scratch as full-body figures on plain indigo panels. Give both a chin-length bob with a swept fringe, a short A-line coat with a notched hem, slim legs, and rounded boots.
2. **Visual style.** Keep the silhouette and proportions consistent. Set the girl’s warm brown skin (`#b66e55`), rust coat (`#ad5839` to `#d8874a`), and amber lantern (`#f7ac53`) against cool indigo. Outline Nizhal’s muted teal body (`#26535f` to `#397785`) in lavender (`#b4a7e4`) and use pale lilac for her features (`#f4e5ff`). Carry the warm lantern and cool shadow colors into the game so the wall path reads clearly.
3. **Emotions.** Reuse the same Nizhal body for all four poses. Draw arced eyes and a wide smile for happy, raised inner brows and a frown with one tear for sad, wide oval eyes and an open round mouth for surprised, and inward-sloping brows and a tight mouth for angry.

## TASK 3 — DETAILED ARCHITECTURE DIAGRAM

### Gameplay

```text
Keyboard and pointer input (puzzle.html, game.js)
    ↓
Active character (move, Q, E) or lantern movement (drag, J/L) (game.js)
    ↓
Shared state: girl and Nizhal positions, control, lantern, switch, plank (game.js)
    ↓
Shadow span and collision: Nizhal’s wall path and the girl’s floor (game.js)
    ↓
Switch beside Nizhal → plank lowers → solid floor route (game.js)
    ↓
Canvas rendering (scene.js) + controls and status (puzzle.html, styles.css, game.js)
    ↓
Win when the girl reaches the exit (game.js)
```

### Build, deployment, and test

```text
Static build: puzzle.html, styles.css, scene.js, game.js
    + submission assets: character-sheet.svg and prototype.png
    ↓
Local browser testing: run the room in Edge over a temporary loopback connection
    ↓
Optional upload of the four game files to a static host [not applicable to this local demo]
    └─ Server configuration [not applicable to the local demo]
    ↓
If hosted, browser requests puzzle.html, styles.css, scene.js, and game.js over HTTPS
    ↓
Hosted smoke test: load, play through, and replay [not applicable to this local demo]
```

### Checklist

- [x] One-room demo with local launch instructions in `README.md`.
- [x] Original character sheet with four Nizhal expressions, prototype screenshot, and both architecture diagrams.
- [x] Tested in Microsoft Edge with scripted keyboard and pointer input. The girl stops at the gap before the plank lowers. Nizhal stops at the visible tip of the short shadow, crosses the connected shadow, and returns to the near ledge with a hint if the lantern moves mid-crossing.
- [x] Verified that **E** works only as Nizhal beside the switch’s shadow, that the plank stays impassable during its descent, and that the girl can reach the door using only the keyboard.
- [x] Completed a second run using the mouse for lantern dragging, walking, swapping, and operating the switch. Checked that movement resumes after using the slider and that the room and controls fit together at 1366 × 720.
- [x] Dragged the lantern in both directions and verified Replay restored the original positions, lantern, shadow, plank, active character, and win state. The playthrough produced no page errors or console errors.
- [ ] Submit the game folder and this write-up to the internship reviewer.
- [x] Completed The Moth in two swaps and The Fox and The Heron in four each. Completed a new-mark run for both animals, checked that Replay preserved the selected mark, and verified all three records survived reloading the page.
