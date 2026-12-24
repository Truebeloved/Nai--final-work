/* ============================================================
 *  奶龙大战僵尸 — 全量 415 张 AI 手绘 WebP 流式预加载 + 动态抢占调度引擎 (js/sprites.js)
 *  全量覆盖：50 奶龙植物 + 34 僵尸/BOSS + 196 藏品 + 6 手绘校准地图 + 3D 奶龙
 *           + 43 道具/弹道/节点/HUD 图标 + 50 肉鸽事件插画 + 35 成就奖杯
 *   - Phase 1（首屏极速通道，仅 21 张核心图 ~310KB）：约 0.8~1.5 秒进入高清主大厅
 *   - Phase 2（后台无感静默预热）：8 并发后台静默拉取其余全部资源
 *   - 动态需求抢占（Priority Preemption）：玩家所见任意画面即刻插队高优加载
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
  var READY_PROPS = {
    shovel: 1, mower: 1, sun: 1, coin: 1, brain: 1, grave: 1, crater: 1,
    pumpkin_shell: 1, vase_normal: 1, vase_plant: 1, vase_mystery: 1,
    bowlnut: 1, bowlnut_boom: 1, flag_icon: 1, lock_icon: 1, crown: 1,
    pot_buried: 1,
    proj_pea: 1, proj_ice: 1, proj_fire: 1, proj_cabbage: 1, proj_kernel: 1,
    proj_butter: 1, proj_melon: 1, proj_wintermelon: 1, proj_cob: 1,
    proj_basketball: 1, proj_star: 1, proj_spike: 1, proj_zpea: 1,
    node_battle: 1, node_elite: 1, node_wonder: 1, node_shop: 1, node_event: 1,
    node_mower: 1, node_conveyor: 1, node_wonderend: 1, node_vase: 1,
    icon_pause: 1, icon_play: 1, icon_sound_on: 1, icon_sound_off: 1
  };

  // Phase 1 首屏极速通道（21 张核心图，~310KB，约 0.8~1.5 秒即可进入高清大厅）
  var BOOT_PLANTS = [
    'sunflower', 'peashooter', 'wallnut', 'potatomine', 'snowpea',
    'cherrybomb', 'repeater', 'cabbagepult', 'cactus', 'spikeweed'
  ];
  var BOOT_ZOMBIES = ['catapult', 'normal', 'cone', 'bucket'];
  var BOOT_PROPS = ['shovel', 'mower', 'sun', 'proj_pea', 'proj_ice'];

  var plants = {};
  var zombies = {};
  var relics = {};
  var maps = {};
  var ui = {};
  var props = {};
  var events = {};
  var achieves = {};

  var bootTotal = 0;
  var bootDone = 0;
  var bgTotal = 0;
  var bgDone = 0;
  var bgStarted = false;

  var bgQueue = [];
  var bgActive = 0;
  var BG_CONCURRENCY = 8;

  function loadImg(bucket, key, src, isBoot, highPriority, onDone) {
    var existing = bucket[key];
    if (existing) {
      if (onDone && (existing.ok || existing.err)) onDone(existing);
      return existing;
    }
    var entry = { img: null, ok: false, err: false, retries: 0, counted: false };
    bucket[key] = entry;

    function finish(success) {
      if (entry.counted) return;
      entry.counted = true;
      if (isBoot) {
        bootDone++;
        if (bootDone >= bootTotal) startBgQueue();
      } else {
        bgDone++;
      }
      if (onDone) onDone(entry);
    }

    if (typeof Image === 'undefined') {
      entry.err = true;
      finish(false);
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
        finish(entry.ok);
      };
      im.onerror = function () {
        if (entry.retries < 2) {
          entry.retries++;
          setTimeout(attempt, 350 * entry.retries);
          return;
        }
        entry.err = true;
        finish(false);
      };
      im.src = src + (entry.retries > 0 ? ('?v=6&r=' + entry.retries) : '?v=6');
    }

    attempt();
    return entry;
  }

  function pumpBgQueue() {
    while (bgActive < BG_CONCURRENCY && bgQueue.length > 0) {
      var job = bgQueue.shift();
      if (job.bucket[job.key]) continue;
      bgActive++;
      loadImg(job.bucket, job.key, job.src, false, false, function () {
        bgActive--;
        pumpBgQueue();
      });
    }
  }

  function startBgQueue() {
    if (bgStarted) return;
    bgStarted = true;
    pumpBgQueue();
  }

  function enqueueBg(bucket, key, src) {
    if (bucket[key]) return;
    bgTotal++;
    bgQueue.push({ bucket: bucket, key: key, src: src });
  }

  function preloadAll(plantKeys, zombieKeys, mapKeys, relicKeys, eventKeys, achieveKeys) {
    var i, k;
    var bootSetP = {}, bootSetZ = {}, bootSetPr = {};
    for (i = 0; i < BOOT_PLANTS.length; i++) bootSetP[BOOT_PLANTS[i]] = 1;
    for (i = 0; i < BOOT_ZOMBIES.length; i++) bootSetZ[BOOT_ZOMBIES[i]] = 1;
    for (i = 0; i < BOOT_PROPS.length; i++) bootSetPr[BOOT_PROPS[i]] = 1;

    // ---- Phase 1：首屏极速通道 ----
    var bootJobs = [];
    if (READY_UI.nailong_hero) bootJobs.push({ b: ui, k: 'nailong_hero', s: 'assets/ui/nailong_hero.webp' });
    if (READY_MAPS.day) bootJobs.push({ b: maps, k: 'day', s: 'assets/maps/day.webp' });
    for (i = 0; i < BOOT_PROPS.length; i++) {
      k = BOOT_PROPS[i];
      if (READY_PROPS[k]) bootJobs.push({ b: props, k: k, s: 'assets/props/' + k + '.webp' });
    }
    for (i = 0; i < BOOT_ZOMBIES.length; i++) {
      k = BOOT_ZOMBIES[i];
      if (READY_ZOMBIES[k]) bootJobs.push({ b: zombies, k: k, s: 'assets/zombies/' + k + '.webp' });
    }
    for (i = 0; i < BOOT_PLANTS.length; i++) {
      k = BOOT_PLANTS[i];
      if (READY_PLANTS[k]) bootJobs.push({ b: plants, k: k, s: 'assets/plants/' + k + '.webp' });
    }
    bootTotal = bootJobs.length;
    for (i = 0; i < bootJobs.length; i++) {
      loadImg(bootJobs[i].b, bootJobs[i].k, bootJobs[i].s, true, true);
    }

    // ---- Phase 2：后台无感静默流式预热 ----
    for (k in READY_PROPS) {
      if (READY_PROPS[k] && !bootSetPr[k]) enqueueBg(props, k, 'assets/props/' + k + '.webp');
    }
    for (i = 0; i < mapKeys.length; i++) {
      k = mapKeys[i];
      if (READY_MAPS[k] && k !== 'day') enqueueBg(maps, k, 'assets/maps/' + k + '.webp');
    }
    for (i = 0; i < plantKeys.length; i++) {
      k = plantKeys[i];
      if (READY_PLANTS[k] && !bootSetP[k]) enqueueBg(plants, k, 'assets/plants/' + k + '.webp');
    }
    for (i = 0; i < zombieKeys.length; i++) {
      k = zombieKeys[i];
      if (READY_ZOMBIES[k] && !bootSetZ[k]) enqueueBg(zombies, k, 'assets/zombies/' + k + '.webp');
    }
    if (READY_ZOMBIES.boss) enqueueBg(zombies, 'boss', 'assets/zombies/boss.webp');
    if (relicKeys && relicKeys.length) {
      for (i = 0; i < relicKeys.length; i++) {
        k = relicKeys[i];
        enqueueBg(relics, k, 'assets/relics/' + k + '.webp');
      }
    }
    if (eventKeys && eventKeys.length) {
      for (i = 0; i < eventKeys.length; i++) {
        k = eventKeys[i];
        enqueueBg(events, k, 'assets/events/' + k + '.webp');
      }
    }
    if (achieveKeys && achieveKeys.length) {
      for (i = 0; i < achieveKeys.length; i++) {
        k = achieveKeys[i];
        enqueueBg(achieves, k, 'assets/achieves/' + k + '.webp');
      }
    }

    if (bootTotal === 0 || bootDone >= bootTotal) startBgQueue();
    setTimeout(startBgQueue, 2500);
  }

  function demand(bucket, key, src) {
    var e = bucket[key];
    if (!e) {
      e = loadImg(bucket, key, src, false, true);
    }
    return (e && e.ok) ? e.img : null;
  }

  function getPlant(key) {
    if (!key || !READY_PLANTS[key]) return null;
    return demand(plants, key, 'assets/plants/' + key + '.webp');
  }
  function getZombie(key) {
    if (!key || !READY_ZOMBIES[key]) return null;
    return demand(zombies, key, 'assets/zombies/' + key + '.webp');
  }
  function getRelic(key) {
    if (!key) return null;
    return demand(relics, key, 'assets/relics/' + key + '.webp');
  }
  function getProp(key) {
    if (!key || !READY_PROPS[key]) return null;
    return demand(props, key, 'assets/props/' + key + '.webp');
  }
  function getEvent(key) {
    if (!key) return null;
    return demand(events, key, 'assets/events/' + key + '.webp');
  }
  function getAchieve(key) {
    if (!key) return null;
    return demand(achieves, key, 'assets/achieves/' + key + '.webp');
  }
  function getMap(key) {
    if (!key || !READY_MAPS[key]) return null;
    return demand(maps, key, 'assets/maps/' + key + '.webp');
  }
  function getUI(key) {
    if (!key || !READY_UI[key]) return null;
    return demand(ui, key, 'assets/ui/' + key + '.webp');
  }

  function isReady() {
    return bootTotal === 0 || bootDone >= bootTotal;
  }
  function allReady() {
    return isReady() && bgDone >= bgTotal;
  }
  function heroReady() {
    return !!(getMap('day') && getUI('nailong_hero') && getZombie('catapult'));
  }
  function progress() {
    return bootTotal > 0 ? Math.min(1, bootDone / bootTotal) : 1;
  }
  function getStats() {
    var pct = progress();
    var stageLabel = '准备就绪，欢迎进入奶龙庭院！';
    if (!isReady()) {
      if (pct < 0.35) stageLabel = '正在展开手绘庭院画卷…';
      else if (pct < 0.75) stageLabel = '正在集结首发奶龙战队…';
      else stageLabel = '即将进入游戏大厅…';
    }
    return {
      done: bootDone,
      total: bootTotal,
      bgDone: bgDone,
      bgTotal: bgTotal,
      pct: pct,
      stageLabel: stageLabel
    };
  }

  global.NLSprites = {
    preloadAll: preloadAll,
    getPlant: getPlant,
    getZombie: getZombie,
    getRelic: getRelic,
    getProp: getProp,
    getEvent: getEvent,
    getAchieve: getAchieve,
    getMap: getMap,
    getUI: getUI,
    isReady: isReady,
    allReady: allReady,
    heroReady: heroReady,
    progress: progress,
    getStats: getStats
  };
})(window);
