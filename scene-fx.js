/**
 * SaklinCodes Gifts — 100% GPU-Driven GLSL Snowfall, Ground Ice Sparkles,
 * Floating Warm Bokeh Orbs & Midnight Celebration Fireworks.
 * ZERO per-frame CPU snow loops or VBO uploads = locked silky 60 FPS!
 */

(function () {
  "use strict";

  var CS = window.ChristmasScene;
  if (!CS) return;
  var H = CS._helpers;

  // -----------------------------------------------------------------------
  // 100% GPU-Driven 3-Layer Depth-of-Field Snowfall (GLSL ShaderMaterial)
  // -----------------------------------------------------------------------
  CS.buildSnowfall = function () {
    var rnd = H.mulberry32(9191);
    var intensity = this.config.snowIntensity || "classic";
    var mult = intensity === "heavy" ? 1.35 : intensity === "gentle" ? 0.65 : 1.0;
    var pr = Math.min(window.devicePixelRatio || 1, this.q.maxDpr);

    var layerSpecs = [
      {
        count: Math.round(this.q.snowBack * mult),
        spreadX: 60, spreadY: 32, spreadZ: 50, offsetZ: -15,
        size: 10.0, speed: 1.05 * mult, drift: 0.65, opacity: 0.56, tex: this.refs.flakeTex,
      },
      {
        count: Math.round(this.q.snowMid * mult),
        spreadX: 38, spreadY: 22, spreadZ: 30, offsetZ: 2,
        size: 15.0, speed: 1.65 * mult, drift: 1.05, opacity: 0.82, tex: this.refs.flakeTex,
      },
      {
        count: Math.round(this.q.snowFront * mult),
        spreadX: 18, spreadY: 13, spreadZ: 10, offsetZ: 12,
        size: 46.0, speed: 2.35 * mult, drift: 1.5, opacity: 0.32, tex: this.refs.bokehTex,
      },
    ];

    this.refs.snowShaders = [];
    for (var li = 0; li < layerSpecs.length; li++) {
      var sp = layerSpecs[li];
      var pos = new Float32Array(sp.count * 3);
      var seed = new Float32Array(sp.count * 2); // speed mult, phase

      for (var i = 0; i < sp.count; i++) {
        pos[i * 3] = (rnd() - 0.5) * sp.spreadX;
        pos[i * 3 + 1] = rnd() * sp.spreadY;
        pos[i * 3 + 2] = (rnd() - 0.5) * sp.spreadZ + sp.offsetZ;
        seed[i * 2] = 0.72 + rnd() * 0.62;
        seed[i * 2 + 1] = rnd() * Math.PI * 2;
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 2));

      var mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uMap: { value: sp.tex },
          uSpreadX: { value: sp.spreadX },
          uSpreadY: { value: sp.spreadY },
          uSpeed: { value: sp.speed },
          uDrift: { value: sp.drift },
          uSize: { value: sp.size * pr },
          uOpacity: { value: sp.opacity },
        },
        vertexShader: [
          "attribute vec2 aSeed;",
          "uniform float uTime;",
          "uniform float uSpreadX;",
          "uniform float uSpreadY;",
          "uniform float uSpeed;",
          "uniform float uDrift;",
          "uniform float uSize;",
          "void main() {",
          "  vec3 p = position;",
          "  float sp = uSpeed * aSeed.x;",
          "  float ph = aSeed.y;",
          "  p.y = mod(p.y - uTime * sp, uSpreadY) - 1.0;",
          "  float xDrift = uTime * 0.25 * uDrift + sin(uTime * 0.65 + ph) * 0.85 * uDrift;",
          "  p.x = mod(p.x + xDrift + uSpreadX * 0.5, uSpreadX) - uSpreadX * 0.5;",
          "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
          "  gl_PointSize = clamp(uSize * (16.0 / max(1.0, -mv.z)), 1.5, 48.0);",
          "  gl_Position = projectionMatrix * mv;",
          "}",
        ].join("\n"),
        fragmentShader: [
          "uniform sampler2D uMap;",
          "uniform float uOpacity;",
          "void main() {",
          "  vec4 tex = texture2D(uMap, gl_PointCoord);",
          "  gl_FragColor = vec4(vec3(0.92, 0.96, 1.0), tex.a * uOpacity);",
          "}",
        ].join("\n"),
      });

      this.scene.add(new THREE.Points(geo, mat));
      this.refs.snowShaders.push(mat);
    }

    // Ground crystalline snow sparkles
    var sc = this.q.snowSparkles;
    var sPos = new Float32Array(sc * 3);
    var sPhase = new Float32Array(sc);
    for (var si = 0; si < sc; si++) {
      var ang = rnd() * Math.PI * 2;
      var rad = 2.0 + Math.pow(rnd(), 0.75) * 19.0;
      var sx = Math.cos(ang) * rad;
      var sz = Math.sin(ang) * rad + 2.0;
      sPos[si * 3] = sx;
      sPos[si * 3 + 1] = H.getTerrainHeight(sx, sz) + 0.08;
      sPos[si * 3 + 2] = sz;
      sPhase[si] = rnd() * Math.PI * 2;
    }

    var spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    spGeo.setAttribute("aPhase", new THREE.BufferAttribute(sPhase, 1));

    var spMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pr },
      },
      vertexShader: [
        "attribute float aPhase;",
        "uniform float uTime;",
        "uniform float uPixelRatio;",
        "varying float vAlpha;",
        "void main() {",
        "  float blink = pow(max(0.0, sin(uTime * 2.2 + aPhase * 9.0)), 6.0);",
        "  vAlpha = blink;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = (2.2 + blink * 3.0) * uPixelRatio * (120.0 / max(1.0, -mv.z));",
        "  gl_Position = projectionMatrix * mv;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "varying float vAlpha;",
        "void main() {",
        "  float d = length(gl_PointCoord - vec2(0.5));",
        "  if (d > 0.5) discard;",
        "  float a = smoothstep(0.5, 0.0, d);",
        "  gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), a * a * vAlpha * 0.9);",
        "}",
      ].join("\n"),
    });

    var sparkles = new THREE.Points(spGeo, spMat);
    this.scene.add(sparkles);
    this.refs.groundSparkles = sparkles;
  };

  // -----------------------------------------------------------------------
  // 100% GPU-Driven Floating Warm Golden Bokeh Orbs
  // -----------------------------------------------------------------------
  CS.buildBokehOrbs = function () {
    var rnd = H.mulberry32(7331);
    var count = this.q.bokehOrbs;
    var pos = new Float32Array(count * 3);
    var phase = new Float32Array(count);

    for (var i = 0; i < count; i++) {
      var ang = rnd() * Math.PI * 2;
      var rad = 2.8 + rnd() * 7.8;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = 0.5 + rnd() * 8.5;
      pos[i * 3 + 2] = Math.sin(ang) * rad;
      phase[i] = rnd() * Math.PI * 2;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

    var pr = Math.min(window.devicePixelRatio || 1, this.q.maxDpr);
    var mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.08 },
        uMap: { value: this.refs.glowTex },
        uSize: { value: 24.0 * pr },
      },
      vertexShader: [
        "attribute float aPhase;",
        "uniform float uTime;",
        "uniform float uSize;",
        "void main() {",
        "  vec3 p = position;",
        "  p.y = mod(p.y + uTime * 0.35, 9.5) + 0.35;",
        "  p.x += sin(uTime * 0.55 + aPhase) * 0.45;",
        "  p.z += cos(uTime * 0.45 + aPhase) * 0.45;",
        "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
        "  gl_PointSize = clamp(uSize * (12.0 / max(1.0, -mv.z)), 2.0, 32.0);",
        "  gl_Position = projectionMatrix * mv;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D uMap;",
        "uniform float uOpacity;",
        "void main() {",
        "  vec4 t = texture2D(uMap, gl_PointCoord);",
        "  gl_FragColor = vec4(vec3(1.0, 0.84, 0.52), t.a * uOpacity);",
        "}",
      ].join("\n"),
    });

    this.scene.add(new THREE.Points(geo, mat));
    this.refs.bokehShader = mat;
  };

  // -----------------------------------------------------------------------
  // Tasteful Distant Celebration Fireworks
  // -----------------------------------------------------------------------
  CS.spawnFirework = function () {
    if (!this.config.features.showFireworks) return;
    if (this.refs.fireworks.length >= this.q.maxFireworks) return;

    var palette = this.theme.fireworkPalette || [0xffd27d, 0xfff2cf, 0xff8a65];
    var colorHex = palette[Math.floor(Math.random() * palette.length)];
    var count = this.qualityName === "lite" ? 32 : 54;

    var side = Math.random() > 0.5 ? 1 : -1;
    var ox = side * (5.5 + Math.random() * 11.5);
    var oy = 11.2 + Math.random() * 6.0;
    var oz = -32 - Math.random() * 10;

    var positions = new Float32Array(count * 3);
    var velocities = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var u = Math.random();
      var v = Math.random();
      var theta = u * 2.0 * Math.PI;
      var phi = Math.acos(2.0 * v - 1.0);
      var speed = 3.2 + Math.random() * 4.4;
      positions[i * 3] = ox;
      positions[i * 3 + 1] = oy;
      positions[i * 3 + 2] = oz;
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.cos(phi) * speed;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    var mat = new THREE.PointsMaterial({
      map: this.refs.glowTex,
      size: 0.95,
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });

    var pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.refs.fireworks.push({ mesh: pts, vel: velocities, age: 0, maxAge: 2.0 + Math.random() * 0.6 });
  };

  // -----------------------------------------------------------------------
  // Ultra-Light Per-Frame Update (Zero CPU Snow Loops!)
  // -----------------------------------------------------------------------
  CS.updateAtmosphere = function (dt, t) {
    var refs = this.refs;

    if (refs.snowShaders) {
      for (var i = 0; i < refs.snowShaders.length; i++) {
        refs.snowShaders[i].uniforms.uTime.value = this.elapsedTotal;
      }
    }
    if (refs.groundSparkles && refs.groundSparkles.material) {
      refs.groundSparkles.material.uniforms.uTime.value = this.elapsedTotal;
    }
    if (refs.bokehShader) {
      refs.bokehShader.uniforms.uTime.value = this.elapsedTotal;
      refs.bokehShader.uniforms.uOpacity.value = this.started ? H.smoothstep(1.6, 5.5, t) * 0.62 : 0.1;
    }

    if (this.started && t >= 27.4 && this.config.features.showFireworks) {
      refs.fireworkTimer -= dt;
      if (refs.fireworkTimer <= 0) {
        this.spawnFirework();
        refs.fireworkTimer = t < 32.8 ? 1.15 + Math.random() * 0.7 : 2.8 + Math.random() * 1.8;
      }
    }

    for (var fi = refs.fireworks.length - 1; fi >= 0; fi--) {
      var fw = refs.fireworks[fi];
      fw.age += dt;
      if (fw.age >= fw.maxAge) {
        this.scene.remove(fw.mesh);
        fw.mesh.geometry.dispose();
        fw.mesh.material.dispose();
        refs.fireworks.splice(fi, 1);
        continue;
      }
      var fAttr = fw.mesh.geometry.attributes.position;
      var fArr = fAttr.array;
      var drag = Math.pow(0.28, dt);
      for (var pi = 0; pi < fAttr.count; pi++) {
        var idx3 = pi * 3;
        fw.vel[idx3] *= drag;
        fw.vel[idx3 + 1] = fw.vel[idx3 + 1] * drag - 2.1 * dt;
        fw.vel[idx3 + 2] *= drag;
        fArr[idx3] += fw.vel[idx3] * dt;
        fArr[idx3 + 1] += fw.vel[idx3 + 1] * dt;
        fArr[idx3 + 2] += fw.vel[idx3 + 2] * dt;
      }
      fAttr.needsUpdate = true;
      var ln = fw.age / fw.maxAge;
      fw.mesh.material.opacity = (1 - ln * ln) * 0.92;
    }
  };
})();
