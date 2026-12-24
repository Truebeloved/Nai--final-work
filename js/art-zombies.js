/* ============================================================
 *  奶龙大战僵尸 — 卡通手绘僵尸美术与骨架动画引擎 (js/art-zombies.js)
 *  完全脱离奶龙元素的手绘风格卡通僵尸 + 关节行走/啃咬动画
 *  特色定制：投篮僵尸（银灰中分头 + 黑白条纹内搭 + 黑色背带裤 + 旋转篮球）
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

  /* ---- 精致软阴影 + 五指僵尸手辅助 ---- */
  function drawSoftShadow(c, x, y, rx, ry) {
    var sg = c.createRadialGradient(x, y, 2, x, y, rx);
    sg.addColorStop(0, 'rgba(10,16,10,0.38)');
    sg.addColorStop(0.65, 'rgba(10,16,10,0.16)');
    sg.addColorStop(1, 'rgba(10,16,10,0)');
    c.fillStyle = sg;
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  }

  function drawZombieHand(c, x, y, col, rimCol) {
    c.save();
    c.translate(x, y);
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(0, 0, 4.8, 4.2, -0.15, 0, TAU);
    c.fill();
    ink(c, rimCol || '#2E3E24', 1.15);
    // 弯曲僵硬手指
    c.strokeStyle = rimCol || '#2E3E24';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-3.2, -2.5); c.lineTo(-6.8, -1.6);
    c.moveTo(-3.8, 0.2); c.lineTo(-7.2, 1.4);
    c.moveTo(-2.8, 2.6); c.lineTo(-5.8, 4.2);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 1.0;
    c.beginPath();
    c.moveTo(-3.2, -2.5); c.lineTo(-6.4, -1.6);
    c.moveTo(-3.8, 0.2); c.lineTo(-6.8, 1.4);
    c.moveTo(-2.8, 2.6); c.lineTo(-5.4, 4.0);
    c.stroke();
    c.restore();
  }

  /* ---- 精致篮球绘制（投篮车上 & 飞行弹道共用） ---- */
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
    // 经典黑色篮球分瓣缝线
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
    // 外轮廓与高光
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    ink(c, '#3B1E08', Math.max(1.4, r * 0.14));
    c.fillStyle = 'rgba(255,245,210,0.35)';
    c.beginPath();
    c.ellipse(-r * 0.3, -r * 0.35, r * 0.28, r * 0.16, -0.5, 0, TAU);
    c.fill();
    c.restore();
  }

  /* ---- 中分头 + 黑色背带裤 投篮僵尸（鸡你太美梗专属造型） ---- */
  function drawCatapultCxkZombie(z, t) {
    var c = B.ctx;
    var groove = Math.sin(t * 6.4 + z.seed); // 标志性抖肩律动节奏
    var throwK = (z.throwT && z.throwT > 0) ? Math.sin(B.clamp(z.throwT / 0.45, 0, 1) * Math.PI) : 0;

    // 1. 改装篮球投篮车底盘
    c.save();
    // 车体阴影
    c.fillStyle = 'rgba(0,0,0,0.26)';
    c.beginPath(); c.ellipse(0, 3, 44, 10, 0, 0, TAU); c.fill();

    // 投篮弹射木臂（后侧，发射时猛然扬起！）
    c.save();
    c.translate(18, -26);
    c.rotate(-0.35 - throwK * 1.15);
    c.strokeStyle = '#6E4620'; c.lineWidth = 6.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -46); c.stroke();
    c.strokeStyle = '#A8743E'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -1); c.lineTo(13, -45); c.stroke();
    // 弹射篮网兜
    c.fillStyle = '#523418';
    c.beginPath(); c.arc(16, -50, 11, 0, Math.PI); c.closePath(); c.fill();
    ink(c, '#2A1808', 1.6);
    if (throwK < 0.35) {
      drawBasketball(16, -56, 10.5, t * 2 + z.seed);
    }
    c.restore();

    // 木铁车厢
    var cg = c.createLinearGradient(-40, -34, -40, -4);
    cg.addColorStop(0, '#A66E3A'); cg.addColorStop(0.55, '#7E4E24'); cg.addColorStop(1, '#543214');
    c.fillStyle = cg;
    B.roundRect(c, -40, -32, 80, 26, 7); c.fill();
    ink(c, '#2E1A0A', 2.2);
    // 车厢铁条加固与备用篮球筐
    c.fillStyle = '#48505C';
    c.fillRect(-38, -22, 76, 5);
    c.fillStyle = '#D85A18';
    B.roundRect(c, 16, -42, 24, 14, 4); c.fill();
    ink(c, '#4E2208', 1.5);
    drawBasketball(24, -44, 6.5, 0.4);
    drawBasketball(34, -43, 6.5, 1.8);

    // 滚动车轮
    var wheelRot = -z.x * 0.08;
    var wxs = [-25, 25];
    for (var wi = 0; wi < 2; wi++) {
      c.save();
      c.translate(wxs[wi], -5);
      c.rotate(wheelRot);
      c.fillStyle = '#32363E';
      c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.fill();
      ink(c, '#16181C', 2);
      c.strokeStyle = '#9BA4B0'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.moveTo(0, -8); c.lineTo(0, 8); c.stroke();
      c.fillStyle = '#D0D6DE'; c.beginPath(); c.arc(0, 0, 3.8, 0, TAU); c.fill();
      c.restore();
    }
    c.restore();

    // 2. 车上驾驶员：中分头 + 黑白条纹衫 + 黑色背带裤 + 托球手势
    c.save();
    c.translate(-8, -30 + Math.abs(groove) * -1.6);
    c.rotate(groove * 0.055);

    // 双腿（黑色修身裤）
    c.fillStyle = '#1E2026';
    B.roundRect(c, -11, -18, 8.5, 19, 3); c.fill(); ink(c, '#0E0F14', 1.6);
    B.roundRect(c, 2.5, -18, 8.5, 19, 3); c.fill(); ink(c, '#0E0F14', 1.6);

    // 躯干：黑白细竖条纹打底衫
    c.save();
    B.roundRect(c, -15, -52, 30, 36, 7);
    c.fillStyle = '#F2F4F8';
    c.fill();
    c.clip();
    c.fillStyle = '#20242C';
    for (var stx = -16; stx <= 16; stx += 5) {
      c.fillRect(stx, -54, 2.2, 40);
    }
    c.restore();
    B.roundRect(c, -15, -52, 30, 36, 7);
    ink(c, '#16181E', 1.9);

    // 黑色高腰背带裤（下半腰部 + 两条标志性肩带 + 银色金属扣！）
    c.fillStyle = '#1C1E24';
    B.roundRect(c, -15.5, -34, 31, 19, 5); c.fill();
    ink(c, '#0C0D10', 1.8);
    // 左、右黑色背带
    c.fillStyle = '#1E2028';
    c.fillRect(-10.5, -52, 4.8, 20);
    c.fillRect(5.5, -52, 4.8, 20);
    c.strokeStyle = '#0A0B0E'; c.lineWidth = 1.3;
    c.strokeRect(-10.5, -52, 4.8, 20);
    c.strokeRect(5.5, -52, 4.8, 20);
    // 亮银金属背带扣
    c.fillStyle = '#E4ECF6';
    c.fillRect(-10.2, -35.5, 4.2, 3.4);
    c.fillRect(5.8, -35.5, 4.2, 3.4);
    // 裤兜线
    c.strokeStyle = '#484E5C'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-7, -26); c.lineTo(7, -26); c.stroke();

    // 右臂（后侧律动摆臂，条纹长袖）
    c.save();
    c.translate(13, -46);
    c.rotate(0.4 + groove * 0.25);
    c.fillStyle = '#23262E';
    B.roundRect(c, -3, -3, 18, 8, 4); c.fill(); ink(c, '#101216', 1.6);
    c.fillStyle = '#8FA876';
    c.beginPath(); c.arc(16, 1, 5, 0, TAU); c.fill(); ink(c, '#3B4A2E', 1.4);
    c.restore();

    // 僵尸头部（经典偏绿僵硬卡通脸，非奶龙）
    var hg = c.createRadialGradient(-6, -68, 3, -2, -64, 18);
    hg.addColorStop(0, '#B2CC94'); hg.addColorStop(1, '#799360');
    c.fillStyle = hg;
    c.beginPath(); c.ellipse(-1, -66, 15.5, 17, -0.05, 0, TAU); c.fill();
    ink(c, '#2E3B24', 1.9);

    // 眉毛与魔性自信僵尸眼
    c.fillStyle = 'rgba(70,50,90,0.32)';
    c.beginPath(); c.ellipse(-8, -68, 6, 6.5, 0, 0, TAU); c.ellipse(5, -68, 5.5, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFDF5';
    c.beginPath(); c.ellipse(-8, -68, 5, 5.6, 0, 0, TAU); c.fill(); ink(c, '#2A2A2A', 1.2);
    c.beginPath(); c.ellipse(5, -68, 4.6, 5.2, 0, 0, TAU); c.fill(); ink(c, '#2A2A2A', 1.2);
    c.fillStyle = '#181818';
    c.beginPath(); c.arc(-9.2, -67.5, 2.2, 0, TAU); c.arc(3.8, -67.5, 2.0, 0, TAU); c.fill();
    // 邪魅嘴角 + 小白牙
    c.fillStyle = '#542024';
    c.beginPath(); c.ellipse(-3, -56, 7, 3.6 + Math.abs(groove) * 1.4, 0, 0, TAU); c.fill();
    c.fillStyle = '#F5F2DC';
    c.fillRect(-7, -59, 3.4, 3); c.fillRect(-1, -59, 3.4, 3);

    // ★ 灵魂特征：银灰蓬松中分头（中分刘海自然垂落两侧，带发缝与银色高光！）★
    var hairG = c.createLinearGradient(0, -90, 0, -64);
    hairG.addColorStop(0, '#E6EAF2');
    hairG.addColorStop(0.5, '#B2BAC8');
    hairG.addColorStop(1, '#747E90');
    c.fillStyle = hairG;
    // 左瓣中分蓬松刘海
    c.beginPath();
    c.moveTo(-1, -83);
    c.bezierCurveTo(-13, -89, -22, -79, -19, -64);
    c.bezierCurveTo(-16, -61, -13, -65, -13, -71);
    c.bezierCurveTo(-11, -76, -5, -77, -1, -75);
    c.closePath();
    c.fill();
    ink(c, '#3C4250', 1.7);
    // 右瓣中分蓬松刘海
    c.beginPath();
    c.moveTo(-1, -83);
    c.bezierCurveTo(11, -89, 21, -79, 18, -64);
    c.bezierCurveTo(15, -61, 12, -65, 12, -71);
    c.bezierCurveTo(10, -76, 4, -77, -1, -75);
    c.closePath();
    c.fill();
    ink(c, '#3C4250', 1.7);
    // 头顶中分缝暗线与两侧银白光泽
    c.strokeStyle = '#3C4250'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-1, -83); c.lineTo(-1, -74); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-12, -80); c.quadraticCurveTo(-15, -76, -15, -70);
    c.moveTo(10, -80); c.quadraticCurveTo(13, -76, 13, -70);
    c.stroke();

    // 左臂（前伸单手炫酷托球/运球！）
    c.save();
    c.translate(-12, -46);
    c.rotate(-0.25 - groove * 0.28 - throwK * 0.5);
    c.fillStyle = '#23262E';
    B.roundRect(c, -22, -4, 24, 8.5, 4); c.fill(); ink(c, '#101216', 1.6);
    c.fillStyle = '#8FA876';
    c.beginPath(); c.arc(-23, 0, 5.2, 0, TAU); c.fill(); ink(c, '#3B4A2E', 1.4);
    // 手上旋转的橙色篮球
    drawBasketball(-25, -10 + groove * 2.5, 9.5, t * 5 + z.seed);
    c.restore();

    c.restore();
  }

  /* ---- 通用手绘卡通僵尸骨架（步行周期、衣褶、断甲、啃咬表情） ---- */
  function drawCartoonZombieRig(z, t, opt) {
    var c = B.ctx;
    opt = opt || {};
    var eating = !!z.eating;
    var stride = eating ? 0 : Math.sin(t * 4.8 + z.seed);
    var bob = eating ? Math.abs(Math.sin(t * 11 + z.seed)) * 2.2 : Math.abs(stride) * 2.8;
    var lean = eating ? -0.14 - Math.sin(t * 12 + z.seed) * 0.05 : -0.05 + stride * 0.04;

    var skinTop = opt.skinTop || '#B5CE98';
    var skinBot = opt.skinBot || '#7A9660';
    var coatTop = opt.coatTop || '#6E5E8C';
    var coatBot = opt.coatBot || '#4A3D64';
    var pantsCol = opt.pantsCol || '#3D3752';
    var tieCol = opt.tieCol || '#C83B32';
    var noTie = !!opt.noTie;
    var hideLower = !!opt.hideLower;

    c.save();
    c.translate(0, -bob);

    // 1. 关节双腿（迈步行走动画，带鞋头）
    if (!hideLower) {
      var lRot1 = stride * 0.34;
      var lRot2 = -stride * 0.34;
      // 后腿
      c.save(); c.translate(5, -24); c.rotate(lRot2);
      c.fillStyle = pantsCol;
      B.roundRect(c, -4.5, 0, 9.5, 22, 4); c.fill(); ink(c, '#201C2C', 1.8);
      c.fillStyle = '#2B221E';
      B.roundRect(c, -9, 19, 15, 7, 3.5); c.fill(); ink(c, '#14100E', 1.6);
      c.restore();
      // 前腿
      c.save(); c.translate(-6, -24); c.rotate(lRot1);
      c.fillStyle = pantsCol;
      B.roundRect(c, -4.5, 0, 9.5, 22, 4); c.fill(); ink(c, '#201C2C', 1.8);
      c.fillStyle = '#3A2E26';
      B.roundRect(c, -10, 19, 16, 7, 3.5); c.fill(); ink(c, '#14100E', 1.6);
      c.restore();
    }

    c.rotate(lean);

    // 2. 后侧手臂（带袖口与弯曲僵尸手）
    c.save();
    c.translate(6, -53);
    c.rotate(-0.2 + stride * 0.14 + (eating ? Math.sin(t * 12) * 0.25 : 0));
    c.fillStyle = coatBot;
    B.roundRect(c, -25, -4.5, 27, 9, 4.2); c.fill(); ink(c, '#241D30', 1.3);
    c.fillStyle = '#DED8C8';
    c.fillRect(-25.5, -3.5, 3, 7);
    drawZombieHand(c, -28, 0, skinBot, '#2D3E24');
    c.restore();

    // 3. 躯干（带立领、衣褶立体渐变、破洞补丁、歪领带）
    var tg = c.createLinearGradient(-16, -64, 16, -22);
    tg.addColorStop(0, coatTop); tg.addColorStop(0.55, coatBot); tg.addColorStop(1, '#2D253E');
    c.fillStyle = tg;
    c.beginPath();
    c.moveTo(-14, -62);
    c.quadraticCurveTo(0, -66, 15, -62);
    c.lineTo(17, -23);
    c.lineTo(9, -27); c.lineTo(2, -22); c.lineTo(-6, -26); c.lineTo(-16, -22);
    c.closePath();
    c.fill();
    // 左侧衣身柔光
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.beginPath();
    c.moveTo(-14, -62); c.lineTo(-4, -64); c.lineTo(-6, -25); c.lineTo(-15, -23);
    c.closePath(); c.fill();
    // 西装翻领折线
    c.strokeStyle = 'rgba(20,16,28,0.45)'; c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-10, -62); c.lineTo(-6, -50); c.lineTo(-11, -46);
    c.moveTo(6, -62); c.lineTo(3, -50); c.lineTo(8, -46);
    c.stroke();
    // 补丁与缝线
    c.fillStyle = 'rgba(255,248,225,0.14)';
    B.roundRect(c, 4, -50, 8, 9, 2); c.fill();
    c.strokeStyle = 'rgba(30,24,38,0.5)'; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(4, -46); c.lineTo(6, -46); c.moveTo(10, -44); c.lineTo(12, -44); c.stroke();
    // 外轮廓
    c.beginPath();
    c.moveTo(-14, -62);
    c.quadraticCurveTo(0, -66, 15, -62);
    c.lineTo(17, -23);
    c.lineTo(9, -27); c.lineTo(2, -22); c.lineTo(-6, -26); c.lineTo(-16, -22);
    c.closePath();
    ink(c, '#221C2C', 1.45);

    // 白衬衣领口 + 立体歪斜红领带
    if (!noTie) {
      c.fillStyle = '#EFECE0';
      c.beginPath(); c.moveTo(-8, -63); c.lineTo(4, -63); c.lineTo(-2, -48); c.closePath(); c.fill();
      var tieG = c.createLinearGradient(-5, -61, 2, -35);
      tieG.addColorStop(0, '#E24B40'); tieG.addColorStop(1, tieCol);
      c.fillStyle = tieG;
      c.beginPath(); c.moveTo(-5, -61); c.lineTo(1, -61); c.lineTo(2.2, -40); c.lineTo(-2, -34); c.lineTo(-6, -41); c.closePath(); c.fill();
      ink(c, '#5E1614', 1.05);
    }

    // 4. 卡通僵尸头部（立体额纹 + 颧骨阴影 + 紫眼袋 + 不对称黄白大眼 + 鼻孔 + 啃咬下巴）
    if (!opt.hideHead) {
      c.save();
      c.translate(-2, -75);
      c.rotate(eating ? -0.1 + Math.sin(t * 14) * 0.08 : Math.sin(t * 2.4 + z.seed) * 0.04);

      var hg = c.createRadialGradient(-6, -8, 2, 1, 2, 21);
      hg.addColorStop(0, '#CBE0AF');
      hg.addColorStop(0.45, skinTop);
      hg.addColorStop(0.85, skinBot);
      hg.addColorStop(1, '#587044');
      c.fillStyle = hg;
      c.beginPath();
      c.ellipse(0, 0, 16.8, 18.6, -0.07, 0, TAU);
      c.fill();
      // 额头抬头纹 & 脸颊凹陷影
      c.strokeStyle = 'rgba(48,66,36,0.45)'; c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-7, -12.5); c.quadraticCurveTo(-1, -14, 5, -12);
      c.moveTo(-5, -9.8); c.quadraticCurveTo(0, -10.8, 4, -9.5);
      c.stroke();
      c.fillStyle = 'rgba(54,70,40,0.25)';
      c.beginPath(); c.ellipse(8.5, 5, 4.5, 5.5, 0.2, 0, TAU); c.fill();
      // 轮廓
      c.beginPath();
      c.ellipse(0, 0, 16.8, 18.6, -0.07, 0, TAU);
      ink(c, '#293820', 1.45);

      // 凌乱发丝
      if (!opt.noHair) {
        c.strokeStyle = opt.hairCol || '#26242C'; c.lineWidth = 1.65; c.lineCap = 'round';
        for (var hi = 0; hi < 4; hi++) {
          c.beginPath();
          c.moveTo(-10 + hi * 6.2, -16.5);
          c.quadraticCurveTo(-12.5 + hi * 6.2, -23.5, -14.5 + hi * 6.8, -22.5 - (hi % 2) * 3);
          c.stroke();
        }
      }

      // 深陷紫色眼窝
      c.fillStyle = 'rgba(72,46,96,0.36)';
      c.beginPath(); c.ellipse(-8.5, -2.6, 6.8, 7.2, 0, 0, TAU); c.ellipse(4.5, -2.6, 5.6, 6.2, 0, 0, TAU); c.fill();
      // 不对称滑稽黄白眼球（带顶部微影）
      var eyeG = c.createRadialGradient(-9, -4, 1, -8.5, -2, 6.5);
      eyeG.addColorStop(0, '#FFFFF6'); eyeG.addColorStop(1, '#E6E2C4');
      c.fillStyle = eyeG;
      c.beginPath(); c.ellipse(-8.5, -3, 5.6, 6.2, 0, 0, TAU); c.fill(); ink(c, '#2A2A2A', 1.15);
      c.beginPath(); c.ellipse(4.5, -3, 4.5, 5.1, 0, 0, TAU); c.fill(); ink(c, '#2A2A2A', 1.15);

      var pupilCol = z.charmed ? '#FF62C0' : (z.red || z.enraged ? '#E61E1E' : '#161618');
      c.fillStyle = pupilCol;
      c.beginPath(); c.arc(-9.6, -2.6, 2.2, 0, TAU); c.arc(3.6, -2.6, 2.0, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(-10.3, -3.4, 0.85, 0, TAU); c.arc(2.9, -3.4, 0.75, 0, TAU); c.fill();

      // 僵尸小鼻孔
      c.fillStyle = '#2B3A22';
      c.beginPath();
      c.ellipse(-3.6, 3.2, 1.1, 1.5, -0.2, 0, TAU);
      c.ellipse(-0.6, 3.3, 1.0, 1.4, 0.2, 0, TAU);
      c.fill();

      // 暴走/愤怒粗眉
      if (z.enraged || z.red || opt.angry) {
        c.strokeStyle = '#2B2B2B'; c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(-14.5, -10.5); c.lineTo(-4, -7.8);
        c.moveTo(9.8, -10.5); c.lineTo(1, -7.8);
        c.stroke();
      }

      // 啃咬大嘴 + 舌头 + 歪斜黄白牙齿
      var mOpen = 4.2 + (eating ? Math.abs(Math.sin(t * 14)) * 4.5 : 0.8);
      c.fillStyle = '#521A22';
      c.beginPath(); c.ellipse(-3.5, 10.5, 8.2, mOpen, 0, 0, TAU); c.fill();
      c.fillStyle = '#9E3A42';
      c.beginPath(); c.ellipse(-3.5, 10.5 + mOpen * 0.45, 5.2, mOpen * 0.4, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(-3.5, 10.5, 8.2, mOpen, 0, 0, TAU);
      ink(c, '#2E1014', 1.25);
      c.fillStyle = '#F6F0D4';
      c.fillRect(-9.5, 6.8, 3.4, 3.5);
      c.fillRect(-3.8, 6.8, 3.4, 3.2);
      c.fillRect(1.2, 6.8, 3.0, 2.9);

      c.restore();
    }

    // 5. 前侧伸出抓挠手臂（袖口 + 立体僵尸手）
    c.save();
    c.translate(-8, -53);
    c.rotate(-0.12 - stride * 0.16 + (eating ? -Math.sin(t * 12) * 0.3 : 0));
    var armG = c.createLinearGradient(0, -5, 0, 5);
    armG.addColorStop(0, coatTop); armG.addColorStop(1, coatBot);
    c.fillStyle = armG;
    B.roundRect(c, -25, -5, 27, 10, 4.6); c.fill(); ink(c, '#221C2C', 1.35);
    c.fillStyle = '#EAE4D2';
    c.fillRect(-25.5, -3.8, 3.2, 7.6);
    drawZombieHand(c, -28.5, 0, skinTop, '#2D3E24');
    c.restore();

    c.restore();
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

    // 地面柔和投影（飞行/跳跃时随高度缩小变淡）
    var shScale = B.clamp(1 - lift / 120, 0.45, 1);
    drawSoftShadow(c, 0, 2, ((z.vehicle || z.catapult || isGiant) ? 44 : 27) * shScale, 8.5 * shScale);

    // 涉水僵尸扩散水波纹
    if (isAqua && !z.dying) {
      var wr = (t * 0.85 + z.seed) % 1;
      c.strokeStyle = 'rgba(205,245,255,' + ((1 - wr) * 0.46).toFixed(2) + ')';
      c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 1, 18 + wr * 26, 5 + wr * 7, 0, 0, TAU); c.stroke();
    }
    // 狂暴/红眼巨人腥红压迫气场
    if (isEnraged && !z.dying) {
      var rg = c.createRadialGradient(0, -52, 8, 0, -52, 56);
      rg.addColorStop(0, 'rgba(255,55,40,' + (0.22 + 0.1 * Math.sin(t * 8)).toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255,30,20,0)');
      c.fillStyle = rg;
      c.beginPath(); c.arc(0, -52, 56, 0, TAU); c.fill();
    }
    // 舞王迪斯科闪耀星光
    if (isDisco && !z.dying) {
      for (var di = 0; di < 2; di++) {
        var da = t * 2.4 + z.seed + di * Math.PI;
        c.fillStyle = 'rgba(255,235,125,' + (0.45 + 0.45 * Math.sin(t * 6 + di)).toFixed(2) + ')';
        c.beginPath(); c.arc(Math.cos(da) * 30, -68 + Math.sin(da * 1.3) * 14, 2.4, 0, TAU); c.fill();
      }
    }
    // 冰车/雪橇尾气冷烟
    if (isIceVeh && !z.dying) {
      var sp = (t * 1.4 + z.seed) % 1;
      c.fillStyle = 'rgba(220,242,255,' + ((1 - sp) * 0.48).toFixed(2) + ')';
      c.beginPath(); c.arc(28 + sp * 18, -58 - sp * 22, 5 + sp * 7, 0, TAU); c.fill();
    }
    // 蹦极绳索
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

    // 魅惑僵尸漂浮粉红爱心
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

  /* ---- 经典 33 种僵尸总绘制 ---- */
  function drawPvzZombie(z, t) {
    var c = B.ctx;
    t = t || 0;
    var baseY = B.cellY(z.row) + 34 + (z.yOff || 0);

    c.save();
    c.translate(z.x, baseY);

    if (z.small) c.scale(0.68, 0.68);
    else if (z.big) c.scale(1.42, 1.42);
    if (z.charmed) c.scale(-1, 1);

    // 1. 僵王博士机甲（优先高清手绘精灵）
    if (z.type === 'zomboss') {
      var zbImg = global.NLSprites && global.NLSprites.getZombie('zomboss');
      if (zbImg) {
        if (z.dying) {
          c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
          c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
        }
        c.fillStyle = 'rgba(0,0,0,0.28)';
        c.beginPath(); c.ellipse(0, 4, 48, 12, 0, 0, TAU); c.fill();
        var zbBob = Math.sin(t * 3) * 3;
        c.drawImage(zbImg, -68, -132 + zbBob, 136, 136);
        drawZombieStatusFx(c, z, t);
        c.restore();
        return;
      }
      drawZombossMech(z, t);
      c.restore();
      return;
    }

    // 2. 死亡倒地旋转 + 淡出
    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.9);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    // 2.5 挖掘中保持地下土堆，其余僵尸优先使用高清 AI 手绘透明精灵！
    if (!z.digging) {
      var zImg = global.NLSprites && global.NLSprites.getZombie(z.type);
      if (zImg) {
        drawZombieSprite(c, zImg, z, t);
        c.restore();
        return;
      }
    }

    // 3. 投篮僵尸（中分头 + 背带裤 + 鸡你太美篮球车！）
    if (z.catapult) {
      drawCatapultCxkZombie(z, t);
      drawZombieStatusFx(c, z, t);
      c.restore();
      return;
    }

    // 4. 挖掘僵尸地下土堆状态
    if (z.digging) {
      var digW = Math.sin(t * 16) * 2;
      c.fillStyle = '#7A5430';
      c.beginPath(); c.ellipse(0, -4, 28, 13, 0, Math.PI, TAU); c.closePath(); c.fill(); ink(c, '#3E2812', 2);
      c.fillStyle = '#9E7044';
      c.beginPath(); c.ellipse(-10 + digW, -10, 11, 7, 0, 0, TAU); c.ellipse(10 - digW, -9, 9, 6, 0, 0, TAU); c.fill();
      // 矿工头灯微光
      c.fillStyle = '#FFE45A';
      c.beginPath(); c.arc(-6, -18, 4.5, 0, TAU); c.fill();
      c.restore();
      return;
    }

    // 地面柔影
    if (!z.flying) {
      c.fillStyle = 'rgba(0,0,0,0.24)';
      c.beginPath(); c.ellipse(0, 2, z.vehicle ? 40 : 24, 7.5, 0, 0, TAU); c.fill();
    }

    // 气球飞行
    if (z.flying) {
      var bFloat = Math.sin(t * 3.2 + z.seed) * 4;
      c.save();
      c.translate(0, -108 + bFloat);
      var blg = c.createRadialGradient(-6, -8, 3, 0, 0, 24);
      blg.addColorStop(0, '#FF8A7A'); blg.addColorStop(0.55, '#E53935'); blg.addColorStop(1, '#9E1818');
      c.fillStyle = blg;
      c.beginPath(); c.ellipse(0, 0, 20, 24, 0, 0, TAU); c.fill(); ink(c, '#5E1010', 1.8);
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath(); c.ellipse(-7, -8, 5, 8, -0.3, 0, TAU); c.fill();
      c.strokeStyle = '#E0E0E0'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, 24); c.quadraticCurveTo(4, 42, -2, 62); c.stroke();
      c.restore();
      c.translate(0, -24 + bFloat * 0.6);
    }

    // 蹦极绳索
    if (z.bungee) {
      c.strokeStyle = '#D4B475'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, -90); c.lineTo(0, -340); c.stroke();
    }

    // 撑杆/跳跳起跳腾空
    if ((z.type === 'polevault' || z.type === 'pogo') && (z.jumps > 0 || z.vaultT > 0)) {
      z.vaultT = z.vaultT || 0;
      var lift = z.vaultT > 0 ? Math.sin(B.clamp(z.vaultT / 0.45, 0, 1) * Math.PI) * 52 : (z.type === 'pogo' ? Math.abs(Math.sin(t * 7 + z.seed)) * 16 : 0);
      c.translate(0, -lift);
    }

    // 冰车 / 雪橇载具底座
    if (z.vehicle) {
      drawZombieVehicle(c, z, t);
      c.translate(0, -38);
    }

    // 潜水/海豚水波
    var isWaterUnit = z.type === 'duckytube' || z.type === 'snorkel' || z.type === 'dolphinrider';
    if (z.type === 'dolphinrider') {
      c.fillStyle = '#5298C8';
      c.beginPath(); c.ellipse(4, -2, 34, 12, -0.08, 0, TAU); c.fill(); ink(c, '#1E4C72', 1.8);
      c.fillStyle = '#3B7AA8';
      c.beginPath(); c.moveTo(-26, -2); c.lineTo(-40, -14); c.lineTo(-32, 6); c.closePath(); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-20, -6, 2.5, 0, TAU); c.fill();
    }

    // 5. 按僵尸类型配置服装配色
    var rigOpt = { hideLower: z.vehicle || z.submerge || z.type === 'duckytube' };
    if (z.type === 'football') { rigOpt.coatTop = '#E04238'; rigOpt.coatBot = '#9E1E18'; rigOpt.pantsCol = '#EFECE2'; rigOpt.noTie = true; rigOpt.angry = true; }
    else if (z.type === 'dancing') { rigOpt.coatTop = '#A64AC9'; rigOpt.coatBot = '#632682'; rigOpt.pantsCol = '#ECE6F5'; rigOpt.tieCol = '#FFD43A'; rigOpt.noHair = true; }
    else if (z.type === 'digger') { rigOpt.coatTop = '#D4822A'; rigOpt.coatBot = '#8F4E14'; rigOpt.pantsCol = '#44587A'; rigOpt.noTie = true; }
    else if (z.type === 'polevault') { rigOpt.coatTop = '#D85A4A'; rigOpt.coatBot = '#9E3228'; rigOpt.pantsCol = '#2E4874'; rigOpt.noTie = true; }
    else if (z.type === 'yeti') { rigOpt.skinTop = '#E8F2F6'; rigOpt.skinBot = '#B0C8D4'; rigOpt.coatTop = '#F4FAFC'; rigOpt.coatBot = '#C6DCE6'; rigOpt.pantsCol = '#B4CCD8'; rigOpt.noTie = true; rigOpt.angry = true; }
    else if (z.type === 'gargantuar' || z.type === 'gargantuar_red') {
      rigOpt.coatTop = z.red ? '#8E2828' : '#5E586A'; rigOpt.coatBot = z.red ? '#521212' : '#3A3544';
      rigOpt.pantsCol = '#3A322C'; rigOpt.noTie = true; rigOpt.angry = true;
    } else if (z.type === 'jackinthebox') { rigOpt.coatTop = '#F2EFE6'; rigOpt.coatBot = '#D0C8B8'; rigOpt.noTie = true; rigOpt.angry = true; }
    else if (z.plantHead) { rigOpt.coatTop = '#5E7448'; rigOpt.coatBot = '#3D4E2E'; rigOpt.hideHead = true; }

    drawCartoonZombieRig(z, t, rigOpt);

    // 6. 特殊职业与护甲装备精绘
    // 旗帜
    if (z.hasFlag || z.type === 'flag') {
      c.strokeStyle = '#6B4624'; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(-34, -44); c.lineTo(-37, -112); c.stroke();
      var wf = Math.sin(t * 7) * 3;
      c.fillStyle = '#E53E30';
      c.beginPath(); c.moveTo(-37, -112); c.quadraticCurveTo(-22, -115 + wf, -8, -104 + wf); c.lineTo(-37, -91); c.closePath(); c.fill();
      ink(c, '#7A1A14', 1.6);
    }

    // 护甲层（仅 z.armor > 0 时绘制）
    if (z.armor > 0) {
      if (z.armorType === 'cone') {
        var cng = c.createLinearGradient(-20, -118, 16, -86);
        cng.addColorStop(0, '#FFA43C'); cng.addColorStop(1, '#D96414');
        c.fillStyle = cng;
        c.beginPath(); c.moveTo(-2, -124); c.lineTo(-22, -88); c.lineTo(16, -88); c.closePath(); c.fill();
        ink(c, '#7A3408', 1.8);
        c.fillStyle = '#FFF2CC';
        c.beginPath(); c.moveTo(-10, -108); c.lineTo(6, -108); c.lineTo(9, -101); c.lineTo(-13, -101); c.closePath(); c.fill();
      } else if (z.armorType === 'bucket') {
        var bkg = c.createLinearGradient(-22, -114, 18, -88);
        bkg.addColorStop(0, '#D4DCE4'); bkg.addColorStop(0.45, '#96A0AA'); bkg.addColorStop(1, '#5E6872');
        c.fillStyle = bkg;
        c.beginPath(); c.moveTo(-20, -114); c.lineTo(14, -114); c.lineTo(18, -86); c.lineTo(-24, -86); c.closePath(); c.fill();
        ink(c, '#323A42', 1.9);
        // 铁桶油漆渍与提手
        c.fillStyle = '#C83E32';
        c.beginPath(); c.arc(-10, -104, 5, 0, TAU); c.fill();
        c.strokeStyle = '#4A525A'; c.lineWidth = 2.2;
        c.beginPath(); c.arc(-3, -88, 19, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      } else if (z.armorType === 'door') {
        c.fillStyle = '#7E8892';
        B.roundRect(c, -44, -86, 28, 66, 4); c.fill(); ink(c, '#343C44', 2);
        c.strokeStyle = 'rgba(220,232,240,0.55)'; c.lineWidth = 1.2;
        for (var dr = -80; dr < -24; dr += 8) { c.beginPath(); c.moveTo(-41, dr); c.lineTo(-19, dr); c.stroke(); }
        c.fillStyle = '#FFE066'; c.beginPath(); c.arc(-22, -50, 3, 0, TAU); c.fill();
      } else if (z.armorType === 'helmet') {
        c.fillStyle = '#D93B30';
        c.beginPath(); c.arc(-2, -78, 22, Math.PI * 0.92, TAU + 0.08); c.closePath(); c.fill();
        ink(c, '#6E1612', 1.9);
        c.strokeStyle = '#E8EEF5'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(-22, -74); c.lineTo(-10, -68); c.moveTo(-22, -68); c.lineTo(-10, -64); c.stroke();
      } else if (z.armorType === 'newspaper') {
        c.fillStyle = '#F6F0DC';
        B.roundRect(c, -38, -74, 34, 34, 3); c.fill(); ink(c, '#7A7058', 1.7);
        c.strokeStyle = '#9C947E'; c.lineWidth = 1.6;
        for (var nl = 0; nl < 4; nl++) { c.beginPath(); c.moveTo(-33, -66 + nl * 7); c.lineTo(-9, -66 + nl * 7); c.stroke(); }
      } else if (z.armorType === 'ladder') {
        c.strokeStyle = '#C99648'; c.lineWidth = 3.8;
        c.beginPath(); c.moveTo(-36, -94); c.lineTo(-12, -26); c.moveTo(-18, -98); c.lineTo(6, -30); c.stroke();
        c.lineWidth = 2.6;
        for (var lri = 0; lri < 5; lri++) {
          c.beginPath(); c.moveTo(-34 + lri * 4.5, -86 + lri * 13); c.lineTo(-16 + lri * 4.5, -90 + lri * 13); c.stroke();
        }
      }
    }

    // 撑杆 / 跳跳杆（被磁力菇吸走或用完后隐藏）
    if ((z.type === 'polevault' || z.type === 'pogo') && (z.jumps > 0 || z.vaultT > 0)) {
      c.strokeStyle = z.type === 'pogo' ? '#587898' : '#C8944A';
      c.lineWidth = 4.2;
      c.beginPath(); c.moveTo(-28, -4); c.lineTo(-40, -108); c.stroke();
      if (z.type === 'pogo') {
        c.fillStyle = '#E05A4A'; c.beginPath(); c.arc(-28, -4, 6.5, 0, TAU); c.fill(); ink(c, '#5A1C16', 1.5);
      }
    }

    // 舞王迪斯科爆炸头 + 墨镜
    if (z.type === 'dancing') {
      c.fillStyle = '#3A244E';
      c.beginPath(); c.arc(-2, -92, 18, 0, TAU); c.arc(-15, -84, 11, 0, TAU); c.arc(11, -84, 11, 0, TAU); c.fill();
      ink(c, '#1C0E28', 1.8);
      c.fillStyle = '#181818'; B.roundRect(c, -17, -82, 24, 7, 3); c.fill();
      c.fillStyle = '#FFE05A'; c.fillRect(-15, -80, 6, 2);
    }

    // 泳圈 / 潜水镜
    if (z.type === 'duckytube') {
      c.strokeStyle = '#FFD43A'; c.lineWidth = 9;
      c.beginPath(); c.ellipse(-2, -24, 24, 9, 0, 0, TAU); c.stroke();
      c.strokeStyle = '#B87C10'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(-2, -24, 28, 12, 0, 0, TAU); c.stroke();
    }
    if (z.type === 'snorkel') {
      c.strokeStyle = '#FFD43A'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -70); c.lineTo(-24, -98); c.stroke();
      c.fillStyle = 'rgba(110,210,255,0.65)'; B.roundRect(c, -18, -82, 22, 10, 4); c.fill(); ink(c, '#1E5A88', 1.8);
    }

    // 矿工头盔 + 十字镐
    if (z.type === 'digger') {
      c.fillStyle = '#F5C42E';
      c.beginPath(); c.arc(-2, -82, 19, Math.PI, TAU); c.closePath(); c.fill(); ink(c, '#7A5408', 1.8);
      c.fillStyle = '#FFF6B0'; c.beginPath(); c.arc(-14, -90, 5.5, 0, TAU); c.fill();
    }

    // 玩偶匣（仅未失效且未爆炸时显示）
    if (z.type === 'jackinthebox' && z.jackbox) {
      c.fillStyle = '#E54238'; B.roundRect(c, -44, -46, 22, 24, 4); c.fill(); ink(c, '#6E1410', 1.7);
      c.fillStyle = '#FFD83C'; c.fillRect(-40, -40, 14, 5);
      c.strokeStyle = '#D4A84E'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-33, -46); c.lineTo(-39, -66 + Math.sin(t * 14) * 3); c.stroke();
      c.fillStyle = '#FFDE5A'; c.beginPath(); c.arc(-39, -68 + Math.sin(t * 14) * 3, 5.5, 0, TAU); c.fill();
    }

    // 巨人木棒 + 背篓小鬼
    if (z.type === 'gargantuar' || z.type === 'gargantuar_red') {
      c.save();
      c.translate(-26, -42);
      c.rotate(-0.48 + Math.sin(t * 3.2 + z.seed) * 0.08);
      c.fillStyle = '#7E5A36'; B.roundRect(c, -52, -7, 84, 14, 6); c.fill(); ink(c, '#3B2612', 2);
      c.fillStyle = '#563D24'; c.beginPath(); c.arc(-50, 0, 10, 0, TAU); c.fill(); ink(c, '#2E1E0E', 1.8);
      c.restore();
      if (!z.threwImp) {
        c.save(); c.translate(22, -62); c.scale(0.46, 0.46);
        drawCartoonZombieRig({ eating: false, seed: z.seed + 3 }, t, { hideLower: true, noTie: true });
        c.restore();
      }
    }

    // 植物僵尸嫁接植物头（复用新精绘奶龙植物头！）
    if (z.plantHead && B.drawPvzPlantShape) {
      c.save();
      c.translate(-2, -76);
      c.scale(0.55, 0.55);
      B.drawPvzPlantShape(z.plantHead, t, null);
      c.restore();
    }

    // 减速/冻结/受击/魅惑特效
    drawZombieStatusFx(c, z, t);

    c.restore();
  }

  function drawZombieVehicle(c, z, t) {
    var isZom = z.type === 'zomboni';
    var vg = c.createLinearGradient(-42, -52, 42, -4);
    vg.addColorStop(0, isZom ? '#82BCE8' : '#E2EEF8');
    vg.addColorStop(1, isZom ? '#3C72A6' : '#8BA4BC');
    c.fillStyle = vg;
    B.roundRect(c, -42, -48, 84, 42, 10); c.fill(); ink(c, '#223A54', 2.2);
    c.fillStyle = isZom ? '#4270A0' : '#58789A';
    B.roundRect(c, -36, -42, 72, 14, 5); c.fill();
    // 车轮
    var wxs = [-26, 26];
    for (var i = 0; i < 2; i++) {
      c.fillStyle = '#2B2E36'; c.beginPath(); c.arc(wxs[i], -3, 12, 0, TAU); c.fill(); ink(c, '#121418', 1.8);
      c.fillStyle = '#A6B0BC'; c.beginPath(); c.arc(wxs[i], -3, 4.5, 0, TAU); c.fill();
    }
    // 排气管烟雾
    c.fillStyle = 'rgba(220,235,245,0.45)';
    c.beginPath(); c.arc(38, -56 - ((t * 24) % 14), 5, 0, TAU); c.fill();
  }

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

  function drawZombossMech(z, t) {
    var c = B.ctx;
    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }
    var bob = Math.sin(t * 3) * 2.5;
    c.translate(0, bob);
    // 机甲机身
    var mg = c.createLinearGradient(-36, -88, 36, -10);
    mg.addColorStop(0, '#8A9CAE'); mg.addColorStop(0.55, '#5A6B7C'); mg.addColorStop(1, '#34404C');
    c.fillStyle = mg;
    B.roundRect(c, -36, -86, 72, 64, 14); c.fill(); ink(c, '#1E2630', 2.4);
    // 胸口发光反应炉
    c.fillStyle = z.phase === 2 ? '#FF4238' : '#58D8FF';
    c.beginPath(); c.arc(0, -52, 11 + Math.sin(t * 8) * 1.5, 0, TAU); c.fill(); ink(c, '#1E2630', 2);
    // 机械双臂
    c.fillStyle = '#4A5A6A';
    B.roundRect(c, -52, -62, 18, 42, 6); c.fill(); ink(c, '#1E2630', 2);
    B.roundRect(c, 34, -62, 18, 42, 6); c.fill(); ink(c, '#1E2630', 2);
    // 履带机械足
    c.fillStyle = '#2B3540';
    c.beginPath(); c.arc(-26, -16, 15, 0, TAU); c.arc(26, -16, 15, 0, TAU); c.fill(); ink(c, '#121820', 2);
    // 玻璃驾驶舱 + 僵王博士
    c.fillStyle = 'rgba(130,224,255,0.45)';
    B.roundRect(c, -22, -110, 44, 30, 10); c.fill(); ink(c, '#2E5872', 2);
    c.fillStyle = '#A8C48A'; c.beginPath(); c.ellipse(0, -96, 14, 15, 0, 0, TAU); c.fill(); ink(c, '#34462A', 1.6);
    c.fillStyle = '#FF3830'; c.beginPath(); c.arc(-5, -97, 3.2, 0, TAU); c.arc(5, -97, 3.2, 0, TAU); c.fill();
  }

  /* ---- BOSS 绘制（僵尸大王 & 罐中王，修复罐中王双重死亡变换 Bug） ---- */
  function drawBoss(z, t) {
    var c = B.ctx;
    t = t || 0;
    c.save();
    c.translate(z.x, B.cellY(z.row) + 42);
    c.scale(1.92, 1.92);

    // 统一地面阴影
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.ellipse(0, 2, 38, 10, 0, 0, TAU); c.fill();

    // 统一死亡倒地变换（只执行一次）
    if (z.dying) {
      c.rotate(B.clamp(z.dyingT, 0, 0.7) * 1.6);
      c.globalAlpha = Math.max(0, 1 - z.dyingT / 0.7);
    }

    // 优先使用高清 AI 手绘 BOSS 精灵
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
      c.restore();
      return;
    }

    if (z.type === 'vaseboss') {
      // 罐中王：雕刻古陶巨罐 + 皇冠僵尸王
      var pg = c.createLinearGradient(-42, 0, 42, 0);
      pg.addColorStop(0, '#9E4D24'); pg.addColorStop(0.4, '#E8A05E'); pg.addColorStop(1, '#783616');
      c.fillStyle = pg;
      c.beginPath();
      c.moveTo(-28, -82);
      c.quadraticCurveTo(-46, -46, -40, -14);
      c.quadraticCurveTo(-34, 2, -20, 4);
      c.lineTo(20, 4);
      c.quadraticCurveTo(34, 2, 40, -14);
      c.quadraticCurveTo(46, -46, 28, -82);
      c.closePath();
      c.fill();
      ink(c, '#4E220A', 2.6);
      // 古陶浮雕纹
      c.strokeStyle = '#FFD494'; c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-36, -34); c.quadraticCurveTo(0, -22, 36, -34);
      c.moveTo(-34, -24); c.quadraticCurveTo(0, -12, 34, -24);
      c.stroke();
      // 罐口
      c.fillStyle = '#7A3E18'; c.beginPath(); c.ellipse(0, -82, 30, 10.5, 0, 0, TAU); c.fill(); ink(c, '#4A200A', 2);
      c.fillStyle = '#3B1B0A'; c.beginPath(); c.ellipse(0, -82, 23, 7.5, 0, 0, TAU); c.fill();
      // 罐耳
      c.strokeStyle = '#8E4B20'; c.lineWidth = 6.5;
      c.beginPath(); c.arc(-36, -54, 12, Math.PI * 0.55, Math.PI * 1.45); c.stroke();
      c.beginPath(); c.arc(36, -54, 12, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
      // 王者僵尸头 + 皇冠
      var bobV = Math.sin(t * 2.8 + z.seed) * 2.2;
      c.save(); c.translate(0, bobV);
      c.fillStyle = '#A8C48A'; c.beginPath(); c.ellipse(0, -100, 21, 19, 0, 0, TAU); c.fill(); ink(c, '#2E4024', 2);
      c.fillStyle = z.phase === 2 ? '#FF5E42' : '#FFD84A';
      c.beginPath();
      c.moveTo(-16, -115); c.lineTo(-12, -130); c.lineTo(-6, -119); c.lineTo(0, -133); c.lineTo(6, -119); c.lineTo(12, -130); c.lineTo(16, -115);
      c.closePath(); c.fill(); ink(c, '#8A5608', 1.6);
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.ellipse(-8, -102, 5.5, 6, 0, 0, TAU); c.ellipse(8, -102, 5.5, 6, 0, 0, TAU); c.fill();
      c.fillStyle = z.phase === 2 ? '#FF2626' : '#FFB000';
      c.beginPath(); c.arc(-7, -101, 3, 0, TAU); c.arc(9, -101, 3, 0, TAU); c.fill();
      c.strokeStyle = '#4A2018'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-8, -92); c.quadraticCurveTo(0, -87, 8, -92); c.stroke();
      c.restore();
      // 罐甲能量护盾
      if (z.vaseShield > 0) {
        var pulse = 1 + Math.sin(t * 6) * 0.03;
        c.strokeStyle = 'rgba(130,224,255,0.92)'; c.lineWidth = 3.5;
        c.fillStyle = 'rgba(100,200,255,0.16)';
        c.beginPath(); c.ellipse(0, -62, 54 * pulse, 66 * pulse, 0, 0, TAU); c.fill(); c.stroke();
      }
      c.restore();
      return;
    }

    // 僵尸大王
    var phase2 = z.phase === 2;
    c.rotate(!z.action ? Math.sin(t * 2.4 + z.seed) * 0.03 : 0);

    // 猩红披风
    c.fillStyle = phase2 ? '#C42838' : '#7E2034';
    c.beginPath();
    c.moveTo(10, -74); c.quadraticCurveTo(46 + Math.sin(t * 3.4) * 5, -36, 36, 0); c.lineTo(10, -6); c.closePath();
    c.fill(); ink(c, '#3B0C16', 1.8);

    // 腿 + 白大褂 + 红领带
    c.fillStyle = '#383046';
    B.roundRect(c, -17, -30, 14, 30, 5); c.fill(); ink(c, '#1C1824', 1.8);
    B.roundRect(c, 4, -30, 14, 30, 5); c.fill(); ink(c, '#1C1824', 1.8);
    var cg2 = c.createLinearGradient(-24, -74, 22, -26);
    cg2.addColorStop(0, '#F5F0E4'); cg2.addColorStop(1, '#CFC8B4');
    c.fillStyle = cg2;
    B.roundRect(c, -24, -74, 46, 48, 12); c.fill(); ink(c, '#4E483C', 2);
    c.fillStyle = '#C83228';
    c.beginPath(); c.moveTo(-5, -74); c.lineTo(5, -74); c.lineTo(0, -48); c.closePath(); c.fill();

    // 挥舞双臂
    var raise = z.action === 'smash' ? B.clamp(1 - z.actionT / 0.85, 0, 1) : (z.action === 'summon' ? 0.7 : 0);
    var aRotL = z.action === 'smash' ? (-2.6 + raise * 2.4) : (z.action === 'summon' ? (-2.4 + Math.sin(t * 14) * 0.25) : (-0.5 + Math.sin(t * 2.4 + z.seed) * 0.07));
    var aRotR = z.action === 'smash' ? (-2.8 + raise * 2.4) : (z.action === 'summon' ? (-1.9 - Math.sin(t * 14) * 0.25) : (-0.3 - Math.sin(t * 2.4 + z.seed) * 0.07));
    var arms = [{ x: -13, rot: aRotL, col: '#92B076' }, { x: 13, rot: aRotR, col: '#7E9E62' }];
    for (var ai = 0; ai < 2; ai++) {
      c.save(); c.translate(arms[ai].x, -66); c.rotate(arms[ai].rot);
      c.fillStyle = arms[ai].col;
      B.roundRect(c, -40, -8, 42, 16, 8); c.fill(); ink(c, '#344A28', 1.7);
      c.beginPath(); c.arc(-40, 0, 9, 0, TAU); c.fill(); ink(c, '#344A28', 1.6);
      c.restore();
    }

    // 头部 + 宝石王冠
    c.fillStyle = phase2 ? '#B8D49A' : '#A6C488';
    c.beginPath(); c.ellipse(-6, -92, 24, 25, 0, 0, TAU); c.fill(); ink(c, '#2E4022', 2);
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.ellipse(-17, -96, 8, 9, 0, 0, TAU); c.ellipse(2, -96, 7, 8.5, 0, 0, TAU); c.fill(); ink(c, '#2A2A2A', 1.4);
    c.fillStyle = phase2 ? '#FF2424' : '#FFA800';
    c.beginPath(); c.arc(-16, -95, 4.2, 0, TAU); c.arc(3, -95, 4, 0, TAU); c.fill();
    c.fillStyle = '#4A181A';
    c.beginPath(); c.ellipse(-8, -78, 13, z.action ? 10 : 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFDF0';
    c.fillRect(-16, -84, 5, 5); c.fillRect(-8, -84, 5, 5); c.fillRect(1, -84, 5, 5);

    // 黄金王冠
    c.fillStyle = '#FFD43C';
    c.beginPath();
    c.moveTo(-28, -112); c.lineTo(-33, -136); c.lineTo(-17, -123); c.lineTo(-6, -140);
    c.lineTo(5, -123); c.lineTo(21, -136); c.lineTo(16, -112); c.closePath();
    c.fill(); ink(c, '#8C5E08', 2);
    c.fillStyle = '#E6382E'; c.beginPath(); c.arc(-6, -120, 4.2, 0, TAU); c.fill();

    if (phase2) {
      c.fillStyle = 'rgba(255,55,55,' + (0.12 + Math.sin(t * 6) * 0.06) + ')';
      c.beginPath(); c.ellipse(-6, -70, 48, 72, 0, 0, TAU); c.fill();
    }
    if (z.hitFlash > 0) {
      c.fillStyle = 'rgba(255,255,255,' + (z.hitFlash / 0.1 * 0.35) + ')';
      c.beginPath(); c.ellipse(-6, -72, 30, 68, 0, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ---- 主菜单右侧招牌角色（优先展示高清中分背带裤投篮僵尸，幽默拉满！） ---- */
  function drawZombieHead(t) {
    var c = B.ctx;
    var catImg = global.NLSprites && global.NLSprites.getZombie('catapult');
    if (catImg) {
      t = t || 0;
      var groove = Math.sin(t * 5.2);
      c.save();
      c.translate(0, 6 + Math.abs(groove) * -3);
      c.rotate(groove * 0.04);
      c.drawImage(catImg, -62, -62, 124, 124);
      c.restore();
      return;
    }
    c.save();
    c.translate(0, 48);
    drawCartoonZombieRig({ eating: false, seed: 0.7 }, t || 0, { hideLower: true });
    c.restore();
  }

  /* ---- 统一兼容旧版 drawZombie 分发 ---- */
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
