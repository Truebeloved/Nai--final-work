/* ============================================================
 *  奶龙大战僵尸 — 高清手绘卡通僵尸与 BOSS 渲染引擎 (js/art-zombies.js)
 *  全量 33 种 AI 手绘欧美卡通僵尸 + 双 BOSS（僵尸大王 & 罐中王）
 *  特色定制：投篮僵尸（银灰中分头 + 黑白条纹内搭 + 黑色背带裤 + 旋转篮球）
 *  脚底贴地锚定与行走重心动画：非浮空僵尸严格踩实地面阴影，杜绝悬浮感
 *  ========================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var B = null; // 绑定上下文：{ ctx, roundRect, clamp, cellY, getCellH, FONT, PVZ_ZOMBIES, drawPvzPlantShape }

  function bind(bindings) {
    B = bindings;
  }

  function ink(c, col, lw) {
    c.strokeStyle = col || '#23202A';
    c.lineWidth = lw ? Math.min(lw, 1.55) : 1.35;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }

  function drawSoftShadow(c, x, y, rx, ry) {
    var sg = c.createRadialGradient(x, y, 2, x, y, rx);
    sg.addColorStop(0, 'rgba(10,16,10,0.42)');
    sg.addColorStop(0.65, 'rgba(10,16,10,0.18)');
    sg.addColorStop(1, 'rgba(10,16,10,0)');
    c.fillStyle = sg;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  }

  /* ---- 精致旋转篮球绘制（投篮僵尸飞行弹道） ---- */
  function drawBasketball(x, y, r, rot) {
    var c = B.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    var g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r);
    g.addColorStop(0, '#FFA844');
    g.addColorStop(0.55, '#E86A1A');
    g.addColorStop(1, '#A63C08');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    c.strokeStyle = '#2B180C';
    c.lineWidth = Math.max(1.2, r * 0.13);
    c.beginPath();
    c.moveTo(-r, 0); c.lineTo(r, 0);
    c.moveTo(0, -r); c.lineTo(0, r);
    c.stroke();
    c.beginPath();
    c.arc(-r * 0.72, 0, r * 0.72, -0.78, 0.78);
    c.stroke();
    c.beginPath();
    c.arc(r * 0.72, 0, r * 0.72, Math.PI - 0.78, Math.PI + 0.78);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    ink(c, '#3B1E08', Math.max(1.4, r * 0.14));
    c.fillStyle = 'rgba(255,245,210,0.35)';
    c.beginPath();
    c.ellipse(-r * 0.3, -r * 0.35, r * 0.28, r * 0.16, -0.5, 0, TAU);
    c.fill();
    c.restore();
  }

  /* ---- 僵尸异常状态特效（减速 / 冻结 / 受击闪白 / 魅惑） ---- */
  function drawZombieStatusFx(c, z, t) {
    if (z.slowT > 0) {
      c.fillStyle = 'rgba(110,205,255,0.28)';
      c.beginPath(); c.ellipse(-2, -48, 26, 44, 0, 0, TAU); c.fill();
    }
    if (z.freezeT > 0) {
      c.fillStyle = 'rgba(155,228,255,0.48)';
      B.roundRect(c, -30, -94, 60, 94, 12); c.fill();
      ink(c, '#9CE4FF', 2);
      c.font = 'bold 12px ' + B.FONT; c.textAlign = 'center'; c.fillStyle = '#E0F7FF';
      c.fillText('❄' + Math.ceil(z.freezeT), 0, -104);
    }
    if (z.hitFlash > 0) {
      c.fillStyle = 'rgba(255,255,255,' + (z.hitFlash / 0.1 * 0.4) + ')';
      c.beginPath(); c.ellipse(-2, -48, 24, 42, 0, 0, TAU); c.fill();
    }
    if (z.charmed) {
      c.fillStyle = '#FF7AC8';
      c.font = 'bold 16px ' + B.FONT; c.textAlign = 'center';
      c.save(); c.scale(-1, 1); c.fillText('♥', 0, -102 + Math.sin(t * 4) * 3); c.restore();
    }
  }

  /* ---- 高清 AI 手绘卡通僵尸精灵 + 贴地重心行走/啃咬/弹跳/气场特效 ---- */
  function drawZombieSprite(c, img, z, t) {
    var eating = !!z.eating;
    var isDisco = (z.type === 'dancing' || z.type === 'backup');
    var isAqua = (z.type === 'duckytube' || z.type === 'snorkel' || z.type === 'dolphinrider');
    var isIceVeh = (z.type === 'zomboni' || z.type === 'bobsled');
    var isGiant = (z.type === 'gargantuar' || z.type === 'gargantuar_red');
    var isEnraged = !!(z.enraged || z.red || z.type === 'gargantuar_red');

    var freq = z.catapult ? 6.0 : (isDisco ? 6.6 : (z.small ? 7.6 : (isGiant ? 3.2 : 5.0)));
    var stride = Math.sin(t * freq + z.seed);
    var stepAbs = Math.abs(stride);

    // 脚底贴地核心：普通陆地僵尸 bob = 0（脚底永远稳踩在阴影上），仅通过以脚底为轴的摇摆与膝部微压表现步伐！
    var rot = eating ? (-0.08 + Math.sin(t * 13 + z.seed) * 0.085) : (stride * (isDisco ? 0.075 : 0.042));
    var sx = eating ? (1 + Math.sin(t * 13 + z.seed) * 0.045) : (1 + stepAbs * 0.022);
    var sy = eating ? (1 - Math.sin(t * 13 + z.seed) * 0.04) : (1 - stepAbs * 0.028);
    var lift = 0;

    if (z.catapult) {
      var throwK = (z.throwT && z.throwT > 0) ? Math.sin(B.clamp(z.throwT / 0.45, 0, 1) * Math.PI) : 0;
      rot = stride * 0.022 + throwK * 0.14;
      sx = 1 + stepAbs * 0.012;
      sy = 1 - stepAbs * 0.015;
    } else if (isIceVeh) {
      rot = Math.sin(t * 14 + z.seed) * 0.012;
      sx = 1 + Math.abs(Math.sin(t * 16 + z.seed)) * 0.012;
      sy = 1 - Math.abs(Math.sin(t * 16 + z.seed)) * 0.014;
    } else if (z.flying) {
      // 真正浮空的气球僵尸
      lift = 24 + Math.sin(t * 3.2 + z.seed) * 5.0;
      rot = Math.sin(t * 2.4 + z.seed) * 0.06;
      sx = 1; sy = 1;
    } else if ((z.type === 'polevault' || z.type === 'pogo') && (z.jumps > 0 || z.vaultT > 0)) {
      // 撑杆跳仅在腾空越障时离地；跳跳僵尸持跳跳杆时规律弹跳
      z.vaultT = z.vaultT || 0;
      lift = z.vaultT > 0
        ? Math.sin(B.clamp(z.vaultT / 0.45, 0, 1) * Math.PI) * 54
        : (z.type === 'pogo' ? Math.abs(Math.sin(t * 7.0 + z.seed)) * 18 : 0);
    } else if (isAqua) {
      // 涉水僵尸随水波轻微浮沉
      lift = Math.sin(t * 3.0 + z.seed) * 1.8;
      rot = Math.sin(t * 2.4 + z.seed) * 0.045;
    }

    // 地面柔和接触投影（位于 y = 0 脚底正下方；仅真正浮空/跳起时缩小）
    var shScale = B.clamp(1 - lift / 120, 0.45, 1);
    drawSoftShadow(c, 0, 1, ((z.vehicle || z.catapult || isGiant) ? 42 : 25) * shScale, 7.5 * shScale);

    if (isAqua && !z.dying) {
      var wr = (t * 0.85 + z.seed) % 1;
      c.strokeStyle = 'rgba(205,245,255,' + ((1 - wr) * 0.46).toFixed(2) + ')';
      c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 1, 18 + wr * 26, 5 + wr * 7, 0, 0, TAU); c.stroke();
    }
    if (isEnraged && !z.dying) {
      var rg = c.createRadialGradient(0, -48, 8, 0, -48, 54);
      rg.addColorStop(0, 'rgba(255,55,40,' + (0.22 + 0.1 * Math.sin(t * 8)).toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255,30,20,0)');
      c.fillStyle = rg;
      c.beginPath(); c.arc(0, -48, 54, 0, TAU); c.fill();
    }
    if (isDisco && !z.dying) {
      for (var di = 0; di < 2; di++) {
        var da = t * 2.4 + z.seed + di * Math.PI;
        c.fillStyle = 'rgba(255,235,125,' + (0.45 + 0.45 * Math.sin(t * 6 + di)).toFixed(2) + ')';
        c.beginPath(); c.arc(Math.cos(da) * 30, -66 + Math.sin(da * 1.3) * 14, 2.4, 0, TAU); c.fill();
      }
    }
    if (isIceVeh && !z.dying) {
      var sp = (t * 1.4 + z.seed) % 1;
      c.fillStyle = 'rgba(220,242,255,' + ((1 - sp) * 0.48).toFixed(2) + ')';
      c.beginPath(); c.arc(28 + sp * 18, -56 - sp * 22, 5 + sp * 7, 0, TAU); c.fill();
    }
    if (z.bungee) {
      c.strokeStyle = '#D4B475'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -86); c.lineTo(0, -340); c.stroke();
    }

    var sz = (z.catapult || z.vehicle) ? 116 : (isGiant ? 118 : (z.type === 'vaseboss' ? 124 : 102));

    // 以脚底 (0, -lift) 为锚点做旋转与伸缩，确保鞋底牢牢踩在投影中心！
    c.save();
    c.translate(0, -lift);
    c.rotate(rot);
    c.scale(sx, sy);
    c.drawImage(img, -sz / 2, -sz + 3, sz, sz);
    c.restore();

    if (z.charmed && !z.dying) {
      var hp = (t * 1.2 + z.seed) % 1;
      c.save();
      c.fillStyle = 'rgba(255,110,195,' + ((1 - hp) * 0.9).toFixed(2) + ')';
      c.font = 'bold 14px ' + B.FONT;
      c.textAlign = 'center';
      c.fillText('♥', Math.sin(t * 4) * 10, -88 - hp * 22);
      c.restore();
    }

    drawZombieStatusFx(c, z, t);
  }

  /* ---- 经典 33 种僵尸总绘制（纯高清精灵 + 动态行高贴地锚定） ---- */
  function drawPvzZombie(z, t) {
    var c = B.ctx;
    t = t || 0;
    var ch = B.getCellH ? B.getCellH() : 102;
    var baseY = B.cellY(z.row) + ch * 0.43 + (z.yOff || 0);

    c.save();
    c.translate(z.x, baseY);

    if (z.small) c.scale(0.68, 0.68);
    else if (z.big) c.scale(1.38, 1.38);
    if (z.charmed) c.scale(-1, 1);

    if (z.type === 'zomboss') {
      var zbImg = global.NLSprites && global.NLSprites.getZombie('zomboss');
      if (zbImg) {
        if (z.dying) {
          c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
          c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
        }
        drawSoftShadow(c, 0, 2, 48, 11);
        var zbComp = Math.sin(t * 2.6) * 0.018;
        c.save();
        c.scale(1 - zbComp, 1 + zbComp);
        c.drawImage(zbImg, -68, -133, 136, 136);
        c.restore();
        drawZombieStatusFx(c, z, t);
      }
      c.restore();
      return;
    }

    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.9);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    if (z.digging) {
      var wobble = Math.sin(t * 14 + z.seed) * 2.5;
      c.fillStyle = '#6E4A2A';
      c.beginPath(); c.ellipse(wobble, -4, 28, 12, 0, Math.PI, TAU); c.closePath(); c.fill();
      ink(c, '#3D2512', 1.6);
      c.fillStyle = '#9B6F42';
      c.beginPath(); c.arc(-10 + wobble, -7, 4.5, 0, TAU); c.arc(8 - wobble, -6, 4, 0, TAU); c.fill();
      c.restore();
      return;
    }

    var spKey = z.type || 'normal';
    var spImg = global.NLSprites && (global.NLSprites.getZombie(spKey) || global.NLSprites.getZombie('normal'));
    if (spImg) {
      drawZombieSprite(c, spImg, z, t);
    }
    c.restore();
  }

  /* ---- BOSS 绘制（僵尸大王 & 隐藏 BOSS 罐中王，脚底稳踩地面，沉重机械感） ---- */
  function drawBoss(z, t) {
    var c = B.ctx;
    t = t || 0;
    var ch = B.getCellH ? B.getCellH() : 102;
    c.save();
    c.translate(z.x, B.cellY(z.row) + ch * 0.45);
    c.scale(1.88, 1.88);

    drawSoftShadow(c, 0, 1, 40, 10);

    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    var bossKey = z.type === 'vaseboss' ? 'vaseboss' : (z.type === 'zomboss' ? 'zomboss' : 'boss');
    var bossImg = global.NLSprites && global.NLSprites.getZombie(bossKey);
    if (bossImg) {
      // 以脚底 (0, 0) 为锚点做沉重呼吸压缩，杜绝巨型 BOSS 浮空感！
      var comp = Math.sin(t * 2.4 + (z.seed || 0)) * 0.018;
      var actTilt = z.action === 'smash' ? -0.14 : (z.action === 'summon' ? Math.sin(t * 12) * 0.05 : Math.sin(t * 2.0) * 0.02);
      c.save();
      c.rotate(actTilt);
      c.scale(1 - comp, 1 + comp);
      c.drawImage(bossImg, -68, -133, 136, 136);
      c.restore();
      if (z.phase === 2) {
        c.fillStyle = 'rgba(255,55,55,' + (0.12 + Math.sin(t * 6) * 0.06) + ')';
        c.beginPath(); c.ellipse(0, -66, 52, 68, 0, 0, TAU); c.fill();
      }
      if (z.vaseShield > 0) {
        var pulseS = 1 + Math.sin(t * 6) * 0.03;
        c.strokeStyle = 'rgba(130,224,255,0.92)'; c.lineWidth = 3.5;
        c.fillStyle = 'rgba(100,200,255,0.16)';
        c.beginPath(); c.ellipse(0, -64, 56 * pulseS, 68 * pulseS, 0, 0, TAU); c.fill(); c.stroke();
      }
      if (z.hitFlash > 0) {
        c.fillStyle = 'rgba(255,255,255,' + (z.hitFlash / 0.1 * 0.32) + ')';
        c.beginPath(); c.ellipse(0, -66, 42, 62, 0, 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  /* ---- 主菜单右侧招牌角色（高清中分背带裤投篮僵尸） ---- */
  function drawZombieHead(t) {
    var c = B.ctx;
    var catImg = global.NLSprites && global.NLSprites.getZombie('catapult');
    if (!catImg) return;
    t = t || 0;
    var groove = Math.sin(t * 5.2);
    c.save();
    c.translate(0, 8);
    c.rotate(groove * 0.035);
    c.scale(1 + Math.abs(groove) * 0.02, 1 - Math.abs(groove) * 0.02);
    c.drawImage(catImg, -62, -62, 124, 124);
    c.restore();
  }

  function drawZombie(z, t) {
    if (z.type === 'vaseboss') { drawBoss(z, t); return; }
    if (z.isBoss && !z.cls) { drawBoss(z, t); return; }
    drawPvzZombie(z, t);
  }

  global.NLZombieArt = {
    bind: bind,
    drawBasketball: drawBasketball,
    drawPvzZombie: drawPvzZombie,
    drawZombie: drawZombie,
    drawBoss: drawBoss,
    drawZombieHead: drawZombieHead
  };
})(window);
