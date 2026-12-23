/* ============================================================
 *  奶龙大战僵尸 — 抽象奶龙植物美术与骨骼动画引擎 (js/art-plants.js)
 *  以经典绿眼大肚梨形奶龙为原型，融合 50+ 植物生态特征与弹性动画
 *  ========================================================== */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var B = null; // 绑定上下文：{ ctx, roundRect, clamp, rand, FONT, PLANTS }

  function bind(bindings) {
    B = bindings;
  }

  /* ---- 辅助绘图原语 ---- */
  function inkStroke(c, col, lw) {
    c.strokeStyle = col || '#7A4B0E';
    c.lineWidth = lw || 2.1;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }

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

  /* ---- 核心：抽象奶龙一体化梨形身体 + 绿眼 + 棕灰渐变手脚 ---- */
  function drawNailongRig(opt, t) {
    var c = B.ctx;
    opt = opt || {};
    t = t || 0;
    var seed = opt.seed || 0;
    var s = opt.s || 1;
    var sx = opt.sx || 1;
    var sy = opt.sy || 1;

    // 呼吸挤压拉伸 + 发射后坐力弹性
    var breath = Math.sin(t * 2.8 + seed);
    var rec = opt.recoil || 0;
    var stretchX = sx * (1 - breath * 0.025 + rec * 0.07);
    var stretchY = sy * (1 + breath * 0.03 - rec * 0.055);
    var leanX = -rec * 3.5;

    // 配色方案（默认还原参考图：明黄头肩 -> 暖橙肚底，乳白巨肚，翠绿凸眼，棕灰渐变手脚）
    var colTop = opt.colTop || '#FFF34E';
    var colMid = opt.colMid || '#FFD42A';
    var colBot = opt.colBot || '#F0961A';
    var colBellyTop = opt.bellyTop || '#FFF8E8';
    var colBellyBot = opt.bellyBot || '#E4D2B4';
    var colOutline = opt.outline || '#7B4C0E';
    var colHandDark = opt.handDark || '#4E4133';
    var colHandMid = opt.handMid || '#94783F';
    var colEyeLid = opt.eyeLid || '#53CF5B';
    var colEyeRim = opt.eyeRim || '#267D32';
    var noLegs = !!opt.noLegs;
    var noArms = !!opt.noArms;
    var armPose = opt.armPose || 'akimbo'; // akimbo | brace | raise | droop | hide | lob
    var eyeStyle = opt.eyes || 'deadpan';
    var mouthStyle = opt.mouth || 'deadpan';
    var bellyScale = opt.bellyScale || 1;
    var sleep = !!opt.sleep;

    // 自然眨眼周期（每 4.2 秒眨一次，持续 0.14 秒）
    var blinkPhase = (t + seed * 1.7) % 4.2;
    var blinking = !sleep && eyeStyle !== 'panic' && eyeStyle !== 'sleep' && blinkPhase > 4.06;

    c.save();
    c.scale(s, s);
    c.translate(leanX, 34); // 以脚底为锚点做弹性缩放
    c.scale(stretchX, stretchY);
    c.translate(0, -34);

    // 1. 腿部与八字站姿大脚丫（棕灰渐变脚趾）
    if (!noLegs) {
      var legStep = Math.sin(t * 2.8 + seed) * 0.6;
      // 左腿
      var lgL = c.createLinearGradient(-14, 14, -22, 35);
      lgL.addColorStop(0, colBot);
      lgL.addColorStop(0.62, colHandMid);
      lgL.addColorStop(1, colHandDark);
      c.fillStyle = lgL;
      c.beginPath();
      c.moveTo(-16, 13);
      c.quadraticCurveTo(-19, 24, -17, 30);
      c.quadraticCurveTo(-28, 31, -30, 34);
      c.quadraticCurveTo(-29, 37, -15, 36);
      c.quadraticCurveTo(-9, 36, -9, 31);
      c.quadraticCurveTo(-8, 23, -6, 16);
      c.closePath();
      c.fill();
      inkStroke(c, colOutline, 1.8);

      // 右腿（微微外展三趾）
      var lgR = c.createLinearGradient(12, 14, 24, 36);
      lgR.addColorStop(0, colBot);
      lgR.addColorStop(0.62, colHandMid);
      lgR.addColorStop(1, colHandDark);
      c.fillStyle = lgR;
      c.beginPath();
      c.moveTo(6, 16);
      c.quadraticCurveTo(9, 24, 13, 30);
      c.quadraticCurveTo(10, 35, 16, 36.5 + legStep * 0.2);
      c.quadraticCurveTo(22, 37.5, 25, 35.5);
      c.quadraticCurveTo(29, 34.5, 25, 31.5);
      c.quadraticCurveTo(20, 29.5, 18, 22);
      c.quadraticCurveTo(18, 17, 16, 12);
      c.closePath();
      c.fill();
      inkStroke(c, colOutline, 1.8);
    }

    // 2. 背后/后侧手臂（按姿态摆动）
    var armSway = Math.sin(t * 2.8 + seed + 0.6) * 0.08 + rec * 0.25;
    if (!noArms) {
      drawNailongArm(c, -1, armPose, armSway, colMid, colHandMid, colHandDark, colOutline);
    }

    // 3. 主体：一体化梨形/葫芦形流畅轮廓（头 -> 粗颈 -> 溜肩 -> 饱满大肚）
    var bodyGrad = c.createLinearGradient(-16, -38, 16, 26);
    bodyGrad.addColorStop(0, colTop);
    bodyGrad.addColorStop(0.42, colMid);
    bodyGrad.addColorStop(1, colBot);

    c.fillStyle = bodyGrad;
    c.beginPath();
    c.moveTo(-2, -37);
    // 右侧头顶 -> 脸颊 -> 粗颈 -> 溜肩 -> 肥大肚腹 -> 底部
    c.bezierCurveTo(9, -37, 14, -29, 13, -20);
    c.bezierCurveTo(13, -13, 18, -9, 23, -1);
    c.bezierCurveTo(29, 8, 27, 21, 14, 24);
    // 底部圆润收拢
    c.bezierCurveTo(5, 26.5, -6, 26.5, -15, 24);
    // 左侧肚腹 -> 溜肩 -> 粗颈 -> 左脸颊 -> 头顶
    c.bezierCurveTo(-27, 21, -29, 8, -23, -1);
    c.bezierCurveTo(-18, -9, -13, -13, -13, -20);
    c.bezierCurveTo(-14, -29, -9, -37, -2, -37);
    c.closePath();
    c.fill();

    // 顶部左侧柔和立体高光（塑造 3D 绒感体积）
    c.save();
    c.clip();
    var rim = c.createRadialGradient(-9, -24, 2, -6, -16, 30);
    rim.addColorStop(0, 'rgba(255,255,235,0.45)');
    rim.addColorStop(0.6, 'rgba(255,255,220,0.08)');
    rim.addColorStop(1, 'rgba(255,255,220,0)');
    c.fillStyle = rim;
    c.fillRect(-32, -42, 64, 72);

    // 底部暖色环境遮蔽阴影
    var ao = c.createLinearGradient(0, 12, 0, 27);
    ao.addColorStop(0, 'rgba(140,65,5,0)');
    ao.addColorStop(1, 'rgba(130,58,5,0.28)');
    c.fillStyle = ao;
    c.fillRect(-32, 10, 64, 20);
    c.restore();

    // 再次勾勒清晰主体外轮廓
    c.beginPath();
    c.moveTo(-2, -37);
    c.bezierCurveTo(9, -37, 14, -29, 13, -20);
    c.bezierCurveTo(13, -13, 18, -9, 23, -1);
    c.bezierCurveTo(29, 8, 27, 21, 14, 24);
    c.bezierCurveTo(5, 26.5, -6, 26.5, -15, 24);
    c.bezierCurveTo(-27, 21, -29, 8, -23, -1);
    c.bezierCurveTo(-18, -9, -13, -13, -13, -20);
    c.bezierCurveTo(-14, -29, -9, -37, -2, -37);
    c.closePath();
    inkStroke(c, colOutline, 2.1);

    // 4. 标志性巨型乳白凸肚皮（含立体体积渐变与肚底柔影）
    if (!opt.noBelly) {
      var bx = opt.bellyX || -1;
      var by = 6;
      var brx = 18.5 * bellyScale;
      var bry = 15.2 * bellyScale;
      // 肚皮下方微弱投影
      c.fillStyle = 'rgba(155,82,12,0.18)';
      c.beginPath();
      c.ellipse(bx, by + 3.2, brx * 0.96, bry * 0.92, 0, 0, TAU);
      c.fill();

      var bg = c.createRadialGradient(bx - 5, by - 6, 2, bx, by + 2, brx * 1.15);
      bg.addColorStop(0, colBellyTop);
      bg.addColorStop(0.68, '#F4E5C8');
      bg.addColorStop(1, colBellyBot);
      c.fillStyle = bg;
      c.beginPath();
      c.ellipse(bx, by, brx, bry, -0.05, 0, TAU);
      c.fill();
    }

    // 5. 前侧手臂（叉腰/抱道具，压在肚皮边缘更有前后层次感）
    if (!noArms) {
      drawNailongArm(c, 1, armPose, -armSway, colMid, colHandMid, colHandDark, colOutline);
    }

    // 6. 头部特征回调（允许植物在脸前/头顶自然融合）
    if (opt.onFaceBefore) opt.onFaceBefore(c, t);

    // 7. 灵魂特征：突出绿眼眶大黑瞳！
    if (!opt.noEyes) {
      drawNailongGreenEyes(c, sleep ? 'sleep' : (blinking ? 'blink' : eyeStyle), colEyeLid, colEyeRim, opt.eyeOffsetX || 0, opt.eyeOffsetY || 0, t);
    }

    // 8. 灵魂表情嘴部
    if (!opt.noMouth) {
      drawNailongMouth(c, sleep ? 'sleep' : mouthStyle, opt.eyeOffsetX || 0, opt.eyeOffsetY || 0, rec);
    }

    // 9. 自定义表面装饰回调（裂纹/汗珠/高光等）
    if (opt.onOverlay) opt.onOverlay(c, t);

    c.restore();
  }

  function drawNailongArm(c, side, pose, sway, colMid, colHandMid, colHandDark, colOutline) {
    c.save();
    var sx = side * 18;
    var sy = -5;
    c.translate(sx, sy);

    var rot = 0;
    if (pose === 'raise') rot = side * -1.45 + sway;
    else if (pose === 'brace') rot = side * -0.45 + sway * 0.5;
    else if (pose === 'hide') rot = side * -2.1 + sway * 0.3;
    else if (pose === 'lob') rot = side === 1 ? -1.1 + sway * 1.6 : 0.25 + sway;
    else rot = sway;
    c.rotate(rot);

    var ag = c.createLinearGradient(0, 0, side * 4, 22);
    ag.addColorStop(0, colMid);
    ag.addColorStop(0.62, colMid);
    ag.addColorStop(0.84, colHandMid);
    ag.addColorStop(1, colHandDark);
    c.fillStyle = ag;

    c.beginPath();
    if (pose === 'akimbo' && side === 1) {
      // 经典叉腰弯曲右臂（呼应参考图）
      c.moveTo(-2, -3);
      c.bezierCurveTo(10, 0, 12, 11, 5, 16);
      c.bezierCurveTo(1, 19, -5, 18, -6, 14.5);
      c.bezierCurveTo(-7, 11.5, -2, 10, 1, 9.5);
      c.bezierCurveTo(3, 8, 2, 4, -4, 3);
    } else {
      // 自然垂落微弯手臂 + 暗灰小手掌
      c.moveTo(-side * 2, -3);
      c.bezierCurveTo(side * 8, 1, side * 9, 13, side * 5, 19);
      c.bezierCurveTo(side * 3, 22, -side * 1, 21.5, -side * 1.5, 17.5);
      c.bezierCurveTo(-side * 1, 13, side * 1, 8, -side * 4, 4);
    }
    c.closePath();
    c.fill();
    inkStroke(c, colOutline, 1.7);
    c.restore();
  }

  function drawNailongGreenEyes(c, style, lidCol, rimCol, ox, oy, t) {
    // 位置贴近参考图：头顶偏高、略微外凸的左右两颗绿眼
    var eyes = [
      { x: -7.5 + ox, y: -27.5 + oy, rx: 5.1, ry: 5.5, px: -0.6 },
      { x: 6.8 + ox,  y: -27.5 + oy, rx: 5.5, ry: 5.8, px: 0.7 }
    ];
    for (var i = 0; i < 2; i++) {
      var e = eyes[i];
      c.save();
      c.translate(e.x, e.y);

      // 突出绿眼眶球体渐变
      var eg = c.createRadialGradient(-1.5, -2, 0.8, 0, 0, e.rx * 1.25);
      eg.addColorStop(0, '#96FF8E');
      eg.addColorStop(0.55, lidCol);
      eg.addColorStop(1, rimCol);
      c.fillStyle = eg;
      c.beginPath();
      c.ellipse(0, 0, e.rx, e.ry, 0, 0, TAU);
      c.fill();
      c.strokeStyle = rimCol;
      c.lineWidth = 1.3;
      c.stroke();

      if (style === 'sleep' || style === 'blink') {
        // 闭眼柔和弧线
        c.strokeStyle = '#1B5E24';
        c.lineWidth = 2.0;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(0, 0.5, e.rx * 0.55, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
      } else if (style === 'hypno') {
        // 催眠螺旋瞳孔
        c.fillStyle = '#2B0D3A';
        c.beginPath();
        c.arc(e.px, 0, e.rx * 0.66, 0, TAU);
        c.fill();
        c.strokeStyle = '#FF8AE2';
        c.lineWidth = 1.5;
        c.beginPath();
        var rot = (t || 0) * 5;
        for (var a = 0; a < 9; a++) {
          var rr = a * 0.38;
          var ang = rot + a * 0.85;
          var sx = e.px + Math.cos(ang) * rr;
          var sy = Math.sin(ang) * rr;
          if (a === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
        }
        c.stroke();
      } else {
        // 标志性漆黑大瞳孔
        var pr = style === 'panic' ? e.rx * 0.48 : e.rx * 0.68;
        c.fillStyle = style === 'fierce' ? '#D81E1E' : '#121212';
        c.beginPath();
        c.arc(e.px, 0.3, pr, 0, TAU);
        c.fill();
        if (style === 'fierce') {
          c.fillStyle = '#FFE44D';
          c.beginPath();
          c.arc(e.px, 0.3, pr * 0.45, 0, TAU);
          c.fill();
        }
        // 双高光点（灵动立体，不死板）
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(e.px - pr * 0.32, -pr * 0.32, 1.35, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(e.px + pr * 0.35, pr * 0.35, 0.65, 0, TAU);
        c.fill();

        // 专注/愤怒状态：斜切绿色上眼睑（保留抽象奶龙气质又带战意）
        if (style === 'angry' || style === 'focus') {
          c.fillStyle = lidCol;
          c.beginPath();
          c.moveTo(-e.rx - 0.5, -e.ry - 0.5);
          c.lineTo(e.rx + 0.5, -e.ry - 0.5);
          c.lineTo(e.rx + 0.5, i === 0 ? -0.5 : -2.6);
          c.lineTo(-e.rx - 0.5, i === 0 ? -2.6 : -0.5);
          c.closePath();
          c.fill();
          c.strokeStyle = '#1E6126';
          c.lineWidth = 1.6;
          c.beginPath();
          if (i === 0) { c.moveTo(-e.rx, -2.5); c.lineTo(e.rx, -0.4); }
          else { c.moveTo(-e.rx, -0.4); c.lineTo(e.rx, -2.5); }
          c.stroke();
        }
      }
      c.restore();
    }
  }

  function drawNailongMouth(c, style, ox, oy, rec) {
    c.save();
    c.translate(ox, -19.5 + oy);
    if (style === 'shoot' || rec > 0.08) {
      // 射击张嘴“啵”
      c.fillStyle = '#8F2920';
      c.beginPath();
      c.ellipse(1.5, 0.5, 4.4, 3.6 + rec * 3, 0, 0, TAU);
      c.fill();
      c.strokeStyle = '#5A320C';
      c.lineWidth = 1.5;
      c.stroke();
    } else if (style === 'open') {
      c.fillStyle = '#A02E28';
      c.beginPath();
      c.ellipse(0, 1.2, 6.2, 4.4, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#FF7E7E';
      c.beginPath();
      c.ellipse(0, 3.2, 3.8, 1.8, 0, 0, TAU);
      c.fill();
      c.strokeStyle = '#5A320C';
      c.lineWidth = 1.6;
      c.stroke();
    } else if (style === 'grimace') {
      c.strokeStyle = '#5A320C';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6, 1.5);
      c.quadraticCurveTo(-3, -1, 0, 1.5);
      c.quadraticCurveTo(3, -1, 6, 1.5);
      c.stroke();
    } else if (style === 'sleep') {
      c.fillStyle = '#7A3520';
      c.beginPath();
      c.arc(0, 1, 2.2, 0, TAU);
      c.fill();
    } else if (style === 'smile') {
      c.strokeStyle = '#5A320C';
      c.lineWidth = 1.9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6.2, -0.2);
      c.quadraticCurveTo(0, 3.2, 6.2, -0.2);
      c.stroke();
    } else {
      // 标志性淡定水平一字嘴（极高还原度！）
      c.strokeStyle = '#52340C';
      c.lineWidth = 1.9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6.5, 0.2);
      c.quadraticCurveTo(-0.5, 1.1, 5.5, -0.1);
      c.stroke();
    }
    c.restore();
  }

  /* ---- 植物有机部件：立体炮嘴、花瓣领、立体蘑菇伞盖、木质投石臂 ---- */
  function drawOrganicSnout(c, x, y, len, rad, colLight, colDark, rimCol, rec) {
    c.save();
    c.translate(x - rec * 3, y);
    var g = c.createLinearGradient(0, -rad, 0, rad);
    g.addColorStop(0, colLight);
    g.addColorStop(1, colDark);
    c.fillStyle = g;
    // 无缝锥形喇叭口（而非生硬椭圆拼接）
    c.beginPath();
    c.moveTo(-4, -rad * 0.72);
    c.quadraticCurveTo(len * 0.5, -rad * 0.62, len, -rad * 1.12);
    c.quadraticCurveTo(len + 4.5, 0, len, rad * 1.12);
    c.quadraticCurveTo(len * 0.5, rad * 0.62, -4, rad * 0.72);
    c.closePath();
    c.fill();
    inkStroke(c, rimCol || '#2E6A1E', 1.7);
    // 炮口深腔
    c.fillStyle = '#1E3C14';
    c.beginPath();
    c.ellipse(len, 0, rad * 0.42, rad * 0.85, 0, 0, TAU);
    c.fill();
    // 上沿高光
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -rad * 0.45);
    c.lineTo(len - 3, -rad * 0.72);
    c.stroke();
    c.restore();
  }

  function drawLeafCrest(c, x, y, col1, col2, sway) {
    c.save();
    c.translate(x, y);
    c.rotate(sway || 0);
    // 后叶
    c.fillStyle = col2;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-12, -10, -18, -2, -10, 6);
    c.quadraticCurveTo(-4, 5, 0, 0);
    c.fill();
    inkStroke(c, '#235A18', 1.4);
    // 主叶
    c.fillStyle = col1;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-4, -14, 10, -14, 8, -2);
    c.quadraticCurveTo(5, 3, 0, 0);
    c.fill();
    inkStroke(c, '#235A18', 1.4);
    c.restore();
  }

  function drawSculptedPetals(c, cx, cy, n, r, len, w, colOuter, colInner, rot) {
    c.save();
    c.translate(cx, cy);
    c.rotate(rot || 0);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < n; i++) {
        if ((i % 2) !== pass) continue;
        var a = (i / n) * TAU;
        c.save();
        c.rotate(a);
        var pg = c.createLinearGradient(r - 4, 0, r + len, 0);
        pg.addColorStop(0, pass === 0 ? colOuter : colInner);
        pg.addColorStop(1, pass === 0 ? colInner : '#FFF4A8');
        c.fillStyle = pg;
        c.beginPath();
        c.moveTo(r - 4, 0);
        c.bezierCurveTo(r + len * 0.35, -w, r + len * 0.9, -w * 0.65, r + len, 0);
        c.bezierCurveTo(r + len * 0.9, w * 0.65, r + len * 0.35, w, r - 4, 0);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(130,75,10,0.65)';
        c.lineWidth = 1.2;
        c.stroke();
        c.restore();
      }
    }
    c.restore();
  }

  function drawMushroomCap(c, y, rx, ry, colTop, colBot, rimCol, spots, spotCol) {
    c.save();
    c.translate(0, y);
    // 伞底菌褶（立体厚度）
    c.fillStyle = '#D9CCB2';
    c.beginPath();
    c.ellipse(0, 2.5, rx * 0.9, ry * 0.42, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#7A6852';
    c.lineWidth = 1.3;
    c.stroke();
    // 伞顶拱形圆穹
    var mg = c.createRadialGradient(-rx * 0.3, -ry * 0.65, 2, 0, 0, rx * 1.15);
    mg.addColorStop(0, colTop);
    mg.addColorStop(1, colBot);
    c.fillStyle = mg;
    c.beginPath();
    c.moveTo(-rx, 1);
    c.bezierCurveTo(-rx * 1.05, -ry * 1.45, rx * 1.05, -ry * 1.45, rx, 1);
    c.quadraticCurveTo(0, ry * 0.42, -rx, 1);
    c.closePath();
    c.fill();
    // 斑点
    if (spots) {
      c.fillStyle = spotCol || 'rgba(255,248,230,0.85)';
      for (var i = 0; i < spots.length; i++) {
        c.beginPath();
        c.ellipse(spots[i][0], spots[i][1], spots[i][2], spots[i][2] * 0.72, spots[i][3] || 0, 0, TAU);
        c.fill();
      }
    }
    // 轮廓
    c.beginPath();
    c.moveTo(-rx, 1);
    c.bezierCurveTo(-rx * 1.05, -ry * 1.45, rx * 1.05, -ry * 1.45, rx, 1);
    c.quadraticCurveTo(0, ry * 0.42, -rx, 1);
    c.closePath();
    inkStroke(c, rimCol || '#4A2B5E', 1.8);
    c.restore();
  }

  function drawCatapultArm(c, rec, payloadFn) {
    // 随发射向前甩出的木质杠杆投石臂
    var whip = rec > 0 ? Math.sin(Math.min(1, rec / 0.3) * Math.PI) * 1.05 : 0;
    c.save();
    c.translate(-8, 6);
    c.rotate(-0.35 + whip);
    // 木臂
    c.strokeStyle = '#6E4520';
    c.lineWidth = 5.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-12, -18, -14, -38);
    c.stroke();
    c.strokeStyle = '#A66F38';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, -1);
    c.quadraticCurveTo(-10, -18, -12, -37);
    c.stroke();
    // 托碗
    c.fillStyle = '#855326';
    c.beginPath();
    c.arc(-14, -39, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    c.closePath();
    c.fill();
    inkStroke(c, '#4D2E10', 1.4);
    if (payloadFn && whip < 0.55) {
      c.save();
      c.translate(-14, -44);
      payloadFn(c);
      c.restore();
    }
    c.restore();
  }

  function drawDamageCracks(c, hpRatio) {
    if (hpRatio >= 0.68) return;
    c.strokeStyle = 'rgba(72,40,12,0.82)';
    c.lineWidth = 2.1;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-14, -8); c.lineTo(-7, -1); c.lineTo(-13, 6); c.lineTo(-6, 12);
    c.stroke();
    // 中度损伤：创可贴 + 紧张汗珠
    c.fillStyle = '#8CE0FF';
    c.beginPath();
    c.moveTo(15, -26);
    c.quadraticCurveTo(19, -20, 15, -17);
    c.quadraticCurveTo(11, -20, 15, -26);
    c.fill();
    if (hpRatio < 0.34) {
      c.beginPath();
      c.moveTo(11, -12); c.lineTo(4, -3); c.lineTo(13, 5); c.lineTo(6, 14);
      c.moveTo(-2, 16); c.lineTo(5, 22);
      c.stroke();
    }
  }

  /* ---- 对外接口：基础奶龙形象（菜单/图鉴/通用调用） ---- */
  function drawDragonBase(opt, t) {
    drawNailongRig(opt || {}, t || 0);
  }

  /* ---- 50 种经典奶龙植物二次创作 ---- */
  function drawPvzPlantShape(key, t, p) {
    var c = B.ctx;
    var P = p || {};
    t = t || 0;
    var seed = (P.x || 0) * 0.13 + (P.y || 0) * 0.07;
    var rec = (P.recoil && P.recoil > 0) ? Math.sin(Math.min(1, P.recoil / 0.25) * Math.PI) : 0;
    var hpRatio = (P.hp !== undefined && P.maxHp) ? P.hp / P.maxHp : 1;
    var sleep = !!(P.sleep && !P.awake);
    var leafSway = Math.sin(t * 2.5 + seed) * 0.12;

    c.save();

    switch (key) {
      /* ======================== 射手系 ======================== */
      case 'peashooter': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'focus', armPose: 'akimbo',
          colTop: '#E9F25A', colMid: '#C5DF3C', colBot: '#77B832',
          outline: '#36681B',
          onFaceBefore: function (cc) {
            drawLeafCrest(cc, -8, -36, '#6CD145', '#429B2A', leafSway);
            drawOrganicSnout(cc, 10, -21, 17, 6.2, '#9BE85C', '#4FA82E', '#2A6318', rec);
          }
        }, t);
        break;
      }
      case 'snowpea': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'focus', armPose: 'akimbo',
          colTop: '#E4F9FF', colMid: '#94DBFF', colBot: '#46A4DF',
          bellyTop: '#F5FDFF', bellyBot: '#C8EBFA', outline: '#21618E',
          handMid: '#5897C4', handDark: '#2C5C84',
          eyeLid: '#64E6B8', eyeRim: '#1E8266',
          onFaceBefore: function (cc) {
            // 冰晶王冠尖刺
            cc.fillStyle = '#CFF4FF';
            cc.beginPath();
            cc.moveTo(-12, -31); cc.lineTo(-17, -45); cc.lineTo(-6, -35);
            cc.lineTo(-1, -48); cc.lineTo(5, -35); cc.lineTo(13, -43); cc.lineTo(10, -31);
            cc.closePath();
            cc.fill();
            inkStroke(cc, '#2D7FB0', 1.4);
            drawOrganicSnout(cc, 10, -21, 18, 6.2, '#CFF3FF', '#58B6EC', '#226594', rec);
          }
        }, t);
        drawSnowflake(-24, -30, 5.5, t * 0.9, '#FFFFFF');
        drawSnowflake(24, -36, 4.2, -t * 1.1, '#D8F6FF');
        break;
      }
      case 'repeater': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'angry', armPose: 'brace',
          colTop: '#DFF052', colMid: '#A6D636', colBot: '#569E24',
          outline: '#2A5912',
          onFaceBefore: function (cc) {
            drawLeafCrest(cc, -11, -35, '#5BC838', '#348320', leafSway);
            drawLeafCrest(cc, -5, -37, '#7BE052', '#429B2A', -leafSway);
            drawOrganicSnout(cc, 9, -24, 18, 5.2, '#9BE85C', '#459B28', '#225912', rec);
            drawOrganicSnout(cc, 9, -15, 18, 5.2, '#86D64A', '#3A8920', '#225912', rec * 0.7);
          }
        }, t);
        break;
      }
      case 'gatlingpea': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'angry', armPose: 'brace',
          colTop: '#D4E652', colMid: '#94C438', colBot: '#4E8B22',
          outline: '#244A10',
          onFaceBefore: function (cc) {
            // 战术橄榄绿钢盔 + 绑带
            var hg = cc.createLinearGradient(-16, -42, 16, -24);
            hg.addColorStop(0, '#6B8A3C'); hg.addColorStop(1, '#374C1E');
            cc.fillStyle = hg;
            cc.beginPath();
            cc.arc(-1, -28, 17, Math.PI * 1.02, TAU - 0.05);
            cc.lineTo(18, -26);
            cc.quadraticCurveTo(0, -23, -19, -26);
            cc.closePath();
            cc.fill();
            inkStroke(cc, '#223012', 1.7);
            // 钢盔高光与网带
            cc.strokeStyle = '#9FB86A'; cc.lineWidth = 1.6;
            cc.beginPath(); cc.moveTo(-14, -31); cc.quadraticCurveTo(0, -34, 14, -31); cc.stroke();
            // 四管旋转炮口
            drawOrganicSnout(cc, 9, -23, 20, 4.4, '#88C84A', '#426B24', '#1E3A10', rec);
            drawOrganicSnout(cc, 10, -16, 22, 4.8, '#9BE05A', '#4D822A', '#1E3A10', rec * 0.85);
            drawOrganicSnout(cc, 9, -9, 19, 4.4, '#79B63E', '#3A6320', '#1E3A10', rec * 0.65);
          }
        }, t);
        break;
      }
      case 'threepeater': {
        // 共享一只大肚皮的三头抽象奶龙！
        c.save(); c.translate(-16, 4); c.scale(0.64, 0.64);
        drawNailongRig({ seed: seed + 1, recoil: rec, eyes: 'focus', noLegs: true, noArms: true, colTop: '#E8F255', colMid: '#B8DA38', colBot: '#6CB02E', outline: '#316218', onFaceBefore: function (cc) { drawOrganicSnout(cc, 10, -21, 15, 5.5, '#9BE85C', '#4FA82E', '#2A6318', rec); } }, t);
        c.restore();
        c.save(); c.translate(16, 4); c.scale(0.64, 0.64);
        drawNailongRig({ seed: seed + 2, recoil: rec, eyes: 'focus', noLegs: true, noArms: true, colTop: '#E8F255', colMid: '#B8DA38', colBot: '#6CB02E', outline: '#316218', onFaceBefore: function (cc) { drawOrganicSnout(cc, 10, -21, 15, 5.5, '#9BE85C', '#4FA82E', '#2A6318', rec); } }, t);
        c.restore();
        c.save(); c.translate(0, -2); c.scale(0.84, 0.84);
        drawNailongRig({ seed: seed, recoil: rec, eyes: 'deadpan', colTop: '#F0F55C', colMid: '#C8E23C', colBot: '#77B832', outline: '#316218', onFaceBefore: function (cc) { drawLeafCrest(cc, -6, -36, '#6CD145', '#429B2A', leafSway); drawOrganicSnout(cc, 10, -21, 16, 5.8, '#9BE85C', '#4FA82E', '#2A6318', rec); } }, t);
        c.restore();
        break;
      }
      case 'splitpea': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'focus', armPose: 'akimbo',
          colTop: '#E9F25A', colMid: '#C0DC3A', colBot: '#72B030', outline: '#326018',
          onFaceBefore: function (cc) {
            drawOrganicSnout(cc, 10, -21, 16, 5.8, '#9BE85C', '#4FA82E', '#2A6318', rec);
            // 反向双炮口 + 后脑小绿眼
            cc.save(); cc.scale(-1, 1);
            drawOrganicSnout(cc, 9, -20, 15, 5.2, '#86D64A', '#3F8E24', '#2A6318', rec);
            cc.restore();
          }
        }, t);
        break;
      }
      case 'cactus': {
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'deadpan', armPose: 'raise',
          colTop: '#8CE062', colMid: '#4FB83E', colBot: '#2C7F26',
          bellyTop: '#E5F7D4', bellyBot: '#B4DC9A', outline: '#1E541A',
          handMid: '#3C7A32', handDark: '#234A1E',
          onFaceBefore: function (cc) {
            // 仙人掌棱纹与尖刺
            cc.strokeStyle = 'rgba(25,85,20,0.45)'; cc.lineWidth = 1.6;
            cc.beginPath(); cc.moveTo(-7, -34); cc.quadraticCurveTo(-14, -4, -10, 22);
            cc.moveTo(7, -34); cc.quadraticCurveTo(14, -4, 10, 22); cc.stroke();
            cc.strokeStyle = '#FFF3C4'; cc.lineWidth = 1.6;
            var pts = [[-14, -22, -21, -24], [14, -22, 21, -24], [-22, 2, -30, 0], [22, 2, 30, 0], [-20, 14, -28, 16], [20, 14, 28, 16]];
            for (var i = 0; i < pts.length; i++) {
              cc.beginPath(); cc.moveTo(pts[i][0], pts[i][1]); cc.lineTo(pts[i][2], pts[i][3]); cc.stroke();
            }
            // 头顶粉金沙漠花
            drawSculptedPetals(cc, 0, -40, 6, 3, 7, 3.2, '#FF5C9C', '#FF9CC4', leafSway);
            cc.fillStyle = '#FFE44D'; cc.beginPath(); cc.arc(0, -40, 3.4, 0, TAU); cc.fill();
            drawOrganicSnout(cc, 10, -21, 14, 5.2, '#7CE052', '#398E2A', '#1E541A', rec);
          }
        }, t);
        break;
      }
      case 'starfruit': {
        // 五角星体态奶龙！保留标志绿眼+乳白肚皮+淡定嘴
        var rot = Math.sin(t * 2.2 + seed) * 0.08;
        c.save();
        c.rotate(rot);
        var sg = c.createRadialGradient(-6, -12, 4, 0, 0, 36);
        sg.addColorStop(0, '#FFF66A'); sg.addColorStop(0.55, '#FFD32E'); sg.addColorStop(1, '#E68E14');
        c.fillStyle = sg;
        c.beginPath();
        for (var si = 0; si < 10; si++) {
          var sa = -Math.PI / 2 + si * Math.PI / 5;
          var sr = (si % 2 === 0) ? (37 + rec * 3) : 18.5;
          var px = Math.cos(sa) * sr, py = Math.sin(sa) * sr + 2;
          if (si === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();
        inkStroke(c, '#8A5410', 2.2);
        // 中心乳白小肚皮
        c.fillStyle = '#FFF5DC';
        c.beginPath(); c.ellipse(0, 9, 11.5, 9.5, 0, 0, TAU); c.fill();
        drawNailongGreenEyes(c, 'deadpan', '#53CF5B', '#267D32', 0, 21, t);
        drawNailongMouth(c, 'deadpan', 0, 21, rec);
        c.restore();
        break;
      }
      case 'cattail': {
        // 水中蓝泳圈 + 紫猫耳帽 + 香蒲尾追踪奶龙
        c.save();
        // 蓝色游泳圈后半
        c.fillStyle = '#3DA4E8';
        c.beginPath(); c.ellipse(0, 22, 32, 11, 0, 0, TAU); c.fill();
        inkStroke(c, '#1C5F94', 2);
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'focus', noLegs: true, armPose: 'akimbo',
          colTop: '#FFF252', colMid: '#FFD42A', colBot: '#EE9618',
          onFaceBefore: function (cc) {
            // 紫色猫耳针织帽
            cc.fillStyle = '#8F5AC8';
            cc.beginPath();
            cc.moveTo(-14, -27); cc.lineTo(-16, -45); cc.lineTo(-5, -35);
            cc.quadraticCurveTo(0, -38, 5, -35);
            cc.lineTo(16, -45); cc.lineTo(14, -27);
            cc.quadraticCurveTo(0, -32, -14, -27);
            cc.closePath();
            cc.fill();
            inkStroke(cc, '#4B2774', 1.7);
            // 粉内耳
            cc.fillStyle = '#FF9AC8';
            cc.beginPath(); cc.moveTo(-13, -33); cc.lineTo(-14, -41); cc.lineTo(-8, -35); cc.fill();
            cc.beginPath(); cc.moveTo(13, -33); cc.lineTo(14, -41); cc.lineTo(8, -35); cc.fill();
            // 摇摆香蒲尾巴
            cc.strokeStyle = '#4B9632'; cc.lineWidth = 3.5; cc.lineCap = 'round';
            cc.beginPath(); cc.moveTo(-20, 12); cc.quadraticCurveTo(-34, -4, -24 + Math.sin(t * 4) * 3, -24); cc.stroke();
            cc.fillStyle = '#7E4A22';
            cc.beginPath(); cc.ellipse(-24 + Math.sin(t * 4) * 3, -29, 5.5, 11, -0.18, 0, TAU); cc.fill();
            inkStroke(cc, '#46260C', 1.4);
          }
        }, t);
        // 泳圈前缘高光
        c.strokeStyle = '#9CE0FF'; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 21, 24, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
        c.restore();
        break;
      }

      /* ======================== 阳光系 ======================== */
      case 'sunflower': {
        if (P.pop > 0) {
          c.fillStyle = 'rgba(255,240,120,' + B.clamp(P.pop * 0.9, 0, 0.45) + ')';
          c.beginPath(); c.arc(0, -6, 36 + (0.5 - P.pop) * 44, 0, TAU); c.fill();
        }
        drawSculptedPetals(c, 0, -24, 12, 13, 14, 5.5, '#FF9E18', '#FFD93D', Math.sin(t * 1.4 + seed) * 0.08);
        drawNailongRig({ seed: seed, eyes: 'deadpan', mouth: 'smile', armPose: 'akimbo' }, t);
        break;
      }
      case 'twinsunflower': {
        if (P.pop > 0) {
          c.fillStyle = 'rgba(255,240,120,' + B.clamp(P.pop * 0.9, 0, 0.45) + ')';
          c.beginPath(); c.arc(0, -4, 38 + (0.5 - P.pop) * 44, 0, TAU); c.fill();
        }
        c.save(); c.translate(-15, 4); c.scale(0.72, 0.72);
        drawSculptedPetals(c, 0, -24, 10, 12, 13, 5, '#FF9E18', '#FFD93D', t * 0.25);
        drawNailongRig({ seed: seed + 1, eyes: 'deadpan', mouth: 'smile' }, t);
        c.restore();
        c.save(); c.translate(15, 4); c.scale(0.72, 0.72);
        drawSculptedPetals(c, 0, -24, 10, 12, 13, 5, '#FF9E18', '#FFD93D', -t * 0.25);
        drawNailongRig({ seed: seed + 2, eyes: 'deadpan', mouth: 'smile' }, t);
        c.restore();
        break;
      }
      case 'marigold': {
        drawSculptedPetals(c, 0, -24, 12, 13, 14, 5.5, '#E4EBF5', '#FFFFFF', Math.sin(t * 1.6 + seed) * 0.1);
        drawNailongRig({ seed: seed, eyes: 'deadpan', mouth: 'smile', colTop: '#FFF9D8', colMid: '#FFE678', colBot: '#EBB63A' }, t);
        break;
      }
      case 'goldmagnet': {
        drawSculptedPetals(c, 0, -24, 10, 13, 12, 4.8, '#D49A1A', '#FFE45E', t * 0.4);
        drawNailongRig({
          seed: seed, eyes: 'focus', armPose: 'raise',
          colTop: '#FFF69A', colMid: '#FFCE32', colBot: '#C98910',
          onOverlay: function (cc) {
            // 胸前金色马蹄磁铁 + 磁力弧光
            cc.lineWidth = 6.5; cc.lineCap = 'butt';
            cc.strokeStyle = '#FFD740';
            cc.beginPath(); cc.arc(0, 6, 11, 0.1 * Math.PI, 0.9 * Math.PI); cc.stroke();
            cc.strokeStyle = '#FFF5B8';
            cc.beginPath(); cc.arc(0, 6, 11, 1.15 * Math.PI, 1.85 * Math.PI); cc.stroke();
          }
        }, t);
        break;
      }

      /* ======================== 蘑菇系 ======================== */
      case 'puffshroom': {
        drawNailongRig({
          seed: seed, s: 0.84, sleep: sleep, recoil: rec, eyes: 'deadpan', armPose: 'droop',
          colTop: '#F4DFB4', colMid: '#D8B7E8', colBot: '#9B6FC0', outline: '#4E2E70',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 22, 13, '#D8A2F5', '#8C4DB8', '#4A246A', [[-9, -6, 4.2, -0.2], [7, -7, 3.6, 0.2], [0, -11, 3, 0]]);
          }
        }, t);
        break;
      }
      case 'sunshroom': {
        var gs = P.grown ? 1.05 : 0.82;
        drawNailongRig({
          seed: seed, s: gs, sleep: sleep, eyes: 'deadpan', mouth: 'smile',
          colTop: '#FFF47A', colMid: '#FFD644', colBot: '#E89B1E',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, P.grown ? 26 : 20, P.grown ? 14 : 11, '#FFE65A', '#E69C1A', '#804D0A', [[-8, -6, 4], [8, -5, 3.5], [0, -10, 3]], '#FFFAD0');
          }
        }, t);
        break;
      }
      case 'scaredyshroom': {
        var hiding = !!P.hiding;
        drawNailongRig({
          seed: seed, sy: hiding ? 0.72 : 1.04, sleep: sleep, recoil: rec,
          eyes: hiding ? 'panic' : 'deadpan', mouth: hiding ? 'grimace' : 'deadpan',
          armPose: hiding ? 'hide' : 'droop',
          colTop: '#E5C6F5', colMid: '#B988DC', colBot: '#7B4CA8', outline: '#432266',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, hiding ? -25 : -32, 23, 14, '#C88EF0', '#793DA8', '#3F1D5E', [[-8, -7, 4], [8, -6, 3.8]]);
          },
          onOverlay: function (cc) {
            if (hiding) {
              cc.fillStyle = '#8CE0FF';
              cc.beginPath(); cc.moveTo(17, -26); cc.quadraticCurveTo(21, -20, 17, -17); cc.quadraticCurveTo(13, -20, 17, -26); cc.fill();
            }
          }
        }, t);
        break;
      }
      case 'fumeshroom': {
        drawNailongRig({
          seed: seed, sleep: sleep, recoil: rec, eyes: 'angry', armPose: 'brace',
          colTop: '#DFB2F5', colMid: '#B070D6', colBot: '#6C3996', outline: '#3B1B5A',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 25, 13, '#BA72E6', '#6F339E', '#3A1858', [[-10, -5, 3.5], [0, -9, 3.8], [10, -5, 3.5]], '#DFB6FA');
            drawOrganicSnout(cc, 10, -21, 18, 7.2, '#CA86F2', '#7B3EA8', '#3B1B5A', rec);
          }
        }, t);
        break;
      }
      case 'gloomshroom': {
        drawNailongRig({
          seed: seed, sleep: sleep, recoil: rec, eyes: 'angry', mouth: 'grimace', armPose: 'brace',
          colTop: '#B58CE0', colMid: '#7D4FA8', colBot: '#462666', outline: '#27123D',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -32, 29, 16, '#9662C8', '#4F2878', '#27123D', null);
            // 四面八方喷管孔
            for (var gi = 0; gi < 6; gi++) {
              var ga = gi / 6 * TAU;
              cc.fillStyle = '#25103C';
              cc.beginPath(); cc.ellipse(Math.cos(ga) * 16, -34 + Math.sin(ga) * 7, 4.2, 3.2, 0, 0, TAU); cc.fill();
              cc.strokeStyle = '#C9A2F2'; cc.lineWidth = 1.2; cc.stroke();
            }
          }
        }, t);
        break;
      }
      case 'doomshroom': {
        var pulse = 1 + Math.sin(t * 14) * 0.04;
        drawNailongRig({
          seed: seed, s: pulse, sleep: sleep, eyes: 'fierce', mouth: 'grimace', armPose: 'raise',
          colTop: '#6A5B7A', colMid: '#3C314A', colBot: '#1E1828',
          bellyTop: '#8A7B9C', bellyBot: '#4A3E5C', outline: '#120C18',
          handMid: '#2D2438', handDark: '#120E18',
          eyeLid: '#A02626', eyeRim: '#4A0C0C',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 27, 15, '#58486B', '#231A30', '#0E0A14', [[-9, -6, 3.6], [8, -7, 3.2]], '#FF5A4A');
          }
        }, t);
        break;
      }
      case 'iceshroom': {
        drawNailongRig({
          seed: seed, sleep: sleep, eyes: 'deadpan', mouth: 'grimace',
          colTop: '#E4F9FF', colMid: '#8AD4F8', colBot: '#4690CC',
          bellyTop: '#F4FDFF', bellyBot: '#C0E4FA', outline: '#1D5280',
          eyeLid: '#62DFCA', eyeRim: '#1D7A72',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 25, 14, '#C6F2FF', '#58B0E6', '#215B8C', [[-9, -6, 4], [8, -6, 3.6]], '#FFFFFF');
          }
        }, t);
        drawSnowflake(0, -50, 6, t * 0.7, '#FFFFFF');
        break;
      }
      case 'hypnoshroom': {
        drawNailongRig({
          seed: seed, sleep: sleep, eyes: 'hypno', mouth: 'smile',
          colTop: '#FFC2EA', colMid: '#D87AE0', colBot: '#7A3EB8', outline: '#451A70',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 25, 14, '#FF8AE0', '#8A36C8', '#4A1878', [[-9, -6, 4.2], [8, -7, 3.8], [0, -11, 3.2]], '#FFF0A8');
          }
        }, t);
        break;
      }
      case 'magnetshroom': {
        drawNailongRig({
          seed: seed, sleep: sleep, eyes: 'focus', armPose: 'raise',
          colTop: '#E8EDF5', colMid: '#B4C0D0', colBot: '#6C7A8E', outline: '#354050',
          onFaceBefore: function (cc) {
            // 头顶红蓝磁铁双极帽
            cc.lineWidth = 7.5; cc.lineCap = 'round';
            cc.strokeStyle = '#E04238';
            cc.beginPath(); cc.arc(0, -34, 15, Math.PI, Math.PI * 1.5); cc.stroke();
            cc.strokeStyle = '#3874D8';
            cc.beginPath(); cc.arc(0, -34, 15, Math.PI * 1.5, TAU); cc.stroke();
            cc.fillStyle = '#E4ECF4';
            cc.fillRect(-19, -35, 8, 5);
            cc.fillRect(11, -35, 8, 5);
          }
        }, t);
        break;
      }
      case 'seashroom': {
        drawNailongRig({
          seed: seed, s: 0.85, sleep: sleep, recoil: rec, noLegs: true,
          colTop: '#A4F5EC', colMid: '#4AC8BE', colBot: '#247E88', outline: '#144D56',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -30, 21, 12, '#78F0DC', '#26949C', '#144D56', [[-7, -5, 3.5], [7, -5, 3.5]], '#E2FFF8');
          }
        }, t);
        break;
      }
      case 'coffeebean': {
        drawNailongRig({
          seed: seed, s: 0.84, eyes: 'panic', mouth: 'open', armPose: 'raise',
          colTop: '#C98A54', colMid: '#8C5428', colBot: '#542E12',
          bellyTop: '#E8C49A', bellyBot: '#B88454', outline: '#381B08',
          onFaceBefore: function (cc) {
            drawMushroomCap(cc, -31, 18, 10, '#8A5226', '#4A260C', '#2B1404', [[0, -6, 3.5]], '#D69A64');
          }
        }, t);
        break;
      }

      /* ======================== 防御 / 地形系 ======================== */
      case 'wallnut': {
        // 核桃甲包裹的大肚奶龙（三阶段神态与裂纹）
        drawNailongRig({
          seed: seed, sx: 1.14, sy: 1.04, armPose: 'brace',
          eyes: hpRatio < 0.34 ? 'panic' : (hpRatio < 0.68 ? 'focus' : 'deadpan'),
          mouth: hpRatio < 0.68 ? 'grimace' : 'deadpan',
          colTop: '#E5B26E', colMid: '#C0823E', colBot: '#8A5420',
          bellyTop: '#F0CFA0', bellyBot: '#C4945A', outline: '#522F0C',
          handMid: '#7D4E22', handDark: '#4D2D10',
          onOverlay: function (cc) { drawDamageCracks(cc, hpRatio); }
        }, t);
        break;
      }
      case 'tallnut': {
        drawNailongRig({
          seed: seed, sx: 1.08, sy: 1.26, armPose: 'brace',
          eyes: hpRatio < 0.4 ? 'panic' : 'angry',
          mouth: hpRatio < 0.55 ? 'grimace' : 'deadpan',
          colTop: '#D69B56', colMid: '#A66C30', colBot: '#6E4218',
          bellyTop: '#E6BE8A', bellyBot: '#B4824A', outline: '#422408',
          handMid: '#6E4218', handDark: '#3E2208',
          onOverlay: function (cc) { drawDamageCracks(cc, hpRatio); }
        }, t);
        break;
      }
      case 'pumpkin': {
        // 镂空立体南瓜铠甲 + 内里淡定奶龙
        var pg = c.createRadialGradient(-8, 2, 4, 0, 8, 36);
        pg.addColorStop(0, '#FFB84A'); pg.addColorStop(0.6, '#E87A1E'); pg.addColorStop(1, '#A6480C');
        c.fillStyle = pg;
        c.beginPath(); c.ellipse(0, 8, 33, 25, 0, 0, TAU); c.fill();
        inkStroke(c, '#662806', 2.2);
        // 瓜棱
        c.strokeStyle = 'rgba(110,42,6,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 8, 18, 24, 0, 0, TAU); c.stroke();
        // 瓜蒂
        c.fillStyle = '#4B7A22';
        c.beginPath(); c.moveTo(-4, -15); c.quadraticCurveTo(-2, -26, 6, -24); c.lineTo(4, -15); c.closePath(); c.fill();
        inkStroke(c, '#264410', 1.4);
        c.save(); c.translate(0, -4); c.scale(0.76, 0.76);
        drawNailongRig({ seed: seed, noLegs: true, eyes: 'deadpan' }, t);
        c.restore();
        break;
      }
      case 'garlic': {
        drawNailongRig({
          seed: seed, sx: 1.06, eyes: 'angry', mouth: 'grimace', armPose: 'akimbo',
          colTop: '#FFFFFF', colMid: '#EDE7D4', colBot: '#C9BEA0',
          bellyTop: '#FFFDF8', bellyBot: '#DDD3B8', outline: '#7A7058',
          handMid: '#A69A7E', handDark: '#6A604A',
          onFaceBefore: function (cc) {
            // 蒜瓣顶芽与瓣纹
            cc.fillStyle = '#D9D2B8';
            cc.beginPath(); cc.moveTo(-5, -34); cc.quadraticCurveTo(0, -50, 5, -34); cc.closePath(); cc.fill();
            inkStroke(cc, '#7A7058', 1.6);
            cc.strokeStyle = 'rgba(130,118,90,0.45)'; cc.lineWidth = 1.6;
            cc.beginPath(); cc.moveTo(-9, -30); cc.quadraticCurveTo(-18, 0, -10, 23);
            cc.moveTo(9, -30); cc.quadraticCurveTo(18, 0, 10, 23); cc.stroke();
          }
        }, t);
        break;
      }
      case 'spikeweed':
      case 'spikerock': {
        var isRock = key === 'spikerock';
        c.save();
        c.translate(0, 14);
        // 贴地荆棘底座
        var spCol = isRock ? '#8E98A6' : '#58A83A';
        var spDark = isRock ? '#4C5460' : '#2C661C';
        c.fillStyle = spDark;
        c.beginPath(); c.ellipse(0, 12, 34, 11, 0, 0, TAU); c.fill();
        inkStroke(c, isRock ? '#282E36' : '#1E4612', 1.8);
        // 锯齿状尖刺
        var nSp = isRock ? 6 : 5;
        for (var si2 = 0; si2 < nSp; si2++) {
          var sx2 = -24 + si2 * (48 / (nSp - 1));
          var sh = (isRock ? 20 : 14) + Math.sin(t * 5 + si2) * 1.8;
          var sg2 = c.createLinearGradient(sx2, 8 - sh, sx2, 12);
          sg2.addColorStop(0, isRock ? '#E4ECF4' : '#B8F07A');
          sg2.addColorStop(1, spCol);
          c.fillStyle = sg2;
          c.beginPath();
          c.moveTo(sx2 - 5.5, 11); c.lineTo(sx2, 11 - sh); c.lineTo(sx2 + 5.5, 11);
          c.closePath();
          c.fill();
          inkStroke(c, isRock ? '#2E3640' : '#235216', 1.4);
        }
        // 伏地探头的扁扁奶龙脸
        c.save(); c.translate(0, 10); c.scale(0.68, 0.56);
        drawNailongRig({ seed: seed, noLegs: true, noArms: true, eyes: 'angry', colTop: isRock ? '#CBD4DE' : '#BCE858', colMid: spCol, colBot: spDark, outline: isRock ? '#2B323C' : '#204A14' }, t);
        c.restore();
        c.restore();
        break;
      }
      case 'umbrellaleaf': {
        var popLift = (P.pop && P.pop > 0) ? Math.sin(Math.min(1, P.pop / 0.4) * Math.PI) * 10 : 0;
        drawNailongRig({
          seed: seed, eyes: 'deadpan', armPose: 'raise',
          colTop: '#E2F562', colMid: '#96D444', colBot: '#4E9A28', outline: '#285C16',
          onFaceBefore: function (cc) {
            cc.save();
            cc.translate(0, -popLift);
            // 伞柄
            cc.strokeStyle = '#3B8A26'; cc.lineWidth = 4.5; cc.lineCap = 'round';
            cc.beginPath(); cc.moveTo(0, -32); cc.lineTo(0, -48); cc.stroke();
            // 宽大热带脉络荷叶伞
            var ug = cc.createLinearGradient(0, -64, 0, -38);
            ug.addColorStop(0, '#8CF058'); ug.addColorStop(1, '#3B9A28');
            cc.fillStyle = ug;
            cc.beginPath();
            cc.moveTo(-36, -40);
            cc.bezierCurveTo(-30, -64, 30, -64, 36, -40);
            cc.quadraticCurveTo(18, -46, 0, -41);
            cc.quadraticCurveTo(-18, -46, -36, -40);
            cc.closePath();
            cc.fill();
            inkStroke(cc, '#225A14', 1.8);
            cc.strokeStyle = 'rgba(220,255,180,0.55)'; cc.lineWidth = 1.6;
            cc.beginPath();
            cc.moveTo(0, -56); cc.lineTo(-22, -43);
            cc.moveTo(0, -56); cc.lineTo(0, -42);
            cc.moveTo(0, -56); cc.lineTo(22, -43);
            cc.stroke();
            cc.restore();
          }
        }, t);
        break;
      }
      case 'lilypad': {
        // 逼真荷叶底座 + 淡定漂浮小奶龙
        var lpg = c.createRadialGradient(-8, 22, 4, 0, 26, 36);
        lpg.addColorStop(0, '#7CE064'); lpg.addColorStop(1, '#2D8A38');
        c.fillStyle = lpg;
        c.beginPath();
        c.ellipse(0, 25, 35, 12.5, 0, 0.16, TAU - 0.16);
        c.lineTo(0, 25);
        c.closePath();
        c.fill();
        inkStroke(c, '#1C5A22', 1.9);
        c.save(); c.translate(0, -2); c.scale(0.76, 0.76);
        drawNailongRig({ seed: seed, noLegs: true, eyes: 'deadpan' }, t);
        c.restore();
        break;
      }
      case 'flowerpot': {
        // 红陶花盆底座 + 小奶龙
        var fg = c.createLinearGradient(-24, 14, 24, 14);
        fg.addColorStop(0, '#D97B3A'); fg.addColorStop(0.5, '#E89252'); fg.addColorStop(1, '#9E4C1E');
        c.fillStyle = fg;
        c.beginPath(); c.moveTo(-22, 10); c.lineTo(22, 10); c.lineTo(16, 33); c.lineTo(-16, 33); c.closePath(); c.fill();
        inkStroke(c, '#5E2A0C', 1.8);
        c.fillStyle = '#E08642';
        B.roundRect(c, -26, 4, 52, 9, 4); c.fill(); inkStroke(c, '#5E2A0C', 1.8);
        c.save(); c.translate(0, -6); c.scale(0.76, 0.76);
        drawNailongRig({ seed: seed, noLegs: true, eyes: 'deadpan' }, t);
        c.restore();
        break;
      }
      case 'waterpot': {
        // 釉面陶瓷蓝水盆 + 水波高光 + 小奶龙
        var wpg = c.createLinearGradient(-26, 12, 26, 12);
        wpg.addColorStop(0, '#2E6CB0'); wpg.addColorStop(0.45, '#5CA4E6'); wpg.addColorStop(1, '#1E4C80');
        c.fillStyle = wpg;
        c.beginPath(); c.moveTo(-26, 8); c.lineTo(26, 8); c.lineTo(19, 33); c.lineTo(-19, 33); c.closePath(); c.fill();
        inkStroke(c, '#15345A', 1.9);
        c.fillStyle = '#7FD0FF';
        c.beginPath(); c.ellipse(0, 8, 26, 8.5, 0, 0, TAU); c.fill(); inkStroke(c, '#15345A', 1.8);
        c.fillStyle = '#C8EEFF';
        c.beginPath(); c.ellipse(0, 8, 19, 5, 0, 0, TAU); c.fill();
        c.save(); c.translate(0, -8); c.scale(0.74, 0.74);
        drawNailongRig({ seed: seed, noLegs: true, eyes: 'deadpan' }, t);
        c.restore();
        break;
      }

      /* ======================== 投手系 ======================== */
      case 'cabbagepult':
      case 'kernelpult':
      case 'melonpult':
      case 'wintermelon': {
        var isWinter = key === 'wintermelon';
        var isMelon = key === 'melonpult';
        var isKernel = key === 'kernelpult';
        drawCatapultArm(c, rec, function (cc) {
          if (isKernel) {
            cc.fillStyle = '#FFE04A';
            cc.beginPath(); cc.ellipse(0, 0, 7, 11, 0.3, 0, TAU); cc.fill(); inkStroke(cc, '#9E7010', 1.4);
            cc.fillStyle = '#FFF5A8'; cc.fillRect(-5, -10, 10, 6);
          } else if (isMelon || isWinter) {
            var mg2 = cc.createRadialGradient(-4, -4, 2, 0, 0, 14);
            mg2.addColorStop(0, isWinter ? '#C8F4FF' : '#8CF058');
            mg2.addColorStop(1, isWinter ? '#3E92CC' : '#2C7D1E');
            cc.fillStyle = mg2;
            cc.beginPath(); cc.arc(0, 0, 13, 0, TAU); cc.fill(); inkStroke(cc, isWinter ? '#1D5480' : '#1A4E12', 1.6);
            cc.strokeStyle = isWinter ? '#FFFFFF' : '#1E5A14'; cc.lineWidth = 2;
            cc.beginPath(); cc.moveTo(-12, 0); cc.quadraticCurveTo(0, -9, 12, 0); cc.stroke();
          } else {
            cc.fillStyle = '#8FE052';
            cc.beginPath(); cc.arc(0, 0, 11, 0, TAU); cc.fill(); inkStroke(cc, '#2D6B1A', 1.5);
            cc.strokeStyle = '#D8FFA8'; cc.lineWidth = 1.6;
            cc.beginPath(); cc.arc(0, 0, 6.5, 0.2, 2.5); cc.stroke();
          }
        });
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'focus', armPose: 'lob',
          colTop: isWinter ? '#DFF8FF' : (isMelon ? '#C5F278' : '#FFF34E'),
          colMid: isWinter ? '#8AD6F8' : (isMelon ? '#7ED44A' : '#FFD42A'),
          colBot: isWinter ? '#4494CC' : (isMelon ? '#3C8F24' : '#F0961A'),
          outline: isWinter ? '#1E5480' : (isMelon ? '#205214' : '#7B4C0E')
        }, t);
        if (isWinter) drawSnowflake(-22, -40, 5, t * 0.7, '#FFFFFF');
        break;
      }
      case 'cobcannon': {
        // 玉米重炮台 + 戴护目镜炮手奶龙
        c.save();
        c.translate(0, 4);
        // 巨型玉米炮管
        c.save(); c.rotate(-0.28 + rec * 0.16);
        var cg = c.createLinearGradient(-36, -16, 26, 16);
        cg.addColorStop(0, '#FFF06A'); cg.addColorStop(0.55, '#F5B822'); cg.addColorStop(1, '#B8740C');
        c.fillStyle = cg;
        B.roundRect(c, -36, -16, 56, 28, 12); c.fill(); inkStroke(c, '#6E4208', 2);
        c.strokeStyle = 'rgba(130,72,8,0.45)'; c.lineWidth = 1.8;
        for (var ci = -24; ci <= 8; ci += 10) {
          c.beginPath(); c.moveTo(ci, -15); c.lineTo(ci, 11); c.stroke();
        }
        // 炮口
        c.fillStyle = '#3A2610';
        c.beginPath(); c.ellipse(20, -2, 6, 12, 0, 0, TAU); c.fill();
        c.restore();
        // 炮轮
        c.fillStyle = '#5E3D1E'; c.beginPath(); c.arc(-18, 22, 11, 0, TAU); c.fill(); inkStroke(c, '#2E1A0A', 1.8);
        c.fillStyle = '#C8A46A'; c.beginPath(); c.arc(-18, 22, 4, 0, TAU); c.fill();
        c.restore();
        // 炮手奶龙
        c.save(); c.translate(10, -2); c.scale(0.76, 0.76);
        drawNailongRig({
          seed: seed, recoil: rec, eyes: 'angry', armPose: 'brace',
          onFaceBefore: function (cc) {
            // 飞行员护目镜带
            cc.strokeStyle = '#5A3A18'; cc.lineWidth = 3;
            cc.beginPath(); cc.moveTo(-13, -33); cc.lineTo(13, -33); cc.stroke();
          }
        }, t);
        c.restore();
        break;
      }

      /* ======================== 爆破 / 一次性 / 功能系 ======================== */
      case 'cherrybomb': {
        var swell = 1 + (P.fuse !== undefined && P.fuse < 1 ? (1 - P.fuse) * 0.25 : Math.sin(t * 10) * 0.04);
        c.save(); c.scale(swell, swell);
        // 连接双茎
        c.strokeStyle = '#3A8A22'; c.lineWidth = 3.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-14, -18); c.quadraticCurveTo(0, -44, 14, -22); c.stroke();
        c.save(); c.translate(-15, 6); c.scale(0.68, 0.68);
        drawNailongRig({ seed: seed, eyes: 'fierce', mouth: 'open', armPose: 'raise', colTop: '#FF7E6E', colMid: '#E6382E', colBot: '#9E1814', bellyTop: '#FFD2CC', bellyBot: '#F09A90', outline: '#5E0C0A' }, t);
        c.restore();
        c.save(); c.translate(15, 3); c.scale(0.68, 0.68);
        drawNailongRig({ seed: seed + 2, eyes: 'fierce', mouth: 'open', armPose: 'raise', colTop: '#FF7E6E', colMid: '#E6382E', colBot: '#9E1814', bellyTop: '#FFD2CC', bellyBot: '#F09A90', outline: '#5E0C0A' }, t);
        c.restore();
        c.restore();
        break;
      }
      case 'jalapeno': {
        var jPulse = 1 + Math.sin(t * 18) * 0.06;
        drawNailongRig({
          seed: seed, sx: 0.86 * jPulse, sy: 1.16 * jPulse, eyes: 'fierce', mouth: 'open', armPose: 'raise',
          colTop: '#FF8642', colMid: '#E82E1E', colBot: '#9A100A',
          bellyTop: '#FFD4B0', bellyBot: '#F28E66', outline: '#5A0806',
          onFaceBefore: function (cc) {
            drawLeafCrest(cc, 0, -37, '#4CB82E', '#2A7218', leafSway * 2);
          }
        }, t);
        break;
      }
      case 'squash': {
        drawNailongRig({
          seed: seed, sx: 1.24, sy: 0.96, eyes: 'angry', mouth: 'grimace', armPose: 'brace',
          colTop: '#DDF268', colMid: '#86CC38', colBot: '#468E1E',
          bellyTop: '#F4FFD8', bellyBot: '#C4E49A', outline: '#245210',
          onFaceBefore: function (cc) { drawLeafCrest(cc, 0, -37, '#58B830', '#327618', leafSway); }
        }, t);
        break;
      }
      case 'potatomine': {
        var armed = P.armed === undefined ? true : P.armed;
        if (armed) {
          // 闪烁红光
          c.fillStyle = 'rgba(255,90,60,' + (0.22 + Math.sin(t * 9) * 0.14) + ')';
          c.beginPath(); c.arc(0, -38, 12, 0, TAU); c.fill();
          c.save(); c.translate(0, 6); c.scale(0.84, 0.84);
          drawNailongRig({
            seed: seed, noLegs: true, eyes: 'panic', mouth: 'deadpan',
            colTop: '#E5BE78', colMid: '#C08A48', colBot: '#8A5A28', outline: '#4E2E10',
            onFaceBefore: function (cc) {
              cc.strokeStyle = '#6E4A26'; cc.lineWidth = 2.6;
              cc.beginPath(); cc.moveTo(0, -36); cc.lineTo(0, -48); cc.stroke();
              cc.fillStyle = '#FF3838'; cc.beginPath(); cc.arc(0, -50, 5.2, 0, TAU); cc.fill();
              inkStroke(cc, '#7A1010', 1.4);
            }
          }, t);
          c.restore();
        }
        // 土堆前层
        var dg = c.createLinearGradient(0, 14, 0, 34);
        dg.addColorStop(0, '#9E7246'); dg.addColorStop(1, '#5E3E20');
        c.fillStyle = dg;
        c.beginPath(); c.ellipse(0, 27, 32, 12, 0, Math.PI, TAU); c.closePath(); c.fill();
        inkStroke(c, '#3E2610', 1.8);
        if (!armed) {
          // 埋雷中仅露闪烁红芽
          c.fillStyle = '#FF5242';
          c.beginPath(); c.arc(0, 11 + Math.sin(t * 5) * 1.5, 4.5, 0, TAU); c.fill();
        }
        break;
      }
      case 'tanglekelp': {
        drawNailongRig({
          seed: seed, noLegs: true, eyes: 'angry', armPose: 'raise',
          colTop: '#64C884', colMid: '#2E8A58', colBot: '#185438',
          bellyTop: '#B8E8C8', bellyBot: '#6EA888', outline: '#0E3622',
          onOverlay: function (cc) {
            cc.strokeStyle = '#267848'; cc.lineWidth = 4; cc.lineCap = 'round';
            var wv = Math.sin(t * 3.5 + seed) * 4;
            cc.beginPath(); cc.moveTo(-22, 16); cc.quadraticCurveTo(-34, 2 + wv, -26, -14); cc.stroke();
            cc.beginPath(); cc.moveTo(22, 16); cc.quadraticCurveTo(34, 2 - wv, 26, -14); cc.stroke();
          }
        }, t);
        break;
      }
      case 'torchwood': {
        drawNailongRig({
          seed: seed, eyes: 'fierce', mouth: 'open', armPose: 'raise',
          colTop: '#B87842', colMid: '#8A5226', colBot: '#563012',
          bellyTop: '#D49A64', bellyBot: '#945E30', outline: '#361A08',
          onFaceBefore: function (cc) {
            // 多层动态熊熊烈焰
            var f1 = 18 + Math.sin(t * 11 + seed) * 5;
            var f2 = 12 + Math.cos(t * 14 + seed) * 4;
            cc.fillStyle = 'rgba(255,110,20,0.88)';
            cc.beginPath();
            cc.moveTo(-18, -28);
            cc.bezierCurveTo(-24, -42, -10, -48 - f1, 0, -44 - f1);
            cc.bezierCurveTo(10, -48 - f1, 24, -42, 18, -28);
            cc.closePath(); cc.fill();
            cc.fillStyle = '#FFD83C';
            cc.beginPath();
            cc.moveTo(-11, -30);
            cc.bezierCurveTo(-14, -40, -5, -42 - f2, 0, -40 - f2);
            cc.bezierCurveTo(5, -42 - f2, 14, -40, 11, -30);
            cc.closePath(); cc.fill();
            cc.fillStyle = '#FFFCE0';
            cc.beginPath(); cc.ellipse(0, -35, 6, 8, 0, 0, TAU); cc.fill();
          }
        }, t);
        break;
      }
      case 'chomper': {
        var chewing = P.chew > 0;
        var chewScale = chewing ? (1 + Math.sin(t * 9) * 0.08) : 1;
        drawNailongRig({
          seed: seed, sx: chewScale, recoil: rec,
          eyes: chewing ? 'deadpan' : 'angry',
          mouth: chewing ? 'grimace' : 'open',
          armPose: 'brace',
          colTop: '#D882EE', colMid: '#9B48B8', colBot: '#5E2478',
          bellyTop: '#F5D6FF', bellyBot: '#C892DE', outline: '#38124A',
          onFaceBefore: function (cc) {
            // 食人花锯齿背鳍 + 利齿
            cc.fillStyle = '#6AD648';
            for (var fi = 0; fi < 4; fi++) {
              cc.beginPath();
              cc.moveTo(-14, -30 + fi * 9);
              cc.lineTo(-24, -27 + fi * 9);
              cc.lineTo(-14, -23 + fi * 9);
              cc.closePath(); cc.fill();
            }
            if (!chewing) {
              cc.fillStyle = '#FFFFFF';
              for (var ti = 0; ti < 4; ti++) {
                cc.beginPath(); cc.moveTo(-6 + ti * 4, -20); cc.lineTo(-4 + ti * 4, -15); cc.lineTo(-2 + ti * 4, -20); cc.fill();
              }
            }
          }
        }, t);
        break;
      }
      case 'plantern': {
        drawNailongRig({
          seed: seed, eyes: 'deadpan', mouth: 'smile', armPose: 'akimbo',
          onOverlay: function (cc) {
            // 右手提发光黄铜灯笼
            var lx = 22, ly = -4;
            var lg3 = cc.createRadialGradient(lx, ly, 3, lx, ly, 26);
            lg3.addColorStop(0, 'rgba(255,244,160,0.7)');
            lg3.addColorStop(1, 'rgba(255,220,90,0)');
            cc.fillStyle = lg3;
            cc.beginPath(); cc.arc(lx, ly, 26, 0, TAU); cc.fill();
            cc.fillStyle = '#FFE46A';
            B.roundRect(cc, lx - 9, ly - 11, 18, 22, 5); cc.fill();
            inkStroke(cc, '#7A4C18', 2);
            cc.strokeStyle = '#7A4C18'; cc.lineWidth = 1.6;
            cc.beginPath(); cc.moveTo(lx - 9, ly); cc.lineTo(lx + 9, ly); cc.moveTo(lx, ly - 11); cc.lineTo(lx, ly + 11); cc.stroke();
          }
        }, t);
        break;
      }
      case 'blover': {
        drawNailongRig({
          seed: seed, eyes: 'focus', mouth: 'shoot', armPose: 'raise',
          colTop: '#E2F55C', colMid: '#8AD642', colBot: '#469A24', outline: '#225812',
          onFaceBefore: function (cc) {
            // 头顶高速旋转三叶风扇
            cc.save();
            cc.translate(0, -40);
            cc.rotate(t * 7);
            for (var bi = 0; bi < 3; bi++) {
              cc.rotate(TAU / 3);
              cc.fillStyle = bi % 2 ? '#7AE84A' : '#4EC432';
              cc.beginPath(); cc.ellipse(0, -12, 6.5, 13, 0, 0, TAU); cc.fill();
              inkStroke(cc, '#1F5C14', 1.3);
            }
            cc.fillStyle = '#FFE05A'; cc.beginPath(); cc.arc(0, 0, 4, 0, TAU); cc.fill();
            cc.restore();
          }
        }, t);
        break;
      }
      case 'gravebuster': {
        drawNailongRig({
          seed: seed, eyes: 'angry', mouth: 'open', armPose: 'brace',
          colTop: '#9AA096', colMid: '#666E64', colBot: '#3C423B',
          bellyTop: '#C2C8BE', bellyBot: '#8A9288', outline: '#222820',
          onFaceBefore: function (cc) {
            drawLeafCrest(cc, 0, -37, '#64A842', '#3B6E24', leafSway);
          }
        }, t);
        break;
      }
      case 'imitater': {
        c.save();
        c.globalAlpha = 0.78;
        drawNailongRig({
          seed: seed, eyes: 'deadpan',
          colTop: '#E8E8E8', colMid: '#B8B8B8', colBot: '#7A7A7A',
          bellyTop: '#F8F8F8', bellyBot: '#D0D0D0', outline: '#444444',
          eyeLid: '#A8B8A8', eyeRim: '#556055',
          onFaceBefore: function (cc) {
            // 法国贝雷帽（经典模仿者造型）
            cc.fillStyle = '#525252';
            cc.beginPath(); cc.ellipse(-2, -35, 17, 7, -0.15, 0, TAU); cc.fill();
            inkStroke(cc, '#2A2A2A', 1.6);
          }
        }, t);
        c.restore();
        break;
      }
      default:
        drawNailongRig({ seed: seed }, t);
    }

    c.restore();
  }

  /* ---- 兼容旧版 8 植物类型 & 统一分发 ---- */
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

  /* ---- 战场植物实体绘制（阴影 + 睡奶/南瓜罩/血条/状态提示） ---- */
  function drawClassicPlantEntity(p, t) {
    var c = B.ctx;
    var def = B.PLANTS[p.type];

    // 地面柔影
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath();
    c.ellipse(p.x, p.y + 32, 27, 8, 0, 0, TAU);
    c.fill();

    // 水路睡莲 / 屋顶花奶盆 / 陆地蓝奶盆基座托底
    if (p.onWater) {
      var lpg = c.createRadialGradient(p.x - 6, p.y + 24, 4, p.x, p.y + 27, 36);
      lpg.addColorStop(0, '#7CE064'); lpg.addColorStop(1, '#2B8536');
      c.fillStyle = lpg;
      c.beginPath(); c.ellipse(p.x, p.y + 27, 36, 12, 0, 0.16, TAU - 0.16); c.lineTo(p.x, p.y + 27); c.closePath(); c.fill();
      inkStroke(c, '#1C5A22', 1.8);
    }
    if (p.base === 'flowerpot') {
      var fg = c.createLinearGradient(p.x - 26, p.y + 20, p.x + 26, p.y + 34);
      fg.addColorStop(0, '#E69250'); fg.addColorStop(1, '#9E4B1C');
      c.fillStyle = fg;
      c.beginPath(); c.ellipse(p.x, p.y + 28, 30, 10, 0, 0, TAU); c.fill();
      inkStroke(c, '#5E2A0C', 1.7);
      c.fillStyle = '#C97A42';
      c.beginPath(); c.ellipse(p.x, p.y + 26, 22, 6, 0, 0, TAU); c.fill();
    } else if (p.base === 'waterpot') {
      var wg = c.createLinearGradient(p.x - 28, p.y + 20, p.x + 28, p.y + 34);
      wg.addColorStop(0, '#5EA8EA'); wg.addColorStop(1, '#225890');
      c.fillStyle = wg;
      c.beginPath(); c.ellipse(p.x, p.y + 28, 32, 10.5, 0, 0, TAU); c.fill();
      inkStroke(c, '#15345A', 1.7);
      c.fillStyle = '#B8E8FF';
      c.beginPath(); c.ellipse(p.x, p.y + 26, 23, 6, 0, 0, TAU); c.fill();
    }

    c.save();
    c.translate(p.x, p.y + 2);
    if (p.hurt > 0) c.translate(B.rand(-2.2, 2.2), B.rand(-1.8, 1.8));
    drawPvzPlantShape(p.type, t, p);
    // 受击柔光闪白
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
      // 南瓜壳护甲条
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

    // 血条（修正 'coffeebean' 拼写）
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
