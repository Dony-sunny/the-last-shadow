# Nizhal and The Last Shadow

Nizhal is a phone pet who first appeared during a power cut, when a girl lit a lantern and her shadow waved first. Catch paper stars with Nizhal, relight her lantern, or follow its glow through two quiet breaths.

## Play locally

1. Download and extract this repository, or clone it with Git.
2. Open `the-last-shadow/index.html` in your browser to meet Nizhal.
3. Choose **Play The Last Shadow** for the separate puzzle. Move the lantern to stretch a chair’s shadow across a gap, then switch characters to help the girl cross.

Both experiences use plain HTML, CSS, and JavaScript. See the [game README](the-last-shadow/README.md) for controls and puzzle details.

Inside the lantern room, Nizhal’s portrait shows how she feels about the crossing. You can catch paper stars on the wall, share the lantern’s light, or take a breathing break while playing the puzzle.

## Play the story

**Play Nizhal’s day** opens the interactive story from either game screen. Pack the lab notebook, take two breaths with Nizhal, check off the presentation, and wave first. On the phone home screen, **One shadow, four moods** shows the black-and-white emotion sheet.

## Share one Nizhal on two devices

1. Connect the computer and both devices to the same trusted private Wi-Fi or LAN.
2. In PowerShell, open the repository folder and run `ipconfig`. Find the active Wi-Fi or Ethernet adapter’s IPv4 address.
3. Run `python serve_pet.py --bind 192.168.1.20 --port 8766`, replacing the example address with your computer’s IPv4 address. The service uses Python 3 and its standard library. It prints the private game URL and household code.
4. Open that URL on each device. Expand **Share Nizhal with my household**, enter the same code, and choose **Join household**. If Windows asks for network access, select your private network. Keep the server running while playing.
5. Catch three paper stars on one phone, or start the reminder chapter of **Play Nizhal’s day**. The other phone’s household panel shows the new mood, last action and version within a few seconds. Each player controls their own lantern puzzle.

For two browser profiles on one computer, run `python serve_pet.py` and open `http://127.0.0.1:8766/` in both. Retrieve the code with `python serve_pet.py --show-code`. The HTTP service is intended for trusted private networks. Stop it with Ctrl+C in its terminal.

Both pages load `household.js`. It stores each pending action with a unique ID before sending it and polls for newer versions. `serve_pet.py` checks the household code, serializes writes in SQLite, and returns the current record on a duplicate retry. Browsers ignore older versions. The private database and pairing code stay under `.nizhal-data/`, outside the served game folder and excluded from Git. Keeping that directory preserves the household across restarts.

## Submission document

The [final submission PDF](Nizhal%20-%20Virtual%20Pet%20Creative%20AI%20Challenge.pdf) contains Nizhal’s phone-pet story, four black-and-white expressions, the shared-pet architecture proposal, and the design prompts.
