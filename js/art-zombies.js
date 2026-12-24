/* ============================================================
 *  奶龙大战僵尸 — 高清手绘卡通僵尸与 BOSS 渲染引擎 (js/art-zombies.js)
 *  全量 33 种 AI 手绘欧美卡通僵尸 + 双 BOSS（僵尸大王 & 罐中王）
 *  特色定制：投篮僵尸（银灰中分头 + 黑白条纹内搭 + 黑色背带裤 + 旋转篮球）
 *  已移除全部旧版矢量占位绘制，仅渲染最终版高清美术资源与动态特效
 *  ========================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var B = null; // 绑定上下文：{ ctx, roundRect, clamp, cellY, FONT, PVZ_ZOMBIES, drawPvzPlantShape }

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
    sg.addColorStop(0, 'rgba(10,16,10,0.38)');
    sg.addColorStop(0.65, 'rgba(10,16,10,0.16)');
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
      c.beginPath(); c.ellipse(-2, -52, 26, 46, 0, 0, TAU); c.fill();
    }
    if (z.freezeT > 0) {
      c.fillStyle = 'rgba(155,228,255,0.48)';
      B.roundRect(c, -30, -98, 60, 98, 12); c.fill();
      ink(c, '#9CE4FF', 2);
      c.font = 'bold 12px ' + B.FONT; c.textAlign = 'center'; c.fillStyle = '#E0F7FF';
      c.fillText('❄' + Math.ceil(z.freezeT), 0, -108);
    }
    if (z.hitFlash > 0) {
      c.fillStyle = 'rgba(255,255,255,' + (z.hitFlash / 0.1 * 0.4) + ')';
      c.beginPath(); c.ellipse(-2, -52, 24, 44, 0, 0, TAU); c.fill();
    }
    if (z.charmed) {
      c.fillStyle = '#FF7AC8';
      c.font = 'bold 16px ' + B.FONT; c.textAlign = 'center';
      c.save(); c.scale(-1, 1); c.fillText('♥', 0, -106 + Math.sin(t * 4) * 3); c.restore();
    }
  }

  /* ---- 高清 AI 手绘卡通僵尸精灵 + 分型动态行走/啃咬/弹跳/气场特效 ---- */
  function drawZombieSprite(c, img, z, t) {
    var eating = !!z.eating;
    var isDisco = (z.type === 'dancing' || z.type === 'backup');
    var isAqua = (z.type === 'duckytube' || z.type === 'snorkel' || z.type === 'dolphinrider');
    var isIceVeh = (z.type === 'zomboni' || z.type === 'bobsled');
    var isGiant = (z.type === 'gargantuar' || z.type === 'gargantuar_red');
    var isEnraged = !!(z.enraged || z.red || z.type === 'gargantuar_red');

    var freq = z.catapult ? 6.4 : (isDisco ? 7.0 : (z.small ? 8.2 : (isGiant ? 3.4 : 5.2)));
    var stride = Math.sin(t * freq + z.seed);
    var bob = eating ? Math.abs(Math.sin(t * 12 + z.seed)) * 3.0 : Math.abs(stride) * (isGiant ? 5.2 : 4.2);
    var rot = eating ? (-0.09 + Math.sin(t * 13 + z.seed) * 0.09) : (stride * (isDisco ? 0.095 : 0.055));
    var sx = eating ? (1 + Math.sin(t * 13 + z.seed) * 0.055) : (1 - Math.abs(stride) * 0.025);
    var sy = eating ? (1 - Math.sin(t * 13 + z.seed) * 0.045) : (1 + Math.abs(stride) * 0.032);
    var lift = 0;

    if (z.catapult) {
      var throwK = (z.throwT && z.throwT > 0) ? Math.sin(B.clamp(z.throwT / 0.45, 0, 1) * Math.PI) : 0;
      rot = stride * 0.04 + throwK * 0.16;
      bob = Math.abs(stride) * 2.4;
    } else if (isIceVeh) {
      bob = Math.abs(Math.sin(t * 16 + z.seed)) * 1.4;
      rot = Math.sin(t * 14 + z.seed) * 0.015;
    } else if (z.flying) {
      lift = 26 + Math.sin(t * 3.2 + z.seed) * 5.5;
      rot = Math.sin(t * 2.4 + z.seed) * 0.06;
    } else if ((z.type === 'polevault' || z.type === 'pogo') && (z.jumps > 0 || z.vaultT > 0)) {
      z.vaultT = z.vaultT || 0;
      lift = z.vaultT > 0
        ? Math.sin(B.clamp(z.vaultT / 0.45, 0, 1) * Math.PI) * 56
        : (z.type === 'pogo' ? Math.abs(Math.sin(t * 7.2 + z.seed)) * 20 : 0);
    } else if (isAqua) {
      bob = Math.sin(t * 3.2 + z.seed) * 3.2;
      rot = Math.sin(t * 2.6 + z.seed) * 0.05;
    }

    var shScale = B.clamp(1 - lift / 120, 0.45, 1);
    drawSoftShadow(c, 0, 2, ((z.vehicle || z.catapult || isGiant) ? 44 : 27) * shScale, 8.5 * shScale);

    if (isAqua && !z.dying) {
      var wr = (t * 0.85 + z.seed) % 1;
      c.strokeStyle = 'rgba(205,245,255,' + ((1 - wr) * 0.46).toFixed(2) + ')';
      c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 1, 18 + wr * 26, 5 + wr * 7, 0, 0, TAU); c.stroke();
    }
    if (isEnraged && !z.dying) {
      var rg = c.createRadialGradient(0, -52, 8, 0, -52, 56);
      rg.addColorStop(0, 'rgba(255,55,40,' + (0.22 + 0.1 * Math.sin(t * 8)).toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255,30,20,0)');
      c.fillStyle = rg;
      c.beginPath(); c.arc(0, -52, 56, 0, TAU); c.fill();
    }
    if (isDisco && !z.dying) {
      for (var di = 0; di < 2; di++) {
        var da = t * 2.4 + z.seed + di * Math.PI;
        c.fillStyle = 'rgba(255,235,125,' + (0.45 + 0.45 * Math.sin(t * 6 + di)).toFixed(2) + ')';
        c.beginPath(); c.arc(Math.cos(da) * 30, -68 + Math.sin(da * 1.3) * 14, 2.4, 0, TAU); c.fill();
      }
    }
    if (isIceVeh && !z.dying) {
      var sp = (t * 1.4 + z.seed) % 1;
      c.fillStyle = 'rgba(220,242,255,' + ((1 - sp) * 0.48).toFixed(2) + ')';
      c.beginPath(); c.arc(28 + sp * 18, -58 - sp * 22, 5 + sp * 7, 0, TAU); c.fill();
    }
    if (z.bungee) {
      c.strokeStyle = '#D4B475'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -86); c.lineTo(0, -340); c.stroke();
    }

    var sz = (z.catapult || z.vehicle) ? 120 : (isGiant ? 122 : (z.type === 'vaseboss' ? 126 : 108));

    c.save();
    c.translate(0, -bob - lift);
    c.rotate(rot);
    c.scale(sx, sy);
    c.drawImage(img, -sz / 2, -sz + 8, sz, sz);
    c.restore();

    if (z.charmed && !z.dying) {
      var hp = (t * 1.2 + z.seed) % 1;
      c.save();
      c.fillStyle = 'rgba(255,110,195,' + ((1 - hp) * 0.9).toFixed(2) + ')';
      c.font = 'bold 14px ' + B.FONT;
      c.textAlign = 'center';
      c.fillText('♥', Math.sin(t * 4) * 10, -92 - hp * 22);
      c.restore();
    }

    drawZombieStatusFx(c, z, t);
  }

  /* ---- 经典 33 种僵尸总绘制（纯高清精灵，零旧版矢量回退） ---- */
  function drawPvzZombie(z, t) {
    var c = B.ctx;
    t = t || 0;
    var baseY = B.cellY(z.row) + 34 + (z.yOff || 0);

    c.save();
    c.translate(z.x, baseY);

    if (z.small) c.scale(0.68, 0.68);
    else if (z.big) c.scale(1.42, 1.42);
    if (z.charmed) c.scale(-1, 1);

    // 1. 僵王博士机甲
    if (z.type === 'zomboss') {
      var zbImg = global.NLSprites && global.NLSprites.getZombie('zomboss');
      if (zbImg) {
        if (z.dying) {
          c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
          c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
        }
        drawSoftShadow(c, 0, 4, 48, 12);
        var zbBob = Math.sin(t * 3) * 3;
        c.drawImage(zbImg, -68, -132 + zbBob, 136, 136);
        drawZombieStatusFx(c, z, t);
      }
      c.restore();
      return;
    }

    // 2. 死亡倒地旋转 + 淡出
    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.9);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    // 3. 矿工僵尸潜地移动时的土堆状态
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

    // 4. 渲染高清 AI 手绘僵尸透明精灵
    var spKey = z.type || 'normal';
    var spImg = global.NLSprites && (global.NLSprites.getZombie(spKey) || global.NLSprites.getZombie('normal'));
    if (spImg) {
      drawZombieSprite(c, spImg, z, t);
    }
    c.restore();
  }

  /* ---- BOSS 绘制（僵尸大王 & 隐藏 BOSS 罐中王，纯高清精灵） ---- */
  function drawBoss(z, t) {
    var c = B.ctx;
    t = t || 0;
    c.save();
    c.translate(z.x, B.cellY(z.row) + 42);
    c.scale(1.92, 1.92);

    drawSoftShadow(c, 0, 2, 38, 10);

    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    var bossKey = z.type === 'vaseboss' ? 'vaseboss' : (z.type === 'zomboss' ? 'zomboss' : 'boss');
    var bossImg = global.NLSprites && global.NLSprites.getZombie(bossKey);
    if (bossImg) {
      var bBob = Math.sin(t * 2.8 + (z.seed || 0)) * 2.5;
      var actTilt = z.action === 'smash' ? -0.14 : (z.action === 'summon' ? Math.sin(t * 12) * 0.06 : Math.sin(t * 2.2) * 0.03);
      c.save();
      c.translate(0, bBob);
      c.rotate(actTilt);
      c.drawImage(bossImg, -68, -134, 136, 136);
      c.restore();
      if (z.phase === 2) {
        c.fillStyle = 'rgba(255,55,55,' + (0.12 + Math.sin(t * 6) * 0.06) + ')';
        c.beginPath(); c.ellipse(0, -68, 52, 70, 0, 0, TAU); c.fill();
      }
      if (z.vaseShield > 0) {
        var pulseS = 1 + Math.sin(t * 6) * 0.03;
        c.strokeStyle = 'rgba(130,224,255,0.92)'; c.lineWidth = 3.5;
        c.fillStyle = 'rgba(100,200,255,0.16)';
        c.beginPath(); c.ellipse(0, -64, 56 * pulseS, 68 * pulseS, 0, 0, TAU); c.fill(); c.stroke();
      }
      if (z.hitFlash > 0) {
        c.fillStyle = 'rgba(255,255,255,' + (z.hitFlash / 0.1 * 0.32) + ')';
        c.beginPath(); c.ellipse(0, -68, 42, 64, 0, 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  /* ---- 主菜单右侧招牌角色（仅使用高清中分背带裤投篮僵尸） ---- */
  function drawZombieHead(t) {
    var c = B.ctx;
    var catImg = global.NLSprites && global.NLSprites.getZombie('catapult');
    if (!catImg) return;
    t = t || 0;
    var groove = Math.sin(t * 5.2);
    c.save();
    c.translate(0, 6 + Math.abs(groove) * -3);
    c.rotate(groove * 0.04);
    c.drawImage(catImg, -62, -62, 124, 124);
    c.restore();
  }

  /* ---- 统一分发 ---- */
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
