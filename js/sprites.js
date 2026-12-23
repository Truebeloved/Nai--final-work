/* ============================================================
 *  奶龙大战僵尸 — 高清手绘精灵与场景资源加载器 (js/sprites.js)
 *  支持 file:// 本地双击与 HTTP 运行，清单按需预加载（零控制台 404），
 *  未收录单张立绘的角色无缝衔接到 3D 绘本厚涂矢量渲染引擎
 *  ========================================================== */
(function (global) {
  'use strict';

  // 已就绪的离线高清资源清单（新增 PNG/JPG 精灵后只需在此登记 key）
  var READY_PLANTS = {
    peashooter: 1,
    repeater: 1,
    cattail: 1,
    sunshroom: 1
  };
  var READY_ZOMBIES = {
    catapult: 1,
    screendoor: 1
  };
  var READY_MAPS = {
    day: 1,
    night: 1,
    pool: 1,
    poolnight: 1,
    fog: 1,
    roof: 1
  };
  var READY_UI = {
    nailong_hero: 1
  };

  var plants = {};
  var zombies = {};
  var maps = {};
  var ui = {};
  var totalCount = 0;
  var loadedCount = 0;

  function loadImg(bucket, key, src) {
    if (bucket[key]) return bucket[key];
    totalCount++;
    var entry = { img: null, ok: false, err: false };
    bucket[key] = entry;
    if (typeof Image === 'undefined') {
      entry.err = true;
      return entry;
    }
    var im = new Image();
    im.onload = function () {
      entry.img = im;
      entry.ok = (im.naturalWidth > 0 && im.naturalHeight > 0);
      loadedCount++;
    };
    im.onerror = function () {
      entry.err = true;
      loadedCount++;
    };
    im.src = src;
    return entry;
  }

  function preloadAll(plantKeys, zombieKeys, mapKeys) {
    var i, k;
    for (i = 0; i < plantKeys.length; i++) {
      k = plantKeys[i];
      if (READY_PLANTS[k]) loadImg(plants, k, 'assets/plants/' + k + '.png');
    }
    for (i = 0; i < zombieKeys.length; i++) {
      k = zombieKeys[i];
      if (READY_ZOMBIES[k]) loadImg(zombies, k, 'assets/zombies/' + k + '.png');
    }
    if (READY_ZOMBIES.boss) loadImg(zombies, 'boss', 'assets/zombies/boss.png');
    for (i = 0; i < mapKeys.length; i++) {
      k = mapKeys[i];
      if (READY_MAPS[k]) loadImg(maps, k, 'assets/maps/' + k + '.jpg');
    }
    if (READY_UI.nailong_hero) loadImg(ui, 'nailong_hero', 'assets/ui/nailong_hero.png');
  }

  function getPlant(key) {
    var e = plants[key];
    return (e && e.ok) ? e.img : null;
  }
  function getZombie(key) {
    var e = zombies[key];
    return (e && e.ok) ? e.img : null;
  }
  function getMap(key) {
    var e = maps[key];
    return (e && e.ok) ? e.img : null;
  }
  function getUI(key) {
    var e = ui[key];
    return (e && e.ok) ? e.img : null;
  }
  function progress() {
    return totalCount > 0 ? loadedCount / totalCount : 1;
  }

  global.NLSprites = {
    preloadAll: preloadAll,
    getPlant: getPlant,
    getZombie: getZombie,
    getMap: getMap,
    getUI: getUI,
    progress: progress
  };
})(window);
