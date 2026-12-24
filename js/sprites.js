/* ============================================================
 *  奶龙大战僵尸 — 全量高清资源加载引擎 (js/sprites.js)
 *  涵盖 50 株奶龙植物 + 33 种卡通僵尸 + BOSS + 196 件藏品 + 6 张地图 + 3D 奶龙
 *  支持本地 file:// 与 GitHub Pages 线上全量预加载：
 *   - 严格按阶段加载：主视觉与地图 -> 50 株植物 -> 33 种僵尸/BOSS -> 196 件藏品
 *   - 配合启动加载动画等待资源就绪后再进入主界面，彻底杜绝旧版占位图闪现
 *   - 弱网断连自动重试 2 次（带防缓存重试参数），确保每张贴图可靠到位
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

  var totalPlanned = 0;
  var doneCount = 0;
  var okCount = 0;
  var errCount = 0;
  var stageCounts = {
    scene: { total: 0, done: 0 },
    plant: { total: 0, done: 0 },
    zombie: { total: 0, done: 0 },
    relic: { total: 0, done: 0 }
  };

  var queue = [];
  var active = 0;
  var CONCURRENCY = 12;

  function loadImg(bucket, key, src, stage, highPriority, onDone) {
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
      doneCount++;
      if (success) okCount++;
      else errCount++;
      if (stage && stageCounts[stage]) stageCounts[stage].done++;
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
      im.src = entry.retries > 0 ? (src + '?r=' + entry.retries) : src;
    }

    attempt();
    return entry;
  }

  function pumpQueue() {
    while (active < CONCURRENCY && queue.length > 0) {
      var job = queue.shift();
      if (job.bucket[job.key]) continue;
      active++;
      loadImg(job.bucket, job.key, job.src, job.stage, job.high, function () {
        active--;
        pumpQueue();
      });
    }
  }

  function enqueue(bucket, key, src, stage, high) {
    if (bucket[key]) return;
    totalPlanned++;
    if (stage && stageCounts[stage]) stageCounts[stage].total++;
    queue.push({ bucket: bucket, key: key, src: src, stage: stage, high: !!high });
  }

  function preloadAll(plantKeys, zombieKeys, mapKeys, relicKeys) {
    var i, k;

    // 阶段 1：3D 奶龙立绘 + 6 张手绘主题地图（优先拉取，让加载动画立即可见 3D 奶龙）
    if (READY_UI.nailong_hero) enqueue(ui, 'nailong_hero', 'assets/ui/nailong_hero.png', 'scene', true);
    if (READY_MAPS.day) enqueue(maps, 'day', 'assets/maps/day.jpg', 'scene', true);
    for (i = 0; i < mapKeys.length; i++) {
      k = mapKeys[i];
      if (READY_MAPS[k] && k !== 'day') enqueue(maps, k, 'assets/maps/' + k + '.jpg', 'scene', true);
    }

    // 阶段 2：50 株高清奶龙植物
    for (i = 0; i < plantKeys.length; i++) {
      k = plantKeys[i];
      if (READY_PLANTS[k]) enqueue(plants, k, 'assets/plants/' + k + '.png', 'plant', false);
    }

    // 阶段 3：33 种卡通僵尸 + BOSS（优先 catapult 投篮僵尸）
    if (READY_ZOMBIES.catapult) enqueue(zombies, 'catapult', 'assets/zombies/catapult.png', 'zombie', true);
    for (i = 0; i < zombieKeys.length; i++) {
      k = zombieKeys[i];
      if (READY_ZOMBIES[k] && k !== 'catapult') enqueue(zombies, k, 'assets/zombies/' + k + '.png', 'zombie', false);
    }
    if (READY_ZOMBIES.boss) enqueue(zombies, 'boss', 'assets/zombies/boss.png', 'zombie', false);

    // 阶段 4：196 件高清肉鸽藏品
    if (relicKeys && relicKeys.length) {
      for (i = 0; i < relicKeys.length; i++) {
        k = relicKeys[i];
        enqueue(relics, k, 'assets/relics/' + k + '.png', 'relic', false);
      }
    }

    pumpQueue();
  }

  function getPlant(key) {
    if (!key || !READY_PLANTS[key]) return null;
    var e = plants[key];
    if (!e) {
      totalPlanned++;
      stageCounts.plant.total++;
      e = loadImg(plants, key, 'assets/plants/' + key + '.png', 'plant', true);
    }
    return (e && e.ok) ? e.img : null;
  }
  function getZombie(key) {
    if (!key || !READY_ZOMBIES[key]) return null;
    var e = zombies[key];
    if (!e) {
      totalPlanned++;
      stageCounts.zombie.total++;
      e = loadImg(zombies, key, 'assets/zombies/' + key + '.png', 'zombie', true);
    }
    return (e && e.ok) ? e.img : null;
  }
  function getRelic(key) {
    if (!key) return null;
    var e = relics[key];
    if (!e) {
      totalPlanned++;
      stageCounts.relic.total++;
      e = loadImg(relics, key, 'assets/relics/' + key + '.png', 'relic', true);
    }
    return (e && e.ok) ? e.img : null;
  }
  function getMap(key) {
    if (!key || !READY_MAPS[key]) return null;
    var e = maps[key];
    if (!e) {
      totalPlanned++;
      stageCounts.scene.total++;
      e = loadImg(maps, key, 'assets/maps/' + key + '.jpg', 'scene', true);
    }
    return (e && e.ok) ? e.img : null;
  }
  function getUI(key) {
    if (!key || !READY_UI[key]) return null;
    var e = ui[key];
    if (!e) {
      totalPlanned++;
      stageCounts.scene.total++;
      e = loadImg(ui, key, 'assets/ui/' + key + '.png', 'scene', true);
    }
    return (e && e.ok) ? e.img : null;
  }

  function isReady() {
    return totalPlanned === 0 || doneCount >= totalPlanned;
  }
  function heroReady() {
    return !!(getMap('day') && getUI('nailong_hero') && getZombie('catapult'));
  }
  function progress() {
    return totalPlanned > 0 ? Math.min(1, doneCount / totalPlanned) : 1;
  }
  function getStats() {
    var stageLabel = '准备就绪！';
    if (!isReady()) {
      if (stageCounts.scene.done < stageCounts.scene.total) stageLabel = '正在绘制手绘庭院场景…';
      else if (stageCounts.plant.done < stageCounts.plant.total) stageLabel = '正在集结 50 株奶龙植物…';
      else if (stageCounts.zombie.done < stageCounts.zombie.total) stageLabel = '正在巡检 33 种僵尸与 BOSS…';
      else stageLabel = '正在擦亮 196 件肉鸽藏品…';
    }
    return {
      done: doneCount,
      ok: okCount,
      err: errCount,
      total: totalPlanned,
      pct: progress(),
      stageLabel: stageLabel
    };
  }

  global.NLSprites = {
    preloadAll: preloadAll,
    getPlant: getPlant,
    getZombie: getZombie,
    getRelic: getRelic,
    getMap: getMap,
    getUI: getUI,
    isReady: isReady,
    heroReady: heroReady,
    progress: progress,
    getStats: getStats
  };
})(window);
