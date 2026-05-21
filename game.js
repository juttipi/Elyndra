// ════════════════════════════════════════════════════════════
//  ELYNDRA — Isle of Shadows  ·  game.js
//  All code inside DOMContentLoaded so scope is bulletproof
// ════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', function() {
  'use strict';

  console.log('▸ game.js loaded');

  // ════════════════════════════════════════════════════════════
  //  CONSTANTS
  // ════════════════════════════════════════════════════════════
  const TILE_W = 64;
  const TILE_H = 32;
  const MAP_SIZE = 50;
  const PLAYER_SPEED = 0.09;

  // ZONES — bright enchanted → dark void gradient
  const ZONES = [
    { name: 'Sylvan Glade',    g1: '#3fb860', g2: '#1f7a38', acc: '#7af49a', sky1: '#1a3d5c', sky2: '#4a7aa8', level: 1  },
    { name: 'Mystic Grove',    g1: '#7c3aed', g2: '#4c1d95', acc: '#e879f9', sky1: '#2d1065', sky2: '#7c3aed', level: 3  },
    { name: 'Crystal Fields',  g1: '#06b6d4', g2: '#0e7490', acc: '#67e8f9', sky1: '#0c4a6e', sky2: '#0ea5e9', level: 5  },
    { name: 'Dusk Lands',      g1: '#ca8a04', g2: '#854d0e', acc: '#fde047', sky1: '#7c2d12', sky2: '#ea580c', level: 8  },
    { name: 'Void Rim',        g1: '#312e81', g2: '#1e1b4b', acc: '#a78bfa', sky1: '#030014', sky2: '#1e1b4b', level: 12 },
    { name: 'Abyssal Core',    g1: '#18072e', g2: '#06020f', acc: '#d946ef', sky1: '#000000', sky2: '#0a0418', level: 18 }
  ];

  // Tile types: 0=grass, 1=path, 2=water, 3=flowers, 4=crystal, 5=stone, 6=void
  const TILE_TYPES = {
    0: 'grass', 1: 'path', 2: 'water', 3: 'flowers', 4: 'crystal', 5: 'stone', 6: 'void', 7: 'dungeon'
  };

  // ════════════════════════════════════════════════════════════
  //  MOB TYPES
  // ════════════════════════════════════════════════════════════
  const MOB_TYPES = {
    slime:     { name:'Forest Slime',    hp:25,  atk:5,  def:1,  xp:10,  gold:3,  color:'#4ade80', size:18, aggroRange:5, zone:[0] },
    wisp:      { name:'Glade Wisp',      hp:35,  atk:8,  def:2,  xp:16,  gold:5,  color:'#fde047', size:16, aggroRange:6, zone:[0,1] },
    dryad:     { name:'Grove Dryad',     hp:55,  atk:12, def:4,  xp:28,  gold:10, color:'#e879f9', size:22, aggroRange:5, zone:[1] },
    crystal:   { name:'Crystal Guardian',hp:80,  atk:16, def:6,  xp:44,  gold:16, color:'#67e8f9', size:24, aggroRange:5, zone:[1,2] },
    golem:     { name:'Shard Golem',     hp:120, atk:22, def:10, xp:70,  gold:28, color:'#06b6d4', size:28, aggroRange:4, zone:[2] },
    ember:     { name:'Ember Fiend',     hp:100, atk:24, def:8,  xp:80,  gold:32, color:'#f97316', size:22, aggroRange:6, zone:[3] },
    dusk_wolf: { name:'Dusk Wolf',       hp:140, atk:28, def:10, xp:110, gold:42, color:'#b45309', size:24, aggroRange:7, zone:[3] },
    wraith:    { name:'Void Wraith',     hp:180, atk:34, def:14, xp:150, gold:60, color:'#a78bfa', size:22, aggroRange:7, zone:[4] },
    shade:     { name:'Nightshade',      hp:220, atk:40, def:16, xp:200, gold:80, color:'#7c3aed', size:26, aggroRange:7, zone:[4] },
    voidlord:  { name:'Void Lord',       hp:500, atk:60, def:25, xp:500, gold:250,color:'#d946ef', size:34, aggroRange:8, zone:[5], boss:true }
  };

  // ════════════════════════════════════════════════════════════
  //  ITEMS
  // ════════════════════════════════════════════════════════════
  const ITEM_POOL = [
    // ── Weapons (existing) ──
    { name:'Elven Shortbow',   icon:'🏹', slot:'weapon', atk:8,  quality:'uncommon', price:40 },
    { name:'Moonwood Bow',     icon:'🏹', slot:'weapon', atk:14, quality:'rare',     price:120 },
    { name:'Starbend Recurve', icon:'🏹', slot:'weapon', atk:22, quality:'epic',     price:280 },
    { name:'Voidhuntress Bow', icon:'🏹', slot:'weapon', atk:35, quality:'legendary',price:650 },
    { name:'Runic Blade',      icon:'⚔️', slot:'weapon', atk:16, quality:'rare',     price:140 },
    { name:'Flamebrand',       icon:'🗡️', slot:'weapon', atk:24, quality:'epic',     price:320 },
    // ── Armor (existing) ──
    { name:'Leather Vest',     icon:'🥋', slot:'chest',  def:6,  quality:'common',   price:25 },
    { name:'Elven Chainmail',  icon:'🛡️', slot:'chest',  def:12, quality:'uncommon', price:70 },
    { name:'Shadowweave Robe', icon:'🧥', slot:'chest',  def:18, quality:'rare',     price:180 },
    { name:'Celestial Plate',  icon:'🛡️', slot:'chest',  def:28, quality:'epic',     price:400 },
    // ── Accessories (existing) ──
    { name:'Ring of Swiftness',icon:'💍', slot:'ring',   atk:3,  def:2, quality:'uncommon', price:55 },
    { name:'Amulet of Power',  icon:'📿', slot:'amulet', atk:6,  def:4, quality:'rare', price:160 },
    { name:'Void Signet',      icon:'💎', slot:'ring',   atk:8,  def:8, quality:'epic', price:350 },
    { name:'Crown of Stars',   icon:'👑', slot:'helm',   atk:5,  def:10,quality:'legendary', price:700 },
    // ── Consumables ──
    { name:'Health Potion',    icon:'🧪', slot:'use',    hp:40,  quality:'common', price:20, consumable:true },
    { name:'Greater Elixir',   icon:'⚗️', slot:'use',    hp:80,  quality:'uncommon', price:50, consumable:true },
    { name:'Mana Crystal',     icon:'💠', slot:'use',    mp:30,  quality:'uncommon', price:35, consumable:true },

    // ── BOSS DROPS (legendary, only from dungeon bosses) ──
    { name:'Voidlord Crown',   icon:'👑', slot:'helm',   atk:12, def:18, quality:'legendary', price:1200, bossDrop:true },
    { name:'Crystal Heart',    icon:'💎', slot:'amulet', atk:15, def:12, quality:'legendary', price:1000, bossDrop:true },
    { name:'Dragonscale Cape', icon:'🧥', slot:'chest',  atk:8,  def:35, quality:'legendary', price:1100, bossDrop:true },
    { name:'Nightmare Edge',   icon:'⚔️', slot:'weapon', atk:42, def:0,  quality:'legendary', price:1300, bossDrop:true },

    // ── CRAFTING MATERIALS (gathered in world) ──
    { name:'Elven Wood',       icon:'🪵', slot:'mat',    quality:'common',  price:8,  material:true,
      lore:'Sacred wood from Sylvan Glade trees.' },
    { name:'Glade Mushroom',   icon:'🍄', slot:'mat',    quality:'common',  price:6,  material:true,
      lore:'Glows softly under moonlight.' },
    { name:'Mystic Crystal',   icon:'💠', slot:'mat',    quality:'uncommon',price:18, material:true,
      lore:'Pulses with ancient magic.' },
    { name:'Dragon Scale',     icon:'🟥', slot:'mat',    quality:'rare',    price:35, material:true,
      lore:'Dropped by powerful flame creatures.' },
    { name:'Wraith Essence',   icon:'👻', slot:'mat',    quality:'rare',    price:40, material:true,
      lore:'Captured spirit of a fallen wraith.' },
    { name:'Void Shard',       icon:'🟪', slot:'mat',    quality:'epic',    price:75, material:true,
      lore:'A fragment of the abyss itself.' },
    { name:'Star Fragment',    icon:'⭐', slot:'mat',    quality:'epic',    price:90, material:true,
      lore:'Fallen from the heavens above.' },

    // ── CRAFTED ITEMS (only obtainable via crafting) ──
    { name:'Wildwood Bow',     icon:'🏹', slot:'weapon', atk:18, quality:'rare', price:0, crafted:true },
    { name:'Crystal Aegis',    icon:'🛡️', slot:'chest',  def:22, quality:'rare', price:0, crafted:true },
    { name:'Wraithblade',      icon:'⚔️', slot:'weapon', atk:28, quality:'epic', price:0, crafted:true },
    { name:'Dragonbone Helm',  icon:'⛑️', slot:'helm',   atk:6,  def:14, quality:'epic', price:0, crafted:true },
    { name:'Voidweaver Cloak', icon:'🧥', slot:'chest',  atk:5,  def:25, quality:'epic', price:0, crafted:true },
    { name:'Stardust Ring',    icon:'💍', slot:'ring',   atk:10, def:8, quality:'legendary', price:0, crafted:true }
  ];

  // ── CRAFTING RECIPES — what materials make what ──
  const RECIPES = [
    { result:'Wildwood Bow',    needs:[['Elven Wood',3], ['Glade Mushroom',2]] },
    { result:'Crystal Aegis',   needs:[['Mystic Crystal',4], ['Elven Wood',2]] },
    { result:'Wraithblade',     needs:[['Wraith Essence',2], ['Mystic Crystal',2]] },
    { result:'Dragonbone Helm', needs:[['Dragon Scale',3], ['Mystic Crystal',1]] },
    { result:'Voidweaver Cloak',needs:[['Void Shard',2], ['Wraith Essence',2]] },
    { result:'Stardust Ring',   needs:[['Star Fragment',2], ['Void Shard',1]] }
  ];

  const QUALITY_COLORS = {
    common: '#ccc', uncommon: '#22c55e', rare: '#3b82f6', epic: '#a855f7', legendary: '#f59e0b'
  };

  // ════════════════════════════════════════════════════════════
  //  VENDORS
  // ════════════════════════════════════════════════════════════
  const VENDORS = [
    {
      id: 'elara', name: 'Elara the Herbalist', x: 22, y: 24, emoji: '🧝‍♀️',
      greeting: '"Welcome, kindred spirit. The forest whispers of your arrival..."',
      stock: ['Health Potion', 'Greater Elixir', 'Mana Crystal', 'Elven Shortbow', 'Leather Vest', 'Ring of Swiftness']
    },
    {
      id: 'kazim', name: 'Kazim the Crystal Smith', x: 28, y: 12, emoji: '🧙',
      greeting: '"Ahh, a warrior with coin to spend. Come, see my wares..."',
      stock: ['Moonwood Bow', 'Elven Chainmail', 'Runic Blade', 'Amulet of Power', 'Greater Elixir']
    },
    {
      id: 'shadowbroker', name: 'The Shadow Broker', x: 38, y: 38, emoji: '🕴️',
      greeting: '"You dare enter my realm? Perhaps... we can do business."',
      stock: ['Shadowweave Robe', 'Flamebrand', 'Void Signet', 'Starbend Recurve', 'Celestial Plate']
    },
    {
      id: 'tobian', name: 'Master Tobian', x: 32, y: 26, emoji: '⚒️',
      greeting: '"Bring me materials, friend. I forge what coin alone cannot buy."',
      isCrafter: true
    }
  ];

  // ════════════════════════════════════════════════════════════
  //  DUNGEONS (marked entry points)
  // ════════════════════════════════════════════════════════════
  const DUNGEONS = [
    { x: 10, y: 10, name: 'Crypt of Echoes',      minLevel: 3,  bossKey: 'dryad' },
    { x: 42, y: 8,  name: 'Flame Sanctum',        minLevel: 8,  bossKey: 'ember' },
    { x: 45, y: 42, name: 'Throne of Oblivion',   minLevel: 12, bossKey: 'voidlord' }
  ];

  // ════════════════════════════════════════════════════════════
  //  STATE
  // ════════════════════════════════════════════════════════════
  let canvas, ctx, mmCanvas, mmCtx, portraitCanvas;
  let animTick = 0;
  let lastTime = 0;
  let gameStarted = false;
  let inModal = false;          // blocks movement when shop/loot open
  let pendingLoot = null;
  let currentVendor = null;
  let nearbyInteraction = null; // vendor or dungeon the player is near

  const player = {
    x: 25, y: 25,
    hp: 100, maxHp: 100,
    mp: 60, maxMp: 60,
    xp: 0, xpNext: 100, level: 1,
    atk: 12, def: 4,
    gold: 50,
    inventory: [],
    equipped: {},
    state: 'idle',
    attackCd: 0, healCd: 0, arrowCd: 0, blastCd: 0,
    invuln: 0,
    shield: 0,           // Knight Q: damage reduction timer (ms)
    nextCrit: false,     // Spirit Q: next attack is guaranteed crit
    facingX: 1, facingY: 0, // direction for cone/dash spells
    lastMoveX: 1, lastMoveY: 0,
    zone: 0,
    walkFrame: 0, walkAccum: 0
  };

  const COOLDOWNS = { attack: 500, heal: 4000, arrow: 1200, blast: 2800 };

  // ════════════════════════════════════════════════════════════
  //  RACE ABILITIES — Q / E / R per class
  //  cd = cooldown (ms), mp = mana cost
  // ════════════════════════════════════════════════════════════
  const ABILITIES = {
    dragonite: {
      attack: { name:'Claw Strike',  icon:'⚔', cd:450, mp:0 },
      q:      { name:'Tail Sweep',   icon:'💥', cd:5000, mp:5 },
      e:      { name:'Fire Breath',  icon:'🔥', cd:2200, mp:15 },
      r:      { name:"Drake's Roar", icon:'🐉', cd:8000, mp:30 }
    },
    spirit: {
      attack: { name:'Bite',         icon:'🐺', cd:400, mp:0 },
      q:      { name:'Phase Shift',  icon:'💨', cd:5000, mp:10 },
      e:      { name:'Spirit Fang',  icon:'🌀', cd:2400, mp:12 },
      r:      { name:'Pack Howl',    icon:'🐺', cd:12000, mp:30 }
    },
    human: {
      attack: { name:'Sword Strike', icon:'⚔', cd:500, mp:0 },
      q:      { name:'Second Wind',  icon:'💚', cd:4000, mp:8 },
      e:      { name:'Whirlwind',    icon:'🌪', cd:2200, mp:15 },
      r:      { name:'Heroic Charge',icon:'⚡', cd:6000, mp:25 }
    },
    fairy: {
      attack: { name:'Arcane Touch', icon:'✨', cd:550, mp:0 },
      q:      { name:'Mana Surge',   icon:'💫', cd:5000, mp:0 },
      e:      { name:'Shadow Bolt',  icon:'🌑', cd:1400, mp:12 },
      r:      { name:'Void Storm',   icon:'🌌', cd:7000, mp:35 }
    }
  };

  function getAbility(slot) {
    const race = player.race || 'human';
    return (ABILITIES[race] && ABILITIES[race][slot]) || ABILITIES.human[slot];
  }

  let worldMap = [];
  let zoneMap = [];
  let decorations = [];
  let mobs = [];
  let projectiles = [];
  let particles = [];
  let summons = [];      // spectral wolves from Spirit Walker R
  let voidZones = [];    // Fairy R puts down void puddles
  let aoeFx = [];        // brief visual rings/cones for big abilities
  const keys = {};

  // ════════════════════════════════════════════════════════════
  //  HELPERS
  // ════════════════════════════════════════════════════════════
  function isoToScreen(tx, ty) {
    const cw = canvas ? canvas.width : window.innerWidth;
    const ch = canvas ? canvas.height : window.innerHeight;
    return {
      x: (tx - ty) * (TILE_W / 2) + cw / 2,
      y: (tx + ty) * (TILE_H / 2) + ch / 2 - 200
    };
  }

  function seededRandom(seed) {
    return function() {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function log(msg, type) {
    const el = document.getElementById('combatLog');
    if (!el) return;
    const entry = document.createElement('div');
    entry.className = 'log-entry log-' + (type || 'info');
    entry.textContent = msg;
    el.prepend(entry);
    while (el.children.length > 25) el.removeChild(el.lastChild);
  }

  // ════════════════════════════════════════════════════════════
  //  WORLD GENERATION
  // ════════════════════════════════════════════════════════════
  function generateWorld() {
    worldMap = [];
    zoneMap = [];
    const rand = seededRandom(7);

    for (let y = 0; y < MAP_SIZE; y++) {
      worldMap[y] = [];
      zoneMap[y] = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        // Zone assignment - gradient from glade (top-left) to void (bottom-right)
        const nx = x / MAP_SIZE;
        const ny = y / MAP_SIZE;
        const diag = (nx + ny) / 2;

        let z;
        if (diag < 0.15) z = 0;      // glade
        else if (diag < 0.35) z = 1; // mystic grove
        else if (diag < 0.55) z = 2; // crystal fields
        else if (diag < 0.7) z = 3;  // dusk lands
        else if (diag < 0.85) z = 4; // void rim
        else z = 5;                   // abyssal core

        zoneMap[y][x] = z;

        // Tile type
        const r = rand();
        let tile = 0;
        if (z === 0) { // glade
          if (r < 0.08) tile = 3;      // flowers
          else if (r < 0.12) tile = 2; // water
          else if (r < 0.16) tile = 1; // path
          else tile = 0;
        } else if (z === 1) { // grove
          if (r < 0.15) tile = 3; // magical flowers
          else if (r < 0.2) tile = 4; // crystals
          else tile = 0;
        } else if (z === 2) { // crystal
          if (r < 0.25) tile = 4; // crystals
          else if (r < 0.35) tile = 2; // reflecting pools
          else tile = 0;
        } else if (z === 3) { // dusk
          if (r < 0.15) tile = 5; // stone
          else if (r < 0.2) tile = 1;
          else tile = 0;
        } else if (z === 4) { // void rim
          if (r < 0.2) tile = 5;
          else if (r < 0.3) tile = 6; // void
          else tile = 0;
        } else { // abyssal
          if (r < 0.4) tile = 6;
          else tile = 0;
        }
        worldMap[y][x] = tile;
      }
    }

    // Mark dungeon entrance tiles
    DUNGEONS.forEach(d => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (worldMap[d.y + dy] && worldMap[d.y + dy][d.x + dx] !== undefined) {
            worldMap[d.y + dy][d.x + dx] = 7; // dungeon floor
          }
        }
      }
    });
  }

  function generateDecorations() {
    decorations = [];
    const rand = seededRandom(42);
    for (let i = 0; i < 250; i++) {
      const x = Math.floor(rand() * MAP_SIZE);
      const y = Math.floor(rand() * MAP_SIZE);
      const tile = worldMap[y] && worldMap[y][x];
      const zone = zoneMap[y] && zoneMap[y][x];
      if (tile === undefined || tile === 2 || tile === 7) continue;

      const r = rand();
      let type = null;
      if (zone === 0 && r < 0.5) type = 'tree';
      else if (zone === 1 && r < 0.4) type = 'mushroom';
      else if (zone === 2 && r < 0.4) type = 'crystal';
      else if (zone === 3 && r < 0.3) type = 'deadtree';
      else if (zone === 4 && r < 0.3) type = 'voidpillar';
      else if (zone === 5 && r < 0.3) type = 'voideye';
      if (!type) continue;

      decorations.push({
        tx: x + rand() * 0.6 - 0.3,
        ty: y + rand() * 0.6 - 0.3,
        type: type,
        variant: Math.floor(rand() * 3)
      });
    }
  }

  function spawnMobs() {
    mobs = [];
    const rand = seededRandom(99);
    for (let i = 0; i < 90; i++) {
      const x = 2 + Math.floor(rand() * (MAP_SIZE - 4));
      const y = 2 + Math.floor(rand() * (MAP_SIZE - 4));
      const tile = worldMap[y] && worldMap[y][x];
      const z = zoneMap[y] && zoneMap[y][x];
      if (tile === 2 || tile === 7 || tile === undefined) continue;

      // Pick a mob for this zone
      const candidates = Object.keys(MOB_TYPES).filter(k => {
        const m = MOB_TYPES[k];
        return m.zone.indexOf(z) !== -1 && !m.boss;
      });
      if (candidates.length === 0) continue;

      const mk = candidates[Math.floor(rand() * candidates.length)];
      spawnMob(x + rand() * 0.5 - 0.25, y + rand() * 0.5 - 0.25, mk);
    }
    // Spawn boss
    spawnMob(46, 46, 'voidlord');
  }

  function spawnMob(x, y, key) {
    const def = MOB_TYPES[key];
    mobs.push({
      id: Math.random(),
      typeKey: key,
      name: def.name,
      maxHp: def.hp, hp: def.hp,
      atk: def.atk, def: def.def, xp: def.xp, gold: def.gold,
      color: def.color, size: def.size, aggroRange: def.aggroRange, boss: !!def.boss,
      x: x, y: y,
      attackCd: 0,
      dead: false,
      deathTimer: 0,
      bobOffset: Math.random() * Math.PI * 2,
      // Status effects
      burn: 0,         // remaining burn ticks (Fire Breath)
      slow: 0,         // slow timer ms (Bite, Whirlwind)
      stun: 0,         // stun timer ms (Drake's Roar)
      knockback: 0,    // knockback velocity
      knockX: 0, knockY: 0
    });
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - TILES
  // ════════════════════════════════════════════════════════════
  function drawTile(tx, ty, tileType, zoneIdx) {
    const zone = ZONES[zoneIdx];
    const s = isoToScreen(tx, ty);
    const hw = TILE_W / 2, hh = TILE_H / 2;

    let topColor, sideColor;

    if (tileType === 0) { topColor = zone.g1; sideColor = zone.g2; }
    else if (tileType === 1) { topColor = '#a87c50'; sideColor = '#704822'; }
    else if (tileType === 2) {
      const shimmer = Math.sin(animTick * 0.04 + tx * 0.6 + ty * 0.4) * 12;
      topColor = 'hsl(' + (195 + shimmer) + ', 70%, ' + (40 + shimmer * 0.5) + '%)';
      sideColor = '#0d3a6a';
    }
    else if (tileType === 3) { topColor = zone.g1; sideColor = zone.g2; }
    else if (tileType === 4) { topColor = zone.acc; sideColor = zone.g2; }
    else if (tileType === 5) { topColor = '#58504a'; sideColor = '#32302c'; }
    else if (tileType === 6) {
      const pulse = Math.sin(animTick * 0.03 + tx + ty) * 0.3 + 0.7;
      topColor = 'rgba(20, 5, 40,' + pulse + ')';
      sideColor = '#050010';
    }
    else if (tileType === 7) { topColor = '#3a2c1e'; sideColor = '#1e1610'; }
    else { topColor = zone.g1; sideColor = zone.g2; }

    // Top diamond
    ctx.beginPath();
    ctx.moveTo(s.x,       s.y - hh);
    ctx.lineTo(s.x + hw,  s.y);
    ctx.lineTo(s.x,       s.y + hh);
    ctx.lineTo(s.x - hw,  s.y);
    ctx.closePath();
    ctx.fillStyle = topColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Left side
    if (tileType !== 2 && tileType !== 6) {
      ctx.beginPath();
      ctx.moveTo(s.x - hw, s.y);
      ctx.lineTo(s.x,      s.y + hh);
      ctx.lineTo(s.x,      s.y + hh + 10);
      ctx.lineTo(s.x - hw, s.y + 10);
      ctx.closePath();
      ctx.fillStyle = sideColor;
      ctx.fill();

      // Right side
      ctx.beginPath();
      ctx.moveTo(s.x + hw, s.y);
      ctx.lineTo(s.x,      s.y + hh);
      ctx.lineTo(s.x,      s.y + hh + 10);
      ctx.lineTo(s.x + hw, s.y + 10);
      ctx.closePath();
      ctx.fillStyle = sideColor;
      ctx.fill();
    }

    // Flower spots
    if (tileType === 3) {
      ctx.fillStyle = zone.acc;
      for (let i = 0; i < 3; i++) {
        const fx = s.x + (i - 1) * 10 + Math.sin(tx + i) * 4;
        const fy = s.y + Math.cos(ty + i) * 6;
        ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // Crystal glow
    if (tileType === 4) {
      const glow = Math.sin(animTick * 0.05 + tx + ty) * 0.3 + 0.7;
      ctx.fillStyle = 'rgba(255, 255, 255,' + (glow * 0.3) + ')';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - hh - 8);
      ctx.lineTo(s.x + 8, s.y);
      ctx.lineTo(s.x, s.y - hh);
      ctx.lineTo(s.x - 8, s.y);
      ctx.closePath();
      ctx.fill();
    }

    // Void cracks
    if (tileType === 6) {
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - 10, s.y);
      ctx.lineTo(s.x + 5, s.y - 4);
      ctx.lineTo(s.x + 12, s.y + 3);
      ctx.stroke();
    }
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - DECORATIONS
  // ════════════════════════════════════════════════════════════
  function drawDecoration(dec) {
    const s = isoToScreen(dec.tx, dec.ty);
    const zone = zoneMap[Math.floor(dec.ty)] && zoneMap[Math.floor(dec.ty)][Math.floor(dec.tx)];
    const z = ZONES[zone || 0];

    ctx.save();
    ctx.translate(s.x, s.y - TILE_H / 2);

    if (dec.type === 'tree') {
      const h = 55 + dec.variant * 12;
      // Trunk
      ctx.fillStyle = '#5a3010';
      ctx.fillRect(-4, -h + 20, 8, 30);
      // Layered canopy
      const greens = ['#1a5c20', '#2a8030', '#3faa48'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i];
        ctx.beginPath();
        ctx.moveTo(0, -h - i * 6);
        ctx.lineTo(20 - i * 3, -h + 22 + i * 8);
        ctx.lineTo(-20 + i * 3, -h + 22 + i * 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.ellipse(-5, -h - 4, 6, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();

    } else if (dec.type === 'mushroom') {
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(-4, -18, 8, 18);
      // Cap
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(0, -18, 14, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Spots
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-4, -22, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -20, 2, 0, Math.PI * 2); ctx.fill();
      // Glow
      ctx.fillStyle = 'rgba(232, 121, 249, 0.3)';
      ctx.beginPath(); ctx.arc(0, -18, 18, 0, Math.PI * 2); ctx.fill();

    } else if (dec.type === 'crystal') {
      const pulse = Math.sin(animTick * 0.05 + dec.tx) * 0.3 + 0.7;
      ctx.fillStyle = 'rgba(103, 232, 249,' + pulse + ')';
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(10, -10);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-10, -10);
      ctx.closePath();
      ctx.fill();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.moveTo(-3, -25);
      ctx.lineTo(-1, -8);
      ctx.lineTo(-5, -8);
      ctx.closePath();
      ctx.fill();
      // Glow
      ctx.fillStyle = 'rgba(103, 232, 249, 0.2)';
      ctx.beginPath(); ctx.arc(0, -15, 20, 0, Math.PI * 2); ctx.fill();

    } else if (dec.type === 'deadtree') {
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(-8, -40);
      ctx.moveTo(0, -25); ctx.lineTo(10, -35);
      ctx.stroke();

    } else if (dec.type === 'voidpillar') {
      ctx.fillStyle = '#1a0838';
      ctx.fillRect(-5, -45, 10, 45);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(-3, -43, 6, 2);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.3)';
      ctx.fillRect(-8, -8, 16, 8);
      // Sigil glow
      const g = Math.sin(animTick * 0.04 + dec.tx) * 0.4 + 0.6;
      ctx.fillStyle = 'rgba(167, 139, 250,' + g + ')';
      ctx.beginPath(); ctx.arc(0, -25, 2, 0, Math.PI * 2); ctx.fill();

    } else if (dec.type === 'voideye') {
      const p = Math.sin(animTick * 0.06 + dec.tx) * 0.2 + 0.8;
      ctx.fillStyle = '#0a0418';
      ctx.beginPath(); ctx.ellipse(0, -10, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(217, 70, 239,' + p + ')';
      ctx.beginPath(); ctx.arc(0, -10, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-1, -11, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }


  // ════════════════════════════════════════════════════════════
  //  RENDERING - PLAYER (race-specific sprites)
  // ════════════════════════════════════════════════════════════
  function drawPlayer() {
    const s = isoToScreen(player.x, player.y);
    const walkBob = Math.sin(player.walkFrame) * 3;
    const race = player.race || 'human';

    ctx.save();

    // Shadow (sized per race)
    let shadowW = 18;
    if (race === 'fairy') shadowW = 12;
    else if (race === 'dragonite') shadowW = 22;
    else if (race === 'spirit') shadowW = 20;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 4, shadowW, shadowW * 0.33, 0, 0, Math.PI * 2);
    ctx.fill();

    // Invuln flicker
    if (player.invuln > 0 && Math.floor(animTick / 3) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    ctx.translate(s.x, s.y - 30 + walkBob);

    // Race-specific render
    if (race === 'dragonite')   drawDragoniteSprite(walkBob);
    else if (race === 'spirit')  drawSpiritSprite(walkBob);
    else if (race === 'fairy')   drawFairySprite(walkBob);
    else                          drawHumanoidSprite(walkBob);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ─── DRAGONITE: Bulky, scaly, horned, wings ───
  function drawDragoniteSprite(walkBob) {
    // Wings (behind, slightly flapping)
    const wingFlap = Math.sin(animTick * 0.12) * 2;
    ctx.fillStyle = '#5a1010';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-22, -14 - wingFlap);
    ctx.lineTo(-20, 4);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(22, -14 - wingFlap);
    ctx.lineTo(20, 4);
    ctx.lineTo(8, -2);
    ctx.closePath();
    ctx.fill();
    // Wing membrane lighter
    ctx.fillStyle = '#7a2020';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-18, -12 - wingFlap);
    ctx.lineTo(-16, 2);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.lineTo(18, -12 - wingFlap);
    ctx.lineTo(16, 2);
    ctx.lineTo(9, 0);
    ctx.closePath();
    ctx.fill();

    // Tail
    const tailWag = Math.sin(animTick * 0.1) * 4;
    ctx.fillStyle = '#7a2020';
    ctx.beginPath();
    ctx.moveTo(-2, 18);
    ctx.lineTo(-8 + tailWag, 26);
    ctx.lineTo(-12 + tailWag, 22);
    ctx.lineTo(-6 + tailWag, 16);
    ctx.closePath();
    ctx.fill();

    // Legs (thick)
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-6, 4, 5, 14);
    ctx.fillRect(2, 4, 5, 14);
    // Clawed feet
    ctx.fillStyle = '#000';
    ctx.fillRect(-7, 16, 7, 4);
    ctx.fillRect(1, 16, 7, 4);
    // Claw tips
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(-7, 18, 1, 2);
    ctx.fillRect(-3, 18, 1, 2);
    ctx.fillRect(1, 18, 1, 2);
    ctx.fillRect(7, 18, 1, 2);

    // Body (bulky scaled torso)
    ctx.fillStyle = '#8b2020';
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.lineTo(-8, 8);
    ctx.lineTo(8, 8);
    ctx.lineTo(9, -8);
    ctx.closePath();
    ctx.fill();
    // Belly scales (lighter)
    ctx.fillStyle = '#c84040';
    ctx.fillRect(-5, -2, 10, 8);
    ctx.fillStyle = '#a82828';
    // Scale lines
    ctx.fillRect(-5, 0, 10, 1);
    ctx.fillRect(-5, 4, 10, 1);

    // Arms (clawed)
    ctx.fillStyle = '#7a1818';
    ctx.fillRect(-11, -6, 4, 12);
    ctx.fillRect(7, -6, 4, 12);
    // Hand claws
    ctx.fillStyle = '#000';
    ctx.fillRect(-11, 6, 4, 3);
    ctx.fillRect(7, 6, 4, 3);
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(-11, 9, 1, 1);
    ctx.fillRect(-9, 9, 1, 1);
    ctx.fillRect(7, 9, 1, 1);
    ctx.fillRect(10, 9, 1, 1);

    // Head (dragon-shaped, larger jaw)
    ctx.fillStyle = '#a82828';
    ctx.beginPath();
    ctx.ellipse(0, -14, 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Snout
    ctx.fillStyle = '#c84040';
    ctx.beginPath();
    ctx.ellipse(0, -10, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Nostrils
    ctx.fillStyle = '#000';
    ctx.fillRect(-2, -10, 1, 1);
    ctx.fillRect(1, -10, 1, 1);

    // Horns
    ctx.fillStyle = '#3a1a0a';
    ctx.beginPath();
    ctx.moveTo(-5, -19);
    ctx.lineTo(-7, -25);
    ctx.lineTo(-3, -22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5, -19);
    ctx.lineTo(7, -25);
    ctx.lineTo(3, -22);
    ctx.closePath();
    ctx.fill();

    // Glowing yellow eyes
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-4, -15, 2, 1.5);
    ctx.fillRect(2, -15, 2, 1.5);

    // Fang
    ctx.fillStyle = '#fff';
    ctx.fillRect(-1, -8, 1, 2);
    ctx.fillRect(1, -8, 1, 2);

    // Spine ridges down back (glow)
    const ridgeGlow = Math.sin(animTick * 0.08) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(212, 160, 23, ${ridgeGlow})`;
    ctx.fillRect(-1, -7, 2, 1);
    ctx.fillRect(-1, -3, 2, 1);
    ctx.fillRect(-1, 1, 2, 1);
    ctx.fillRect(-1, 5, 2, 1);
  }

  // ─── SPIRIT WALKER: Translucent wolf form, ethereal ───
  function drawSpiritSprite(walkBob) {
    ctx.globalAlpha = (player.invuln > 0 && Math.floor(animTick/3) % 2 === 0) ? 0.3 : 0.78;

    // Outer aura
    const auraPulse = Math.sin(animTick * 0.06) * 0.15 + 0.25;
    ctx.fillStyle = `rgba(103, 232, 249, ${auraPulse})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wisps trailing
    const wispOff = Math.sin(animTick * 0.05) * 3;
    ctx.fillStyle = 'rgba(103, 232, 249, 0.5)';
    ctx.beginPath(); ctx.arc(-15 + wispOff, -8, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(15 - wispOff, -10, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-12, 6 + wispOff, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, 8 - wispOff, 1.5, 0, Math.PI * 2); ctx.fill();

    // Tail (long, flowing)
    const tailWave = Math.sin(animTick * 0.08) * 5;
    ctx.fillStyle = 'rgba(58, 74, 106, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-2, 12);
    ctx.quadraticCurveTo(-12 + tailWave, 16, -16 + tailWave, 8);
    ctx.quadraticCurveTo(-10, 14, -2, 18);
    ctx.closePath();
    ctx.fill();

    // Legs (thin wolf legs)
    ctx.fillStyle = 'rgba(26, 42, 74, 0.9)';
    ctx.fillRect(-7, 4, 3, 12);
    ctx.fillRect(-3, 4, 3, 12);
    ctx.fillRect(1, 4, 3, 12);
    ctx.fillRect(5, 4, 3, 12);
    // Paws
    ctx.fillStyle = 'rgba(13, 26, 53, 0.9)';
    ctx.fillRect(-7, 14, 3, 3);
    ctx.fillRect(-3, 14, 3, 3);
    ctx.fillRect(1, 14, 3, 3);
    ctx.fillRect(5, 14, 3, 3);

    // Body (low and long, on all fours)
    ctx.fillStyle = '#3a4a6a';
    ctx.beginPath();
    ctx.ellipse(0, 4, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Back highlight
    ctx.fillStyle = '#5a6a8a';
    ctx.beginPath();
    ctx.ellipse(0, 1, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head (wolf, low)
    ctx.fillStyle = '#5a6a8a';
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(-9, -2);
    ctx.lineTo(-5, 4);
    ctx.lineTo(5, 4);
    ctx.lineTo(9, -2);
    ctx.lineTo(7, -10);
    ctx.closePath();
    ctx.fill();

    // Snout
    ctx.fillStyle = '#7a8aa8';
    ctx.beginPath();
    ctx.moveTo(-3, -3);
    ctx.lineTo(-4, 4);
    ctx.lineTo(4, 4);
    ctx.lineTo(3, -3);
    ctx.closePath();
    ctx.fill();
    // Nose
    ctx.fillStyle = '#000';
    ctx.fillRect(-2, 2, 4, 2);

    // Pointy ears
    ctx.fillStyle = '#3a4a6a';
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.lineTo(-9, -16);
    ctx.lineTo(-3, -10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, -10);
    ctx.lineTo(9, -16);
    ctx.lineTo(3, -10);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan eyes
    ctx.shadowColor = '#67e8f9';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.ellipse(-3, -4, 1.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(3, -4, 1.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.globalAlpha = 1;
  }

  // ─── HUMANOID: Classic armored warrior ───
  function drawHumanoidSprite(walkBob) {
    // Cape (behind)
    const capeWave = Math.sin(animTick * 0.05) * 2;
    ctx.fillStyle = '#6a2010';
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.lineTo(-14 + capeWave, 22);
    ctx.lineTo(-4, 18);
    ctx.lineTo(-2, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a1408';
    ctx.beginPath();
    ctx.moveTo(9, -10);
    ctx.lineTo(14 - capeWave, 22);
    ctx.lineTo(4, 18);
    ctx.lineTo(2, -6);
    ctx.closePath();
    ctx.fill();

    // Legs (armored)
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(-5, 4, 4, 14);
    ctx.fillRect(1, 4, 4, 14);
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(-5, 4, 4, 1);
    ctx.fillRect(1, 4, 4, 1);
    // Boots
    ctx.fillStyle = '#3a1c08';
    ctx.fillRect(-6, 16, 5, 4);
    ctx.fillRect(1, 16, 5, 4);

    // Chest plate
    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(-7, 6);
    ctx.lineTo(7, 6);
    ctx.lineTo(8, -10);
    ctx.closePath();
    ctx.fill();
    // Plate highlight
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(-7, -9, 6, 2);
    // Plate shading
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(0, -10, 8, 16);
    // Chest emblem (gold cross)
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.fillRect(-4, -1, 8, 2);
    // Belt
    ctx.fillStyle = '#3a2010';
    ctx.fillRect(-8, 4, 16, 2);
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(-1, 4, 2, 2);

    // Arms (gauntleted)
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(-10, -6, 3, 11);
    ctx.fillRect(7, -6, 3, 11);
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(-10, -6, 3, 1);
    ctx.fillRect(7, -6, 3, 1);
    // Hands
    ctx.fillStyle = '#f0c8a0';
    ctx.fillRect(-10, 4, 3, 2);
    ctx.fillRect(7, 4, 3, 2);

    // Head
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath();
    ctx.ellipse(0, -15, 6, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair (brown swept)
    ctx.fillStyle = '#5a3010';
    ctx.beginPath();
    ctx.moveTo(-7, -19);
    ctx.quadraticCurveTo(0, -23, 7, -19);
    ctx.lineTo(8, -12);
    ctx.lineTo(5, -16);
    ctx.lineTo(-5, -16);
    ctx.lineTo(-8, -12);
    ctx.closePath();
    ctx.fill();

    // Eyes (brown)
    ctx.fillStyle = '#3a1c08';
    ctx.fillRect(-3, -16, 1.5, 2);
    ctx.fillRect(1.5, -16, 1.5, 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-3, -16, 1, 1);
    ctx.fillRect(1.5, -16, 1, 1);

    // Lips
    ctx.fillStyle = '#a06848';
    ctx.fillRect(-2, -12, 4, 1);

    // Sword on back
    ctx.fillStyle = '#c8c8d8';
    ctx.fillRect(-12, -8, 2, 14);
    ctx.fillStyle = '#8b6010';
    ctx.fillRect(-13, 4, 4, 2);
  }

  // ─── ELVEN FAIRY: Tiny, winged, dark wizard ───
  function drawFairySprite(walkBob) {
    // Translucent fairy wings
    const wingFlap = Math.sin(animTick * 0.4) * 4;
    ctx.fillStyle = 'rgba(216, 180, 254, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-8, -8, 7 + wingFlap, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -8, 7 + wingFlap, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(168, 85, 247, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-7, -8, 4 + wingFlap * 0.5, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7, -8, 4 + wingFlap * 0.5, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Wing veins
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.8)';
    ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(-8, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -16); ctx.lineTo(8, 0); ctx.stroke();

    // Robe (dark purple)
    ctx.fillStyle = '#2a0a4a';
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.lineTo(-7, 14);
    ctx.lineTo(7, 14);
    ctx.lineTo(5, -3);
    ctx.closePath();
    ctx.fill();
    // Robe shadow
    ctx.fillStyle = '#1a0530';
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(5, -3);
    ctx.lineTo(7, 14);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    // Robe trim (purple glow)
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7, 12);
    ctx.lineTo(7, 12);
    ctx.stroke();

    // Tiny legs (barely visible)
    ctx.fillStyle = '#1a0530';
    ctx.fillRect(-3, 12, 2, 4);
    ctx.fillRect(1, 12, 2, 4);

    // Tiny arms holding orb
    ctx.fillStyle = '#f0c8e0';
    ctx.fillRect(-6, -1, 2, 6);
    ctx.fillRect(4, -1, 2, 6);

    // Head (small, delicate)
    ctx.fillStyle = '#f0c8e0';
    ctx.beginPath();
    ctx.ellipse(0, -10, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8a0c0';
    ctx.beginPath();
    ctx.ellipse(2, -10, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pointy elven ears
    ctx.fillStyle = '#e8b8d0';
    ctx.beginPath();
    ctx.moveTo(4, -11);
    ctx.lineTo(7, -14);
    ctx.lineTo(5, -8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -11);
    ctx.lineTo(-7, -14);
    ctx.lineTo(-5, -8);
    ctx.closePath();
    ctx.fill();

    // Long flowing dark hair
    ctx.fillStyle = '#3a1a4a';
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.quadraticCurveTo(0, -18, 5, -14);
    ctx.lineTo(6, -4);
    ctx.lineTo(4, -10);
    ctx.lineTo(-4, -10);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a2a6a';
    ctx.fillRect(-6, -8, 1, 10);
    ctx.fillRect(5, -8, 1, 10);

    // Glowing violet eyes
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-2, -11, 1, 1.5);
    ctx.fillRect(1, -11, 1, 1.5);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.fillRect(-2, -11, 0.5, 0.5);
    ctx.fillRect(1, -11, 0.5, 0.5);

    // Floating shadow orb (her dark magic)
    const orbBob = Math.sin(animTick * 0.08) * 2;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.8)';
    ctx.beginPath();
    ctx.arc(0, 4 + orbBob, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(216, 180, 254, 0.4)';
    ctx.beginPath();
    ctx.arc(0, 4 + orbBob, 5, 0, Math.PI * 2);
    ctx.fill();
    // Orb sparkle
    ctx.fillStyle = '#fff';
    ctx.fillRect(-1, 2 + orbBob, 1, 1);

    // Sparkles around character
    if (animTick % 8 === 0) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(-12, -5, 1, 1);
      ctx.fillRect(11, -3, 1, 1);
    }
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - NPCs (vendors)
  // ════════════════════════════════════════════════════════════
  function drawVendor(v) {
    const s = isoToScreen(v.x, v.y);
    const bob = Math.sin(animTick * 0.04 + v.x) * 3;

    ctx.save();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 4, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(s.x, s.y - 28 + bob);

    // Simple vendor body (robe figure)
    // Robe
    ctx.fillStyle = v.id === 'elara' ? '#7a5a9a' : v.id === 'kazim' ? '#3a5fa0' : '#1a0a30';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-12, 22);
    ctx.lineTo(12, 22);
    ctx.lineTo(10, -8);
    ctx.closePath();
    ctx.fill();
    // Robe shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(10, -8);
    ctx.lineTo(12, 22);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    // Gold trim
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#e8c090';
    ctx.beginPath();
    ctx.arc(0, -14, 7, 0, Math.PI * 2);
    ctx.fill();

    // Hat/hood
    ctx.fillStyle = v.id === 'elara' ? '#4a3a6a' : v.id === 'kazim' ? '#1a2f6a' : '#0a0018';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(0, -28);
    ctx.lineTo(8, -14);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -15, 1.5, 1.5);
    ctx.fillRect(1.5, -15, 1.5, 1.5);

    // Merchant cart/wares indicator (glow coin)
    ctx.fillStyle = '#d4a017';
    ctx.font = 'bold 14px serif';
    ctx.textAlign = 'center';
    const yOff = Math.sin(animTick * 0.05) * 3;
    ctx.fillText('🪙', 0, -32 + yOff);

    // Name label
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.font = '11px Cinzel, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(v.name).width;
    ctx.fillRect(s.x - w / 2 - 6, s.y - 64, w + 12, 14);
    ctx.fillStyle = '#d4a017';
    ctx.fillText(v.name, s.x, s.y - 53);
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - MOBS
  // ════════════════════════════════════════════════════════════
  function drawMob(mob) {
    if (mob.dead && mob.deathTimer <= 0) return;
    const s = isoToScreen(mob.x, mob.y);
    const alpha = mob.dead ? mob.deathTimer / 60 : 1;
    const bob = Math.sin(animTick * 0.08 + mob.bobOffset) * 3;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 2, mob.size * 0.7, mob.size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(s.x, s.y - mob.size + bob);

    // Body
    ctx.fillStyle = mob.color;
    ctx.beginPath();
    ctx.arc(0, 0, mob.size, 0, Math.PI * 2);
    ctx.fill();

    // Glow ring
    ctx.strokeStyle = mob.color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = alpha * 0.4;
    ctx.beginPath();
    ctx.arc(0, 0, mob.size + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(-mob.size * 0.3, -mob.size * 0.35, mob.size * 0.35, mob.size * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(-mob.size * 0.3, -mob.size * 0.1, mob.size * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mob.size * 0.3, -mob.size * 0.1, mob.size * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mob.color;
    ctx.beginPath(); ctx.arc(-mob.size * 0.3, -mob.size * 0.1, mob.size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mob.size * 0.3, -mob.size * 0.1, mob.size * 0.06, 0, Math.PI * 2); ctx.fill();

    // Boss crown
    if (mob.boss) {
      ctx.fillStyle = '#d4a017';
      ctx.beginPath();
      ctx.moveTo(-mob.size * 0.5, -mob.size * 0.9);
      ctx.lineTo(-mob.size * 0.3, -mob.size * 1.2);
      ctx.lineTo(0, -mob.size * 0.9);
      ctx.lineTo(mob.size * 0.3, -mob.size * 1.2);
      ctx.lineTo(mob.size * 0.5, -mob.size * 0.9);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    // HP bar above mob (outside the transform)
    if (!mob.dead && mob.hp < mob.maxHp) {
      const bw = mob.size * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(s.x - bw / 2, s.y - mob.size * 2 - 12, bw, 4);
      ctx.fillStyle = mob.boss ? '#dc2626' : '#ef4444';
      ctx.fillRect(s.x - bw / 2, s.y - mob.size * 2 - 12, bw * (mob.hp / mob.maxHp), 4);

      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.font = '10px Cinzel, serif';
      ctx.textAlign = 'center';
      const w = ctx.measureText(mob.name).width;
      ctx.fillRect(s.x - w / 2 - 4, s.y - mob.size * 2 - 26, w + 8, 12);
      ctx.fillStyle = mob.boss ? '#fbbf24' : '#fde68a';
      ctx.fillText(mob.name, s.x, s.y - mob.size * 2 - 17);
    }
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - DUNGEON MARKERS
  // ════════════════════════════════════════════════════════════
  function drawDungeonMarker(d) {
    const s = isoToScreen(d.x, d.y);
    ctx.save();

    // Portal base
    ctx.fillStyle = '#1a0a30';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Portal swirl
    const glow = Math.sin(animTick * 0.05) * 0.3 + 0.7;
    ctx.fillStyle = 'rgba(167, 139, 250,' + glow + ')';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 15, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(217, 70, 239, 0.8)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 15, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 15, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arch pillars
    ctx.fillStyle = '#4a3a6a';
    ctx.fillRect(s.x - 24, s.y - 30, 4, 30);
    ctx.fillRect(s.x + 20, s.y - 30, 4, 30);
    ctx.fillStyle = '#6a4a9a';
    ctx.fillRect(s.x - 26, s.y - 32, 8, 4);
    ctx.fillRect(s.x + 18, s.y - 32, 8, 4);

    // Label
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.font = 'bold 12px Cinzel, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(d.name).width;
    ctx.fillRect(s.x - w / 2 - 6, s.y - 56, w + 12, 16);
    ctx.fillStyle = '#e879f9';
    ctx.fillText(d.name, s.x, s.y - 44);
    ctx.font = '9px Cinzel, serif';
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('Lv ' + d.minLevel + '+', s.x, s.y - 32);

    ctx.restore();
  }

  // ════════════════════════════════════════════════════════════
  //  RENDERING - PROJECTILES / PARTICLES
  // ════════════════════════════════════════════════════════════
  function drawProjectiles() {
    projectiles.forEach(p => {
      const s = isoToScreen(p.x, p.y);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.atan2(p.vy, p.vx));

      if (p.type === 'shadow') {
        // Shadow bolt — pulsing purple orb with trail
        const pulse = Math.sin(animTick * 0.4) * 0.3 + 0.7;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(0, 0, 8 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d8b4fe';
        ctx.beginPath();
        ctx.arc(0, 0, 4 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(-1, -1, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        // Default arrow
        ctx.fillStyle = '#c8a060';
        ctx.fillRect(-12, -2, 24, 3);
        ctx.fillStyle = '#c84020';
        ctx.beginPath();
        ctx.moveTo(12, -3); ctx.lineTo(18, 0); ctx.lineTo(12, 3);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8c080';
        ctx.beginPath();
        ctx.moveTo(-12, -2); ctx.lineTo(-16, -5); ctx.lineTo(-16, 5); ctx.lineTo(-12, 2);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    });
  }

  // ─── Draw summoned spectral wolves ───
  function drawSummons() {
    summons.forEach(s => {
      const sp = isoToScreen(s.x, s.y);
      const bob = Math.sin(animTick * 0.1 + s.bobOffset) * 2;
      const fadeOut = s.life < 1500 ? s.life / 1500 : 1;

      ctx.save();
      ctx.globalAlpha = 0.7 * fadeOut;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 2, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(sp.x, sp.y - 12 + bob);

      // Aura
      const auraPulse = Math.sin(animTick * 0.08 + s.bobOffset) * 0.2 + 0.4;
      ctx.fillStyle = `rgba(103, 232, 249, ${auraPulse * 0.4})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = '#3a4a6a';
      ctx.beginPath();
      ctx.ellipse(0, 4, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = '#5a6a8a';
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-3, 3);
      ctx.lineTo(3, 3);
      ctx.lineTo(7, 0);
      ctx.lineTo(5, -6);
      ctx.closePath();
      ctx.fill();

      // Ears
      ctx.fillStyle = '#3a4a6a';
      ctx.beginPath();
      ctx.moveTo(-4, -6); ctx.lineTo(-7, -12); ctx.lineTo(-2, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -6); ctx.lineTo(7, -12); ctx.lineTo(2, -6); ctx.closePath(); ctx.fill();

      // Glowing eyes
      ctx.shadowColor = '#67e8f9';
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(-3, -2, 1.5, 1.5);
      ctx.fillRect(2, -2, 1.5, 1.5);
      ctx.shadowBlur = 0;

      ctx.restore();
    });
  }

  // ─── Draw void zones (Fairy R) ───
  function drawVoidZones() {
    voidZones.forEach(vz => {
      const sp = isoToScreen(vz.x, vz.y);
      const fadeIn = Math.min(1, (5000 - vz.life) / 300);
      const fadeOut = vz.life < 800 ? vz.life / 800 : 1;
      const alpha = fadeIn * fadeOut;
      const pulse = Math.sin(animTick * 0.05) * 0.15 + 0.85;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer dark cloud
      ctx.fillStyle = 'rgba(58, 30, 90, 0.6)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, vz.radius * TILE_W * 0.5 * pulse, vz.radius * TILE_H * 0.5 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      // Inner storm
      ctx.fillStyle = 'rgba(168, 85, 247, 0.4)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, vz.radius * TILE_W * 0.35 * pulse, vz.radius * TILE_H * 0.35 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      // Crackling lightning
      if (animTick % 8 < 4) {
        ctx.strokeStyle = 'rgba(217, 70, 239, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const cx = sp.x, cy = sp.y;
        ctx.moveTo(cx - 20, cy - 10);
        ctx.lineTo(cx - 5, cy - 4);
        ctx.lineTo(cx + 8, cy - 12);
        ctx.lineTo(cx + 18, cy + 2);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  // ─── Draw AoE FX (rings, cones, charges) ───
  function drawAoeFx() {
    aoeFx.forEach(fx => {
      const sp = isoToScreen(fx.x, fx.y);
      const t = fx.life / 40;
      ctx.save();

      if (fx.type === 'ring') {
        const r = fx.radius * TILE_W * 0.5;
        const expandT = 1 - t;
        ctx.globalAlpha = t;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * expandT, r * expandT * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'shockwave') {
        const r = fx.radius * TILE_W * 0.5;
        const expandT = 1 - t;
        ctx.globalAlpha = t * 0.8;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * expandT, r * expandT * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r * expandT * 0.85, r * expandT * 0.5 * 0.85, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'cone') {
        ctx.globalAlpha = t;
        const dirL = Math.hypot(fx.dx, fx.dy) || 1;
        const ang = Math.atan2(fx.dy, fx.dx);
        // Approximate cone in screen space
        ctx.translate(sp.x, sp.y);
        // Rotate based on iso projection — convert world dir to screen dir
        const sx1 = (fx.dx - fx.dy) * (TILE_W / 2);
        const sy1 = (fx.dx + fx.dy) * (TILE_H / 2);
        const screenAng = Math.atan2(sy1, sx1);
        ctx.rotate(screenAng);
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const r = fx.range * TILE_W * 0.5;
        ctx.lineTo(r, -r * 0.45);
        ctx.lineTo(r, r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = t * 0.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(r * 0.7, -r * 0.25);
        ctx.lineTo(r * 0.7, r * 0.25);
        ctx.closePath();
        ctx.fill();
      } else if (fx.type === 'whirl') {
        const r = fx.radius * TILE_W * 0.5;
        ctx.globalAlpha = t * 0.7;
        ctx.translate(sp.x, sp.y);
        const spinAng = (1 - t) * Math.PI * 4;
        ctx.rotate(spinAng);
        ctx.fillStyle = fx.color;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(r, -3);
          ctx.lineTo(r, 3);
          ctx.closePath();
          ctx.fill();
        }
      } else if (fx.type === 'charge') {
        const sps = isoToScreen(fx.x, fx.y);
        const spe = isoToScreen(fx.ex, fx.ey);
        ctx.globalAlpha = t;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 8 * t;
        ctx.beginPath();
        ctx.moveTo(sps.x, sps.y);
        ctx.lineTo(spe.x, spe.y);
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3 * t;
        ctx.stroke();
      } else if (fx.type === 'shield') {
        ctx.globalAlpha = t * 0.7;
        const r = fx.radius * TILE_W * 0.5;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, r, r * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'trail') {
        ctx.globalAlpha = t * 0.6;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawParticles() {
    particles.forEach(p => {
      const s = isoToScreen(p.x, p.y);
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // ════════════════════════════════════════════════════════════
  //  MAIN RENDER
  // ════════════════════════════════════════════════════════════
  function renderWorld() {
    // Reset transform so sky covers whole screen
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const z = ZONES[player.zone];
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, z.sky1);
    grad.addColorStop(0.6, z.sky2);
    grad.addColorStop(1, '#000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Re-apply camera for world drawing
    applyCamera();

    // Determine visible range
    const viewPad = 10;
    const cx = Math.floor(player.x);
    const cy = Math.floor(player.y);
    const startX = Math.max(0, cx - 16);
    const endX = Math.min(MAP_SIZE - 1, cx + 16);
    const startY = Math.max(0, cy - 16);
    const endY = Math.min(MAP_SIZE - 1, cy + 16);

    // Build render list for painter's algorithm
    const items = [];

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        items.push({ key: x + y, type: 'tile', x, y });
      }
    }

    decorations.forEach(d => {
      if (d.tx >= startX - 1 && d.tx <= endX + 1 && d.ty >= startY - 1 && d.ty <= endY + 1) {
        items.push({ key: d.tx + d.ty + 0.4, type: 'dec', dec: d });
      }
    });

    VENDORS.forEach(v => {
      if (v.x >= startX - 2 && v.x <= endX + 2 && v.y >= startY - 2 && v.y <= endY + 2) {
        items.push({ key: v.x + v.y + 0.5, type: 'vendor', vendor: v });
      }
    });

    DUNGEONS.forEach(d => {
      if (d.x >= startX - 2 && d.x <= endX + 2 && d.y >= startY - 2 && d.y <= endY + 2) {
        items.push({ key: d.x + d.y + 0.3, type: 'dungeon', dungeon: d });
      }
    });

    mobs.forEach(m => {
      if (m.x >= startX - 1 && m.x <= endX + 1 && m.y >= startY - 1 && m.y <= endY + 1) {
        items.push({ key: m.x + m.y + 0.5, type: 'mob', mob: m });
      }
    });

    items.push({ key: player.x + player.y + 0.5, type: 'player' });

    // Sort back-to-front
    items.sort((a, b) => a.key - b.key);

    items.forEach(it => {
      if (it.type === 'tile') {
        const tile = worldMap[it.y] && worldMap[it.y][it.x];
        const z = zoneMap[it.y] && zoneMap[it.y][it.x];
        drawTile(it.x, it.y, tile, z);
      }
      else if (it.type === 'dec') drawDecoration(it.dec);
      else if (it.type === 'vendor') drawVendor(it.vendor);
      else if (it.type === 'dungeon') drawDungeonMarker(it.dungeon);
      else if (it.type === 'mob') drawMob(it.mob);
      else if (it.type === 'player') drawPlayer();
    });

    drawVoidZones();   // beneath everything (puddle on ground)
    drawSummons();     // wolves above ground
    drawProjectiles();
    drawAoeFx();       // visual effects on top
    drawParticles();
  }

  // ════════════════════════════════════════════════════════════
  //  CAMERA
  // ════════════════════════════════════════════════════════════
  function applyCamera() {
    const s = isoToScreen(player.x, player.y);
    const ox = canvas.width / 2 - s.x;
    const oy = canvas.height / 2 - s.y + 60;
    ctx.setTransform(1, 0, 0, 1, ox, oy);
  }

  // ════════════════════════════════════════════════════════════
  //  UPDATE - PLAYER
  // ════════════════════════════════════════════════════════════
  function updatePlayer(dt) {
    if (player.hp <= 0) return;
    if (inModal) return;

    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup'])    { dx -= 1; dy -= 1; }
    if (keys['s'] || keys['arrowdown'])  { dx += 1; dy += 1; }
    if (keys['a'] || keys['arrowleft'])  { dx -= 1; dy += 1; }
    if (keys['d'] || keys['arrowright']) { dx += 1; dy -= 1; }

    if (dx !== 0 || dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx = dx / len * PLAYER_SPEED;
      dy = dy / len * PLAYER_SPEED;

      // Track facing direction for cone/dash abilities
      player.lastMoveX = dx / PLAYER_SPEED;
      player.lastMoveY = dy / PLAYER_SPEED;
      player.facingX = player.lastMoveX;
      player.facingY = player.lastMoveY;

      const nx = player.x + dx;
      const ny = player.y + dy;
      if (nx >= 0.5 && nx < MAP_SIZE - 0.5) player.x = nx;
      if (ny >= 0.5 && ny < MAP_SIZE - 0.5) player.y = ny;

      player.walkAccum += dt;
      if (player.walkAccum > 80) {
        player.walkFrame += 0.5;
        player.walkAccum = 0;
      }
      player.state = 'walking';
    } else {
      player.state = 'idle';
    }

    // Decay shield timer
    if (player.shield > 0) player.shield -= dt;

    // Zone change check
    const newZone = zoneMap[Math.floor(player.y)] && zoneMap[Math.floor(player.y)][Math.floor(player.x)];
    if (newZone !== undefined && newZone !== player.zone) {
      player.zone = newZone;
      const zName = ZONES[newZone].name;
      document.getElementById('zoneLabel').textContent = zName;
      log('Entered ' + zName, 'zone');
      const el = document.getElementById('zoneTransition');
      document.getElementById('zoneBigName').textContent = zName;
      el.classList.remove('hidden');
      setTimeout(function() { el.classList.add('hidden'); }, 2400);
    }

    // Check nearby interaction
    checkNearby();

    // Cooldowns
    if (player.attackCd > 0) player.attackCd -= dt;
    if (player.healCd > 0) player.healCd -= dt;
    if (player.arrowCd > 0) player.arrowCd -= dt;
    if (player.blastCd > 0) player.blastCd -= dt;
    if (player.invuln > 0) player.invuln -= dt;
  }

  function checkNearby() {
    let found = null;

    // Check vendors
    for (let i = 0; i < VENDORS.length; i++) {
      const v = VENDORS[i];
      const d = Math.hypot(v.x - player.x, v.y - player.y);
      if (d < 1.6) { found = { type: 'vendor', data: v, text: 'Talk to ' + v.name }; break; }
    }

    // Check dungeons
    if (!found) {
      for (let i = 0; i < DUNGEONS.length; i++) {
        const d = DUNGEONS[i];
        const dist = Math.hypot(d.x - player.x, d.y - player.y);
        if (dist < 1.8) { found = { type: 'dungeon', data: d, text: 'Enter ' + d.name }; break; }
      }
    }

    nearbyInteraction = found;
    const prompt = document.getElementById('interactPrompt');
    if (found) {
      prompt.classList.remove('hidden');
      document.getElementById('interactText').textContent = found.text;
    } else {
      prompt.classList.add('hidden');
    }
  }

  // ════════════════════════════════════════════════════════════
  //  UPDATE - MOBS
  // ════════════════════════════════════════════════════════════
  function updateMobs(dt) {
    mobs.forEach(mob => {
      if (mob.dead) {
        mob.deathTimer -= dt / 16;
        return;
      }

      // Tick status effects
      if (mob.burn > 0) {
        // Burn deals damage every ~600ms
        if (!mob.burnTick || mob.burnTick <= 0) {
          mob.burnTick = 600;
          const burnDmg = Math.max(1, Math.floor(player.atk * 0.3));
          mob.hp -= burnDmg;
          spawnDmgNumber(mob.x, mob.y, burnDmg, 'special');
          spawnParticles(mob.x, mob.y, '#f97316', 4);
          mob.burn--;
          if (mob.hp <= 0) { killMob(mob); return; }
        } else {
          mob.burnTick -= dt;
        }
      }
      if (mob.slow > 0) mob.slow -= dt;
      if (mob.stun > 0) mob.stun -= dt;

      const dx = player.x - mob.x;
      const dy = player.y - mob.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Stunned mobs don't move or attack
      if (mob.stun > 0) {
        if (mob.attackCd > 0) mob.attackCd -= dt;
        return;
      }

      if (dist < mob.aggroRange) {
        if (dist > 1.2) {
          let spd = 0.012 + ZONES[player.zone].level * 0.0005;
          if (mob.slow > 0) spd *= 0.4; // slowed mobs move 60% slower
          mob.x += (dx / dist) * spd;
          mob.y += (dy / dist) * spd;
        } else if (mob.attackCd <= 0) {
          mob.attackCd = 1500 + Math.random() * 400;
          if (player.invuln <= 0 && player.hp > 0) {
            const totalDef = player.def + (player.equipped.chest ? player.equipped.chest.def || 0 : 0);
            let dmg = Math.max(1, mob.atk - totalDef + Math.floor(Math.random() * 4));
            // Knight's Second Wind shield: 50% damage reduction
            if (player.shield > 0) {
              dmg = Math.max(1, Math.floor(dmg * 0.5));
            }
            player.hp -= dmg;
            player.invuln = 800;
            spawnDmgNumber(player.x, player.y, dmg, 'hit');
            spawnParticles(player.x, player.y, '#ef4444', 5);
            log(mob.name + ' hits you for ' + dmg, 'hit');
            if (player.hp <= 0) {
              player.hp = 0;
              log('💀 You have fallen...', 'hit');
              setTimeout(respawn, 2500);
            }
          }
        }
      }
      if (mob.attackCd > 0) mob.attackCd -= dt;
    });
    mobs = mobs.filter(m => !(m.dead && m.deathTimer <= 0));
  }

  function respawn() {
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    player.x = 25;
    player.y = 25;
    log('Revived in Sylvan Glade', 'heal');
  }

  // ════════════════════════════════════════════════════════════
  //  UPDATE - PROJECTILES / PARTICLES
  // ════════════════════════════════════════════════════════════
  function updateProjectiles() {
    projectiles = projectiles.filter(p => {
      // Homing — bend velocity toward target
      if (p.homing && p.target) {
        const t = mobs.find(m => m.id === p.target && !m.dead);
        if (t) {
          const dx = t.x - p.x, dy = t.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          const speed = Math.hypot(p.vx, p.vy);
          // Steer toward target
          const turnRate = 0.06;
          p.vx = p.vx * (1 - turnRate) + (dx / d) * speed * turnRate;
          p.vy = p.vy * (1 - turnRate) + (dy / d) * speed * turnRate;
          // Renormalize speed
          const cs = Math.hypot(p.vx, p.vy) || 1;
          p.vx = (p.vx / cs) * speed;
          p.vy = (p.vy / cs) * speed;
        }
      }
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) return false;

      // Trail particles for shadow bolt
      if (p.type === 'shadow' && p.life % 2 === 0) {
        particles.push({
          x: p.x, y: p.y,
          vx: 0, vy: 0,
          color: '#a855f7',
          life: 0.4, maxLife: 1, size: 3
        });
      }

      const hit = mobs.find(m => !m.dead && Math.hypot(m.x - p.x, m.y - p.y) < 1.0 && m.id === p.target);
      if (hit) {
        hit.hp -= p.damage;
        spawnDmgNumber(hit.x, hit.y, p.damage, 'special');
        const fxColor = p.type === 'shadow' ? '#a855f7' : '#c8a060';
        spawnParticles(hit.x, hit.y, fxColor, 8);
        if (hit.hp <= 0) killMob(hit);
        return false;
      }
      return true;
    });
  }

  // ─── Update summons (Pack Howl wolves) ───
  function updateSummons(dt) {
    summons = summons.filter(s => {
      s.life -= dt;
      if (s.life <= 0) {
        spawnParticles(s.x, s.y, '#67e8f9', 12);
        return false;
      }

      // Find target if none
      if (!s.target || mobs.find(m => m.id === s.target && !m.dead) == null) {
        let nearest = null, nd = 999;
        mobs.forEach(m => {
          if (m.dead) return;
          const d = Math.hypot(m.x - player.x, m.y - player.y);
          if (d < 8 && d < nd) { nd = d; nearest = m; }
        });
        s.target = nearest ? nearest.id : null;
      }

      const target = mobs.find(m => m.id === s.target && !m.dead);
      if (target) {
        const dx = target.x - s.x, dy = target.y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 1) {
          s.x += (dx / d) * 0.06;
          s.y += (dy / d) * 0.06;
        } else if (s.attackCd <= 0) {
          s.attackCd = 800;
          const dmg = Math.max(1, Math.floor(player.atk * 0.4));
          target.hp -= dmg;
          spawnDmgNumber(target.x, target.y, dmg, 'special');
          spawnParticles(target.x, target.y, '#67e8f9', 4);
          if (target.hp <= 0) killMob(target);
        }
      } else {
        // Follow player
        const dx = player.x - s.x, dy = player.y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 1.5) {
          s.x += (dx / d) * 0.04;
          s.y += (dy / d) * 0.04;
        }
      }

      if (s.attackCd > 0) s.attackCd -= dt;
      return true;
    });
  }

  // ─── Update void zones (Fairy R) ───
  function updateVoidZones(dt) {
    voidZones = voidZones.filter(vz => {
      vz.life -= dt;
      vz.tickTimer -= dt;
      if (vz.tickTimer <= 0) {
        vz.tickTimer = 500; // tick every 500ms
        mobsInRadius(vz.x, vz.y, vz.radius).forEach(m => {
          m.hp -= vz.damage;
          spawnDmgNumber(m.x, m.y, vz.damage, 'special');
          spawnParticles(m.x, m.y, '#a855f7', 3);
          if (m.hp <= 0) killMob(m);
        });
      }
      // Random ambient particles
      if (Math.random() < 0.4) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * vz.radius;
        particles.push({
          x: vz.x + Math.cos(ang) * r,
          y: vz.y + Math.sin(ang) * r,
          vx: 0, vy: -0.02,
          color: '#a855f7',
          life: 0.6, maxLife: 1, size: 3
        });
      }
      return vz.life > 0;
    });
  }

  // ─── Update AoE FX timers ───
  function updateAoeFx(dt) {
    aoeFx = aoeFx.filter(fx => { fx.life--; return fx.life > 0; });
  }

  function updateParticles(dt) {
    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt / 60;
      return p.life > 0;
    });
  }

  // ════════════════════════════════════════════════════════════
  //  COMBAT — Race-specific abilities
  // ════════════════════════════════════════════════════════════

  // Helper: damage a single mob with a calculated value
  function damageMob(m, dmg, type) {
    if (m.dead) return false;
    m.hp -= dmg;
    spawnDmgNumber(m.x, m.y, dmg, type || 'hit');
    if (m.hp <= 0) { killMob(m); return true; }
    return false;
  }

  // Helper: get all mobs in radius of point
  function mobsInRadius(cx, cy, r) {
    return mobs.filter(m => !m.dead && Math.hypot(m.x - cx, m.y - cy) < r);
  }

  // Helper: get mobs in a forward cone from player
  function mobsInCone(cx, cy, dirX, dirY, range, halfAngle) {
    const dirLen = Math.hypot(dirX, dirY) || 1;
    const ndx = dirX / dirLen, ndy = dirY / dirLen;
    return mobs.filter(m => {
      if (m.dead) return false;
      const dx = m.x - cx, dy = m.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > range || dist < 0.1) return false;
      const dot = (dx * ndx + dy * ndy) / dist;
      return dot > Math.cos(halfAngle);
    });
  }

  // Helper: try to spend MP and start cooldown
  function spendAbility(slot) {
    if (player.hp <= 0 || inModal) return false;
    const a = getAbility(slot);
    const cdField = slot + 'Cd'; // attackCd, qCd? — we map to existing fields
    const fieldMap = { attack: 'attackCd', q: 'healCd', e: 'arrowCd', r: 'blastCd' };
    const f = fieldMap[slot];
    if (player[f] > 0) return false;
    if (player.mp < a.mp) {
      log('Not enough MP! (' + a.mp + ' needed)', 'info');
      return false;
    }
    player[f] = a.cd;
    player.mp -= a.mp;
    return true;
  }

  // ─── BASIC ATTACK (Space) ───
  function doAttack() {
    const race = player.race || 'human';
    if (!spendAbility('attack')) return;
    const a = getAbility('attack');
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);

    // Race-specific basic attack flavor
    if (race === 'dragonite')      doClawStrike(totalAtk);
    else if (race === 'spirit')    doBite(totalAtk);
    else if (race === 'fairy')     doArcaneTouch(totalAtk);
    else                            doSwordStrike(totalAtk);
  }

  function doClawStrike(totalAtk) {
    // Wide melee swipe — slightly larger range, no special effect
    let hit = false;
    mobsInRadius(player.x, player.y, 2.0).forEach(m => {
      const crit = Math.random() < 0.2 || player.nextCrit;
      if (player.nextCrit) player.nextCrit = false;
      const dmg = Math.max(1, Math.floor(totalAtk * 1.1 * (crit ? 2 : 1) - m.def));
      damageMob(m, dmg, crit ? 'crit' : 'hit');
      spawnParticles(m.x, m.y, '#ef4444', 6);
      hit = true;
    });
    if (!hit) spawnDmgNumber(player.x, player.y, 'Miss', 'miss');
  }

  function doSwordStrike(totalAtk) {
    let hit = false;
    mobsInRadius(player.x, player.y, 1.8).forEach(m => {
      const crit = Math.random() < 0.2 || player.nextCrit;
      if (player.nextCrit) player.nextCrit = false;
      const dmg = Math.max(1, Math.floor(totalAtk * (crit ? 2 : 1) - m.def));
      damageMob(m, dmg, crit ? 'crit' : 'hit');
      spawnParticles(m.x, m.y, '#fca5a5', 6);
      hit = true;
    });
    if (!hit) spawnDmgNumber(player.x, player.y, 'Miss', 'miss');
  }

  function doBite(totalAtk) {
    // Wolf bite — slow effect on hit
    let hit = false;
    mobsInRadius(player.x, player.y, 1.6).forEach(m => {
      const crit = Math.random() < 0.25 || player.nextCrit;
      if (player.nextCrit) player.nextCrit = false;
      const dmg = Math.max(1, Math.floor(totalAtk * 0.95 * (crit ? 2 : 1) - m.def));
      damageMob(m, dmg, crit ? 'crit' : 'hit');
      m.slow = Math.max(m.slow, 1500);
      spawnParticles(m.x, m.y, '#67e8f9', 5);
      hit = true;
    });
    if (!hit) spawnDmgNumber(player.x, player.y, 'Miss', 'miss');
  }

  function doArcaneTouch(totalAtk) {
    // Magic zap — short range, knockback
    let hit = false;
    const dirX = player.facingX || 1, dirY = player.facingY || 0;
    mobsInCone(player.x, player.y, dirX, dirY, 1.8, Math.PI / 3).forEach(m => {
      const crit = Math.random() < 0.2 || player.nextCrit;
      if (player.nextCrit) player.nextCrit = false;
      const dmg = Math.max(1, Math.floor(totalAtk * 1.05 * (crit ? 2 : 1) - m.def));
      damageMob(m, dmg, crit ? 'crit' : 'hit');
      // Tiny knockback
      const dx = m.x - player.x, dy = m.y - player.y;
      const dl = Math.hypot(dx, dy) || 1;
      m.x += (dx / dl) * 0.3;
      m.y += (dy / dl) * 0.3;
      spawnParticles(m.x, m.y, '#a855f7', 6);
      hit = true;
    });
    if (!hit) spawnDmgNumber(player.x, player.y, 'Miss', 'miss');
  }

  // ─── Q ABILITY ───
  function doHeal() {
    const race = player.race || 'human';
    if (race === 'dragonite')   doTailSweep();
    else if (race === 'spirit')  doPhaseShift();
    else if (race === 'fairy')   doManaSurge();
    else                          doSecondWind();
  }

  function doSecondWind() {
    if (!spendAbility('q')) return;
    const amt = Math.floor(player.maxHp * 0.35 + 10);
    player.hp = Math.min(player.maxHp, player.hp + amt);
    player.shield = 3000; // 3 sec damage reduction
    spawnDmgNumber(player.x, player.y, '+' + amt, 'heal');
    spawnParticles(player.x, player.y, '#86efac', 12);
    aoeFx.push({ type: 'shield', x: player.x, y: player.y, life: 60, color: '#fbbf24', radius: 1.4 });
    log('🛡 Second Wind — healed ' + amt + ' + shield', 'heal');
  }

  function doTailSweep() {
    if (!spendAbility('q')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const radius = 2.5;
    let count = 0;
    mobsInRadius(player.x, player.y, radius).forEach(m => {
      const dmg = Math.max(1, Math.floor(totalAtk * 1.4 - m.def));
      damageMob(m, dmg, 'special');
      spawnParticles(m.x, m.y, '#ef4444', 8);
      // Knockback
      const dx = m.x - player.x, dy = m.y - player.y;
      const dl = Math.hypot(dx, dy) || 1;
      m.x += (dx / dl) * 0.8;
      m.y += (dy / dl) * 0.8;
      count++;
    });
    aoeFx.push({ type: 'ring', x: player.x, y: player.y, life: 25, color: '#dc2626', radius: radius });
    spawnParticles(player.x, player.y, '#ef4444', 18);
    log('💥 Tail Sweep hits ' + count + ' enemies', 'special');
  }

  function doPhaseShift() {
    if (!spendAbility('q')) return;
    // Dash forward, become invuln, next attack crits
    const dirX = player.facingX || player.lastMoveX || 1;
    const dirY = player.facingY || player.lastMoveY || 0;
    const dl = Math.hypot(dirX, dirY) || 1;
    const dashDist = 3.5;
    const nx = player.x + (dirX / dl) * dashDist;
    const ny = player.y + (dirY / dl) * dashDist;
    if (nx >= 0.5 && nx < MAP_SIZE - 0.5) player.x = nx;
    if (ny >= 0.5 && ny < MAP_SIZE - 0.5) player.y = ny;
    player.invuln = 800;
    player.nextCrit = true;
    aoeFx.push({ type: 'trail', x: player.x, y: player.y, life: 30, color: '#67e8f9', radius: 1.0 });
    spawnParticles(player.x, player.y, '#67e8f9', 24);
    log('💨 Phase Shift — next strike will crit', 'special');
  }

  function doManaSurge() {
    if (!spendAbility('q')) return;
    const hpAmt = Math.floor(player.maxHp * 0.2 + 5);
    player.hp = Math.min(player.maxHp, player.hp + hpAmt);
    player.mp = player.maxMp; // full MP refill
    spawnDmgNumber(player.x, player.y, '+' + hpAmt, 'heal');
    spawnParticles(player.x, player.y, '#a855f7', 18);
    aoeFx.push({ type: 'ring', x: player.x, y: player.y, life: 35, color: '#a855f7', radius: 1.6 });
    log('💫 Mana Surge — +' + hpAmt + ' HP, MP restored', 'special');
  }

  // ─── E ABILITY ───
  function doArrow() {
    const race = player.race || 'human';
    if (race === 'dragonite')   doFireBreath();
    else if (race === 'spirit')  doSpiritFang();
    else if (race === 'fairy')   doShadowBolt();
    else                          doWhirlwind();
  }

  function doFireBreath() {
    if (!spendAbility('e')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const dirX = player.facingX || 1, dirY = player.facingY || 0;
    const range = 4.0;
    let count = 0;
    mobsInCone(player.x, player.y, dirX, dirY, range, Math.PI / 4).forEach(m => {
      const dmg = Math.max(1, Math.floor(totalAtk * 1.2 - m.def));
      damageMob(m, dmg, 'special');
      m.burn = 5; // 5 burn ticks
      spawnParticles(m.x, m.y, '#f97316', 8);
      count++;
    });
    aoeFx.push({ type: 'cone', x: player.x, y: player.y, dx: dirX, dy: dirY, range: range, life: 25, color: '#f97316' });
    log('🔥 Fire Breath burns ' + count + ' enemies', 'special');
  }

  function doWhirlwind() {
    if (!spendAbility('e')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const radius = 2.2;
    let count = 0;
    mobsInRadius(player.x, player.y, radius).forEach(m => {
      const dmg = Math.max(1, Math.floor(totalAtk * 1.3 - m.def));
      damageMob(m, dmg, 'special');
      m.slow = Math.max(m.slow, 1200);
      spawnParticles(m.x, m.y, '#fbbf24', 8);
      count++;
    });
    aoeFx.push({ type: 'whirl', x: player.x, y: player.y, life: 30, color: '#fbbf24', radius: radius });
    log('🌪 Whirlwind hits ' + count + ' enemies', 'special');
  }

  function doSpiritFang() {
    if (!spendAbility('e')) return;
    // Find nearest mob and leap to them, dealing damage
    let nearest = null, nd = 999;
    mobs.forEach(m => {
      if (m.dead) return;
      const d = Math.hypot(m.x - player.x, m.y - player.y);
      if (d < nd) { nd = d; nearest = m; }
    });
    if (!nearest || nd > 8) {
      log('No target in range', 'info');
      // refund MP and CD since spendAbility already deducted
      player.mp += getAbility('e').mp;
      player.arrowCd = 0;
      return;
    }
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    // Teleport just next to target
    const dx = player.x - nearest.x;
    const dy = player.y - nearest.y;
    const dl = Math.hypot(dx, dy) || 1;
    player.x = nearest.x + (dx / dl) * 0.8;
    player.y = nearest.y + (dy / dl) * 0.8;
    player.invuln = 300;
    const dmg = Math.max(1, Math.floor(totalAtk * 1.8 - nearest.def));
    damageMob(nearest, dmg, 'crit');
    spawnParticles(nearest.x, nearest.y, '#67e8f9', 16);
    aoeFx.push({ type: 'trail', x: player.x, y: player.y, life: 25, color: '#67e8f9', radius: 1.2 });
    log('🌀 Spirit Fang — pounced on ' + nearest.name, 'special');
  }

  function doShadowBolt() {
    if (!spendAbility('e')) return;
    let nearest = null, nd = 999;
    mobs.forEach(m => {
      if (m.dead) return;
      const d = Math.hypot(m.x - player.x, m.y - player.y);
      if (d < nd) { nd = d; nearest = m; }
    });
    if (!nearest || nd > 12) {
      log('No target in range', 'info');
      player.mp += getAbility('e').mp;
      player.arrowCd = 0;
      return;
    }
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const ang = Math.atan2(nearest.y - player.y, nearest.x - player.x);
    projectiles.push({
      x: player.x, y: player.y,
      vx: Math.cos(ang) * 0.16, vy: Math.sin(ang) * 0.16,
      target: nearest.id,
      damage: Math.floor(totalAtk * 2.2),
      life: 100,
      type: 'shadow',
      homing: true
    });
    log('🌑 Shadow Bolt seeks ' + nearest.name, 'special');
  }

  // ─── R ABILITY ───
  function doBlast() {
    const race = player.race || 'human';
    if (race === 'dragonite')   doDrakeRoar();
    else if (race === 'spirit')  doPackHowl();
    else if (race === 'fairy')   doVoidStorm();
    else                          doHeroicCharge();
  }

  function doDrakeRoar() {
    if (!spendAbility('r')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const radius = 4.0;
    let count = 0;
    mobsInRadius(player.x, player.y, radius).forEach(m => {
      const dmg = Math.max(1, Math.floor(totalAtk * 2.2 - m.def));
      damageMob(m, dmg, 'crit');
      m.stun = 2000; // 2 sec stun
      spawnParticles(m.x, m.y, '#dc2626', 10);
      count++;
    });
    aoeFx.push({ type: 'shockwave', x: player.x, y: player.y, life: 40, color: '#dc2626', radius: radius });
    spawnParticles(player.x, player.y, '#fbbf24', 30);
    log("🐉 Drake's Roar stuns " + count + " enemies", 'special');
  }

  function doPackHowl() {
    if (!spendAbility('r')) return;
    // Summon 2 spectral wolves
    for (let i = 0; i < 2; i++) {
      const ang = (i / 2) * Math.PI * 2;
      summons.push({
        x: player.x + Math.cos(ang) * 1.2,
        y: player.y + Math.sin(ang) * 1.2,
        target: null,
        attackCd: 0,
        life: 8000, // 8 second duration
        bobOffset: Math.random() * Math.PI * 2
      });
    }
    aoeFx.push({ type: 'ring', x: player.x, y: player.y, life: 35, color: '#67e8f9', radius: 2.0 });
    spawnParticles(player.x, player.y, '#67e8f9', 28);
    log('🐺 Pack Howl — 2 spectral wolves answer your call', 'special');
  }

  function doHeroicCharge() {
    if (!spendAbility('r')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const dirX = player.facingX || player.lastMoveX || 1;
    const dirY = player.facingY || player.lastMoveY || 0;
    const dl = Math.hypot(dirX, dirY) || 1;
    const ndx = dirX / dl, ndy = dirY / dl;
    const chargeDist = 5.0;

    // Damage everything along the line
    let count = 0;
    mobs.forEach(m => {
      if (m.dead) return;
      const dx = m.x - player.x, dy = m.y - player.y;
      const along = dx * ndx + dy * ndy;
      const perp = Math.abs(dx * (-ndy) + dy * ndx);
      if (along > 0 && along < chargeDist && perp < 1.4) {
        const dmg = Math.max(1, Math.floor(totalAtk * 2 - m.def));
        damageMob(m, dmg, 'special');
        // Push them along charge dir
        m.x += ndx * 1.0;
        m.y += ndy * 1.0;
        spawnParticles(m.x, m.y, '#fbbf24', 8);
        count++;
      }
    });

    // Move player
    const startX = player.x, startY = player.y;
    const nx = player.x + ndx * chargeDist;
    const ny = player.y + ndy * chargeDist;
    if (nx >= 0.5 && nx < MAP_SIZE - 0.5) player.x = nx;
    if (ny >= 0.5 && ny < MAP_SIZE - 0.5) player.y = ny;
    player.invuln = 500;

    aoeFx.push({ type: 'charge', x: startX, y: startY, ex: player.x, ey: player.y, life: 25, color: '#fbbf24' });
    log('⚡ Heroic Charge plows ' + count + ' enemies', 'special');
  }

  function doVoidStorm() {
    if (!spendAbility('r')) return;
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    // Place a void zone in front of player
    const dirX = player.facingX || 1, dirY = player.facingY || 0;
    const dl = Math.hypot(dirX, dirY) || 1;
    voidZones.push({
      x: player.x + (dirX / dl) * 2.5,
      y: player.y + (dirY / dl) * 2.5,
      radius: 2.8,
      life: 5000,
      damage: Math.floor(totalAtk * 0.4),
      tickTimer: 0
    });
    spawnParticles(player.x, player.y, '#a855f7', 24);
    log('🌌 Void Storm summoned!', 'special');
  }

  function killMob(mob) {
    mob.dead = true;
    mob.deathTimer = 60;
    player.xp += mob.xp;
    player.gold += mob.gold;
    log(mob.name + ' defeated! +' + mob.xp + ' XP, +' + mob.gold + '🪙', 'loot');
    spawnParticles(mob.x, mob.y, mob.color, 18);
    if (Math.random() < 0.55) {
      pendingLoot = generateLoot(mob);
      showLoot(pendingLoot);
    }
    checkLevelUp();
  }

  function generateLoot(mob) {
    const level = ZONES[player.zone].level;
    const r = Math.random();

    // BOSS DROPS: always legendary, prioritize boss-only items
    if (mob.boss) {
      const bossItems = ITEM_POOL.filter(i => i.bossDrop);
      if (bossItems.length > 0 && Math.random() < 0.7) {
        return Object.assign({}, bossItems[Math.floor(Math.random() * bossItems.length)]);
      }
      // Otherwise pick legendary (non-crafted, non-material)
      const lp = ITEM_POOL.filter(i => i.quality === 'legendary' && !i.material && !i.crafted);
      if (lp.length > 0) return Object.assign({}, lp[Math.floor(Math.random() * lp.length)]);
    }

    // CRAFTING MATERIALS drop based on zone
    if (Math.random() < 0.45) {
      const zoneIdx = player.zone;
      const matsByZone = {
        0: ['Elven Wood', 'Glade Mushroom'],
        1: ['Mystic Crystal', 'Glade Mushroom'],
        2: ['Mystic Crystal', 'Wraith Essence'],
        3: ['Dragon Scale', 'Wraith Essence'],
        4: ['Void Shard', 'Wraith Essence'],
        5: ['Void Shard', 'Star Fragment']
      };
      const pool = matsByZone[zoneIdx] || ['Elven Wood'];
      const matName = pool[Math.floor(Math.random() * pool.length)];
      const mat = ITEM_POOL.find(i => i.name === matName);
      if (mat) return Object.assign({}, mat);
    }

    // Quality roll for regular gear (excludes materials/crafted/boss-drops)
    let quality;
    if (level >= 12 && r < 0.1) quality = 'legendary';
    else if (level >= 7 && r < 0.2) quality = 'epic';
    else if (level >= 3 && r < 0.35) quality = 'rare';
    else if (r < 0.6) quality = 'uncommon';
    else quality = 'common';

    const pool = ITEM_POOL.filter(i =>
      i.quality === quality && !i.material && !i.crafted && !i.bossDrop
    );
    if (pool.length === 0) return Object.assign({}, ITEM_POOL[0]);
    return Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);
  }

  function checkLevelUp() {
    while (player.xp >= player.xpNext) {
      player.xp -= player.xpNext;
      player.xpNext = Math.floor(player.xpNext * 1.5);
      player.level++;
      player.maxHp += 20;
      player.hp = player.maxHp;
      player.maxMp += 10;
      player.mp = player.maxMp;
      player.atk += 3;
      player.def += 2;
      log('⭐ LEVEL UP! You are now Lv ' + player.level, 'level');
      spawnParticles(player.x, player.y, '#fbbf24', 30);
    }
  }

  // ════════════════════════════════════════════════════════════
  //  PARTICLES / DAMAGE NUMBERS
  // ════════════════════════════════════════════════════════════
  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.02 + Math.random() * 0.06;
      particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: color,
        life: 0.8 + Math.random() * 0.6,
        maxLife: 1,
        size: 2 + Math.random() * 4
      });
    }
  }

  function spawnDmgNumber(tx, ty, val, type) {
    const s = isoToScreen(tx, ty);
    // Apply camera offset
    const cx = canvas.width / 2 - isoToScreen(player.x, player.y).x;
    const cy = canvas.height / 2 - isoToScreen(player.x, player.y).y + 60;
    const el = document.createElement('div');
    el.className = 'dmg-num dmg-' + (type || 'hit');
    el.textContent = val;
    el.style.left = (s.x + cx + (Math.random() - 0.5) * 30) + 'px';
    el.style.top = (s.y + cy - 20) + 'px';
    document.getElementById('dmgNumbers').appendChild(el);
    setTimeout(function() { el.remove(); }, 1300);
  }

  // ════════════════════════════════════════════════════════════
  //  INTERACT (F key)
  // ════════════════════════════════════════════════════════════
  function doInteract() {
    if (!nearbyInteraction) return;
    if (nearbyInteraction.type === 'vendor') {
      const v = nearbyInteraction.data;
      if (v.isCrafter) openCrafter(v);
      else openShop(v);
    }
    else if (nearbyInteraction.type === 'dungeon') enterDungeon(nearbyInteraction.data);
  }

  // ── Crafting ──
  function openCrafter(vendor) {
    inModal = true;
    document.getElementById('craftGreeting').textContent = vendor.greeting;
    renderCraftList();
    document.getElementById('craftPanel').classList.remove('hidden');
  }

  function closeCrafter() {
    inModal = false;
    document.getElementById('craftPanel').classList.add('hidden');
  }

  // Count materials in inventory by name
  function countMaterial(name) {
    return player.inventory.filter(i => i.name === name).length;
  }

  function renderCraftList() {
    const listEl = document.getElementById('craftList');
    listEl.innerHTML = '';

    RECIPES.forEach(recipe => {
      const result = ITEM_POOL.find(i => i.name === recipe.result);
      if (!result) return;

      // Check if craftable (have all needed materials)
      let canCraft = true;
      const needsHtml = recipe.needs.map(([matName, count]) => {
        const have = countMaterial(matName);
        const mat = ITEM_POOL.find(i => i.name === matName);
        const ok = have >= count;
        if (!ok) canCraft = false;
        return '<span class="craft-need ' + (ok ? 'have' : 'short') + '">' +
               (mat ? mat.icon : '?') + ' ' + matName + ' ' + have + '/' + count +
               '</span>';
      }).join('');

      let stats = '';
      if (result.atk) stats += '+' + result.atk + ' Atk ';
      if (result.def) stats += '+' + result.def + ' Def ';

      const div = document.createElement('div');
      div.className = 'craft-recipe ' + (canCraft ? 'craftable' : 'locked');
      div.innerHTML =
        '<div class="craft-row">' +
          '<div class="craft-result" style="color:' + QUALITY_COLORS[result.quality] + '">' +
            '<span class="craft-result-icon">' + result.icon + '</span>' + result.name +
          '</div>' +
          '<div class="craft-result-stats">[' + result.quality + '] ' + stats + '</div>' +
        '</div>' +
        '<div class="craft-needs">' + needsHtml + '</div>' +
        '<button class="craft-btn"' + (canCraft ? '' : ' disabled') + '>' +
          (canCraft ? 'Forge ' + result.name : 'Insufficient materials') +
        '</button>';

      const btn = div.querySelector('.craft-btn');
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (canCraft) craftItem(recipe, result);
      });

      listEl.appendChild(div);
    });
  }

  function craftItem(recipe, result) {
    if (player.inventory.length >= 16) {
      log('Inventory full! Cannot craft.', 'info');
      return;
    }
    // Consume materials
    recipe.needs.forEach(([matName, count]) => {
      let removed = 0;
      while (removed < count) {
        const idx = player.inventory.findIndex(i => i.name === matName);
        if (idx === -1) break;
        player.inventory.splice(idx, 1);
        removed++;
      }
    });
    // Add the crafted item
    player.inventory.push(Object.assign({}, result));
    log('⚒️ Forged: ' + result.name + '!', 'level');
    spawnParticles(player.x, player.y, '#fbbf24', 20);
    renderCraftList();
    renderInventory();
    updateHUD();
  }

  function openShop(vendor) {
    currentVendor = vendor;
    inModal = true;
    const panel = document.getElementById('shopPanel');
    document.getElementById('shopTitle').textContent = vendor.emoji + ' ' + vendor.name;
    document.getElementById('shopGreeting').textContent = vendor.greeting;
    document.getElementById('shopGold').textContent = '🪙 ' + player.gold;

    const itemsEl = document.getElementById('shopItems');
    itemsEl.innerHTML = '';
    vendor.stock.forEach(itemName => {
      const item = ITEM_POOL.find(i => i.name === itemName);
      if (!item) return;
      const div = document.createElement('div');
      div.className = 'shop-item';
      if (player.gold < item.price) div.classList.add('cant-afford');

      let statsStr = '';
      if (item.atk) statsStr += '+' + item.atk + ' Atk ';
      if (item.def) statsStr += '+' + item.def + ' Def ';
      if (item.hp)  statsStr += '+' + item.hp + ' HP ';
      if (item.mp)  statsStr += '+' + item.mp + ' MP ';

      div.innerHTML =
        '<div class="shop-item-icon">' + item.icon + '</div>' +
        '<div class="shop-item-info">' +
          '<div class="shop-item-name" style="color:' + QUALITY_COLORS[item.quality] + '">' + item.name + '</div>' +
          '<div class="shop-item-stats">' + statsStr + '</div>' +
        '</div>' +
        '<div class="shop-item-price">🪙 ' + item.price + '</div>';

      div.addEventListener('click', function() { buyItem(item); });
      itemsEl.appendChild(div);
    });

    panel.classList.remove('hidden');
  }

  function buyItem(item) {
    if (player.gold < item.price) {
      log('Not enough gold!', 'info');
      return;
    }
    if (player.inventory.length >= 16) {
      log('Inventory full!', 'info');
      return;
    }
    player.gold -= item.price;
    player.inventory.push(Object.assign({}, item));
    log('Bought ' + item.name, 'gold');
    openShop(currentVendor); // refresh
    renderInventory();
    updateHUD();
  }

  function closeShop() {
    currentVendor = null;
    inModal = false;
    document.getElementById('shopPanel').classList.add('hidden');
  }

  function enterDungeon(d) {
    if (player.level < d.minLevel) {
      log('You are too weak! Return at Lv ' + d.minLevel, 'info');
      return;
    }
    log('⚔ Entering ' + d.name + '!', 'zone');
    const el = document.getElementById('zoneTransition');
    document.getElementById('zoneBigName').textContent = d.name;
    el.classList.remove('hidden');
    setTimeout(function() { el.classList.add('hidden'); }, 2400);

    // Spawn 3 boss-tier mobs around player
    for (let i = 0; i < 3; i++) {
      spawnMob(player.x + (Math.random() - 0.5) * 5, player.y + (Math.random() - 0.5) * 5, d.bossKey);
    }
  }

  // ════════════════════════════════════════════════════════════
  //  HUD
  // ════════════════════════════════════════════════════════════
  function updateHUD() {
    document.getElementById('barHP').style.width = Math.max(0, player.hp / player.maxHp * 100) + '%';
    document.getElementById('barMP').style.width = Math.max(0, player.mp / player.maxMp * 100) + '%';
    document.getElementById('barXP').style.width = Math.max(0, player.xp / player.xpNext * 100) + '%';
    document.getElementById('valHP').textContent = Math.max(0, player.hp) + '/' + player.maxHp;
    document.getElementById('valMP').textContent = player.mp + '/' + player.maxMp;
    document.getElementById('valXP').textContent = player.xp + '/' + player.xpNext;
    document.getElementById('goldDisplay').textContent = '🪙 ' + player.gold;
    document.getElementById('charLevel').textContent = 'Lv ' + player.level;
  }

  function updateCooldowns() {
    const aAtk = getAbility('attack');
    const aQ   = getAbility('q');
    const aE   = getAbility('e');
    const aR   = getAbility('r');
    document.getElementById('cdAttack').style.height = (player.attackCd / aAtk.cd * 100) + '%';
    document.getElementById('cdHeal').style.height   = (player.healCd   / aQ.cd   * 100) + '%';
    document.getElementById('cdArrow').style.height  = (player.arrowCd  / aE.cd   * 100) + '%';
    document.getElementById('cdBlast').style.height  = (player.blastCd  / aR.cd   * 100) + '%';
  }

  // Update the spell bar to show the chosen race's abilities
  function updateAbilityBar() {
    const slots = ['attack', 'q', 'e', 'r'];
    const cdIds = ['cdAttack', 'cdHeal', 'cdArrow', 'cdBlast'];
    slots.forEach((slot, i) => {
      const a = getAbility(slot);
      const cdEl = document.getElementById(cdIds[i]);
      if (!cdEl) return;
      const abilityDiv = cdEl.parentElement;
      if (!abilityDiv) return;
      const iconEl = abilityDiv.querySelector('.ability-icon');
      const keyEl = abilityDiv.querySelector('.ability-key');
      if (iconEl) iconEl.textContent = a.icon;
      const keyLabel = ['SPC', 'Q', 'E', 'R'][i];
      if (keyEl) keyEl.textContent = keyLabel;
      // Tooltip with name + MP cost
      const mpStr = a.mp > 0 ? ' (' + a.mp + ' MP)' : '';
      abilityDiv.title = a.name + mpStr;
    });
  }

  function renderInventory() {
    const grid = document.getElementById('invGrid');
    grid.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      const item = player.inventory[i];
      if (item) {
        slot.classList.add('filled');
        slot.textContent = item.icon;
        const q = document.createElement('span');
        q.className = 'item-q q-' + item.quality;
        q.textContent = item.quality[0].toUpperCase();
        slot.appendChild(q);
        slot.title = item.name + ' [' + item.quality + ']';
        slot.addEventListener('click', (function(idx) {
          return function() { useItem(idx); };
        })(i));
      }
      grid.appendChild(slot);
    }
  }

  function useItem(idx) {
    const item = player.inventory[idx];
    if (!item) return;
    if (item.consumable) {
      if (item.hp) { player.hp = Math.min(player.maxHp, player.hp + item.hp); spawnDmgNumber(player.x, player.y, '+' + item.hp, 'heal'); }
      if (item.mp) player.mp = Math.min(player.maxMp, player.mp + item.mp);
      log('Used ' + item.name, 'heal');
      player.inventory.splice(idx, 1);
    } else {
      // Equip
      const old = player.equipped[item.slot];
      player.equipped[item.slot] = item;
      player.inventory.splice(idx, 1);
      if (old) player.inventory.push(old);
      log('Equipped ' + item.name, 'loot');
    }
    renderInventory();
    updateHUD();
  }

  // ════════════════════════════════════════════════════════════
  //  LOOT POPUP
  // ════════════════════════════════════════════════════════════
  function showLoot(item) {
    inModal = true;
    document.getElementById('lootIcon').textContent = item.icon;
    document.getElementById('lootName').textContent = item.name;
    document.getElementById('lootName').style.color = QUALITY_COLORS[item.quality];
    let stats = '[' + item.quality.toUpperCase() + ']';
    if (item.atk) stats += '\n+' + item.atk + ' Attack';
    if (item.def) stats += '\n+' + item.def + ' Defense';
    if (item.hp)  stats += '\n+' + item.hp + ' HP';
    if (item.mp)  stats += '\n+' + item.mp + ' MP';
    document.getElementById('lootStats').textContent = stats;
    document.getElementById('lootPopup').classList.remove('hidden');
  }

  function collectLoot() {
    if (!pendingLoot) return;
    if (player.inventory.length < 16) {
      player.inventory.push(pendingLoot);
      log('Picked up ' + pendingLoot.name, 'loot');
    } else {
      log('Inventory full!', 'info');
    }
    pendingLoot = null;
    inModal = false;
    document.getElementById('lootPopup').classList.add('hidden');
    renderInventory();
  }

  function skipLoot() {
    pendingLoot = null;
    inModal = false;
    document.getElementById('lootPopup').classList.add('hidden');
  }

  // ════════════════════════════════════════════════════════════
  //  MINIMAP
  // ════════════════════════════════════════════════════════════
  function drawMinimap() {
    const s = mmCanvas.width / MAP_SIZE;
    mmCtx.clearRect(0, 0, mmCanvas.width, mmCanvas.height);
    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        const z = zoneMap[y] && zoneMap[y][x];
        mmCtx.fillStyle = ZONES[z || 0].g2;
        mmCtx.fillRect(x * s, y * s, s + 0.5, s + 0.5);
      }
    }
    // Vendors
    VENDORS.forEach(v => {
      mmCtx.fillStyle = '#d4a017';
      mmCtx.beginPath();
      mmCtx.arc(v.x * s, v.y * s, 2.5, 0, Math.PI * 2);
      mmCtx.fill();
    });
    // Dungeons
    DUNGEONS.forEach(d => {
      mmCtx.fillStyle = '#e879f9';
      mmCtx.fillRect(d.x * s - 2, d.y * s - 2, 4, 4);
    });
    // Mobs
    mobs.forEach(m => {
      if (m.dead) return;
      mmCtx.fillStyle = m.boss ? '#ff0000' : '#ef4444';
      mmCtx.beginPath();
      mmCtx.arc(m.x * s, m.y * s, m.boss ? 3 : 1.2, 0, Math.PI * 2);
      mmCtx.fill();
    });
    // Player
    mmCtx.fillStyle = '#00ff88';
    mmCtx.beginPath();
    mmCtx.arc(player.x * s, player.y * s, 3, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.strokeStyle = '#fff';
    mmCtx.lineWidth = 1;
    mmCtx.stroke();
  }

  // ════════════════════════════════════════════════════════════
  //  PORTRAIT
  // ════════════════════════════════════════════════════════════
  function drawPortrait() {
    if (!portraitCanvas) return;
    const pctx = portraitCanvas.getContext('2d');
    pctx.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);
    // Background
    const grad = pctx.createLinearGradient(0, 0, 0, portraitCanvas.height);
    grad.addColorStop(0, '#1a3d5c');
    grad.addColorStop(1, '#0d1a30');
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, portraitCanvas.width, portraitCanvas.height);

    // Scaled-up elf head
    pctx.save();
    pctx.translate(28, 48);
    pctx.scale(1.8, 1.8);
    // Hair
    pctx.fillStyle = '#e0eef8';
    pctx.beginPath();
    pctx.arc(0, -4, 10, Math.PI, 0);
    pctx.fill();
    pctx.fillRect(-10, -4, 20, 8);
    // Face
    pctx.fillStyle = '#f0c8a0';
    pctx.beginPath();
    pctx.ellipse(0, 0, 8, 9, 0, 0, Math.PI * 2);
    pctx.fill();
    // Ears
    pctx.fillStyle = '#e8b888';
    pctx.beginPath(); pctx.moveTo(7, -2); pctx.lineTo(11, -4); pctx.lineTo(8, 2); pctx.closePath(); pctx.fill();
    pctx.beginPath(); pctx.moveTo(-7, -2); pctx.lineTo(-11, -4); pctx.lineTo(-8, 2); pctx.closePath(); pctx.fill();
    // Eyes
    pctx.fillStyle = '#7c3aed';
    pctx.fillRect(-3, -2, 2, 2);
    pctx.fillRect(1, -2, 2, 2);
    pctx.fillStyle = '#fff';
    pctx.fillRect(-3, -2, 1, 1);
    pctx.fillRect(1, -2, 1, 1);
    // Lips
    pctx.fillStyle = '#c86060';
    pctx.fillRect(-2, 3, 4, 1);
    pctx.restore();
  }

  // ════════════════════════════════════════════════════════════
  //  INPUT HANDLERS
  // ════════════════════════════════════════════════════════════
  window.addEventListener('keydown', function(e) {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (!gameStarted) return;

    if (e.key === ' ') { e.preventDefault(); doAttack(); }
    else if (k === 'q') doHeal();
    else if (k === 'e') doArrow();
    else if (k === 'r') doBlast();
    else if (k === 'f') doInteract();
    else if (k === 'escape') {
      closeShop();
      closeCrafter();
      const sp = document.getElementById('statsPanel');
      if (sp) sp.classList.add('hidden');
      if (pendingLoot) skipLoot();
    }
    else if (e.key === 'Tab') {
      e.preventDefault();
      toggleStats();
    }
  });
  window.addEventListener('keyup', function(e) {
    keys[e.key.toLowerCase()] = false;
  });

  function toggleStats() {
    const sp = document.getElementById('statsPanel');
    if (sp.classList.contains('hidden')) {
      updateStatsPanel();
      sp.classList.remove('hidden');
    } else {
      sp.classList.add('hidden');
    }
  }

  function updateStatsPanel() {
    const totalAtk = player.atk + (player.equipped.weapon ? player.equipped.weapon.atk || 0 : 0);
    const totalDef = player.def +
      (player.equipped.chest ? player.equipped.chest.def || 0 : 0) +
      (player.equipped.helm ? player.equipped.helm.def || 0 : 0) +
      (player.equipped.ring ? player.equipped.ring.def || 0 : 0);

    document.getElementById('spStats').innerHTML =
      '<div>Level: <b>' + player.level + '</b></div>' +
      '<div>Attack: <b>' + totalAtk + '</b></div>' +
      '<div>Defense: <b>' + totalDef + '</b></div>' +
      '<div>Gold: <b>🪙 ' + player.gold + '</b></div>';

    const slots = ['weapon', 'chest', 'helm', 'ring', 'amulet'];
    document.getElementById('spEquip').innerHTML = slots.map(function(s) {
      const item = player.equipped[s];
      const color = item ? QUALITY_COLORS[item.quality] : '#444';
      const name = item ? item.name : '—';
      return '<div>' + s.charAt(0).toUpperCase() + s.slice(1) + ': <b style="color:' + color + '">' + name + '</b></div>';
    }).join('');
  }

  // ════════════════════════════════════════════════════════════
  //  GAME LOOP
  // ════════════════════════════════════════════════════════════
  function gameLoop(t) {
    try {
      const dt = Math.min(t - lastTime, 50);
      lastTime = t;
      animTick++;

      applyCamera();
      updatePlayer(dt);
      updateMobs(dt);
      updateProjectiles();
      updateSummons(dt);
      updateVoidZones(dt);
      updateAoeFx(dt);
      updateParticles(dt);
      renderWorld();

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      updateCooldowns();
      drawMinimap();
      if (animTick % 4 === 0) updateHUD();

      requestAnimationFrame(gameLoop);
    } catch (err) {
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;top:10px;left:10px;right:10px;background:#400;color:#fff;padding:15px;font-family:monospace;font-size:13px;z-index:99999;border:2px solid #f00;white-space:pre-wrap';
      box.textContent = 'GAME LOOP ERROR: ' + err.message + '\n' + (err.stack || '');
      document.body.appendChild(box);
      console.error(err);
    }
  }

  // ════════════════════════════════════════════════════════════
  //  RACES
  // ════════════════════════════════════════════════════════════
  const RACES = {
    dragonite: { name: 'Dragonite',     hpBonus: 30,  mpBonus: -20, atkBonus: 5, defBonus: 3,  cdMult: 1.0 },
    spirit:    { name: 'Spirit Walker', hpBonus: 0,   mpBonus: 10,  atkBonus: 2, defBonus: -2, cdMult: 1.0 },
    human:     { name: 'Humanoid',      hpBonus: 10,  mpBonus: 5,   atkBonus: 2, defBonus: 2,  cdMult: 0.8 },
    fairy:     { name: 'Elven Fairy',   hpBonus: -30, mpBonus: 50,  atkBonus: 8, defBonus: -3, cdMult: 1.0 }
  };
  let chosenRace = 'human';

  function showCharSelect() {
    document.getElementById('titleScreen').style.display = 'none';
    document.getElementById('charSelectScreen').classList.remove('hidden');
    drawAllCharacterPortraits();
  }

  function backToTitle() {
    document.getElementById('charSelectScreen').classList.add('hidden');
    document.getElementById('titleScreen').style.display = 'flex';
  }

  function chooseRace(race) {
    chosenRace = race;
    document.getElementById('charSelectScreen').classList.add('hidden');
    applyRaceStats();
    startGame();
  }

  function applyRaceStats() {
    const r = RACES[chosenRace];
    if (!r) return;
    player.maxHp += r.hpBonus;
    player.hp = player.maxHp;
    player.maxMp += r.mpBonus;
    player.mp = player.maxMp;
    player.atk += r.atkBonus;
    player.def += r.defBonus;
    player.race = chosenRace;
    if (r.cdMult !== 1.0) {
      COOLDOWNS.attack = Math.floor(COOLDOWNS.attack * r.cdMult);
      COOLDOWNS.heal   = Math.floor(COOLDOWNS.heal   * r.cdMult);
      COOLDOWNS.arrow  = Math.floor(COOLDOWNS.arrow  * r.cdMult);
      COOLDOWNS.blast  = Math.floor(COOLDOWNS.blast  * r.cdMult);
    }
    log('You chose: ' + r.name, 'level');
  }

  // Portrait drawing
  function drawAllCharacterPortraits() {
    document.querySelectorAll('.cs-portrait').forEach(c => {
      drawRacePortrait(c, c.getAttribute('data-race'));
    });
  }

  function drawRacePortrait(c, race) {
    const cx = c.getContext('2d');
    cx.clearRect(0, 0, c.width, c.height);
    cx.imageSmoothingEnabled = false;

    const grad = cx.createRadialGradient(60, 70, 5, 60, 70, 80);
    if (race === 'dragonite')  grad.addColorStop(0, 'rgba(239,68,68,0.4)');
    else if (race === 'spirit') grad.addColorStop(0, 'rgba(103,232,249,0.4)');
    else if (race === 'human')  grad.addColorStop(0, 'rgba(240,200,74,0.3)');
    else                          grad.addColorStop(0, 'rgba(168,85,247,0.4)');
    grad.addColorStop(1, 'transparent');
    cx.fillStyle = grad;
    cx.fillRect(0, 0, c.width, c.height);

    cx.save();
    cx.translate(60, 75);
    if (race === 'dragonite') drawDragonitePortrait(cx);
    else if (race === 'spirit') drawSpiritPortrait(cx);
    else if (race === 'human') drawHumanPortrait(cx);
    else if (race === 'fairy') drawFairyPortrait(cx);
    cx.restore();
  }

  function drawDragonitePortrait(cx) {
    cx.fillStyle = '#5a1010';
    cx.beginPath(); cx.moveTo(-30,-25); cx.lineTo(-50,-10); cx.lineTo(-45,15); cx.lineTo(-25,5); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(30,-25); cx.lineTo(50,-10); cx.lineTo(45,15); cx.lineTo(25,5); cx.closePath(); cx.fill();
    cx.fillStyle = '#7a2020';
    cx.beginPath(); cx.moveTo(-25,-20); cx.lineTo(-40,-8); cx.lineTo(-38,8); cx.lineTo(-22,0); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(25,-20); cx.lineTo(40,-8); cx.lineTo(38,8); cx.lineTo(22,0); cx.closePath(); cx.fill();
    cx.fillStyle = '#8b2020'; cx.fillRect(-14,10,28,35);
    cx.fillStyle = '#5a1010'; cx.fillRect(0,10,14,35);
    cx.fillStyle = '#c84040'; cx.fillRect(-8,16,16,22);
    cx.fillStyle = '#a82828';
    cx.beginPath(); cx.ellipse(0,-5,18,22,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#7a1818';
    cx.beginPath(); cx.ellipse(6,-5,12,20,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#c84040';
    cx.beginPath(); cx.ellipse(0,4,10,7,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#000'; cx.fillRect(-4,4,2,2); cx.fillRect(2,4,2,2);
    cx.fillStyle = '#3a1a0a';
    cx.beginPath(); cx.moveTo(-10,-22); cx.lineTo(-16,-38); cx.lineTo(-6,-28); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(10,-22); cx.lineTo(16,-38); cx.lineTo(6,-28); cx.closePath(); cx.fill();
    cx.fillStyle = '#5a3010';
    cx.beginPath(); cx.moveTo(-10,-22); cx.lineTo(-13,-32); cx.lineTo(-7,-25); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(10,-22); cx.lineTo(13,-32); cx.lineTo(7,-25); cx.closePath(); cx.fill();
    cx.fillStyle = '#fbbf24'; cx.fillRect(-8,-10,4,3); cx.fillRect(4,-10,4,3);
    cx.fillStyle = '#fff'; cx.fillRect(-7,-10,1,1); cx.fillRect(5,-10,1,1);
    cx.fillStyle = '#fff';
    cx.beginPath(); cx.moveTo(-3,8); cx.lineTo(-2,12); cx.lineTo(-1,8); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(2,8); cx.lineTo(3,12); cx.lineTo(4,8); cx.closePath(); cx.fill();
    cx.fillStyle = '#d4a017'; cx.fillRect(-2,18,4,4); cx.fillRect(-2,26,4,4);
  }

  function drawSpiritPortrait(cx) {
    cx.globalAlpha = 0.85;
    cx.fillStyle = 'rgba(103,232,249,0.2)';
    cx.beginPath(); cx.ellipse(0,-5,35,40,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#3a4a6a'; cx.fillRect(-12,10,24,30);
    cx.fillStyle = '#1a2a4a'; cx.fillRect(0,10,12,30);
    cx.fillStyle = '#5a6a8a';
    cx.beginPath();
    cx.moveTo(-18,-20); cx.lineTo(-22,0); cx.lineTo(-15,15); cx.lineTo(15,15); cx.lineTo(22,0); cx.lineTo(18,-20);
    cx.closePath(); cx.fill();
    cx.fillStyle = '#3a4a6a';
    cx.beginPath(); cx.moveTo(-14,-22); cx.lineTo(-22,-38); cx.lineTo(-8,-25); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(14,-22); cx.lineTo(22,-38); cx.lineTo(8,-25); cx.closePath(); cx.fill();
    cx.fillStyle = '#1a2a4a';
    cx.beginPath(); cx.moveTo(-13,-25); cx.lineTo(-18,-34); cx.lineTo(-10,-27); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(13,-25); cx.lineTo(18,-34); cx.lineTo(10,-27); cx.closePath(); cx.fill();
    cx.fillStyle = '#7a8aa8';
    cx.beginPath(); cx.moveTo(-6,0); cx.lineTo(-8,12); cx.lineTo(8,12); cx.lineTo(6,0); cx.closePath(); cx.fill();
    cx.fillStyle = '#000'; cx.fillRect(-3,8,6,4);
    cx.shadowColor = '#67e8f9'; cx.shadowBlur = 8;
    cx.fillStyle = '#67e8f9';
    cx.beginPath(); cx.ellipse(-7,-5,3,4,0,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.ellipse(7,-5,3,4,0,0,Math.PI*2); cx.fill();
    cx.shadowBlur = 0;
    cx.fillStyle = '#fff'; cx.fillRect(-7,-6,1,1); cx.fillRect(7,-6,1,1);
    cx.fillStyle = 'rgba(103,232,249,0.6)';
    cx.beginPath(); cx.arc(-25,-10,2,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.arc(28,-15,2,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.arc(-22,15,1.5,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.arc(25,20,1.5,0,Math.PI*2); cx.fill();
    cx.globalAlpha = 1;
  }

  function drawHumanPortrait(cx) {
    cx.fillStyle = '#4a3010';
    cx.beginPath(); cx.moveTo(-18,5); cx.lineTo(-22,45); cx.lineTo(-8,38); cx.lineTo(-5,0); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(18,5); cx.lineTo(22,45); cx.lineTo(8,38); cx.lineTo(5,0); cx.closePath(); cx.fill();
    cx.fillStyle = '#6a5028'; cx.fillRect(-14,8,28,32);
    cx.fillStyle = '#8b6010'; cx.fillRect(-12,10,24,4); cx.fillRect(-12,18,24,2); cx.fillRect(-12,28,24,2);
    cx.fillStyle = '#d4a017';
    cx.beginPath(); cx.moveTo(0,18); cx.lineTo(4,24); cx.lineTo(0,30); cx.lineTo(-4,24); cx.closePath(); cx.fill();
    cx.fillStyle = '#f0c8a0';
    cx.beginPath(); cx.ellipse(0,-10,14,17,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#d4a880';
    cx.beginPath(); cx.ellipse(5,-10,9,15,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#5a3010';
    cx.beginPath();
    cx.moveTo(-14,-18); cx.quadraticCurveTo(0,-28,14,-18); cx.lineTo(15,-8); cx.lineTo(10,-14); cx.lineTo(-10,-14); cx.lineTo(-15,-8);
    cx.closePath(); cx.fill();
    cx.fillStyle = '#3a1c08'; cx.fillRect(8,-16,6,8);
    cx.fillStyle = '#3a1c08'; cx.fillRect(-5,-12,3,3); cx.fillRect(2,-12,3,3);
    cx.fillStyle = '#fff'; cx.fillRect(-5,-12,1,1); cx.fillRect(2,-12,1,1);
    cx.fillStyle = '#3a1c08'; cx.fillRect(-6,-15,4,1); cx.fillRect(2,-15,4,1);
    cx.fillStyle = '#a06848'; cx.fillRect(-3,-4,6,1);
    cx.fillStyle = '#c8c8d8'; cx.fillRect(15,-8,3,18);
    cx.fillStyle = '#8b6010'; cx.fillRect(13,8,7,3);
  }

  function drawFairyPortrait(cx) {
    cx.fillStyle = 'rgba(168,85,247,0.4)';
    cx.beginPath(); cx.ellipse(-22,-5,18,25,-0.3,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.ellipse(22,-5,18,25,0.3,0,Math.PI*2); cx.fill();
    cx.fillStyle = 'rgba(216,180,254,0.3)';
    cx.beginPath(); cx.ellipse(-22,-8,12,18,-0.3,0,Math.PI*2); cx.fill();
    cx.beginPath(); cx.ellipse(22,-8,12,18,0.3,0,Math.PI*2); cx.fill();
    cx.strokeStyle = 'rgba(168,85,247,0.6)'; cx.lineWidth = 1;
    cx.beginPath(); cx.moveTo(-22,-25); cx.lineTo(-22,15); cx.stroke();
    cx.beginPath(); cx.moveTo(22,-25); cx.lineTo(22,15); cx.stroke();
    cx.fillStyle = '#2a0a4a';
    cx.beginPath(); cx.moveTo(-12,5); cx.lineTo(-16,38); cx.lineTo(16,38); cx.lineTo(12,5); cx.closePath(); cx.fill();
    cx.fillStyle = '#1a0530';
    cx.beginPath(); cx.moveTo(0,5); cx.lineTo(12,5); cx.lineTo(16,38); cx.lineTo(0,38); cx.closePath(); cx.fill();
    cx.strokeStyle = '#a855f7'; cx.lineWidth = 1;
    cx.beginPath(); cx.moveTo(-15,25); cx.lineTo(15,25); cx.stroke();
    cx.fillStyle = '#f0c8e0';
    cx.beginPath(); cx.ellipse(0,-8,12,14,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#d8a0c0';
    cx.beginPath(); cx.ellipse(4,-8,8,12,0,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#e8b8d0';
    cx.beginPath(); cx.moveTo(10,-10); cx.lineTo(18,-16); cx.lineTo(12,-4); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(-10,-10); cx.lineTo(-18,-16); cx.lineTo(-12,-4); cx.closePath(); cx.fill();
    cx.fillStyle = '#3a1a4a';
    cx.beginPath();
    cx.moveTo(-12,-20); cx.quadraticCurveTo(0,-28,12,-20); cx.lineTo(14,5); cx.lineTo(10,-10); cx.lineTo(-10,-10); cx.lineTo(-14,5);
    cx.closePath(); cx.fill();
    cx.fillStyle = '#5a2a6a'; cx.fillRect(-13,-12,2,18); cx.fillRect(11,-12,2,18);
    cx.shadowColor = '#a855f7'; cx.shadowBlur = 6;
    cx.fillStyle = '#a855f7'; cx.fillRect(-5,-10,3,3); cx.fillRect(2,-10,3,3);
    cx.shadowBlur = 0;
    cx.fillStyle = '#fff'; cx.fillRect(-5,-10,1,1); cx.fillRect(2,-10,1,1);
    cx.fillStyle = '#c84088'; cx.fillRect(-2,-2,4,1);
    cx.fillStyle = 'rgba(168,85,247,0.8)';
    cx.beginPath(); cx.arc(-25,25,4,0,Math.PI*2); cx.fill();
    cx.fillStyle = 'rgba(216,180,254,0.5)';
    cx.beginPath(); cx.arc(-25,25,7,0,Math.PI*2); cx.fill();
    cx.fillStyle = '#fff';
    cx.fillRect(-30,-15,1,1); cx.fillRect(28,0,1,1); cx.fillRect(20,-25,1,1);
  }

  // ════════════════════════════════════════════════════════════
  //  START GAME
  // ════════════════════════════════════════════════════════════
  function startGame() {
    console.log('▸ startGame invoked');
    document.getElementById('titleScreen').style.display = 'none';
    document.getElementById('gameContainer').classList.remove('hidden');

    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    mmCanvas = document.getElementById('minimapCanvas');
    mmCtx = mmCanvas.getContext('2d');

    portraitCanvas = document.getElementById('portraitCanvas');

    window.addEventListener('resize', function() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });

    generateWorld();
    generateDecorations();
    spawnMobs();
    renderInventory();
    updateHUD();
    drawPortrait();
    updateAbilityBar(); // show the right icons for the chosen race

    log('Welcome to Elyndra, Isle of Shadows', 'zone');
    log('Explore 6 zones, fight mobs, buy from vendors', 'info');
    log('Find vendors marked 🪙 on the minimap', 'gold');

    gameStarted = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  // ════════════════════════════════════════════════════════════
  //  WIRE UP BUTTONS
  // ════════════════════════════════════════════════════════════
  const startBtn = document.getElementById('startBtn');
  if (startBtn) {
    startBtn.addEventListener('click', showCharSelect);
    console.log('▸ Start button wired (opens character select)');
  }

  // Character select buttons
  document.querySelectorAll('.cs-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      chooseRace(this.getAttribute('data-race'));
    });
  });

  const csBack = document.getElementById('csBack');
  if (csBack) csBack.addEventListener('click', backToTitle);

  document.getElementById('btnCollect').addEventListener('click', collectLoot);
  document.getElementById('btnSkip').addEventListener('click', skipLoot);
  document.getElementById('btnCloseShop').addEventListener('click', closeShop);
  document.getElementById('btnCloseCraft').addEventListener('click', closeCrafter);
  const btnCloseStats = document.getElementById('btnCloseStats');
  if (btnCloseStats) btnCloseStats.addEventListener('click', function() {
    document.getElementById('statsPanel').classList.add('hidden');
  });

  console.log('▸ Ready - click Begin Your Journey');
});