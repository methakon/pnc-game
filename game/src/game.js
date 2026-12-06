// game.js — "The Lantern of Vellmoor"
// Original point & click adventure. Pure canvas + DOM. No network, no external assets.

(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const dialogueEl = document.getElementById('dialogue-box');
  const slotEls = [document.getElementById('slot-0'), document.getElementById('slot-1')];
  const hud = document.getElementById('scene-name');

  const W = canvas.width;
  const H = canvas.height;

  const params = new URLSearchParams(location.search);
  const SHOT = params.get('shot') === '1';

  const ITEMS = {
    brass_key: { name: 'Brass Key', draw: drawBrassKey },
    iron_wick: { name: 'Iron Wick', draw: drawIronWick }
  };

  const state = {
    scene: 'quay',
    inventory: [],
    selected: null,
    flags: { crate_open: false, archive_open: false, shelf_searched: false, beacon_lit: false },
    hover: null,
    mouse: { x: W / 2, y: H / 2 },
    t: 0,
    line: '',
    lineFull: '',
    typing: false,
    typeTimer: 0,
    typeIndex: 0,
    caret: 0
  };

  // Using an object on a hotspot: the puzzle chain, and what each wrong pairing says back.
  const USE_RULES = {
    'quay:archivist:brass_key'() {
      if (state.flags.archive_open) return say('The door is already open. The key has done its one job.');
      state.flags.archive_open = true;
      state.selected = null;
      say('You turn the brass key in the archive door. Eleven years of rust give way with a groan. TAB climbs the steps.');
    },
    'quay:beacon:iron_wick'() {
      if (state.flags.beacon_lit) return say('The wick is already burning. Vellmoor has its light.');
      if (!state.flags.archive_open) return say('The cage is within reach, but the beacon will not hold a flame while the wick sits in your pocket and the archive stays shut.');
      state.selected = null;
      state.flags.beacon_lit = true;
      say('You seat the iron wick in the cage and strike the flint. Light spills across the black water: the Lantern of Vellmoor burns again.');
      setTimeout(() => say('THE LANTERN OF VELLMOOR — you kept the light for the ships. Thank you for playing.'), 2200);
    },
    'quay:crate:brass_key'() {
      return say('The key is for the archive door, not for prying nails out of a crate.');
    },
    'archive:shelves:brass_key'() {
      return say('The shelves are not locked. They are simply full of other people\u2019s weather.');
    },
    'archive:desk:iron_wick'() {
      return say('You set the wick on the ledger, then think better of it. The beacon needs it more than the paper does.');
    }
  };

  function useOn(hotspotId, itemId) {
    const key = state.scene + ':' + hotspotId + ':' + itemId;
    if (USE_RULES[key]) {
      USE_RULES[key]();
      return true;
    }
    say('The ' + ITEMS[itemId].name + ' does nothing to the ' + hotspotId + '. Not everything answers to everything.');
    return false;
  }

  // ---------------------------------------------------------------- script

  function say(text) {
    state.lineFull = text;
    state.line = '';
    state.typeIndex = 0;
    state.typing = !SHOT;
    state.typeTimer = 0;
    if (SHOT) state.line = text;
  }

  function addItem(id) {
    if (state.inventory.indexOf(id) === -1) state.inventory.push(id);
    paintInventory();
  }

  function has(id) {
    return state.inventory.indexOf(id) !== -1;
  }

  // ------------------------------------------------------------- hotspots

  const SCENE_DEFS = {
    quay: {
      label: 'I. The Quay of Vellmoor',
      hotspots: [
        {
          id: 'crate',
          rect: [214, 428, 172, 132],
          label: 'Crate',
          act() {
            if (state.flags.crate_open) return say('The crate is empty now. Only damp straw and a smell of tar.');
            state.flags.crate_open = true;
            addItem('brass_key');
            say('You lever the lid off the crate. A brass key, green with salt, sits on the straw. You pocket it.');
          }
        },
        {
          id: 'archivist',
          rect: [560, 262, 190, 300],
          label: 'Amaranth',
          act() {
            // Amaranth remembers each thing Wren has already done, in order.
            if (state.flags.beacon_lit) {
              return say('Amaranth smiles, or does something like it. "The light is back. Vellmoor will not forget you, Wren — and neither will I."');
            }
            if (state.flags.shelf_searched && has('iron_wick')) {
              return say('"You found the wick. Then the beacon is waiting for you, not for me. Go up the steps and light it."');
            }
            if (state.flags.archive_open) {
              if (!state.flags.crate_open) return say('"You opened my door with a key you have not looked at twice. Curious."');
              return say('"The beacon still has no wick. The archive keeps one — third shelf, behind the red ledgers. TAB takes you up."');
            }
            if (has('brass_key')) {
              return say('"The key, Wren. Use it on the archive door." She drifts aside to let you pass.');
            }
            if (state.flags.crate_open) {
              return say('"Salt-green brass in the straw, and you have not touched it. Take it. Doors do not open themselves."');
            }
            return say('"The archive door is locked, and I cannot carry a key. Search the quay, lantern-keeper."');
          }
        },
        {
          id: 'beacon',
          rect: [934, 158, 150, 292],
          label: 'Beacon',
          act() {
            if (state.flags.beacon_lit) return say('The beacon burns steady over the water. Ships will find the harbour tonight.');
            if (!has('iron_wick')) return say('The beacon cage is empty. The wick was pulled out years ago; without one it will never hold a flame.');
            say('You seat the iron wick in the cage and strike the flint. Light spills across the black water. The Lantern of Vellmoor is lit.');
            state.flags.beacon_lit = true;
            setTimeout(() => say('THE LANTERN OF VELLMOOR — you kept the light. Thank you for playing.'), 1400);
          }
        }
      ]
    },
    archive: {
      label: 'II. The Sunken Archive',
      hotspots: [
        {
          id: 'shelves',
          rect: [96, 178, 350, 330],
          label: 'Shelves',
          act() {
            if (state.flags.shelf_searched) return say('Behind the red ledgers: an empty gap, and dust where an iron wick used to lie.');
            state.flags.shelf_searched = true;
            addItem('iron_wick');
            say('You tilt the third shelf and the red ledgers slide aside. An iron wick, wrapped in oilcloth. Still dry after all these years.');
          }
        },
        {
          id: 'desk',
          rect: [620, 402, 300, 168],
          label: 'Ledger desk',
          act() {
            if (!has('iron_wick')) return say('The ledger is open at the last entry: "The beacon fails. No wick, no light, no ships." The ink is barely dry.');
            say('The last entry has been finished in your own hand, somehow: "The beacon burns again." You do not remember writing it.');
          }
        },
        {
          id: 'stair',
          rect: [1000, 200, 190, 370],
          label: 'Stairs',
          act() {
            goTo('quay');
            say('You climb back to the quay, salt wind on your face.');
          }
        }
      ]
    }
  };

  function goTo(name) {
    state.scene = name;
    state.hover = null;
    renderScene();
  }

  // -------------------------------------------------------------- drawing

  function drawQuay(t) {
    // sky
    ctx.fillStyle = Paint.vgrad(ctx, 0, 0, 0, H, [
      [0, '#0d1a2b'],
      [0.45, '#1d3350'],
      [0.75, '#37536f']
    ]);
    ctx.fillRect(0, 0, W, H);

    // moon behind cloud
    Paint.glow(ctx, 1030, 96, 150, 'rgba(200,220,255,0.55)', 0.5);
    ctx.fillStyle = '#e8f0ff';
    ctx.beginPath();
    ctx.arc(1030, 96, 44, 0, Math.PI * 2);
    ctx.fill();

    // cloud bands
    ctx.fillStyle = 'rgba(120,150,190,0.22)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 317 + t * 8) % 1500) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, 70 + i * 26, 190, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // far cliffs
    Paint.ridge(ctx, [[0, 360], [140, 306], [300, 344], [430, 300], [560, 350], [700, 312], [880, 352], [1040, 318], [1180, 348], [1280, 330]], '#152438');
    Paint.ridge(ctx, [[0, 396], [200, 352], [420, 390], [640, 356], [860, 392], [1080, 360], [1280, 388]], '#1b2e45');

    // water
    ctx.fillStyle = Paint.vgrad(ctx, 0, 402, 0, 520, [
      [0, '#123247'],
      [1, '#0a1d2b']
    ]);
    ctx.fillRect(0, 402, W, 118);
    ctx.strokeStyle = 'rgba(160,210,240,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const y = 414 + i * 7;
      const off = Math.sin(t / 900 + i) * 22;
      ctx.beginPath();
      ctx.moveTo(40 + off + i * 12, y);
      ctx.lineTo(220 + off + i * 14, y);
      ctx.stroke();
    }

    // quay stones
    Paint.stoneWall(ctx, 0, 508, 680, 60, '#3a4653');
    ctx.fillStyle = '#2b3540';
    ctx.fillRect(0, 566, 680, H - 566);
    Paint.stoneWall(ctx, 0, 566, 680, 90, '#33404c');

    // --- beacon tower (hotspot 3)
    ctx.fillStyle = '#3d4a57';
    ctx.beginPath();
    ctx.moveTo(940, 452);
    ctx.lineTo(984, 452);
    ctx.lineTo(972, 168);
    ctx.lineTo(952, 168);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.stroke();
    // cage
    ctx.fillStyle = '#243039';
    ctx.fillRect(938, 146, 50, 26);
    ctx.strokeStyle = '#5a6b78';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(942 + i * 14, 146);
      ctx.lineTo(942 + i * 14, 120);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(938, 120);
    ctx.lineTo(990, 120);
    ctx.stroke();
    // light state
    if (state.flags.beacon_lit) {
      const flick = 0.9 + Math.sin(t / 120) * 0.1;
      Paint.glow(ctx, 964, 108, 220 * flick, 'rgba(255,204,110,0.95)', 0.62);
      ctx.fillStyle = 'rgba(255,222,150,0.98)';
      ctx.beginPath();
      ctx.ellipse(964, 104, 15 * flick, 24 * flick, 0, 0, Math.PI * 2);
      ctx.fill();
      // beam
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = 'rgba(255,220,150,1)';
      ctx.beginPath();
      ctx.moveTo(964, 104);
      ctx.lineTo(1280, 20);
      ctx.lineTo(1280, 200);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(964, 104);
      ctx.lineTo(0, 40);
      ctx.lineTo(0, 210);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#0f151b';
      ctx.beginPath();
      ctx.ellipse(964, 104, 13, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // railing on the tower
    ctx.strokeStyle = '#54636f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(928, 452);
    ctx.lineTo(996, 452);
    ctx.stroke();

    // --- crates (hotspot 1)
    const crateOpen = state.flags.crate_open;
    ctx.fillStyle = '#6b4c2c';
    ctx.fillRect(214, 470, 80, 88);
    ctx.fillStyle = '#7d5a34';
    ctx.fillRect(222, 470, 64, 88);
    ctx.strokeStyle = '#4a3320';
    ctx.lineWidth = 3;
    ctx.strokeRect(216, 472, 76, 84);
    ctx.beginPath();
    ctx.moveTo(218, 474);
    ctx.lineTo(290, 554);
    ctx.moveTo(290, 474);
    ctx.lineTo(218, 554);
    ctx.stroke();
    // second crate, lid ajar if opened
    ctx.fillStyle = '#5d4226';
    ctx.fillRect(300, 486, 86, 74);
    ctx.strokeStyle = '#3d2b18';
    ctx.strokeRect(302, 488, 82, 70);
    if (crateOpen) {
      ctx.save();
      ctx.translate(300, 486);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#7d5a34';
      ctx.fillRect(0, -12, 88, 14);
      ctx.strokeStyle = '#4a3320';
      ctx.strokeRect(0, -12, 88, 14);
      ctx.restore();
      // straw
      ctx.strokeStyle = 'rgba(196,164,88,0.8)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.moveTo(312 + i * 8, 512);
        ctx.lineTo(306 + i * 9, 546);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#7d5a34';
      ctx.fillRect(300, 482, 86, 12);
    }
    // rope coil
    ctx.strokeStyle = 'rgba(200,178,132,0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(176, 556, 22, 0, Math.PI * 2);
    ctx.stroke();

    // mooring post
    ctx.fillStyle = '#31251a';
    ctx.fillRect(470, 452, 20, 116);
    ctx.fillStyle = '#43331f';
    ctx.fillRect(468, 444, 24, 12);

    // --- archivist (hotspot 2)
    Paint.archivist(ctx, 655, 528, 1.0, t);

    // rain/mist motes
    ctx.fillStyle = 'rgba(170,200,225,0.35)';
    for (let i = 0; i < 40; i++) {
      const seed = i * 97;
      const x = (seed * 13 + t * 0.35) % W;
      const y = (seed * 29 + t * 0.9) % H;
      ctx.fillRect(x, y, 2, 6);
    }
  }

  function drawArchive(t) {
    // wall
    ctx.fillStyle = Paint.vgrad(ctx, 0, 0, 0, H, [
      [0, '#241a16'],
      [1, '#140e0c']
    ]);
    ctx.fillRect(0, 0, W, H);

    // ceiling beams
    ctx.fillStyle = '#1b1310';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#2a1c14';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(40 + i * 160, 0, 22, 62);
    }

    // floor
    ctx.fillStyle = '#2e211a';
    ctx.fillRect(0, 580, W, H - 580);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 588 + i * 5);
      ctx.lineTo(W, 588 + i * 5);
      ctx.stroke();
    }

    // back shelves (hotspot 1)
    Paint.bookshelf(ctx, 96, 178, 350, 330);
    // red ledgers block, peek if searched
    ctx.fillStyle = '#8c3b34';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(120 + i * 18, 520 - (state.flags.shelf_searched ? 8 : 0), 15, 96);
    }

    // far shelf right
    Paint.bookshelf(ctx, 470, 200, 150, 300);

    // desk (hotspot 2)
    ctx.fillStyle = '#4a3122';
    ctx.fillRect(620, 448, 300, 22);
    ctx.fillStyle = '#3a2619';
    ctx.fillRect(640, 470, 22, 130);
    ctx.fillRect(878, 470, 22, 130);
    // ledger book on desk
    ctx.save();
    ctx.translate(742, 448);
    ctx.rotate(-0.05);
    ctx.fillStyle = '#e6dcc4';
    ctx.fillRect(-52, -26, 104, 30);
    ctx.strokeStyle = '#b9aa88';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(-44 + i * 14, -22);
      ctx.lineTo(-44 + i * 14, 0);
      ctx.stroke();
    }
    ctx.restore();
    // inkpot + quill
    ctx.fillStyle = '#1b222c';
    ctx.beginPath();
    ctx.ellipse(846, 440, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9d2bb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(848, 438);
    ctx.quadraticCurveTo(864, 400, 856, 384);
    ctx.stroke();

    // candles
    Paint.candle(ctx, 528, 448, t, 0);
    Paint.candle(ctx, 1000, 430, t, 1.7);

    // stairs (hotspot 3)
    ctx.fillStyle = '#3a2a20';
    for (let i = 0; i < 9; i++) {
      const y = 560 - i * 40;
      const x = 1000 + i * 12;
      ctx.fillRect(x, y, 280 - i * 12, 14);
      ctx.fillStyle = i % 1 === 0 ? '#443026' : '#3a2a20';
    }
    ctx.strokeStyle = 'rgba(220,190,140,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1000, 560);
    ctx.lineTo(1220, 176);
    ctx.stroke();

    // dust in light
    ctx.fillStyle = 'rgba(230,200,150,0.22)';
    for (let i = 0; i < 34; i++) {
      const seed = i * 61;
      const x = (seed * 11 + Math.sin(t / 900 + i) * 30) % W;
      const y = (seed * 23 + t * 0.18) % H;
      ctx.fillRect(x, y, 2, 2);
    }

    // our hero stands at the desk
    Paint.hero(ctx, 700, 566, 0.86, t, 'neutral');
  }

  function renderScene() {
    if (state.scene === 'quay') {
      drawQuay(state.t);
      Paint.hero(ctx, 400, 540, 1.0, state.t, state.flags.beacon_lit ? 'happy' : 'neutral');
    } else {
      drawArchive(state.t);
    }
    if (hud) hud.textContent = SCENE_DEFS[state.scene].label;
  }

  // -------------------------------------------------------- hotspot layer

  function drawHotspots() {
    const hs = SCENE_DEFS[state.scene].hotspots;
    for (const h of hs) {
      const [x, y, w, hh] = h.rect;
      const hot = state.hover && state.hover.id === h.id;
      const near = pointIn(state.mouse.x, state.mouse.y, h.rect);
      const emphas = hot || near;
      // a permanent, very faint frame keeps every usable hotspot legible
      ctx.save();
      ctx.strokeStyle = emphas ? 'rgba(255,240,190,0.95)' : 'rgba(255,236,178,0.28)';
      ctx.lineWidth = emphas ? 2.5 : 1.5;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -(state.t / 40) % 14;
      Paint.roundRect(ctx, x, y, w, hh, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      // small corner ticks so the framing reads as interactive, not as decoration
      ctx.strokeStyle = emphas ? 'rgba(255,246,206,1)' : 'rgba(255,236,178,0.5)';
      ctx.lineWidth = 2;
      const c = 12;
      const corners = [
        [x, y, 1, 1],
        [x + w, y, -1, 1],
        [x, y + hh, 1, -1],
        [x + w, y + hh, -1, -1]
      ];
      for (const [cx, cy, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * c, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * c);
        ctx.stroke();
      }
      // label chip
      ctx.font = '600 16px "Courier New", monospace';
      const label = h.label;
      const tw = ctx.measureText(label).width + 22;
      ctx.globalAlpha = emphas ? 1 : 0.78;
      ctx.fillStyle = 'rgba(10,14,20,0.88)';
      Paint.roundRect(ctx, x + 4, y - 30, tw, 24, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,190,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffeeb8';
      ctx.fillText(label, x + 15, y - 12);
      ctx.restore();
    }
  }

  function pointIn(px, py, rect) {
    return px >= rect[0] && px <= rect[0] + rect[2] && py >= rect[1] && py <= rect[1] + rect[3];
  }

  function hitTest(px, py) {
    for (const h of SCENE_DEFS[state.scene].hotspots) {
      if (pointIn(px, py, h.rect)) return h;
    }
    return null;
  }

  // ---------------------------------------------------------- inventory UI

  function drawBrassKey(c, w, h) {
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(-0.35);
    const g = c.createLinearGradient(-22, 0, 22, 0);
    g.addColorStop(0, '#8a6a2c');
    g.addColorStop(0.5, '#e8c46a');
    g.addColorStop(1, '#8a6a2c');
    c.strokeStyle = g;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(-12, -6, 13, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(0, -6);
    c.lineTo(24, 14);
    c.stroke();
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(18, 10);
    c.lineTo(26, 4);
    c.moveTo(13, 16);
    c.lineTo(20, 22);
    c.stroke();
    c.restore();
  }

  function drawIronWick(c, w, h) {
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(0.5);
    c.fillStyle = '#4a4a4a';
    Paint.roundRect(c, -26, -16, 52, 32, 5);
    c.fill();
    const g = c.createLinearGradient(-26, 0, 26, 0);
    g.addColorStop(0, '#3a3a3a');
    g.addColorStop(0.5, '#8e8e8e');
    g.addColorStop(1, '#2e2e2e');
    c.fillStyle = g;
    Paint.roundRect(c, -22, -12, 44, 24, 4);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(-14 + i * 7, -22);
      c.lineTo(-14 + i * 7, 22);
      c.stroke();
    }
    c.restore();
  }

  function paintInventory() {
    for (let i = 0; i < slotEls.length; i++) {
      const slot = slotEls[i];
      slot.innerHTML = '';
      const id = state.inventory[i];
      slot.classList.toggle('held', !!id && state.selected === id);
      if (!id) continue;
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      c.className = 'inv-item';
      const ic = c.getContext('2d');
      ITEMS[id].draw(ic, 64, 64);
      slot.appendChild(c);
      const tag = document.createElement('span');
      tag.className = 'inv-tag';
      tag.textContent = ITEMS[id].name;
      slot.appendChild(tag);
    }
    // clicking a slot picks the object up; clicking it again sets it down
    slotEls.forEach((slot, i) => {
      slot.onclick = (ev) => {
        ev.stopPropagation();
        const id = state.inventory[i];
        if (!id) return;
        if (state.selected === id) {
          state.selected = null;
          say('You put the ' + ITEMS[id].name + ' back in the coat. ' + itemFlavour(id));
        } else {
          state.selected = id;
          say('You hold the ' + ITEMS[id].name + '. ' + itemFlavour(id) + ' Click a hotspot to use it.');
        }
        paintInventory();
      };
    });
  }

  function itemFlavour(id) {
    if (id === 'brass_key') return 'salt-green brass, teeth worn smooth by eleven years of a door not opening.';
    return 'a coil of iron wire wick, oilcloth still watertight. It smells faintly of lamp smoke.';
  }

  // ------------------------------------------------------------ typewriter

  function updateDialogue(dt) {
    if (state.typing) {
      state.typeTimer += dt;
      const step = 22;
      while (state.typeTimer > step && state.typeIndex < state.lineFull.length) {
        state.typeTimer -= step;
        state.typeIndex++;
      }
      state.line = state.lineFull.slice(0, state.typeIndex);
      if (state.typeIndex >= state.lineFull.length) state.typing = false;
      dialogueEl.textContent = state.line;
    } else if (dialogueEl.textContent !== state.line) {
      dialogueEl.textContent = state.line;
    }
    state.caret = (state.t / 400) % 2 < 1 ? '▌' : ' ';
    dialogueEl.dataset.caret = state.caret;
  }

  function skipTyping() {
    if (state.typing) {
      state.typing = false;
      state.typeIndex = state.lineFull.length;
      state.line = state.lineFull;
      dialogueEl.textContent = state.line;
    }
  }

  // ---------------------------------------------------------------- events

  function canvasPos(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height)
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPos(ev);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.hover = hitTest(p.x, p.y);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (ev) => {
    const p = canvasPos(ev);
    const h = hitTest(p.x, p.y);
    if (!h) {
      if (state.selected) {
        say('You wave the ' + ITEMS[state.selected].name + ' at empty air. Nothing takes it.');
        return;
      }
      say('Nothing there but cold air and old dust.');
      return;
    }
    if (state.selected) {
      useOn(h.id, state.selected);
      paintInventory();
      renderScene();
      return;
    }
    h.act();
    paintInventory();
    renderScene();
  });

  // right-click puts the held object down again
  canvas.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    if (state.selected) {
      const name = ITEMS[state.selected].name;
      state.selected = null;
      say('You put the ' + name + ' back in the coat.');
      paintInventory();
    }
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key;
    if (key === ' ' || key === 'Enter') {
      ev.preventDefault();
      skipTyping();
      return;
    }
    if (key === 'Escape') {
      state.selected = null;
      paintInventory();
      return;
    }
    if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
      ev.preventDefault();
      if (state.scene === 'quay' && state.flags.archive_open) goTo('archive');
      else if (state.scene === 'archive') goTo('quay');
      else say('The archive door is shut. The brass key would open it.');
      return;
    }
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 3) {
      const h = SCENE_DEFS[state.scene].hotspots[n - 1];
      if (!h) return;
      if (state.selected) useOn(h.id, state.selected);
      else h.act();
      paintInventory();
      renderScene();
    }
  });

  // ------------------------------------------------------------ main loop

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(64, now - last);
    last = now;
    state.t += dt;
    ctx.clearRect(0, 0, W, H);
    renderScene();
    drawHotspots();
    updateDialogue(dt);
    requestAnimationFrame(frame);
  }

  // --------------------------------------------------------------- boot

  function boot() {
    // deep-link / screenshot states
    const sc = params.get('scene');
    const inv = params.get('inv');
    if (inv) inv.split(',').forEach((id) => { if (ITEMS[id]) addItem(id); });
    if (params.get('crate') === '1') state.flags.crate_open = true;
    if (params.get('archive') === '1') state.flags.archive_open = true;
    if (params.get('lit') === '1') { state.flags.beacon_lit = true; }
    if (sc === 'archive') state.scene = 'archive';

    const msg = params.get('msg');
    if (msg) say(decodeURIComponent(msg));
    else if (state.scene === 'archive') say('The Sunken Archive. Salt has eaten the spines, but the ledgers held.');
    else say('The beacon of Vellmoor has been dark for eleven years. Amaranth waits by the water, as patient as fog.');

    renderScene();
    paintInventory();
    requestAnimationFrame(frame);
  }

  // expose a tiny handle for the screenshot harness
  window.__vellmoor = { state, say, goTo, addItem };

  boot();
})();
