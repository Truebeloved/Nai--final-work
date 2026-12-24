/* ============================================================
 *  奶龙大战僵尸 — 分级优先高清资源加载器 (js/sprites.js)
 *  涵盖 50 株奶龙植物 + 33 种卡通僵尸 + 196 件藏品 + 6 张地图 + 3D 标志奶龙
 *  支持 file:// 本地双击与 GitHub Pages 在线极速秒开：
 *   - Tier 0（首屏秒开）：主菜单背景 day.jpg + 3D 奶龙 + 投篮僵尸（优先拉取）
 *   - Tier 1（核心战斗）：6 地图 + 50 植物 + 33 僵尸，按小并发队列平滑预热
 *   - Tier 2（196 藏品）：按需即刻加载（打开图鉴/商店/奖励立即拉取），空闲低优先级预热
 *   - 弱网断连自动重试，彻底杜绝 GitHub Pages 并发拥塞导致的回退矢量图问题
 *  ========================================================== */
(function (global) {
  'use strict';

  var READY_PLANTS = {
    peashooter: 1, sunflower: 1, cherrybomb: 1, wallnut: 1, potatomine: 1,
    snowpea: 1, chomper: 1, repeater: 1, puffshroom: 1, sunshroom: 1,
    fumeshroom: 1, gravebuster: 1, hypnoshroom: 1, scaredyshroom: 1, iceshroom: 1,
    doomshroom: 1, lilypad: 1, squash: 1, threepeater: 1, tanglekelp: 1,
    jalapeno: 1, spikeweed: 1, torchwood: 1, tallnut: 1, seashroom: 1,
    plantern: 1, cactus: 1, blover: 1, splitpea: 1, starfruit: 1,
    pumpkin: 1, magnetshroom: 1, cabbagepult: 1, flowerpot: 1, kernelpult: 1,
    coffeebean: 1, garlic: 1, umbrellaleaf: 1, marigold: 1, melonpult: 1,
    gatlingpea: 1, twinsunflower: 1, gloomshroom: 1, cattail: 1, wintermelon: 1,
    goldmagnet: 1, spikerock: 1, cobcannon: 1, imitater: 1, waterpot: 1
  };
  var READY_ZOMBIES = {
    normal: 1, flag: 1, cone: 1, bucket: 1, polevault: 1, newspaper: 1,
    screendoor: 1, football: 1, dancing: 1, backup: 1, duckytube: 1, snorkel: 1,
    zomboni: 1, dolphinrider: 1, jackinthebox: 1, balloon: 1, digger: 1, pogo: 1,
    bobsled: 1, yeti: 1, catapult: 1, ladder: 1, bungee: 1, gargantuar: 1,
    gargantuar_red: 1, imp: 1, peashooter_z: 1, wallnut_z: 1, gatling_z: 1,
    tallnut_z: 1, squash_z: 1, zomboss: 1, vaseboss: 1, boss: 1
  };
  var READY_MAPS = {
    day: 1, night: 1, pool: 1, poolnight: 1, fog: 1, roof: 1
  };
  var READY_UI = {
    nailong_hero: 1
  };

  var plants = {};
  var zombies = {};
  var relics = {};
  var maps = {};
  var ui = {};
  var totalCount = 0;
  var loadedCount = 0;

  var bgQueue = [];
  var bgActive = 0;
  var bgStarted = false;
  var BG_CONCURRENCY = 6;

  function loadImg(bucket, key, src, highPriority, onDone) {
    var existing = bucket[key];
    if (existing) {
      if (onDone && (existing.ok || existing.err)) onDone(existing);
      return existing;
    }
    totalCount++;
    var entry = { img: null, ok: false, err: false, retries: 0 };
    bucket[key] = entry;
    if (typeof Image === 'undefined') {
      entry.err = true;
      if (onDone) onDone(entry);
      return entry;
    }

    function attempt() {
      var im = new Image();
      if (highPriority) {
        try { im.fetchPriority = 'high'; } catch (e) {}
      }
      im.onload = function () {
        entry.img = im;
        entry.ok = (im.naturalWidth > 0 && im.naturalHeight > 0);
        entry.err = !entry.ok;
        loadedCount++;
        if (onDone) onDone(entry);
      };
      im.onerror = function () {
        if (entry.retries < 2) {
          entry.retries++;
          setTimeout(attempt, 400 * entry.retries);
          return;
        }
        entry.err = true;
        loadedCount++;
        if (onDone) onDone(entry);
      };
      im.src = entry.retries > 0 ? (src + '?r=' + entry.retries) : src;
    }

    attempt();
    return entry;
  }

  function pumpBgQueue() {
    while (bgActive < BG_CONCURRENCY && bgQueue.length > 0) {
      var job = bgQueue.shift();
      if (job.bucket[job.key]) continue;
      bgActive++;
      loadImg(job.bucket, job.key, job.src, false, function () {
        bgActive--;
        pumpBgQueue();
      });
    }
  }

  function enqueueBg(bucket, key, src) {
    if (bucket[key]) return;
    bgQueue.push({ bucket: bucket, key: key, src: src });
  }

  function startBgQueue() {
    if (bgStarted) return;
    bgStarted = true;
    pumpBgQueue();
  }

  function preloadAll(plantKeys, zombieKeys, mapKeys, relicKeys) {
    var i, k;

    // 1. Tier 0（首屏 3 张核心图优先秒开，避免被几百张图堵死）
    var heroRemaining = 0;
    function onHeroDone() {
      heroRemaining--;
      if (heroRemaining <= 0) startBgQueue();
    }
    var heroList = [
      { bucket: maps, key: 'day', src: 'assets/maps/day.jpg', ok: !!READY_MAPS.day },
      { bucket: ui, key: 'nailong_hero', src: 'assets/ui/nailong_hero.png', ok: !!READY_UI.nailong_hero },
      { bucket: zombies, key: 'catapult', src: 'assets/zombies/catapult.png', ok: !!READY_ZOMBIES.catapult }
    ];
    for (i = 0; i < heroList.length; i++) {
      if (heroList[i].ok) heroRemaining++;
    }
    for (i = 0; i < heroList.length; i++) {
      if (heroList[i].ok) {
        loadImg(heroList[i].bucket, heroList[i].key, heroList[i].src, true, onHeroDone);
      }
    }
    // 兜底：最多 2 秒后无论如何启动后台队列
    setTimeout(startBgQueue, 2000);

    // 2. Tier 1（其余 5 张地图 -> 50 株植物 -> 33 种僵尸 + boss）
    for (i = 0; i < mapKeys.length; i++) {
      k = mapKeys[i];
      if (READY_MAPS[k] && k !== 'day') enqueueBg(maps, k, 'assets/maps/' + k + '.jpg');
    }
    for (i = 0; i < plantKeys.length; i++) {
      k = plantKeys[i];
      if (READY_PLANTS[k]) enqueueBg(plants, k, 'assets/plants/' + k + '.png');
    }
    for (i = 0; i < zombieKeys.length; i++) {
      k = zombieKeys[i];
      if (READY_ZOMBIES[k] && k !== 'catapult') enqueueBg(zombies, k, 'assets/zombies/' + k + '.png');
    }
    if (READY_ZOMBIES.boss) enqueueBg(zombies, 'boss', 'assets/zombies/boss.png');

    // 3. Tier 2（196 件藏品：低优先级排在最后，且打开图鉴/商店时 getRelic 会即刻插队加载）
    if (relicKeys && relicKeys.length) {
      for (i = 0; i < relicKeys.length; i++) {
        k = relicKeys[i];
        enqueueBg(relics, k, 'assets/relics/' + k + '.png');
      }
    }

    if (heroRemaining <= 0) startBgQueue();
  }

  function getPlant(key) {
    if (!key || !READY_PLANTS[key]) return null;
    var e = plants[key];
    if (!e) e = loadImg(plants, key, 'assets/plants/' + key + '.png', true);
    return (e && e.ok) ? e.img : null;
  }
  function getZombie(key) {
    if (!key || !READY_ZOMBIES[key]) return null;
    var e = zombies[key];
    if (!e) e = loadImg(zombies, key, 'assets/zombies/' + key + '.png', true);
    return (e && e.ok) ? e.img : null;
  }
  function getRelic(key) {
    if (!key) return null;
    var e = relics[key];
    if (!e) e = loadImg(relics, key, 'assets/relics/' + key + '.png', true);
    return (e && e.ok) ? e.img : null;
  }
  function getMap(key) {
    if (!key || !READY_MAPS[key]) return null;
    var e = maps[key];
    if (!e) e = loadImg(maps, key, 'assets/maps/' + key + '.jpg', true);
    return (e && e.ok) ? e.img : null;
  }
  function getUI(key) {
    if (!key || !READY_UI[key]) return null;
    var e = ui[key];
    if (!e) e = loadImg(ui, key, 'assets/ui/' + key + '.png', true);
    return (e && e.ok) ? e.img : null;
  }
  function heroReady() {
    return !!(getMap('day') && getUI('nailong_hero') && getZombie('catapult'));
  }
  function progress() {
    var total = totalCount + bgQueue.length;
    return total > 0 ? loadedCount / total : 1;
  }

  global.NLSprites = {
    preloadAll: preloadAll,
    getPlant: getPlant,
    getZombie: getZombie,
    getRelic: getRelic,
    getMap: getMap,
    getUI: getUI,
    heroReady: heroReady,
    progress: progress
  };
})(window);
