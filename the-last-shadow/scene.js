(() => {
  "use strict";

  const palette = {
    hair: "#26243c", skin: "#de9270", coat: "#d8874a", rust: "#ad5839",
    cream: "#ffe4b1", boots: "#383650", teal: "#26535f", violet: "#b4a7e4",
    eyes: "#f4e5ff", amber: "#f7ac53"
  };
  let roomArt;

  function path(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function rectangle(ctx, x, y, width, height, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, width, height);
    }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function arch(ctx, x, top, width, bottom, fill, stroke, thickness = 1) {
    const cap = width / 2;
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, top + cap);
    ctx.arc(x + cap, top + cap, cap, Math.PI, 0);
    ctx.lineTo(x + width, bottom);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
  }

  function label(ctx, text, x, y, color, size = 11) {
    ctx.font = `600 ${size}px "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function glow(ctx, x, y, radius, color, edge) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, edge);
    rectangle(ctx, x - radius, y - radius, radius * 2, radius * 2, light);
  }

  function drawWindow(ctx) {
    arch(ctx, 91, 66, 151, 255, "#1b2035", "#535368", 5);
    const sky = ctx.createLinearGradient(0, 76, 0, 249);
    sky.addColorStop(0, "#354766");
    sky.addColorStop(1, "#697186");
    arch(ctx, 103, 78, 127, 247, sky, "#161b2d", 4);

    ctx.save();
    ctx.clip();
    glow(ctx, 155, 134, 64, "#a7afcc88", "#a7afcc00");
    oval(ctx, 153, 131, 18, 18, "#dfd9db");
    oval(ctx, 162, 125, 17, 17, "#53617b");
    path(ctx, [[100, 210], [126, 191], [140, 198], [167, 170], [197, 199], [211, 187], [236, 212], [236, 251], [100, 251]], "#3b4965");
    path(ctx, [[100, 225], [124, 210], [143, 215], [155, 207], [176, 224], [205, 207], [236, 224], [236, 251], [100, 251]], "#27354f");
    for (let i = 0; i < 29; i += 1) {
      const x = 102 + (i * 47) % 137;
      const y = 89 + (i * 37) % 147;
      path(ctx, [[x, y], [x - 4, y + 10 + i % 8]], "", "#d0d6ee36");
    }
    ctx.restore();

    rectangle(ctx, 163, 80, 7, 168, "#222638");
    rectangle(ctx, 105, 161, 124, 7, "#23283a");
    path(ctx, [[83, 249], [250, 249], [244, 259], [92, 259]], "#575469");
    rectangle(ctx, 96, 259, 140, 5, "#181b2e");
  }

  function drawArchitecture(ctx, g) {
    const plaster = ctx.createLinearGradient(0, 0, g.width, g.height);
    plaster.addColorStop(0, "#303149");
    plaster.addColorStop(.43, "#262942");
    plaster.addColorStop(1, "#191e34");
    rectangle(ctx, 0, 0, g.width, g.height, plaster);
    glow(ctx, 122, 230, 390, "#7583a143", "#7583a100");
    glow(ctx, 889, 230, 320, "#67669340", "#67669300");

    for (const x of [32, 265, 435, 714, 920, 1090]) {
      rectangle(ctx, x, 44, 14, 346, "#14182b60");
      rectangle(ctx, x + 1, 44, 2, 346, "#9e97c230");
      rectangle(ctx, x - 3, 44, 22, 7, "#42415b");
      rectangle(ctx, x - 3, 278, 22, 6, "#171a2b");
    }

    let seed = 3919;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 4300; i += 1) {
      const x = random() * g.width;
      const y = random() * g.floorY;
      const width = random() * 3 + .4;
      rectangle(ctx, x, y, width, .8, i % 3 ? "#11142b2c" : "#d1c6ea21");
    }

    rectangle(ctx, 0, 0, g.width, 33, "#171a2d");
    rectangle(ctx, 0, 32, g.width, 10, "#1c1e31");
    rectangle(ctx, 0, 42, g.width, 2, "#66637a");
    rectangle(ctx, 0, 46, g.width, 4, "#1b1d32");
    rectangle(ctx, 0, 273, g.width, 6, "#191c32");
    rectangle(ctx, 0, 278, g.width, 2, "#7362876d");
    rectangle(ctx, 0, 281, g.width, 5, "#1a1d3587");
    rectangle(ctx, 0, 367, g.width, 35, "#161b327d");
    rectangle(ctx, 0, 373, g.width, 4, "#6557764a");
    rectangle(ctx, 0, 389, g.width, 8, "#14182b");
    drawWindow(ctx);

    // The dark ceiling fixture establishes the power cut.
    path(ctx, [[559, 42], [559, 100]], "", "#181b2f", 4);
    oval(ctx, 559, 50, 13, 5, "#1a1d2e", "#58546b");
    path(ctx, [[554, 98], [564, 98], [571, 109], [584, 125], [534, 125], [547, 109]], "#1a1e32", "#6b637a");
    oval(ctx, 559, 126, 25, 4, "#2a2b3d", "#4b485c");
    oval(ctx, 559, 126, 7, 2, "#181b2c");

    // The well reads as open space under the wall rather than a break in it.
    const pit = ctx.createLinearGradient(0, g.floorY, 0, g.height);
    pit.addColorStop(0, "#161a2d");
    pit.addColorStop(.72, "#0b0e1b");
    pit.addColorStop(1, "#0a0d18");
    rectangle(ctx, g.nearEdge, g.floorY, g.farEdge - g.nearEdge, g.height - g.floorY, pit);
    path(ctx, [[g.nearEdge, 404], [519, 504], [470, 504]], "#2f2c44");
    path(ctx, [[g.farEdge, 404], [631, 504], [676, 504]], "#2d2a41");
    path(ctx, [[g.nearEdge + 3, 415], [503, 489]], "", "#4e4663", 1);
    path(ctx, [[g.farEdge - 3, 415], [643, 487]], "", "#4e4663", 1);

    for (const [from, to] of [[0, g.nearEdge], [g.farEdge, g.width]]) {
      const floor = ctx.createLinearGradient(0, g.floorY, 0, g.height);
      floor.addColorStop(0, "#4b3d51");
      floor.addColorStop(1, "#1b1a2c");
      rectangle(ctx, from, g.floorY, to - from, g.height - g.floorY, floor);
      rectangle(ctx, from, g.floorY, to - from, 4, "#a27a68");
      rectangle(ctx, from, g.floorY + 4, to - from, 13, "#564357");
      rectangle(ctx, from, 418, to - from, 4, "#1f1c30");
      for (let row = 0; row < 4; row += 1) {
        const y = 431 + row * 20;
        path(ctx, [[from, y], [to, y]], "", "#1b182a", 2);
        path(ctx, [[from, y + 2], [to, y + 2]], "", "#6e55634d");
        for (let x = from + 21 + row % 2 * 58; x < to - 8; x += 101) {
          path(ctx, [[x, y - 11], [x + 1, y]], "", "#282135", 2);
          oval(ctx, x + 4, y - 3, 1.4, 1.1, "#9b7c795a");
        }
      }
    }

    // Recessed track, independent of the handle position.
    rectangle(ctx, g.lanternMin - 7, g.floorY - 3, g.lanternMax - g.lanternMin + 14, 3, "#a98171");
    for (let x = g.lanternMin; x <= g.lanternMax; x += 17) {
      rectangle(ctx, x, g.floorY + 6, 1, 5, "#e9bc9970");
    }
  }

  function drawWallPath(ctx, g, s) {
    const start = s.shadowStart ?? g.shadowStart ?? g.chairX - 8;
    const end = s.shadowEnd;
    const y = g.shadowY;
    const ledge = "#716595";

    path(ctx, [[g.leftLimit - 5, y], [g.nearEdge, y]], "", ledge, 3);
    path(ctx, [[g.farEdge, y], [g.rightLimit + 5, y]], "", ledge, 3);
    path(ctx, [[g.leftLimit - 5, y + 4], [g.nearEdge, y + 4]], "", "#2e2b47", 4);
    path(ctx, [[g.farEdge, y + 4], [g.rightLimit + 5, y + 4]], "", "#2e2b47", 4);
    for (const x of [g.nearEdge, g.farEdge]) {
      path(ctx, [[x, y - 5], [x, y + 7]], "", "#a998c2", 2);
    }

    // These exact endpoints are shared with the collision rules.
    const shadowFill = ctx.createLinearGradient(0, y - 38, 0, y + 13);
    shadowFill.addColorStop(0, "#11162b45");
    shadowFill.addColorStop(1, "#15192fe9");
    path(ctx, [[start, y], [start, y - 32], [end, y - 8], [end, y + 7], [start, y + 7]], shadowFill);
    path(ctx, [[start, y], [end, y]], "", s.shadowConnected ? "#c8b8f6" : "#a693c8", s.shadowConnected ? 3 : 2);
    path(ctx, [[end, y - 7], [end, y + 5]], "", s.shadowConnected ? "#d9ccff" : "#b7a2d4", 1.5);
    if (!s.shadowConnected) {
      const space = g.farEdge - end;
      for (let x = end + 13; x < end + space - 10; x += 12) {
        oval(ctx, x, y, 1.1, 1.1, "#9483b957");
      }
    }
  }

  function drawLantern(ctx, g, s) {
    const x = s.lanternX;
    const y = g.lanternY;
    const rail = g.lanternRailY;
    const metal = s.active === "girl" ? "#d5a272" : "#93786b";
    path(ctx, [[g.lanternMin, rail], [g.lanternMax, rail]], "", metal, 2);
    for (const stop of [g.lanternMin, g.lanternMax]) {
      path(ctx, [[stop, rail - 3], [stop, rail + 4]], "", metal, 2);
    }
    path(ctx, [[x - 5, rail + 1], [x + 5, rail + 1], [x, rail + 6]], metal);
    oval(ctx, x, g.floorY - 1, 22, 4, "#16111a80");
    ctx.save();
    ctx.translate(x, y);
    if (s.dragging) oval(ctx, 0, 0, 20, 23, "#f9aa4730", "#ffc580");
    oval(ctx, 0, -15, 6, 7, "#382c3470", "#db9a68", 2);
    path(ctx, [[-8, -14], [8, -14], [12, -8], [9, -5], [-9, -5], [-12, -8]], "#592f34", "#cf8c58", 1.5);
    path(ctx, [[-10, -7], [10, -7], [9, 13], [-9, 13]], "#ffc37a", "#a45d43", 2);
    glow(ctx, 0, 5, 20, "#ffe8a2c4", "#ffe8a200");
    path(ctx, [[0, -3], [4, 5], [2, 11], [-3, 11], [-4, 6]], "#fff0bd");
    path(ctx, [[-10, -6], [-6, 13]], "", "#8e5548", 1.6);
    path(ctx, [[10, -6], [6, 13]], "", "#8e5548", 1.6);
    rectangle(ctx, -12, 13, 24, 5, "#692f34", "#cf8c58");
    ctx.restore();
  }

  function drawChair(ctx, g) {
    const x = g.chairX;
    const y = g.floorY;
    oval(ctx, x + 2, y - 2, 33, 5, "#150f1f88");
    path(ctx, [[x - 20, y], [x - 13, y - 39], [x - 19, y - 79]], "", "#4d2d39", 8);
    path(ctx, [[x + 25, y], [x + 17, y - 38]], "", "#4d2d39", 8);
    path(ctx, [[x - 22, y - 1], [x - 15, y - 41], [x - 21, y - 81]], "", "#b46e51", 3);
    path(ctx, [[x + 25, y - 1], [x + 17, y - 37]], "", "#a46750", 3);
    path(ctx, [[x - 24, y - 76], [x - 2, y - 78], [x + 3, y - 48], [x - 16, y - 46]], "#74404a", "#d18b58", 2);
    path(ctx, [[x - 21, y - 66], [x - 1, y - 68]], "", "#b97a53", 2);
    path(ctx, [[x - 18, y - 45], [x + 18, y - 45], [x + 26, y - 40], [x + 24, y - 34], [x - 17, y - 34]], "#a2604b", "#d08b5b", 2);
    path(ctx, [[x - 12, y - 19], [x + 20, y - 19]], "", "#704658", 4);
  }

  function drawDoor(ctx, g, s) {
    const x = g.doorX;
    const y = g.floorY;
    glow(ctx, x, y - 69, 130, s.won ? "#fca96565" : "#ba795332", "#d4895600");
    arch(ctx, x - 49, y - 168, 98, y, "#29263a", "#857282", 5);
    arch(ctx, x - 40, y - 153, 80, y - 3, s.won ? "#ffc888" : "#51364a", "#251f34", 4);
    if (!s.won) {
      arch(ctx, x - 30, y - 141, 60, y - 18, "#452e43", "#81536a", 1.5);
      for (const offset of [-18, -6, 6, 18]) {
        path(ctx, [[x + offset, y - 109], [x + offset, y - 20]], "", "#372339");
      }
      path(ctx, [[x - 29, y - 58], [x + 30, y - 58]], "", "#8b5971", 3);
      oval(ctx, x + 22, y - 64, 4.5, 4.5, "#edab6f", "#693e47");
    }
    rectangle(ctx, x - 49, y - 4, 98, 6, "#9c6a69", "#232134");
    rectangle(ctx, x - 25, y - 193, 50, 17, "#302539", "#896777");
    label(ctx, "EXIT", x, y - 181, "#f0c19d", 10);
  }

  function drawSwitch(ctx, g, s) {
    const x = g.switchX;
    const y = g.shadowY - 28;
    const on = s.plank !== "raised";
    const nearby = s.switchPowered && s.active === "nizhal" && Math.abs(s.nizhal.x - x) <= g.switchReach;
    path(ctx, [[x + 35, y + 9], [x + 55, y + 9], [x + 55, 51]], "", "#1b1a2f", 3);
    rectangle(ctx, x + 26, y + 2, 18, 22, "#49394b", "#a48083");
    path(ctx, [[x + 34, y + 12], [x + 37, y + (on ? 5 : 19)]], "", "#e3a977", 3);
    if (nearby || on) glow(ctx, x, y + 3, 47, "#bcb1ff82", "#bcb1ff00");
    rectangle(ctx, x - 12, y - 10, 24, 25, "#262544", on ? "#d4c0fa" : "#aa97ca");
    path(ctx, [[x - 4, y + (on ? -3 : 8)], [x + 4, y + (on ? 8 : -3)]], "", on ? "#e5d4ff" : "#ac96d8", 3);
    if (nearby && !on) {
      rectangle(ctx, x - 14, g.shadowY - 143, 28, 23, "#211c35", "#bdb0e8");
      label(ctx, "E", x, g.shadowY - 127, "#eee3ff", 13);
    } else {
      label(ctx, "SWITCH SHADOW", x, y - 24, "#d6c6f2", 10);
    }
  }

  function drawPlank(ctx, g, s) {
    const x = g.farEdge;
    const y = g.floorY;
    const length = g.farEdge - g.nearEdge;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(1.37 * (1 - s.plankProgress));
    rectangle(ctx, -length, 0, length, 14, "#966046", "#332536");
    rectangle(ctx, -length, 0, length, 3, "#e2a870");
    path(ctx, [[-length + 8, 8], [-119, 8], [-102, 6], [-79, 8], [-9, 8]], "", "#533345", 1.5);
    for (const offset of [-length + 10, -length + 19, -17, -8]) {
      rectangle(ctx, offset, 2, 3, 10, "#654250");
      oval(ctx, offset + 1.5, 6.5, 1.3, 1.3, "#e8bb91");
    }
    ctx.restore();
    oval(ctx, x + 2, y + 6, 9, 8, "#694657", "#c38a66", 2);
    oval(ctx, x + 2, y + 6, 2.8, 2.8, "#ebba83");
  }

  function drawPerson(ctx, person, y, shadow, active, opening) {
    const fill = shadow ? palette.teal : palette.coat;
    const hem = shadow ? "#214351" : palette.rust;
    const edge = shadow ? palette.violet : "#502d3b";
    const face = shadow ? "#3c6975" : palette.skin;
    const step = person.moving ? Math.sin(person.gait) * 6 : 0;
    const bob = person.moving ? Math.abs(step) * .3 : 0;
    const waving = shadow ? opening > 0 && opening < .56 : opening > .62 && opening < .96;

    oval(ctx, person.x, y + (shadow ? 0 : 1), 16, 3, shadow ? "#201d3c" : "#1a1320a6");
    if (active) {
      oval(ctx, person.x, y + 1, 20, 3.5, "#21183140", shadow ? "#d7c9f9" : "#ffcb8a", 1.5);
    }
    ctx.save();
    ctx.translate(person.x, y - bob);
    ctx.scale(person.direction || 1, 1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const [hip, foot] of [[-6, -8 + step], [5, 7 - step]]) {
      path(ctx, [[hip, -17], [foot, -4]], "", edge, 7);
      path(ctx, [[hip, -17], [foot, -4]], "", shadow ? fill : palette.boots, 4.5);
      oval(ctx, foot + 1, -3 + bob, 4.7, 3, shadow ? fill : palette.boots, edge, 1.25);
      if (!shadow) path(ctx, [[foot + 1, -2 + bob], [foot + 4, -2 + bob]], "", palette.cream);
    }

    path(ctx, [[-12, -43], [-17, -29], [-15, -22]], "", edge, 8);
    path(ctx, [[-12, -43], [-17, -29], [-15, -22]], "", fill, 5);
    oval(ctx, -15, -22, 2.8, 3, face);

    path(ctx, [[-10, -47], [8, -47], [13, -39], [16, -19], [4, -16], [0, -20], [-4, -16], [-16, -19], [-13, -38]], fill, edge, 1.6);
    path(ctx, [[-13, -25], [0, -23], [14, -25], [16, -19], [4, -16], [0, -20], [-4, -16], [-16, -19]], hem);
    path(ctx, [[-10, -42], [0, -37], [9, -42]], "", shadow ? "#8f82bb" : palette.cream, 1.3);
    oval(ctx, 1, -31, 1.35, 1.35, shadow ? palette.violet : palette.cream);
    oval(ctx, 1, -25, 1.35, 1.35, shadow ? palette.violet : palette.cream);

    const handX = waving ? 24 + Math.sin(opening * 34) * 3 : 13;
    const handY = waving ? -56 : -23;
    const arm = [[10, -42], [waving ? 20 : 15, -34], [handX, handY]];
    path(ctx, arm, "", edge, 7.5);
    path(ctx, arm, "", fill, 5);
    oval(ctx, handX, handY, 3.1, 3.6, face, edge, 1);

    path(ctx, [[-15, -53], [-17, -68], [-12, -78], [-4, -81], [8, -80], [16, -74], [16, -56], [13, -51], [7, -54], [-6, -51], [-17, -48], [-21, -52]], shadow ? fill : palette.hair, edge, 1.6);
    oval(ctx, 3.5, -65, 10.8, 12.3, face);
    path(ctx, [[-12, -67], [-8, -76], [2, -79], [12, -75], [16, -69], [11, -68], [4, -72], [-1, -65], [-8, -62]], shadow ? fill : palette.hair);
    oval(ctx, 2, -64, 1.1, 2, shadow ? palette.eyes : palette.hair);
    oval(ctx, 9, -64, 1.1, 2, shadow ? palette.eyes : palette.hair);
    path(ctx, [[4, -59], [6, -58], [9, -59]], "", shadow ? palette.eyes : "#75384b", 1);
    if (!shadow) oval(ctx, -3, -59, 2.2, 1, "#b66e55");
    ctx.restore();

    if (active || waving) {
      const marker = shadow ? "#e2d7fc" : "#ffe1ae";
      const name = shadow ? "NIZHAL" : "GIRL";
      const width = shadow ? 58 : 39;
      const ty = y - 111 - bob;
      rectangle(ctx, person.x - width / 2, ty, width, 17, "#1f1d34de", shadow ? "#8c7db9" : "#a67b6b");
      label(ctx, name, person.x, ty + 12, marker, 10);
      path(ctx, [[person.x - 3, ty + 19], [person.x + 3, ty + 19], [person.x, ty + 23]], marker);
    }
  }

  function drawCelebration(ctx, g, time) {
    if (time <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(time * 2, 1);
    for (let i = 0; i < 17; i += 1) {
      const angle = Math.PI + i * Math.PI / 16;
      const distance = (1 - time) * (37 + i % 5 * 12);
      const x = g.farEdge - 35 + Math.cos(angle) * distance;
      const y = g.floorY - 16 + Math.sin(angle) * distance;
      const size = 1.5 + i % 3;
      path(ctx, [[x, y - size], [x + size, y], [x, y + size], [x - size, y]], i % 2 ? "#edbd82" : "#ded0ff");
    }
    ctx.restore();
  }

  // Joined stars trace the animal that lives in this version of the room.
  const figures = [
    [[[-3,-2],[-56,-33],[-67,-21],[-53,2],[-29,14],[-40,35],[-20,30],[0,12],[20,30],[40,35],[29,14],[53,2],[67,-21],[56,-33],[3,-2]], [[-13,-24],[-3,-9],[0,15],[3,-9],[13,-24]], [[-56,-23],[-27,-6],[-9,2]], [[56,-23],[27,-6],[9,2]]],
    [[[-56,17],[-72,-17],[-50,-3],[-34,4],[-13,-8],[17,-5],[26,-26],[30,-36],[39,-23],[50,-30],[52,-10],[66,-4],[53,4],[39,7],[25,30],[16,31],[18,11],[-11,10],[-22,32],[-31,32],[-29,12],[-44,24],[-56,17]], [[29,-14],[38,-9],[49,-12]], [[-66,-10],[-56,3],[-53,-6]]],
    [[[-66,-23],[-39,-16],[-7,-8],[10,-2],[17,-11],[27,-32],[35,-38],[46,-37],[67,-31],[44,-29],[35,-30],[30,-18],[23,6],[11,14],[-9,14],[-37,2],[-60,-12],[-32,-4],[-66,-23]], [[6,15],[3,37],[-7,42]], [[15,14],[17,33],[27,34]], [[-40,-10],[-20,1],[2,6]]]
  ];

  function drawTale(ctx, g, s) {
    const color = s.tale.color;
    const release = s.plank !== "raised";
    const awake = release || s.sealLit || s.tipAligned || s.shadowConnected;
    ctx.save();
    const wash = ctx.createLinearGradient(112, 135, 453, 397);
    wash.addColorStop(0, color + "22");
    wash.addColorStop(1, color + "00");
    path(ctx, [[103,151],[220,146],[474,397],[232,397]], wash);
    for (let i = 0; i < 25; i++) {
      const x = 84 + (i * 67) % 887 + Math.sin(s.elapsed * .36 + i) * 7;
      const y = 56 + (i * 41) % 234 + Math.cos(s.elapsed * .28 + i) * 5;
      oval(ctx, x, y, i % 3 === 0 ? 1.6 : .8, 1, color + "9a");
    }
    ctx.translate(414, 144 + (release ? Math.sin(s.elapsed * .8) * 3 : 0));
    if (release) {
      const wing = Math.sin(s.elapsed * 2);
      ctx.translate(Math.cos(s.elapsed * .7) * 12, wing * 3);
      ctx.rotate(wing * .055);
      if (s.taleIndex === 0) ctx.scale(.88 + wing * .12, 1);
    }
    glow(ctx, 0, 0, 102, color + (awake ? "36" : "19"), color + "00");
    ctx.lineJoin = "round";
    for (const [index, line] of figures[s.taleIndex].entries()) {
      path(ctx, line, index === 0 && awake ? color + "32" : "", color + (awake ? "df" : "81"), awake ? 1.8 : 1.2);
      for (let i = 0; i < line.length; i += 3) {
        const [x,y] = line[i];
        oval(ctx, x, y, 2, 2, awake ? "#fff1cc" : color);
      }
    }
    ctx.restore();
    if (!s.tale.target) return;
    const x = s.tale.target, y = g.shadowY;
    const lit = s.tipAligned || s.sealLit || release;
    ctx.save();
    ctx.translate(x, y);
    if (lit) glow(ctx, 0, -8, 31, color + "8a", color + "00");
    path(ctx, [[-13,2],[-13,7],[13,7],[13,2]], "", color, 1.5);
    if (s.taleIndex === 1) {
      oval(ctx, 0, -9, 5.5, 4, color);
      for (const [dx,dy] of [[-6,-15],[0,-18],[6,-15]]) oval(ctx,dx,dy,2,2.6,color);
    } else {
      path(ctx, [[-5,-4],[-4,-14],[5,-23],[9,-23],[7,-14],[1,-8],[-5,-4]], color);
      path(ctx, [[-8,0],[4,-16]], "", "#547c81", 1.4);
    }
    ctx.restore();
  }

  window.drawLastShadow = (ctx, g, s) => {
    if (!roomArt) {
      roomArt = document.createElement("canvas");
      roomArt.width = g.width;
      roomArt.height = g.height;
      drawArchitecture(roomArt.getContext("2d"), g);
    }

    ctx.drawImage(roomArt, 0, 0);
    glow(ctx, s.lanternX, g.lanternY, 183, "#f8aa5370", "#f8aa5300");
    glow(ctx, s.lanternX, g.lanternY - 18, 87, "#ff9f462b", "#ff9f4600");
    drawWallPath(ctx, g, s);
    drawTale(ctx, g, s);
    drawDoor(ctx, g, s);
    drawSwitch(ctx, g, s);
    drawPlank(ctx, g, s);
    drawPerson(ctx, s.nizhal, g.shadowY, true, s.active === "nizhal", s.openingProgress);
    drawChair(ctx, g);
    drawPerson(ctx, s.girl, g.floorY, false, s.active === "girl", s.openingProgress);
    drawLantern(ctx, g, s);
    drawCelebration(ctx, g, s.celebration);
  };
})();
