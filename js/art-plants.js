/* ============================================================
 *  奶龙大战僵尸 — 高清手绘奶龙植物渲染与动态特效引擎 (js/art-plants.js)
 *  全量 50 株 AI 手绘奶龙植物立绘 + 专属分型弹性动画/光环/水波/火力特效
 *  已移除全部旧版矢量占位绘制，仅渲染最终版高清美术资源
 *  ========================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var B = null; // 绑定上下文：{ ctx, roundRect, clamp, rand, FONT, PLANTS }

  function bind(bindings) {
    B = bindings;
  }

  function inkStroke(c, col, lw) {
    c.strokeStyle = col || 'rgba(110,62,12,0.52)';
    c.lineWidth = lw ? Math.min(lw, 1.55) : 1.15;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }

  /* ---- 冰霜雪花粒子特效 ---- */
  function drawSnowflake(x, y, r, rot, color) {
    var c = B.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.strokeStyle = color || '#FFFFFF';
    c.lineWidth = 1.9;
    c.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath();
      c.moveTo(-r, 0);
      c.lineTo(r, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(r * 0.55, -r * 0.28);
      c.lineTo(r * 0.78, 0);
      c.lineTo(r * 0.55, r * 0.28);
      c.stroke();
    }
    c.restore();
  }

  /* ---- 防御植物受击裂纹叠加特效 ---- */
  function drawDamageCracks(c, hpRatio) {
    if (hpRatio >= 0.68) return;
    c.save();
    c.strokeStyle = 'rgba(72,38,14,0.82)';
    c.lineWidth = 2.0;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-12, -16); c.lineTo(-4, -8); c.lineTo(-9, 2);
    c.stroke();
    if (hpRatio < 0.36) {
      c.beginPath();
      c.moveTo(10, -20); c.lineTo(4, -10); c.lineTo(13, -1); c.lineTo(6, 12);
      c.moveTo(-10, 6); c.lineTo(-2, 16);
      c.stroke();
    }
    c.restore();
  }

  /* ---- 未装填土豆奶：埋土蓄能状态（武装后弹出高清土豆奶立绘） ---- */
  function drawBuriedPotatoMine(c, t, seed) {
    var blink = 0.45 + 0.55 * Math.sin(t * 6.5 + seed);
    c.save();
    var mg = c.createLinearGradient(0, 14, 0, 34);
    mg.addColorStop(0, '#9B6B3E');
    mg.addColorStop(1, '#5D3A1A');
    c.fillStyle = mg;
    c.beginPath();
    c.ellipse(0, 26, 26, 12, 0, Math.PI, TAU);
    c.closePath();
    c.fill();
    inkStroke(c, '#3C220C', 1.5);
    // 露土闪烁天线
    c.strokeStyle = '#6B4E2E';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, 14);
    c.lineTo(0, 2);
    c.stroke();
    c.fillStyle = 'rgba(255,95,70,' + (0.4 + blink * 0.6).toFixed(2) + ')';
    c.beginPath();
    c.arc(0, 0, 4.5, 0, TAU);
    c.fill();
    c.restore();
  }

  /* ---- 主菜单 3D 标志奶龙英雄立绘（仅使用最终高清资源） ---- */
  function drawDragonBase(opt, t) {
    var img = global.NLSprites && global.NLSprites.getUI('nailong_hero');
    if (!img) return;
    var c = B.ctx;
    t = t || 0;
    var breath = Math.sin(t * 2.6);
    var s = (opt && opt.s) || 1;
    c.save();
    c.scale(s, s);
    c.translate(0, 36);
    c.scale(1 - breath * 0.025, 1 + breath * 0.03);
    c.translate(0, -36);
    c.drawImage(img, -46, -50, 92, 92);
    c.restore();
  }

  /* ---- 高清 AI 手绘奶龙植物精灵 + 丰富分型动态特效与弹性动画合成 ---- */
  function drawPlantSprite(img, key, t, P, seed, rec, hpRatio, sleep) {
    var c = B.ctx;
    var onField = P.x !== undefined;
    var isSun = (key === 'sunflower' || key === 'twinsunflower' || key === 'marigold' || key === 'sunshroom');
    var isWater = (key === 'lilypad' || key === 'tanglekelp' || key === 'seashroom' || key === 'cattail');
    var isLobber = (key === 'cabbagepult' || key === 'kernelpult' || key === 'melonpult' || key === 'wintermelon');
    var isIce = (key === 'snowpea' || key === 'wintermelon' || key === 'iceshroom');
    var isBomb = (key === 'cherrybomb' || key === 'jalapeno' || key === 'doomshroom');
    var isSpike = (key === 'spikeweed' || key === 'spikerock');
    var isShooter = (key === 'peashooter' || key === 'repeater' || key === 'snowpea' || key === 'gatlingpea' ||
      key === 'puffshroom' || key === 'seashroom' || key === 'fumeshroom' || key === 'gloomshroom' ||
      key === 'threepeater' || key === 'splitpea' || key === 'cactus' || key === 'cattail' || key === 'cobcannon');

    // 基础弹性呼吸节奏
    var breathRate = isSun ? 3.2 : (isWater ? 2.4 : (key === 'coffeebean' ? 6.5 : 2.9));
    var breath = Math.sin(t * breathRate + seed);
    var sx = 1 - breath * 0.032 + rec * (isLobber ? 0.07 : 0.13);
    var sy = 1 + breath * 0.038 + rec * (isLobber ? 0.08 : -0.09);
    var tilt = Math.sin(t * (isSun ? 2.6 : 2.1) + seed) * (isSun ? 0.055 : (isWater ? 0.042 : 0.025));
    var yShift = 0;
    var xShift = 0;

    if (rec > 0) {
      if (isLobber) {
        tilt += rec * 0.22;
        yShift -= rec * 5.0;
      } else {
        tilt -= rec * 0.11;
        xShift -= rec * 4.2;
      }
    }

    // 专属生态运动状态
    if (isWater) {
      yShift += Math.sin(t * 2.5 + seed) * 2.8;
    } else if (key === 'coffeebean') {
      yShift += -5 + Math.sin(t * 7.2 + seed) * 3.8;
      tilt = Math.sin(t * 5.5 + seed) * 0.09;
    } else if (key === 'blover') {
      tilt = Math.sin(t * 8.5 + seed) * 0.06;
      yShift -= Math.abs(Math.sin(t * 5 + seed)) * 2.5;
    } else if (key === 'starfruit') {
      yShift += Math.sin(t * 3.8 + seed) * 2.2;
      tilt = Math.sin(t * 3.0 + seed) * 0.05;
    } else if (key === 'squash') {
      sx *= 1 + Math.sin(t * 7 + seed) * 0.025;
      sy *= 1 - Math.sin(t * 7 + seed) * 0.025;
    } else if (isSpike) {
      sx = 1 + breath * 0.018;
      sy = 1 - breath * 0.018;
      tilt = 0;
    }

    if (key === 'scaredyshroom' && P.hiding) {
      sy *= 0.64; sx *= 1.16; tilt = Math.sin(t * 28) * 0.05;
    } else if (key === 'chomper' && P.chew > 0) {
      var ch = Math.sin(t * 10.5);
      sx *= 1 + ch * 0.10; sy *= 1 - ch * 0.075;
      tilt = Math.sin(t * 5.2) * 0.06;
    } else if (isBomb && P.fuse !== undefined && P.fuse < 1) {
      var urgency = 1 - B.clamp(P.fuse, 0, 1);
      var sw = 1 + urgency * 0.30 + Math.sin(t * 28) * 0.06;
      sx *= sw; sy *= sw;
      xShift += Math.sin(t * 48) * urgency * 3.2;
    } else if (key === 'umbrellaleaf' && P.pop > 0) {
      yShift -= Math.sin(Math.min(1, P.pop / 0.4) * Math.PI) * 14;
      sx *= 1.12; sy *= 1.12;
    } else if (key === 'sunshroom' && P.grown === false) {
      sx *= 0.78; sy *= 0.78;
    } else if (sleep) {
      sx *= 1.05; sy *= 0.88; tilt = 0.055 * Math.sin(t * 1.4 + seed);
    }

    // 1. 底层场景环境光环与水波纹（仅战场实体渲染）
    if (onField) {
      if (isWater) {
        c.save();
        var rp = (t * 0.75 + seed) % 1;
        c.strokeStyle = 'rgba(210,248,255,' + ((1 - rp) * 0.48).toFixed(2) + ')';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(0, 30, 18 + rp * 24, 5 + rp * 7, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
      if (key === 'plantern' || key === 'torchwood' || (isSun && !sleep)) {
        c.save();
        var pulse = 0.5 + 0.5 * Math.sin(t * (key === 'torchwood' ? 9.5 : 3.2) + seed);
        var popBoost = (P.pop && P.pop > 0) ? B.clamp(P.pop * 1.1, 0, 0.48) : 0;
        var rad = (key === 'plantern' ? 60 : (key === 'torchwood' ? 50 : 42)) + pulse * 7 + popBoost * 24;
        var alpha0 = (key === 'plantern' ? 0.34 : (key === 'torchwood' ? 0.32 : 0.16)) + pulse * 0.08 + popBoost;
        var gg = c.createRadialGradient(0, -10, 4, 0, -10, rad);
        if (key === 'torchwood') {
          gg.addColorStop(0, 'rgba(255,190,65,' + alpha0.toFixed(2) + ')');
          gg.addColorStop(0.55, 'rgba(255,105,25,' + (alpha0 * 0.48).toFixed(2) + ')');
          gg.addColorStop(1, 'rgba(255,80,10,0)');
        } else {
          gg.addColorStop(0, 'rgba(255,246,155,' + alpha0.toFixed(2) + ')');
          gg.addColorStop(0.6, 'rgba(255,220,95,' + (alpha0 * 0.35).toFixed(2) + ')');
          gg.addColorStop(1, 'rgba(255,215,80,0)');
        }
        c.fillStyle = gg;
        c.beginPath(); c.arc(0, -10, rad, 0, TAU); c.fill();
        c.restore();
      }
      if ((key === 'magnetshroom' || key === 'goldmagnet') && !sleep) {
        c.save();
        var mp = (t * 0.9 + seed) % 1;
        c.strokeStyle = key === 'goldmagnet'
          ? ('rgba(255,224,90,' + ((1 - mp) * 0.52).toFixed(2) + ')')
          : ('rgba(120,220,255,' + ((1 - mp) * 0.48).toFixed(2) + ')');
        c.lineWidth = 2.0;
        c.beginPath(); c.arc(0, -18, 12 + mp * 34, 0, TAU); c.stroke();
        c.restore();
      }
      if (key === 'hypnoshroom' && !sleep) {
        c.save();
        var hp2 = (t * 0.8 + seed) % 1;
        c.strokeStyle = 'rgba(245,130,255,' + ((1 - hp2) * 0.45).toFixed(2) + ')';
        c.lineWidth = 1.8;
        c.beginPath(); c.arc(0, -10, 14 + hp2 * 26, 0, TAU); c.stroke();
        c.restore();
      }
      if (isBomb && P.fuse !== undefined && P.fuse < 1) {
        c.save();
        var bp = 1 - B.clamp(P.fuse, 0, 1);
        var bg = c.createRadialGradient(0, -4, 4, 0, -4, 34 + bp * 26);
        bg.addColorStop(0, 'rgba(255,80,30,' + (0.28 + bp * 0.32).toFixed(2) + ')');
        bg.addColorStop(1, 'rgba(255,40,10,0)');
        c.fillStyle = bg;
        c.beginPath(); c.arc(0, -4, 34 + bp * 26, 0, TAU); c.fill();
        c.restore();
      }
      if (key === 'umbrellaleaf' && P.pop > 0) {
        c.save();
        var up = 1 - B.clamp(P.pop / 0.4, 0, 1);
        c.strokeStyle = 'rgba(130,255,140,' + ((1 - up) * 0.72).toFixed(2) + ')';
        c.lineWidth = 3;
        c.beginPath(); c.arc(0, -10, 22 + up * 42, 0, TAU); c.stroke();
        c.restore();
      }
      if (key === 'imitater') {
        c.save();
        var ig = c.createRadialGradient(0, -8, 6, 0, -8, 40);
        ig.addColorStop(0, 'rgba(220,210,255,' + (0.18 + 0.1 * Math.sin(t * 5)).toFixed(2) + ')');
        ig.addColorStop(1, 'rgba(190,175,255,0)');
        c.fillStyle = ig;
        c.beginPath(); c.arc(0, -8, 40, 0, TAU); c.fill();
        c.restore();
      }
    }

    // 2. 绘制高清奶龙精灵主体
    var sz = (key === 'tallnut' || key === 'cobcannon' || key === 'threepeater' || key === 'umbrellaleaf' || key === 'pumpkin') ? 96 :
             ((key === 'puffshroom' || key === 'seashroom' || key === 'coffeebean' || key === 'lilypad') ? 76 :
             (isSpike ? 84 : 88));

    c.save();
    c.translate(xShift, 36 + yShift);
    c.rotate(tilt);
    c.scale(sx, sy);
    c.translate(0, -36);
    if (sleep) c.globalAlpha = 0.78;
    c.drawImage(img, -sz / 2, 36 - sz, sz, sz);
    c.globalAlpha = 1;

    // 3. 叠加前景动态特效（炮口火光 / 雪花 / 火星 / 星芒 / 损伤裂纹）
    if (onField && isShooter && rec > 0.16) {
      c.save();
      var fx = key === 'cobcannon' ? 32 : (key === 'gatlingpea' ? 34 : 28);
      var fy = key === 'puffshroom' || key === 'seashroom' ? -4 : -18;
      var fr = 7 + rec * 11;
      var mCol = isIce ? '155,235,255' :
        ((key === 'puffshroom' || key === 'fumeshroom' || key === 'gloomshroom') ? '220,145,255' :
        ((key === 'cobcannon' || key === 'gatlingpea') ? '255,220,95' : '168,255,115'));
      var fg = c.createRadialGradient(fx, fy, 1, fx, fy, fr);
      fg.addColorStop(0, 'rgba(255,255,255,' + (rec * 0.92).toFixed(2) + ')');
      fg.addColorStop(0.45, 'rgba(' + mCol + ',' + (rec * 0.75).toFixed(2) + ')');
      fg.addColorStop(1, 'rgba(' + mCol + ',0)');
      c.fillStyle = fg;
      c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.fill();
      c.restore();
    }

    if ((key === 'wallnut' || key === 'tallnut' || key === 'garlic' || key === 'pumpkin') && hpRatio < 0.68) {
      drawDamageCracks(c, hpRatio);
    }
    if (key === 'scaredyshroom' && P.hiding) {
      c.fillStyle = '#8CE0FF';
      c.beginPath(); c.moveTo(18, -24); c.quadraticCurveTo(22, -18, 18, -15); c.quadraticCurveTo(14, -18, 18, -24); c.fill();
    }
    if (onField && key === 'potatomine' && P.armed) {
      var blink = 0.45 + 0.55 * Math.sin(t * 7.5 + seed);
      var pg = c.createRadialGradient(2, -32, 1, 2, -32, 14);
      pg.addColorStop(0, 'rgba(255,90,65,' + (blink * 0.85).toFixed(2) + ')');
      pg.addColorStop(1, 'rgba(255,60,40,0)');
      c.fillStyle = pg;
      c.beginPath(); c.arc(2, -32, 14, 0, TAU); c.fill();
    }
    if (isIce) {
      drawSnowflake(-26, -34 + Math.sin(t * 2 + seed) * 3, 4.6, t * 0.9, '#FFFFFF');
      drawSnowflake(25, -42 + Math.cos(t * 2.2 + seed) * 3, 3.6, -t * 1.1, '#D8F6FF');
    }
    if (onField && (key === 'torchwood' || key === 'jalapeno' || (key === 'doomshroom' && !sleep))) {
      for (var ei = 0; ei < 3; ei++) {
        var ep = (t * 1.4 + seed + ei * 0.33) % 1;
        var ex = Math.sin(t * 4 + ei * 2.2) * 14;
        var ey = -20 - ep * 30;
        c.fillStyle = key === 'doomshroom'
          ? ('rgba(255,75,65,' + ((1 - ep) * 0.85).toFixed(2) + ')')
          : ('rgba(255,215,90,' + ((1 - ep) * 0.9).toFixed(2) + ')');
        c.beginPath(); c.arc(ex, ey, 2.2 * (1 - ep * 0.5), 0, TAU); c.fill();
      }
    }
    if (onField && !sleep && (isSun || key === 'plantern' || key === 'starfruit' || key === 'goldmagnet')) {
      for (var si = 0; si < 2; si++) {
        var ang = t * 1.8 + seed + si * Math.PI;
        var sxp = Math.cos(ang) * 26;
        var syp = -18 + Math.sin(ang * 1.5) * 12;
        var sa = 0.4 + 0.5 * Math.sin(t * 5 + si * 2);
        c.fillStyle = 'rgba(255,250,185,' + sa.toFixed(2) + ')';
        c.beginPath(); c.arc(sxp, syp, 2.2, 0, TAU); c.fill();
      }
    }
    if (onField && key === 'garlic') {
      var gp = (t * 0.85 + seed) % 1;
      c.fillStyle = 'rgba(170,245,120,' + ((1 - gp) * 0.55).toFixed(2) + ')';
      c.beginPath(); c.arc(12 + Math.sin(t * 3) * 5, -16 - gp * 26, 3 + gp * 3, 0, TAU); c.fill();
    }
    if (onField && key === 'blover') {
      var wp = (t * 2.2 + seed) % 1;
      c.strokeStyle = 'rgba(220,255,235,' + ((1 - wp) * 0.65).toFixed(2) + ')';
      c.lineWidth = 2;
      c.beginPath(); c.arc(10 + wp * 28, -14, 10 + wp * 14, -0.7, 0.7); c.stroke();
    }
    if (onField && isSpike) {
      var spGlint = (t * 0.7 + seed) % 2.4;
      if (spGlint < 0.45) {
        var gx = -22 + (spGlint / 0.45) * 44;
        var ga = Math.sin((spGlint / 0.45) * Math.PI) * 0.85;
        c.strokeStyle = 'rgba(255,255,255,' + ga.toFixed(2) + ')';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(gx - 4, 10); c.lineTo(gx + 4, 10);
        c.moveTo(gx, 6); c.lineTo(gx, 14);
        c.stroke();
      }
    }
    c.restore();
  }

  /* ---- 50 种奶龙植物绘制（纯高清精灵，零旧版矢量回退） ---- */
  function drawPvzPlantShape(key, t, p) {
    var P = p || {};
    t = t || 0;
    var seed = (P.x || 0) * 0.13 + (P.y || 0) * 0.07;
    if (key === 'potatomine' && P.armed === false) {
      drawBuriedPotatoMine(B.ctx, t, seed);
      return;
    }
    var rec = (P.recoil && P.recoil > 0) ? Math.sin(Math.min(1, P.recoil / 0.25) * Math.PI) : 0;
    var hpRatio = (P.hp !== undefined && P.maxHp) ? P.hp / P.maxHp : 1;
    var sleep = !!(P.sleep && !P.awake);
    var spImg = global.NLSprites && global.NLSprites.getPlant(key);
    if (spImg) {
      drawPlantSprite(spImg, key, t, P, seed, rec, hpRatio, sleep);
    }
  }

  /* ---- 统一分发（兼容旧版 8 植物键名映射到 50 株高清植物） ---- */
  function drawPlantShape(type, t, p) {
    if (B.PLANTS[type] && B.PLANTS[type].cls) {
      drawPvzPlantShape(type, t, p);
      return;
    }
    var map = {
      sun: 'sunflower', shooter: 'peashooter', ice: 'snowpea',
      double: 'repeater', wall: 'wallnut', mine: 'potatomine',
      bomb: 'cherrybomb', cannon: 'melonpult'
    };
    drawPvzPlantShape(map[type] || 'peashooter', t, p);
  }

  /* ---- 战场植物实体绘制（投影 + 托底 + 高清精灵 + 南瓜罩/睡眠/血条） ---- */
  function drawClassicPlantEntity(p, t) {
    var c = B.ctx;
    var def = B.PLANTS[p.type];

    // 地面柔和环境遮蔽投影
    var shG = c.createRadialGradient(p.x, p.y + 32, 3, p.x, p.y + 32, 30);
    shG.addColorStop(0, 'rgba(18,28,12,0.36)');
    shG.addColorStop(0.65, 'rgba(18,28,12,0.16)');
    shG.addColorStop(1, 'rgba(18,28,12,0)');
    c.fillStyle = shG;
    c.beginPath();
    c.ellipse(p.x, p.y + 32, 30, 9.5, 0, 0, TAU);
    c.fill();

    // 水路睡莲 / 屋顶花奶盆 / 陆地蓝奶盆基座（复用高清托底精灵）
    if (p.onWater) {
      var lpImg = global.NLSprites && global.NLSprites.getPlant('lilypad');
      if (lpImg) {
        c.drawImage(lpImg, p.x - 36, p.y - 10, 72, 62);
      }
    }
    if (p.base === 'flowerpot' || p.base === 'waterpot') {
      var baseImg = global.NLSprites && global.NLSprites.getPlant(p.base);
      if (baseImg) {
        c.drawImage(baseImg, p.x - 34, p.y - 8, 68, 56);
      }
    }

    c.save();
    c.translate(p.x, p.y + 2);
    if (p.hurt > 0) c.translate(B.rand(-2.2, 2.2), B.rand(-1.8, 1.8));
    drawPvzPlantShape(p.type, t, p);
    if (p.hurt > 0.02) {
      c.globalAlpha = B.clamp(p.hurt * 3, 0, 0.32);
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.ellipse(0, -4, 24, 34, 0, 0, TAU); c.fill();
    }
    c.restore();

    // 南瓜铠甲外罩
    if (p.pumpkinHp > 0) {
      var pr = B.clamp(p.pumpkinHp / 4000, 0, 1);
      c.save();
      c.globalAlpha = 0.55 + 0.32 * pr;
      var pgrad = c.createLinearGradient(p.x - 36, p.y - 10, p.x + 36, p.y + 30);
      pgrad.addColorStop(0, '#FFB347'); pgrad.addColorStop(1, '#C45A12');
      c.fillStyle = pgrad;
      c.beginPath(); c.ellipse(p.x, p.y + 14, 38, 22, 0, 0, TAU); c.fill();
      inkStroke(c, '#6E2B08', 2.4);
      c.globalAlpha = 1;
      var pw = 42, px = p.x - pw / 2, py = p.y + 34;
      c.fillStyle = 'rgba(0,0,0,0.45)';
      B.roundRect(c, px - 1, py - 1, pw + 2, 6, 3); c.fill();
      c.fillStyle = '#FFA43B';
      B.roundRect(c, px, py, pw * pr, 4, 2); c.fill();
      c.restore();
    }

    // 睡眠 Zzz 气泡
    if (p.sleep && !p.awake) {
      c.save();
      c.font = 'bold 15px ' + B.FONT; c.textAlign = 'center'; c.fillStyle = 'rgba(210,235,255,0.95)';
      var zoff = Math.sin(t * 2.4 + p.x) * 3.5;
      c.fillText('Z', p.x + 17, p.y - 30 + zoff);
      c.font = 'bold 11px ' + B.FONT;
      c.fillText('z', p.x + 27, p.y - 43 - zoff);
      c.restore();
    }
    if (def.kind === 'chomper' && p.chew > 0) {
      c.save(); c.font = 'bold 12px ' + B.FONT; c.textAlign = 'center'; c.fillStyle = '#FFE066';
      c.strokeStyle = 'rgba(40,18,50,0.85)'; c.lineWidth = 3;
      c.strokeText('咀嚼 ' + Math.ceil(p.chew) + 's', p.x, p.y - 46);
      c.fillText('咀嚼 ' + Math.ceil(p.chew) + 's', p.x, p.y - 46);
      c.restore();
    }
    if (def.kind === 'mine' && !p.armed) {
      c.save(); c.font = 'bold 12px ' + B.FONT; c.textAlign = 'center'; c.fillStyle = '#FFF3B0';
      c.strokeStyle = 'rgba(40,20,6,0.85)'; c.lineWidth = 3;
      c.strokeText(Math.ceil(p.charge) + 's', p.x, p.y + 4);
      c.fillText(Math.ceil(p.charge) + 's', p.x, p.y + 4);
      c.restore();
    }

    // 血条
    var showBar = p.type !== 'cherrybomb' && p.type !== 'jalapeno' && p.type !== 'iceshroom' && p.type !== 'doomshroom' && p.type !== 'coffeebean' && p.type !== 'blover';
    if (showBar && p.hp < p.maxHp) {
      var w = 46, x = p.x - w / 2, y = p.y - 54;
      c.fillStyle = 'rgba(0,0,0,0.5)';
      B.roundRect(c, x - 1, y - 1, w + 2, 7, 3.5); c.fill();
      var ratio = B.clamp(p.hp / p.maxHp, 0, 1);
      c.fillStyle = ratio > 0.5 ? '#7BD44A' : (ratio > 0.25 ? '#FFC93C' : '#FF5A4A');
      B.roundRect(c, x, y, w * ratio, 5, 2.5); c.fill();
    }
  }

  global.NLPlantArt = {
    bind: bind,
    drawSnowflake: drawSnowflake,
    drawDragonBase: drawDragonBase,
    drawPlantShape: drawPlantShape,
    drawPvzPlantShape: drawPvzPlantShape,
    drawClassicPlantEntity: drawClassicPlantEntity
  };
})(window);
