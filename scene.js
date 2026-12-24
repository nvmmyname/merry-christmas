/**
 * SaklinCodes Gifts — Realistic 3D Christmas Scene Engine
 * Compatible with Three.js r128 & r147 (single-pass HDR-look WebGL).
 * Optimized for BOTH cinematic laptop screens AND low-end mobile phones!
 */

(function () {
  "use strict";

  // -----------------------------------------------------------------------
  // Quality Profiles (Adaptive scaling for low-end devices -> 4K desktops)
  // -----------------------------------------------------------------------
  var QUALITY_PROFILES = {
    lite: {
      maxDpr: 1.0,
      antialias: false,
      stars: 350,
      snowBack: 300,
      snowMid: 240,
      snowFront: 20,
      snowSparkles: 60,
      forestCount: 18,
      treeTiers: 10,
      treeBoughsPerTier: 8,
      fairyLights: 150,
      baubles: 32,
      garlandSegs: 42,
      smokePuffs: 8,
      bokehOrbs: 12,
      maxFireworks: 2,
      auroraSegs: 24,
      cloudCount: 3,
    },
    balanced: {
      maxDpr: 1.2,
      antialias: true,
      stars: 600,
      snowBack: 500,
      snowMid: 420,
      snowFront: 32,
      snowSparkles: 110,
      forestCount: 28,
      treeTiers: 12,
      treeBoughsPerTier: 9,
      fairyLights: 210,
      baubles: 46,
      garlandSegs: 52,
      smokePuffs: 10,
      bokehOrbs: 16,
      maxFireworks: 3,
      auroraSegs: 36,
      cloudCount: 5,
    },
    high: {
      maxDpr: 1.45,
      antialias: true,
      stars: 900,
      snowBack: 720,
      snowMid: 600,
      snowFront: 42,
      snowSparkles: 180,
      forestCount: 36,
      treeTiers: 13,
      treeBoughsPerTier: 10,
      fairyLights: 260,
      baubles: 56,
      garlandSegs: 60,
      smokePuffs: 12,
      bokehOrbs: 22,
      maxFireworks: 3,
      auroraSegs: 44,
      cloudCount: 5,
    },
    ultra: {
      maxDpr: 1.65,
      antialias: true,
      stars: 1150,
      snowBack: 920,
      snowMid: 760,
      snowFront: 52,
      snowSparkles: 240,
      forestCount: 44,
      treeTiers: 14,
      treeBoughsPerTier: 11,
      fairyLights: 320,
      baubles: 68,
      garlandSegs: 68,
      smokePuffs: 14,
      bokehOrbs: 26,
      maxFireworks: 4,
      auroraSegs: 52,
      cloudCount: 6,
    },
  };

  // Deterministic pseudo-random helper so every refresh looks art-directed
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  // Terrain height function shared by tree, cabin, forest, gifts, and snow sparkles
  function getTerrainHeight(x, z) {
    var dist = Math.sqrt(x * x + z * z);
    var flatFactor = smoothstep(2.6, 12.0, dist);
    var rolling =
      Math.sin(x * 0.085 + 0.4) * Math.cos(z * 0.075 - 0.3) * 0.85 +
      Math.sin(x * 0.19 - z * 0.14) * 0.25;
    var backLift = smoothstep(-8, -42, z) * 2.8;
    return rolling * flatFactor + backLift;
  }

  // -----------------------------------------------------------------------
  // Procedural Canvas Textures (Zero external image downloads!)
  // -----------------------------------------------------------------------
  function createGlowTexture(innerRgba, midRgba, outerRgba) {
    var c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0.0, innerRgba || "rgba(255,255,255,1)");
    g.addColorStop(0.24, midRgba || "rgba(255,245,215,0.58)");
    g.addColorStop(0.6, outerRgba || "rgba(255,215,140,0.14)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createStarFlareTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    // Core glow
    var g = ctx.createRadialGradient(128, 128, 2, 128, 128, 120);
    g.addColorStop(0.0, "rgba(255,255,245,1)");
    g.addColorStop(0.16, "rgba(255,232,165,0.72)");
    g.addColorStop(0.45, "rgba(255,196,95,0.16)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle cinema cross-rays
    ctx.save();
    ctx.translate(128, 128);
    var rays = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
    rays.forEach(function (ang, idx) {
      ctx.save();
      ctx.rotate(ang);
      var len = idx < 2 ? 124 : 74;
      var thick = idx < 2 ? 7 : 3.5;
      var rg = ctx.createLinearGradient(-len, 0, len, 0);
      rg.addColorStop(0, "rgba(255,230,170,0)");
      rg.addColorStop(0.42, idx < 2 ? "rgba(255,244,210,0.6)" : "rgba(255,230,170,0.28)");
      rg.addColorStop(0.5, "rgba(255,255,248,0.95)");
      rg.addColorStop(0.58, idx < 2 ? "rgba(255,244,210,0.6)" : "rgba(255,230,170,0.28)");
      rg.addColorStop(1, "rgba(255,230,170,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(0, 0, len, thick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createSnowflakeTexture(softBokeh) {
    var c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, softBokeh ? 4 : 1, 32, 32, 30);
    if (softBokeh) {
      g.addColorStop(0.0, "rgba(245,250,255,0.42)");
      g.addColorStop(0.58, "rgba(225,240,255,0.26)");
      g.addColorStop(0.84, "rgba(215,235,255,0.08)");
      g.addColorStop(1.0, "rgba(255,255,255,0)");
    } else {
      g.addColorStop(0.0, "rgba(255,255,255,1)");
      g.addColorStop(0.32, "rgba(238,247,255,0.88)");
      g.addColorStop(0.68, "rgba(205,228,255,0.26)");
      g.addColorStop(1.0, "rgba(255,255,255,0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createMoonTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext("2d");
    var rnd = mulberry32(1225);

    var base = ctx.createRadialGradient(116, 112, 18, 128, 128, 126);
    base.addColorStop(0.0, "#fffdf5");
    base.addColorStop(0.65, "#f5ead2");
    base.addColorStop(0.92, "#ddd0b4");
    base.addColorStop(1.0, "#c8bca2");
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.fill();

    // Soft lunar maria craters for genuine photographic look
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 125, 0, Math.PI * 2);
    ctx.clip();
    for (var i = 0; i < 42; i++) {
      var x = rnd() * 256;
      var y = rnd() * 256;
      var r = 6 + rnd() * 26;
      var mg = ctx.createRadialGradient(x, y, 0, x, y, r);
      mg.addColorStop(0, "rgba(145, 134, 118, " + (0.04 + rnd() * 0.11).toFixed(3) + ")");
      mg.addColorStop(1, "rgba(145, 134, 118, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createCloudTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext("2d");
    var rnd = mulberry32(4242);
    for (var i = 0; i < 18; i++) {
      var cx = 42 + rnd() * 172;
      var cy = 44 + rnd() * 44;
      var rx = 28 + rnd() * 42;
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      g.addColorStop(0, "rgba(180, 205, 238, 0.22)");
      g.addColorStop(0.55, "rgba(120, 148, 188, 0.1)");
      g.addColorStop(1, "rgba(60, 82, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rx, 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createSnowGroundTexture() {
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext("2d");
    var rnd = mulberry32(777);
    ctx.fillStyle = "#4d6180";
    ctx.fillRect(0, 0, 256, 256);

    for (var i = 0; i < 240; i++) {
      var x = rnd() * 256;
      var y = rnd() * 256;
      var r = 8 + rnd() * 28;
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      var bright = rnd() > 0.45;
      g.addColorStop(0, bright ? "rgba(185,205,232,0.22)" : "rgba(38,56,86,0.24)");
      g.addColorStop(1, "rgba(77,97,128,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 9);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // -----------------------------------------------------------------------
  // Main Scene Builder
  // -----------------------------------------------------------------------
  var ChristmasScene = {
    container: null,
    config: null,
    theme: null,
    qualityName: "balanced",
    q: null,
    renderer: null,
    scene: null,
    camera: null,
    clock: null,

    // Runtime state
    started: false,
    experienceTime: 0,
    elapsedTotal: 0,
    running: true,
    pointerX: 0,
    pointerY: 0,
    smoothPtrX: 0,
    smoothPtrY: 0,
    frameHandle: null,
    adaptiveTimer: 0,
    adaptiveFrames: 0,
    onTimelineCue: null,
    cuesFired: {},

    // Animated references
    refs: {
      skyMat: null,
      auroraMat: null,
      moonGroup: null,
      clouds: [],
      treeGroup: null,
      treeLightMeshes: [],
      treeLightMats: [],
      fairyPoints: null,
      fairyShaderMat: null,
      starGroup: null,
      starHalo: null,
      starRaySprite: null,
      starLight: null,
      treeGlowPool: null,
      treeWarmLight: null,
      cabinGroup: null,
      smokePuffs: [],
      windowMats: [],
      snowLayers: [],
      groundSparkles: null,
      santaGroup: null,
      santaTrail: null,
      santaTrailData: [],
      santaActive: false,
      santaProgress: 0,
      bokehOrbs: null,
      fireworks: [],
      fireworkTimer: 1.5,
      giftMeshes: [],
      glowTex: null,
      starTex: null,
      flakeTex: null,
      bokehTex: null,
      hemiLight: null,
      moonDirLight: null,
    },

    init: function (container, config, onTimelineCue) {
      this.container = container;
      this.config = config;
      this.onTimelineCue = onTimelineCue || function () {};
      this.theme =
        (window.CHRISTMAS_THEMES && window.CHRISTMAS_THEMES[config.themePreset]) ||
        window.CHRISTMAS_THEMES["midnight-gold"];
      this.qualityName = window.resolveChristmasQuality
        ? window.resolveChristmasQuality(config.quality)
        : "balanced";
      this.q = QUALITY_PROFILES[this.qualityName] || QUALITY_PROFILES.balanced;

      if (!window.THREE) {
        throw new Error("Three.js failed to load");
      }

      var w = container.clientWidth || window.innerWidth;
      var h = container.clientHeight || window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({
        antialias: this.q.antialias,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false, // Zero-copy swap = massive FPS boost!
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.q.maxDpr));
      this.renderer.setSize(w, h);
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.96;

      container.innerHTML = "";
      container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(this.theme.fogColor, 0.0175);

      this.camera = new THREE.PerspectiveCamera(46, w / h, 0.2, 220);
      this.camera.position.set(0, 4.5, 22);

      // Shared procedural textures
      this.refs.glowTex = createGlowTexture(
        "rgba(255,252,235,1)",
        "rgba(255,222,150,0.62)",
        "rgba(255,180,82,0.12)"
      );
      this.refs.starTex = createStarFlareTexture();
      this.refs.flakeTex = createSnowflakeTexture(false);
      this.refs.bokehTex = createSnowflakeTexture(true);

      // Build world layers
      this.buildLights();
      this.buildSkyAndStars();
      if (this.config.features.showAurora) this.buildAurora();
      this.buildMoonAndClouds();
      this.buildMountainsAndTerrain();
      this.buildMistyForest();

      // Extensions hooked in Steps 3 & 4
      if (typeof this.buildHeroTree === "function") this.buildHeroTree();
      if (typeof this.buildGifts === "function") this.buildGifts();
      if (this.config.features.showCabin && typeof this.buildCabin === "function") {
        this.buildCabin();
      }
      if (typeof this.buildSnowfall === "function") this.buildSnowfall();
      if (typeof this.buildBokehOrbs === "function") this.buildBokehOrbs();
      if (this.config.features.showSanta && typeof this.buildSanta3D === "function") {
        this.buildSanta3D();
      }

      // Bind listeners
      this._boundResize = this.handleResize.bind(this);
      this._boundPointer = this.handlePointerMove.bind(this);
      window.addEventListener("resize", this._boundResize, { passive: true });
      window.addEventListener("pointermove", this._boundPointer, { passive: true });

      // Pre-compile ALL shaders (Santa, Walking Santa, Door Gifts & Resident!) AT STARTUP
      if (this.refs.santaRig) this.refs.santaRig.visible = true;
      if (this.refs.walkerSanta) this.refs.walkerSanta.visible = true;
      if (this.refs.doorGifts) this.refs.doorGifts.visible = true;
      if (this.refs.homePerson) this.refs.homePerson.visible = true;
      this.renderer.compile(this.scene, this.camera);
      if (this.refs.santaRig) this.refs.santaRig.visible = false;
      if (this.refs.walkerSanta) this.refs.walkerSanta.visible = false;
      if (this.refs.doorGifts) this.refs.doorGifts.visible = false;
      if (this.refs.homePerson) this.refs.homePerson.visible = false;

      this.clock = new THREE.Clock();
      this.updateCamera(0);
      this.animate();
      return this;
    },

    buildLights: function () {
      // TRUE MIDNIGHT lighting — dark velvety blue shadows so warm tree lights,
      // cabin windows, moon, and fireworks pop like a real night-time film!
      var hemi = new THREE.HemisphereLight(0x284370, 0x04070f, 0.24);
      this.scene.add(hemi);
      this.refs.hemiLight = hemi;

      // Crisp silvery-blue moonlight rim highlight (never bright daylight!)
      var moonLight = new THREE.DirectionalLight(0x6f9be0, 0.34);
      moonLight.position.set(-14, 24, -36);
      this.scene.add(moonLight);
      this.refs.moonDirLight = moonLight;

      // Minimal soft front-left cool kiss so pine needles stay textured in dark
      var fill = new THREE.DirectionalLight(0x2b4570, 0.09);
      fill.position.set(16, 10, 18);
      this.scene.add(fill);

      // Warm golden light emitted by Christmas Tree (dramatic night key light!)
      var treeWarm = new THREE.PointLight(this.theme.treeLightPrimary, 0.45, 24, 1.38);
      treeWarm.position.set(0, 4.2, 1.8);
      this.scene.add(treeWarm);
      this.refs.treeWarmLight = treeWarm;
    },

    buildSkyAndStars: function () {
      var skyGeo = new THREE.SphereGeometry(140, 28, 18);
      var skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(this.theme.skyTop) },
          uMid: { value: new THREE.Color(this.theme.skyMid) },
          uHorizon: { value: new THREE.Color(this.theme.skyHorizon) },
        },
        vertexShader: [
          "varying vec3 vWorldPos;",
          "void main() {",
          "  vec4 wp = modelMatrix * vec4(position, 1.0);",
          "  vWorldPos = wp.xyz;",
          "  gl_Position = projectionMatrix * viewMatrix * wp;",
          "}",
        ].join("\n"),
        fragmentShader: [
          "uniform vec3 uTop;",
          "uniform vec3 uMid;",
          "uniform vec3 uHorizon;",
          "varying vec3 vWorldPos;",
          "void main() {",
          "  float h = normalize(vWorldPos).y;",
          "  float t1 = smoothstep(-0.08, 0.22, h);",
          "  float t2 = smoothstep(0.18, 0.85, h);",
          "  vec3 col = mix(uHorizon, uMid, t1);",
          "  col = mix(col, uTop, t2);",
          "  gl_FragColor = vec4(col, 1.0);",
          "}",
        ].join("\n"),
      });
      var skyMesh = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(skyMesh);
      this.refs.skyMat = skyMat;

      // Twinkling realistic night starfield
      var rnd = mulberry32(2026);
      var count = this.q.stars;
      var positions = new Float32Array(count * 3);
      var sizes = new Float32Array(count);
      var phases = new Float32Array(count);
      var colors = new Float32Array(count * 3);

      for (var i = 0; i < count; i++) {
        var theta = rnd() * Math.PI * 2;
        var phi = Math.acos(0.14 + rnd() * 0.86);
        var radius = 92 + rnd() * 28;
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.cos(phi) + 2;
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        sizes[i] = 0.8 + Math.pow(rnd(), 2.4) * 3.0;
        phases[i] = rnd() * Math.PI * 2;

        // Subtle star color temperature (blue-white to warm ivory)
        var temp = rnd();
        colors[i * 3] = lerp(0.78, 1.0, temp);
        colors[i * 3 + 1] = lerp(0.88, 0.96, temp);
        colors[i * 3 + 2] = lerp(1.0, 0.82, temp);
      }

      var starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      starGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
      starGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

      var starMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, this.q.maxDpr) },
        },
        vertexShader: [
          "attribute float aSize;",
          "attribute float aPhase;",
          "attribute vec3 aColor;",
          "uniform float uTime;",
          "uniform float uPixelRatio;",
          "varying float vAlpha;",
          "varying vec3 vColor;",
          "void main() {",
          "  vColor = aColor;",
          "  vAlpha = 0.48 + 0.52 * sin(uTime * (0.9 + aPhase * 0.25) + aPhase * 6.0);",
          "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
          "  gl_PointSize = aSize * uPixelRatio * (185.0 / -mv.z);",
          "  gl_Position = projectionMatrix * mv;",
          "}",
        ].join("\n"),
        fragmentShader: [
          "varying float vAlpha;",
          "varying vec3 vColor;",
          "void main() {",
          "  float d = length(gl_PointCoord - vec2(0.5));",
          "  if (d > 0.5) discard;",
          "  float core = smoothstep(0.5, 0.0, d);",
          "  gl_FragColor = vec4(vColor, core * core * vAlpha * 0.92);",
          "}",
        ].join("\n"),
      });
      var stars = new THREE.Points(starGeo, starMat);
      this.scene.add(stars);
      this.refs.starFieldMat = starMat;
    },

    buildAurora: function () {
      var segs = this.q.auroraSegs;
      var geo = new THREE.PlaneGeometry(118, 28, segs, 6);
      var mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color(this.theme.auroraA) },
          uColorB: { value: new THREE.Color(this.theme.auroraB) },
        },
        vertexShader: [
          "uniform float uTime;",
          "varying vec2 vUv;",
          "void main() {",
          "  vUv = uv;",
          "  vec3 p = position;",
          "  p.z += sin(p.x * 0.08 + uTime * 0.28) * 5.2 + cos(p.x * 0.14 - uTime * 0.18) * 2.2;",
          "  p.y += sin(p.x * 0.06 + uTime * 0.22) * 1.4;",
          "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);",
          "}",
        ].join("\n"),
        fragmentShader: [
          "uniform float uTime;",
          "uniform vec3 uColorA;",
          "uniform vec3 uColorB;",
          "varying vec2 vUv;",
          "void main() {",
          "  float wave = sin(vUv.x * 13.0 + uTime * 0.45) * 0.5 + 0.5;",
          "  float fine = sin(vUv.x * 36.0 - uTime * 0.65) * 0.5 + 0.5;",
          "  float band = smoothstep(0.0, 0.32, vUv.y) * smoothstep(1.0, 0.18, vUv.y);",
          "  float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);",
          "  vec3 col = mix(uColorA, uColorB, vUv.y * 0.8 + wave * 0.2);",
          "  float alpha = band * edge * (0.09 + 0.11 * wave) * (0.68 + 0.32 * fine);",
          "  gl_FragColor = vec4(col, alpha);",
          "}",
        ].join("\n"),
      });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 22.5, -62);
      mesh.rotation.x = 0.2;
      this.scene.add(mesh);
      this.refs.auroraMat = mat;
    },

    buildMoonAndClouds: function () {
      var group = new THREE.Group();
      // Slightly left of the North Star so Moon & Golden Star shine cleanly side-by-side!
      group.position.set(-10.8, 16.5, -52);

      var moonTex = createMoonTexture();
      var moonMat = new THREE.MeshBasicMaterial({
        map: moonTex,
        color: this.theme.moonTint,
        fog: false,
      });
      var moonMesh = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 22), moonMat);
      group.add(moonMesh);

      // Soft outer moonlight halo
      var haloMat = new THREE.SpriteMaterial({
        map: createGlowTexture(
          "rgba(255,250,235,0.62)",
          "rgba(182,212,255,0.22)",
          "rgba(120,165,235,0.04)"
        ),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      var halo = new THREE.Sprite(haloMat);
      halo.scale.set(28, 28, 1);
      halo.position.z = -0.4;
      group.add(halo);

      this.scene.add(group);
      this.refs.moonGroup = group;

      // Drifting translucent clouds across moonlit sky
      var cloudTex = createCloudTexture();
      var rnd = mulberry32(9901);
      this.refs.clouds = [];
      for (var i = 0; i < this.q.cloudCount; i++) {
        var cMat = new THREE.SpriteMaterial({
          map: cloudTex,
          color: 0xaec8eb,
          transparent: true,
          opacity: 0.28 + rnd() * 0.22,
          depthWrite: false,
          fog: false,
        });
        var cloud = new THREE.Sprite(cMat);
        var scale = 18 + rnd() * 18;
        cloud.scale.set(scale, scale * 0.42, 1);
        cloud.position.set(-34 + rnd() * 68, 12.5 + rnd() * 9.0, -45 + rnd() * 5);
        cloud.userData = { speed: 0.35 + rnd() * 0.48 };
        this.scene.add(cloud);
        this.refs.clouds.push(cloud);
      }
    },

    buildMountainsAndTerrain: function () {
      // Smooth rolling misty alpine mountain range (replaces sharp pointy triangles!)
      var mGeo = new THREE.PlaneGeometry(180, 26, 72, 6);
      var mPos = mGeo.attributes.position;
      var mCol = new Float32Array(mPos.count * 3);
      var baseC = new THREE.Color(0x02060e);
      var ridgeC = new THREE.Color(0x1f3554);
      var tmpC = new THREE.Color();

      for (var mi = 0; mi < mPos.count; mi++) {
        var mx = mPos.getX(mi);
        var my = mPos.getY(mi); // -13 bottom -> +13 top
        var topFactor = clamp01((my + 13) / 26);
        var ridge =
          Math.sin(mx * 0.055 + 0.8) * 5.8 +
          Math.cos(mx * 0.115 - 1.2) * 3.4 +
          Math.sin(mx * 0.24 + 0.3) * 1.4;
        var ny = -2.0 + topFactor * (13.0 + Math.max(-2.5, ridge));
        mPos.setY(mi, ny);
        tmpC.copy(baseC).lerp(ridgeC, Math.pow(topFactor, 1.35));
        mCol[mi * 3] = tmpC.r;
        mCol[mi * 3 + 1] = tmpC.g;
        mCol[mi * 3 + 2] = tmpC.b;
      }
      mGeo.setAttribute("color", new THREE.BufferAttribute(mCol, 3));
      mGeo.computeVertexNormals();
      var mountainRange = new THREE.Mesh(
        mGeo,
        new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })
      );
      mountainRange.position.set(0, 4.0, -72);
      this.scene.add(mountainRange);

      // Rolling velvety snow ground mesh (MeshLambertMaterial removes flat blocky specular seams!)
      var segs = this.qualityName === "lite" ? 36 : 56;
      var groundGeo = new THREE.PlaneGeometry(118, 108, segs, segs);
      groundGeo.rotateX(-Math.PI / 2);

      var pos = groundGeo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var gx = pos.getX(i);
        var gz = pos.getZ(i);
        pos.setY(i, getTerrainHeight(gx, gz));
      }
      groundGeo.computeVertexNormals();

      var snowTex = createSnowGroundTexture();
      var groundMat = new THREE.MeshLambertMaterial({
        map: snowTex,
        color: 0x5d78a0,
      });
      var ground = new THREE.Mesh(groundGeo, groundMat);
      this.scene.add(ground);

      // Warm golden light pool painted on snow beneath the Christmas tree
      var poolTex = createGlowTexture(
        "rgba(255,212,126,0.92)",
        "rgba(255,168,68,0.38)",
        "rgba(255,140,42,0.0)"
      );
      var poolMat = new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      var pool = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 16.5), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.06, 0);
      this.scene.add(pool);
      this.refs.treeGlowPool = pool;
    },

    buildMistyForest: function () {
      var rnd = mulberry32(31415);
      var count = this.q.forestCount;
      var trunkMat = new THREE.MeshLambertMaterial({ color: 0x16110e });
      var pineDarkMat = new THREE.MeshLambertMaterial({ color: 0x0f2724 });
      var snowCapMat = new THREE.MeshLambertMaterial({ color: 0x3b5375 });

      var coneGeo = new THREE.ConeGeometry(1, 2.2, 7);
      var capGeo = new THREE.ConeGeometry(0.78, 1.0, 7);
      var trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.1, 6);

      // Collect valid forest tree transforms FIRST, then render ENTIRE forest
      // in just 3 InstancedMesh draw calls instead of ~280!
      var trees = [];
      for (var i = 0; i < count; i++) {
        var ang = lerp(-Math.PI * 1.08, Math.PI * 0.08, rnd());
        var radius = 15 + rnd() * 28;
        var fx = Math.cos(ang) * radius;
        var fz = Math.sin(ang) * radius - 4;
        if (Math.hypot(fx, fz) < 9.5) continue;
        if (Math.hypot(fx - 9.0, fz + 14.0) < 6.5) continue;
        trees.push({
          x: fx,
          y: getTerrainHeight(fx, fz) - 0.1,
          z: fz,
          s: 0.9 + rnd() * 1.65,
          ry: rnd() * Math.PI,
        });
      }

      if (!trees.length) return;
      var dummy = new THREE.Object3D();
      var trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
      var pineInst = new THREE.InstancedMesh(coneGeo, pineDarkMat, trees.length * 3);
      var capInst = new THREE.InstancedMesh(capGeo, snowCapMat, trees.length * 3);

      var pIdx = 0;
      for (var ti = 0; ti < trees.length; ti++) {
        var tr = trees[ti];
        dummy.position.set(tr.x, tr.y + 0.55 * tr.s, tr.z);
        dummy.rotation.set(0, tr.ry, 0);
        dummy.scale.set(tr.s, tr.s, tr.s);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(ti, dummy.matrix);

        for (var k = 0; k < 3; k++) {
          var sw = (1.45 - k * 0.34) * tr.s;
          var ty = tr.y + (1.6 + k * 1.12) * tr.s;
          dummy.position.set(tr.x, ty, tr.z);
          dummy.rotation.set(0, tr.ry + k * 0.7, 0);
          dummy.scale.set(sw, (1.05 - k * 0.08) * tr.s, sw);
          dummy.updateMatrix();
          pineInst.setMatrixAt(pIdx, dummy.matrix);

          dummy.position.set(tr.x, ty + 0.54 * tr.s, tr.z);
          dummy.scale.set(sw * 0.96, 0.65 * tr.s, sw * 0.96);
          dummy.updateMatrix();
          capInst.setMatrixAt(pIdx, dummy.matrix);
          pIdx++;
        }
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      pineInst.instanceMatrix.needsUpdate = true;
      capInst.instanceMatrix.needsUpdate = true;
      this.scene.add(trunkInst);
      this.scene.add(pineInst);
      this.scene.add(capInst);
    },

    // Public helpers used by app.js
    fullViewBlend: 0,
    fullViewTarget: 0,

    startExperience: function () {
      this.started = true;
      this.experienceTime = 0;
      this.fullViewBlend = 0;
      this.fullViewTarget = 0;
      this.cuesFired = {};
      if (this.refs.santaTrailData) {
        this.refs.santaTrailData.length = 0;
      }
      this.refs.santaActive = false;
      this.refs.santaProgress = 0;
    },

    showFullView: function () {
      this.fullViewTarget = 1;
    },

    hideFullView: function () {
      this.fullViewTarget = 0;
    },

    replay: function () {
      this.startExperience();
    },

    applyTheme: function (themeKey) {
      var preset = window.CHRISTMAS_THEMES && window.CHRISTMAS_THEMES[themeKey];
      if (!preset) return;
      this.config.themePreset = themeKey;
      this.theme = preset;

      // Update CSS vars
      var root = document.documentElement.style;
      root.setProperty("--accent", preset.accentCss);
      root.setProperty("--accent-soft", preset.accentSoftCss);
      root.setProperty("--card-bg", preset.cardBgCss);

      // Update live 3D sky, fog, aurora & tree lights
      if (this.refs.skyMat) {
        this.refs.skyMat.uniforms.uTop.value.setHex(preset.skyTop);
        this.refs.skyMat.uniforms.uMid.value.setHex(preset.skyMid);
        this.refs.skyMat.uniforms.uHorizon.value.setHex(preset.skyHorizon);
      }
      if (this.scene && this.scene.fog) {
        this.scene.fog.color.setHex(preset.fogColor);
      }
      if (this.refs.auroraMat) {
        this.refs.auroraMat.uniforms.uColorA.value.setHex(preset.auroraA);
        this.refs.auroraMat.uniforms.uColorB.value.setHex(preset.auroraB);
      }
      if (this.refs.treeWarmLight) {
        this.refs.treeWarmLight.color.setHex(preset.treeLightPrimary);
      }
      if (this.refs.fairyShaderMat && this.refs.fairyPoints) {
        var colors = this.refs.fairyPoints.geometry.attributes.aColor;
        var pal = [
          new THREE.Color(preset.treeLightPrimary),
          new THREE.Color(preset.treeLightSecondary),
          new THREE.Color(preset.treeLightAccent),
        ];
        for (var i = 0; i < colors.count; i++) {
          var c = pal[i % pal.length];
          colors.setXYZ(i, c.r, c.g, c.b);
        }
        colors.needsUpdate = true;
      }
    },

    handleResize: function () {
      if (!this.container || !this.renderer || !this.camera) return;
      var w = this.container.clientWidth || window.innerWidth;
      var h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      var dpr = Math.min(window.devicePixelRatio || 1, this.q.maxDpr);
      this.renderer.setPixelRatio(dpr);
      if (this.refs.starFieldMat) {
        this.refs.starFieldMat.uniforms.uPixelRatio.value = dpr;
      }
      if (this.refs.fairyShaderMat) {
        this.refs.fairyShaderMat.uniforms.uPixelRatio.value = dpr;
      }
    },

    handlePointerMove: function (ev) {
      var w = window.innerWidth || 1;
      var h = window.innerHeight || 1;
      this.pointerX = (ev.clientX / w) * 2 - 1;
      this.pointerY = (ev.clientY / h) * 2 - 1;
    },

    /**
     * 5-Scene Cinematic Multi-Camera Director Rig
     * Real movie-style camera angle cuts across:
     *   Scene 1 (0–6.5s):   Grand Christmas Tree low-angle sweep + North Star flare
     *   Scene 2 (6.5–12s):  Cozy Snowy Cabin close-up (amber windows + chimney smoke)
     *   Scene 3 (12–18.8s): Sky-high tracking shot RIGHT BESIDE Santa Claus & reindeer!
     *   Scene 4 (18.8–25s): Wrapped gifts low close-up -> tilting up to fireworks
     *   Scene 5 (25s+):     Grand hero portrait framing + Wish Card
     * Automatically adjusts FOV & offsets for BOTH 16:9 laptop & 9:16 mobile!
     */
    updateCamera: function (t) {
      var w = this.container.clientWidth || window.innerWidth;
      var h = this.container.clientHeight || window.innerHeight;
      var aspect = w / Math.max(h, 1);
      var isPortrait = aspect < 0.92;
      var isLandscapeWide = aspect >= 1.15;

      // Smooth pointer parallax
      this.smoothPtrX = lerp(this.smoothPtrX, this.pointerX, 0.04);
      this.smoothPtrY = lerp(this.smoothPtrY, this.pointerY, 0.04);

      var targetFov = isPortrait ? 58 : 44;
      var baseDist = isPortrait ? 20.5 : 16.5;
      var cx, cy, cz, tx, ty, tz;

      if (!this.started) {
        // Gentle moody midnight backdrop behind Act 0 Gift Curtain
        var idle = this.elapsedTotal * 0.14;
        cx = Math.sin(idle) * 3.8;
        cy = 4.4 + Math.sin(idle * 0.7) * 0.25;
        cz = baseDist + 2.2;
        tx = 0;
        ty = isPortrait ? 3.2 : 4.2;
        tz = -2;
      } else if (t < 8.4) {
        // SCENE 1 (0 -> 8.4s): Watch the realistic Christmas Tree magically BUILD itself!
        var p1Build = smoothstep(0.0, 5.8, t);
        var p1Star = smoothstep(6.4, 8.4, t);
        targetFov = isPortrait ? 55 : 43;
        var ang1 = lerp(-0.48, 0.22, p1Build);
        var dist1 = lerp(isPortrait ? 18.8 : 14.4, isPortrait ? 15.8 : 12.2, p1Build) - p1Star * 0.4;
        cx = Math.sin(ang1) * dist1 + this.smoothPtrX * 0.35;
        cy = lerp(1.65, 3.6, p1Build) + p1Star * 1.1 - this.smoothPtrY * 0.18;
        cz = Math.cos(ang1) * dist1;
        tx = 0.0;
        ty = lerp(2.3, 4.8, p1Build) + p1Star * 2.2;
        tz = 0.0;
      } else if (t < 11.4) {
        // SCENE 2 (8.4 -> 11.4s): Pull back smoothly to show the ENTIRE finished,
        // fully glowing Christmas Tree head-to-toe in all its midnight glory!
        var pHold = smoothstep(8.4, 10.0, t);
        targetFov = isPortrait ? 58 : 44;
        cx = lerp(Math.sin(0.22) * (isPortrait ? 15.4 : 11.8), 0.6, pHold) + this.smoothPtrX * 0.4;
        cy = lerp(4.7, 3.85, pHold) - this.smoothPtrY * 0.2;
        cz = lerp(isPortrait ? 15.4 : 11.8, isPortrait ? 20.6 : 16.4, pHold);
        tx = 0.0;
        ty = lerp(7.0, 4.35, pHold); // Full tree from gifts base right to glowing North Star!
        tz = 0.0;
      } else if (t < 18.6 && this.config.features.showSanta && this.refs.santaRig) {
        // SCENE 3 (11.1 -> 18.6s): Snappy lock-on to Santa entering off-screen
        // -> brisk descent -> landing right outside the glowing log cabin!
        var pFlyIn = smoothstep(11.1, 12.2, t);
        var pSettle = smoothstep(15.6, 18.6, t);
        targetFov = isPortrait ? 55 : 41;
        var sp = this.refs.santaRig.position;
        var midX = sp.x + lerp(2.6, 3.0, pSettle);
        var midY = sp.y + lerp(1.05, 1.32, pSettle);
        var midZ = sp.z + lerp(0.0, -0.8, pSettle);

        var orbitAng = lerp(0.56, -0.18, smoothstep(11.8, 18.4, t));
        var orbitDist = lerp(isPortrait ? 17.6 : 11.8, isPortrait ? 17.0 : 12.4, pSettle);
        var targetCx = midX + Math.sin(orbitAng) * orbitDist + this.smoothPtrX * 0.35;
        var targetCy = midY + lerp(0.85, 1.15, pSettle) - this.smoothPtrY * 0.2;
        var targetCz = midZ + Math.cos(orbitAng) * orbitDist;

        cx = lerp(0.6, targetCx, pFlyIn);
        cy = lerp(3.85, targetCy, pFlyIn);
        cz = lerp(isPortrait ? 20.6 : 16.4, targetCz, pFlyIn);
        tx = lerp(0.0, midX + pSettle * 0.8, pFlyIn);
        ty = lerp(4.35, midY + pSettle * 0.25, pFlyIn);
        tz = lerp(0.0, midZ - pSettle * 1.4, pFlyIn);
      } else if (t < 24.4 && this.config.features.showSanta && this.config.features.showCabin && this.refs.doorWorldPos) {
        // SCENE 4 (18.6 -> 24.4s): UNOBSTRUCTED FAR-RIGHT SIDE VIEW (past all reindeer!)
        // Positioned cleanly beyond the reindeer team on the open right snowy yard,
        // looking back straight into the glowing cabin doorway, Santa walking up,
        // bending down to place the 3 sparkling gifts, and waving — ZERO blockage!
        var pSideIn = smoothstep(18.4, 19.3, t);
        var pSettle = smoothstep(19.3, 24.0, t);
        targetFov = isPortrait ? 52 : 39;
        var dp = this.refs.doorWorldPos;

        // Open right side beyond reindeer noses (reindeer end at x ~10.1, z ~-7.2)
        var sCx = lerp(13.6, 12.2, pSettle) + this.smoothPtrX * 0.25;
        var sCy = dp.y + lerp(2.15, 1.78, pSettle) - this.smoothPtrY * 0.14;
        var sCz = lerp(-9.4, -8.8, pSettle);

        // Look straight across the open porch straight at Santa & doorstep gifts!
        var sTx = dp.x - lerp(1.05, 0.25, smoothstep(19.0, 21.8, t));
        var sTy = dp.y + lerp(1.05, 0.92, smoothstep(20.6, 22.0, t));
        var sTz = dp.z + 0.18;

        cx = lerp(3.8, sCx, pSideIn);
        cy = lerp(2.6, sCy, pSideIn);
        cz = lerp(2.0, sCz, pSideIn);
        tx = lerp(6.2, sTx, pSideIn);
        ty = lerp(2.0, sTy, pSideIn);
        tz = lerp(-10.8, sTz, pSideIn);
      } else if (this.config.features.showCabin && this.refs.doorWorldPos) {
        // SCENE 5 & SCENE 6 (24.4s+): Stay smoothly on this EXACT front-cabin angle!
        // No black cut & no jump back to tree — gentle living breathing hold while
        // "Open First Gift" & Wish Card appear right over the open glowing doorway!
        var pFront = smoothstep(24.4, 25.8, t);
        var pEase = smoothstep(25.8, 30.8, t);
        var breath = t > 30.8 ? Math.sin((t - 30.8) * 0.35) * 0.28 : 0;
        targetFov = isPortrait ? 56 : 44;
        var dwp = this.refs.doorWorldPos;

        var fCx = dwp.x - lerp(3.4, 2.2, pEase) + breath + this.smoothPtrX * 0.3;
        var fCy = dwp.y + lerp(2.1, 2.25, pEase) - this.smoothPtrY * 0.16;
        var fCz = dwp.z + (isPortrait ? 11.4 : 8.8) + pEase * 1.1;

        var fTx = dwp.x + lerp(0.4, 0.9, pEase);
        var fTy = dwp.y + lerp(1.5, 2.05, pEase);
        var fTz = dwp.z - 1.0;

        cx = lerp(12.2, fCx, pFront);
        cy = lerp(1.78, fCy, pFront);
        cz = lerp(-8.8, fCz, pFront);
        tx = lerp(dwp.x - 0.25, fTx, pFront);
        ty = lerp(0.92, fTy, pFront);
        tz = lerp(dwp.z + 0.18, fTz, pFront);

        // Smoothly pull back to the GRAND FULL-VILLAGE VIEW when user clicks Back from 1st Gift!
        this.fullViewBlend = lerp(this.fullViewBlend || 0, this.fullViewTarget || 0, 0.045);
        if (this.fullViewBlend > 0.002) {
          var fb = this.fullViewBlend;
          var orbitV = Math.sin(this.elapsedTotal * 0.18) * 1.4;
          var vCx = (isPortrait ? 1.8 : 0.8) + orbitV + this.smoothPtrX * 0.45;
          var vCy = (isPortrait ? 4.8 : 4.2) - this.smoothPtrY * 0.2;
          var vCz = isPortrait ? 23.6 : 19.2;
          var vTx = isPortrait ? 1.8 : 2.1;
          var vTy = isPortrait ? 3.2 : 3.6;
          var vTz = -5.6;
          cx = lerp(cx, vCx, fb);
          cy = lerp(cy, vCy, fb);
          cz = lerp(cz, vCz, fb);
          tx = lerp(tx, vTx, fb);
          ty = lerp(ty, vTy, fb);
          tz = lerp(tz, vTz, fb);
        }
      } else {
        // Fallback if cabin is disabled
        var orbit = (t - 24.4) * 0.14;
        targetFov = isPortrait ? 58 : 44;
        var wishTargetX = isLandscapeWide ? 2.55 : 0.0;
        var wishTargetY = isPortrait ? 1.9 : 4.2;
        var wishDist = isPortrait ? baseDist + 3.6 : baseDist + 1.8;

        cx = Math.sin(orbit) * 2.1 + (isLandscapeWide ? 1.2 : 0) + this.smoothPtrX * 0.6;
        cy = (isPortrait ? 4.3 : 3.9) - this.smoothPtrY * 0.25;
        cz = wishDist;
        tx = wishTargetX;
        ty = wishTargetY;
        tz = 0;
      }

      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov = lerp(this.camera.fov, targetFov, 0.14);
        this.camera.updateProjectionMatrix();
      }

      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(tx, ty, tz);
    },

    fireCue: function (name) {
      if (this.cuesFired[name]) return;
      this.cuesFired[name] = true;
      if (this.onTimelineCue) this.onTimelineCue(name);
    },

    animate: function () {
      if (!this.running) return;
      this.frameHandle = requestAnimationFrame(this.animate.bind(this));

      var dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsedTotal += dt;

      if (this.started) {
        this.experienceTime += dt;
      }

      // Dynamic FPS guard: auto-drop DPR once if a very slow phone struggles
      this.adaptiveTimer += dt;
      this.adaptiveFrames += 1;
      if (this.adaptiveTimer >= 3.0) {
        var avgFps = this.adaptiveFrames / this.adaptiveTimer;
        if (avgFps < 24 && this.renderer && this.renderer.getPixelRatio() > 0.85) {
          this.renderer.setPixelRatio(Math.max(0.85, this.renderer.getPixelRatio() * 0.82));
        }
        this.adaptiveTimer = 0;
        this.adaptiveFrames = 0;
      }

      var t = this.experienceTime;

      // Smooth Continuous Storyboard Cues (Tree Build -> Full Tree -> Glide to Santa -> Gifts/Fireworks -> Wish)
      if (this.started) {
        if (t >= 0.2) this.fireCue("scene1_tree");
        if (t >= 5.1) this.fireCue("tree_lights_on");
        if (t >= 7.1) this.fireCue("star_ignite");
        if (t >= 8.4) this.fireCue("scene2_full_tree");
        if (t >= 11.1) this.fireCue("scene3_santa");
        if (t >= 17.4) this.fireCue("santa_landed");
        if (t >= 18.6) this.fireCue("scene4_door_delivery");
        if (t >= 21.15) this.fireCue("gifts_placed_chime");
        if (t >= 24.4) this.fireCue("scene5_door_open");
        if (t >= 27.4) this.fireCue("fireworks_start");
        if (t >= 30.4) this.fireCue("scene5_wish");
      }

      // Sky shaders
      if (this.refs.starFieldMat) {
        this.refs.starFieldMat.uniforms.uTime.value = this.elapsedTotal;
      }
      if (this.refs.auroraMat) {
        this.refs.auroraMat.uniforms.uTime.value = this.elapsedTotal;
      }

      // Drifting clouds
      for (var i = 0; i < this.refs.clouds.length; i++) {
        var cl = this.refs.clouds[i];
        cl.position.x += cl.userData.speed * dt;
        if (cl.position.x > 46) cl.position.x = -46;
      }

      // Extension update hooks (Steps 3 & 4)
      if (typeof this.updateHeroElements === "function") {
        this.updateHeroElements(dt, t);
      }
      if (typeof this.updateAtmosphere === "function") {
        this.updateAtmosphere(dt, t);
      }
      if (typeof this.updateSanta3D === "function") {
        this.updateSanta3D(dt, t);
      }

      this.updateCamera(t);
      this.renderer.render(this.scene, this.camera);
    },

    getCanvas: function () {
      return this.renderer ? this.renderer.domElement : null;
    },

    destroy: function () {
      this.running = false;
      if (this.frameHandle) cancelAnimationFrame(this.frameHandle);
      window.removeEventListener("resize", this._boundResize);
      window.removeEventListener("pointermove", this._boundPointer);
      if (this.renderer) {
        this.renderer.dispose();
      }
    },
  };

  // Expose internal helpers for modular scene extensions (Steps 3 & 4)
  ChristmasScene._helpers = {
    mulberry32: mulberry32,
    lerp: lerp,
    clamp01: clamp01,
    smoothstep: smoothstep,
    getTerrainHeight: getTerrainHeight,
    createGlowTexture: createGlowTexture,
  };

  window.ChristmasScene = ChristmasScene;
})();
