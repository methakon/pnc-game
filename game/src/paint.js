// paint.js — vector painting helpers for "The Lantern of Vellmoor"
// Every shape is drawn with canvas paths. No images, no network, no fonts beyond generic families.

const Paint = (function () {
  const api = {};

  api.roundRect = roundRect;
  api.vgrad = vgrad;
  api.rgrad = rgrad;
  api.glow = glow;
  api.ridge = ridge;
  api.pine = pine;
  api.willow = willow;
  api.stoneWall = stoneWall;
  api.archGate = archGate;
  api.crystal = crystal;
  api.hero = hero;
  api.archivist = archivist;
  api.bookshelf = bookshelf;
  api.candle = candle;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function vgrad(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  function rgrad(ctx, x, y, r0, r1, stops) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  function glow(ctx, x, y, radius, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.55 : alpha;
    ctx.fillStyle = rgrad(ctx, x, y, 0, radius, [
      [0, color],
      [0.45, color],
      [1, 'rgba(0,0,0,0)']
    ]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function ridge(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.lineTo(1280, 760);
    ctx.lineTo(0, 760);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function pine(ctx, x, y, scale, tone) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2a1d16';
    ctx.fillRect(-7, -34, 14, 40);
    const tiers = [
      { w: 78, h: 96, y: -34, c: tone },
      { w: 60, h: 84, y: -104, c: tone },
      { w: 42, h: 72, y: -168, c: tone }
    ];
    for (const t of tiers) {
      ctx.beginPath();
      ctx.moveTo(0, t.y - t.h);
      ctx.lineTo(t.w / 2, t.y);
      ctx.lineTo(-t.w / 2, t.y);
      ctx.closePath();
      ctx.fillStyle = t.c;
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,20,14,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function willow(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#3a2a1d';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-4, -70, 6, -128);
    ctx.lineTo(22, -120);
    ctx.quadraticCurveTo(10, -60, 10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(46,110,74,0.85)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const bx = 16 + (i - 4) * 14;
      ctx.beginPath();
      ctx.moveTo(bx * 0.6, -118);
      ctx.quadraticCurveTo(bx * 1.5, -70, bx * 1.2 + 6, -18 - (i % 3) * 10);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(64,140,96,0.55)';
    ctx.beginPath();
    ctx.ellipse(4, -132, 66, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stoneWall(ctx, x, y, w, h, tone) {
    ctx.save();
    ctx.fillStyle = tone;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,16,20,0.35)';
    ctx.lineWidth = 2;
    let row = 0;
    for (let yy = y + 18; yy < y + h; yy += 26) {
      ctx.beginPath();
      ctx.moveTo(x + 2, yy);
      ctx.lineTo(x + w - 2, yy);
      ctx.stroke();
      const off = row % 2 === 0 ? 0 : 30;
      for (let xx = x + 30 + off; xx < x + w - 10; xx += 60) {
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx, yy - 26);
        ctx.stroke();
      }
      row++;
    }
    ctx.restore();
  }

  function archGate(ctx, x, y, w, h, opts) {
    const o = opts || {};
    const openness = o.open == null ? 0 : o.open;
    ctx.save();
    // recess behind the arch
    ctx.fillStyle = o.glowBehind || '#0b1016';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    if (openness > 0) {
      glow(ctx, x + w / 2, y + h * 0.55, 20 + 120 * openness, 'rgba(255,226,150,0.95)', 0.55 * openness);
    }
    // stone frame
    ctx.lineWidth = 26;
    ctx.strokeStyle = o.stone || '#5c6570';
    ctx.beginPath();
    ctx.moveTo(x + 13, y + h);
    ctx.lineTo(x + 13, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2 - 13, Math.PI, 0);
    ctx.lineTo(x + w - 13, y + h);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(230,240,255,0.16)';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + h);
    ctx.lineTo(x + 26, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2 - 26, Math.PI, 0);
    ctx.lineTo(x + w - 26, y + h);
    ctx.stroke();
    // two doors that swing apart
    const doorW = (w - 40) / 2;
    const swing = 1 - openness;
    ctx.save();
    ctx.translate(x + 20, y + w / 2);
    ctx.transform(1, 0, -0.55 * (1 - swing), 1, 0, 0);
    ctx.fillStyle = '#3b4a3f';
    roundRect(ctx, 0, 0, doorW, h - w / 2, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(x + w - 20, y + w / 2);
    ctx.transform(1, 0, 0.55 * (1 - swing), 1, -doorW, 0);
    ctx.fillStyle = '#3b4a3f';
    roundRect(ctx, 0, 0, doorW, h - w / 2, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.stroke();
    ctx.restore();
    // socket details
    if (o.sockets) {
      for (const s of o.sockets) {
        ctx.fillStyle = s.filled ? s.color : '#1b232b';
        ctx.strokeStyle = s.filled ? '#fff6d0' : '#7c8894';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (s.filled) glow(ctx, s.x, s.y, 44, s.color, 0.6);
      }
    }
    ctx.restore();
  }

  function crystal(ctx, x, y, s, color, spin) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin || 0);
    ctx.scale(s, s);
    const g = ctx.createLinearGradient(-14, -24, 14, 24);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(15, -4);
    ctx.lineTo(9, 24);
    ctx.lineTo(-9, 24);
    ctx.lineTo(-15, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.restore();
  }

  // The player character: Wren, a lantern-keeper in a patched coat.
  function hero(ctx, x, y, scale, t, mood) {
    const bob = Math.sin(t / 520) * 3;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 40, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // legs
    ctx.fillStyle = '#26313d';
    ctx.fillRect(-19, -74, 15, 76);
    ctx.fillRect(6, -74, 15, 76);
    ctx.fillStyle = '#171e26';
    roundRect(ctx, -23, -6, 21, 12, 4);
    ctx.fill();
    roundRect(ctx, 4, -6, 21, 12, 4);
    ctx.fill();

    // coat
    const coat = vgrad(ctx, -40, -190, 40, -60, [
      [0, '#4d6f8b'],
      [1, '#2c4356']
    ]);
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-30, -186);
    ctx.lineTo(30, -186);
    ctx.lineTo(38, -72);
    ctx.lineTo(-38, -72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,20,28,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // patch
    ctx.fillStyle = '#8a6b46';
    ctx.beginPath();
    ctx.moveTo(10, -140);
    ctx.lineTo(26, -146);
    ctx.lineTo(28, -120);
    ctx.lineTo(12, -116);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,28,16,0.6)';
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // belt
    ctx.fillStyle = '#1c242c';
    ctx.fillRect(-38, -110, 76, 10);
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(-7, -112, 14, 14);

    // arms
    ctx.strokeStyle = '#3f5f79';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -176);
    ctx.quadraticCurveTo(-52, -140, -48, -104);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, -176);
    ctx.quadraticCurveTo(52, -142, 46, -108);
    ctx.stroke();

    // lantern in left hand
    ctx.strokeStyle = '#6b5a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-48, -104);
    ctx.lineTo(-48, -92);
    ctx.stroke();
    const lampX = -48;
    const lampY = -74;
    ctx.fillStyle = 'rgba(255,214,130,0.95)';
    roundRect(ctx, lampX - 11, lampY - 14, 22, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#4a3a24';
    ctx.lineWidth = 3;
    roundRect(ctx, lampX - 13, lampY - 17, 26, 32, 6);
    ctx.stroke();
    glow(ctx, lampX, lampY, 46, 'rgba(255,205,120,0.9)', 0.45);

    // head
    ctx.fillStyle = '#e8b48c';
    ctx.beginPath();
    ctx.ellipse(0, -206, 21, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // hair
    ctx.fillStyle = '#3c2a1e';
    ctx.beginPath();
    ctx.moveTo(-22, -212);
    ctx.quadraticCurveTo(-6, -240, 22, -214);
    ctx.quadraticCurveTo(16, -226, -2, -228);
    ctx.quadraticCurveTo(-16, -228, -22, -212);
    ctx.fill();

    // eyes look toward cursor-ish
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-7, -206, 2.6, 0, Math.PI * 2);
    ctx.arc(7, -206, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // mouth changes with mood
    ctx.strokeStyle = '#8a5a44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (mood === 'happy') {
      ctx.arc(0, -196, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (mood === 'sad') {
      ctx.arc(0, -189, 6, 1.15 * Math.PI, 1.85 * Math.PI);
    } else {
      ctx.moveTo(-5, -195);
      ctx.lineTo(5, -195);
    }
    ctx.stroke();

    // scarf
    ctx.fillStyle = '#a4433f';
    ctx.beginPath();
    ctx.moveTo(-22, -188);
    ctx.quadraticCurveTo(0, -176, 22, -188);
    ctx.lineTo(20, -178);
    ctx.quadraticCurveTo(0, -166, -20, -178);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Amaranth, the archivist ghost who gives the quest.
  function archivist(ctx, x, y, scale, t) {
    const float = Math.sin(t / 700) * 7;
    ctx.save();
    ctx.translate(x, y + float);
    ctx.scale(scale, scale);
    glow(ctx, 0, -120, 130, 'rgba(150,200,255,0.5)', 0.4);
    // robe body, translucent, no legs
    const g = ctx.createLinearGradient(0, -210, 0, 0);
    g.addColorStop(0, 'rgba(196,222,255,0.92)');
    g.addColorStop(1, 'rgba(110,150,210,0.08)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-34, -180);
    ctx.lineTo(34, -180);
    ctx.quadraticCurveTo(56, -80, 10, 0);
    ctx.quadraticCurveTo(-30, -30, -56, -80);
    ctx.closePath();
    ctx.fill();
    // hood
    ctx.fillStyle = 'rgba(210,232,255,0.95)';
    ctx.beginPath();
    ctx.moveTo(-30, -178);
    ctx.quadraticCurveTo(-34, -238, 0, -246);
    ctx.quadraticCurveTo(34, -238, 30, -178);
    ctx.closePath();
    ctx.fill();
    // face void with two eyes
    ctx.fillStyle = 'rgba(24,40,64,0.92)';
    ctx.beginPath();
    ctx.ellipse(0, -204, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8f2ff';
    ctx.beginPath();
    ctx.ellipse(-7, -206, 3.2, 4.6, 0, 0, Math.PI * 2);
    ctx.ellipse(7, -206, 3.2, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, -7, -206, 12, 'rgba(200,245,255,0.9)', 0.5);
    glow(ctx, 7, -206, 12, 'rgba(200,245,255,0.9)', 0.5);
    // holding a book
    ctx.fillStyle = '#5b3f2a';
    ctx.save();
    ctx.translate(0, -120);
    ctx.rotate(-0.12);
    ctx.fillRect(-26, -10, 52, 34);
    ctx.fillStyle = '#e6dcc4';
    ctx.fillRect(-22, -6, 44, 26);
    ctx.restore();
    ctx.restore();
  }

  function bookshelf(ctx, x, y, w, h) {
    ctx.fillStyle = '#3b2a1e';
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    const shelfCount = 4;
    const shelfH = h / shelfCount;
    for (let s = 0; s < shelfCount; s++) {
      const sy = y + s * shelfH;
      let bx = x + 10;
      let i = 0;
      while (bx < x + w - 22) {
        const bw = 12 + ((i * 7 + s * 5) % 14);
        const bh = shelfH - 18 - ((i * 3 + s) % 12);
        const palette = ['#8c3b34', '#39586e', '#7d6a3a', '#4b6b4b', '#6a4a6a', '#8a7a5a'];
        ctx.fillStyle = palette[(i + s * 3) % palette.length];
        ctx.fillRect(bx, sy + shelfH - 8 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(bx + 2, sy + shelfH - 8 - bh + 4, 2, bh - 8);
        bx += bw + 3;
        i++;
      }
      ctx.fillStyle = '#2a1d14';
      ctx.fillRect(x + 4, sy + shelfH - 8, w - 8, 8);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 6);
    ctx.stroke();
  }

  function candle(ctx, x, y, t, seed) {
    const flick = 0.82 + Math.sin(t / 130 + (seed || 0)) * 0.18;
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(x - 5, y - 30, 10, 30);
    glow(ctx, x, y - 38, 60 * flick, 'rgba(255,190,90,0.85)', 0.5);
    ctx.fillStyle = 'rgba(255,215,130,0.95)';
    ctx.beginPath();
    ctx.ellipse(x, y - 40, 5 * flick, 11 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return api;
})();
