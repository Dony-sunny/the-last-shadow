# The Last Shadow

A one-room browser puzzle about a girl and Nizhal, the shadow that moves before she does. Stretch the chair’s shadow across a gap, send Nizhal to the switch, then bring the girl across the lowered plank to the exit.

## Open the game locally

1. Keep the files together in the `the-last-shadow` folder.
2. Double-click `index.html` in File Explorer. If it opens in an editor, right-click it and choose **Open with** → your web browser.
3. The first page is Nizhal’s phone. Choose **Play** to catch three paper stars, **Comfort** to relight her lantern, or **Take a break** for two guided breaths. Buttons support mouse, touch, and keyboard. Nizhal remembers the last completed activity on this browser when local storage is available.
4. Choose **Play The Last Shadow** to open the separate lantern puzzle, or open `puzzle.html` directly. **Replay** resets the room. **Back to Nizhal** returns to the pet.

Inside the puzzle, Nizhal’s portrait sits above the room. Choose **Play** to catch three stars on the wall, **Comfort** to share a spark from the girl’s lantern, or **Take a break** to breathe with its glow. Use the mouse or press Enter on a focused star or spark. These activities preserve your position, the plank, and your swap count. Nizhal also reacts when the shadow connects, when she slips back, and when you reach the door.

In PowerShell, you can open the same file from this workspace with `Invoke-Item .\the-last-shadow\index.html`.

## Controls

**Play Nizhal’s day** opens the lab reminder, presentation and evening story in either scene. Close the story to return to the same puzzle. For two devices to share Nizhal’s mood and care history, follow the [private household service launch steps](../README.md#share-one-nizhal-on-two-devices). Opening the HTML files directly supports solo play.

| Input | Action |
| --- | --- |
| Left / Right or A / D | Move the active character. |
| Q | Switch between the girl and Nizhal. |
| J / L | Slide the lantern left or right while controlling the girl. |
| Drag the lantern or tap its brass floor rail | Slide the lantern as the girl. Drag from the rail to keep adjusting it. |
| Lantern slider | Adjust the lantern with the pointer or focus it with Tab and use its arrow keys. |
| E | Use the switch’s shadow as Nizhal when standing beside it. |
| Replay | Reset the room, including both characters, the lantern, and the plank. |

Tab follows the browser’s usual focus order. The puzzle can be played entirely with the keyboard and without sound.

For mouse play, hold either on-screen arrow to walk and release to stop. Drag the lantern to the right, choose **Swap character**, and walk Nizhal across to the purple switch. **Use switch** lights up when she is in reach. Once the plank settles, swap back and walk the girl to the door.

## Three lantern tales

Choose a tale above the room. **The Moth** is the original crossing. In **The Fox**, line the shadow tip up with the pawprint, send Nizhal to wake the fox with E, then extend the bridge. In **The Heron**, get Nizhal onto the far ledge first. Switch back to the girl and pull the shadow tip to the feather before Nizhal uses the switch.

Each tale reveals its own constellation ending. Win in two swaps in The Moth or four in The Fox and The Heron for a **Perfect duet**. The game remembers your best result per tale in this browser when local storage is available. Replay resets the current puzzle. After a Fox or Heron ending, **Try a new mark** moves the pawprint or feather for another run.

## How the browser loads the game

```text
index.html → pet.css + pet.js + nizhal-emotions.png → interactive phone pet
    └─ Play The Last Shadow → puzzle.html
                         ├─ styles.css  → page and controls
                         ├─ scene.js    → room and characters drawn on Canvas
                         └─ game.js     → input, state, rules, and frame loop
```

```text
Player input → game state → shadow and bridge rules → Canvas and win condition
                        game.js                      scene.js + game.js
```

`game.js` uses one projected shadow span for both drawing and deciding where Nizhal can cross. Moving the lantern while Nizhal is over the gap returns her to the near ledge. The floor route opens when the plank finishes lowering, and the room is cleared when the girl reaches the door.

Opening a local file runs the game on your device. Publishing would be a separate step that uploads the static files to a host and serves them over HTTPS. This demo is local. The companion [internship submission](submission.md) contains the character sheet and detailed diagrams.
