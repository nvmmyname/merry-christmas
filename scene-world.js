/**
 * SaklinCodes Gifts — True 3D Sculpted Lush Christmas Tree
 * + Cozy Snowy Log Cabin + Wrapped Satin-Ribbon Gifts
 * ---------------------------------------------------------------------
 * Zero flat paper planes, zero zebra stripes, zero blotchy speckles!
 * Every tier is a 3D vertex-sculpted organic scalloped Nordmann Fir whorl
 * with rich deep-emerald vertex shading, delicate moonlit ridge frost,
 * metal-capped glass baubles, warm golden garlands & glowing fairy lights.
 */

(function () {
  "use strict";

  var CS = window.ChristmasScene;
  if (!CS) return;
  var H = CS._helpers;

  // -----------------------------------------------------------------------
  // Procedural 3D Sculpted Scalloped Evergreen Bough Whorl Geometry
  // Produces thick, drooping, organically ruffled 3D pine branch tiers
  // with smooth rich dark-emerald -> soft frosted-ridge vertex colors!
  // -----------------------------------------------------------------------
  function createSculptedWhorlGeometry(lobes, radialSegs, heightSegs, seed) {
    var rnd = H.mulberry32(seed || 101);
    var radiusTop = 0.08;
    var radiusBottom = 1.0;
    var height = 1.0;

    var geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegs, heightSegs, false);
    // Move origin cleanly to bottom of tier? Keep center around middle so scaling is symmetric
    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);

    var deepCol = new THREE.Color(0x04170f);   // velvety shadow underside
    var pineCol = new THREE.Color(0x0b3321);   // rich Nordmann Fir body
    var midCol = new THREE.Color(0x144b32);    // soft lit evergreen needle tips
    var frostCol = new THREE.Color(0x7c9ab8);  // delicate moonlit night snow kiss (never harsh camo!)
    var tmpCol = new THREE.Color();

    // Random subtle per-lobe variation so no two branches look robotic
    var lobeVar = [];
    for (var l = 0; l < lobes; l++) {
      lobeVar.push(0.9 + rnd() * 0.2);
    }

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i); // -0.5 bottom -> +0.5 top
      var z = pos.getZ(i);
      var r = Math.sqrt(x * x + z * z);

      // u = 0 at apex -> 1 at wide drooping outer rim
      var u = H.clamp01(0.5 - y);

      if (r > 0.001) {
        var ang = Math.atan2(z, x);
        var normAng = (ang + Math.PI) / (Math.PI * 2);
        var lIdx = Math.floor(normAng * lobes) % lobes;

        // Soft rounded scalloped pine branch fingers radiating outward
        var wave = Math.cos(ang * lobes) * 0.5 + 0.5;
        var scallop = Math.pow(wave, 0.72);
        var flare = H.lerp(0.84, 1.18, scallop) * lobeVar[lIdx];

        // Gentle parabolic bell fullness + natural outward droop near bottom
        var bellCurve = Math.pow(u, 0.78);
        var targetR = r * flare * H.lerp(1.0, 1.06, bellCurve);
        var scaleR = targetR / r;

        var nx = x * scaleR;
        var nz = z * scaleR;
        // Outer scalloped branch tips droop softly under snow weight!
        var droop = -Math.pow(u, 1.6) * (0.28 + scallop * 0.22);
        var ny = y + droop;

        pos.setXYZ(i, nx, ny, nz);

        // Rich painterly 3D shading baked into vertex colors!
        if (y < -0.44) {
          // Deep shadowed underside
          tmpCol.copy(deepCol);
        } else {
          tmpCol.copy(pineCol).lerp(midCol, scallop * 0.65 * u + (1 - u) * 0.2);
          // Delicate soft frost dusting ONLY on upper exposed outer ridges
          var ridgeFrost = H.smoothstep(0.32, 0.92, u) * Math.pow(scallop, 2.2) * (1 - H.smoothstep(0.88, 1.0, u) * 0.35);
          tmpCol.lerp(frostCol, ridgeFrost * 0.58);
          // Darken inner core tucked under the tier above
          tmpCol.lerp(deepCol, (1 - u) * 0.55);
        }
      } else {
        tmpCol.copy(y > 0 ? pineCol : deepCol);
      }

      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function createBarkTexture() {
    var c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext("2d");
    var rnd = H.mulberry32(3399);
    ctx.fillStyle = "#2b1a10";
    ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 64; i++) {
      ctx.fillStyle = rnd() > 0.5 ? "rgba(18,10,5,0.55)" : "rgba(74,48,30,0.42)";
      ctx.fillRect(rnd() * 128, 0, 2 + rnd() * 4, 128);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // -----------------------------------------------------------------------
  // Grand 3D Sculpted Nordmann Fir Christmas Tree (Zero Overdraw!)
  // -----------------------------------------------------------------------
  CS.buildHeroTree = function () {
    var rnd = H.mulberry32(2512);
    var group = new THREE.Group();
    group.position.set(0, H.getTerrainHeight(0, 0), 0);

    var q = this.q;
    var treeHeight = 8.65;
    var baseRadius = 3.1;

    // 1. Textured Cedar Bark Trunk (visible cleanly beneath lowest boughs!)
    var trunkMat = new THREE.MeshLambertMaterial({ map: createBarkTexture() });
    var trunkGeo = new THREE.CylinderGeometry(0.11, 0.42, treeHeight * 0.92, 12);
    trunkGeo.translate(0, treeHeight * 0.46, 0);
    var trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.scale.set(1, 0.01, 1);
    group.add(trunk);
    this.refs.treeTrunk = trunk;

    // Soft sculpted snow skirt around the base of the trunk
    var baseSnow = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 16, 10),
      new THREE.MeshLambertMaterial({ color: 0x6f8ab0 })
    );
    baseSnow.scale.set(1.85, 0.22, 1.85);
    baseSnow.position.y = 0.05;
    group.add(baseSnow);

    // 2. True 3D Sculpted Scalloped Evergreen Tiers (11–13 lush overlapping whorls!)
    // Zero alpha-test overdraw = silky locked 60 FPS + ZERO black zebra stripes!
    var whorlGeoA = createSculptedWhorlGeometry(11, 44, 5, 111);
    var whorlGeoB = createSculptedWhorlGeometry(9, 36, 5, 222);
    var whorlMat = new THREE.MeshLambertMaterial({
      vertexColors: true,
    });

    var tierCount = this.qualityName === "lite" ? 10 : 12;
    var treeTiers = [];
    for (var ti = 0; ti < tierCount; ti++) {
      var u = ti / (tierCount - 1); // 0 bottom -> 1 crown
      // Start at y = 1.68 so colorful satin-ribbon wrapped gifts show proudly underneath!
      var y = H.lerp(1.68, treeHeight - 0.52, u);
      var rad = baseRadius * Math.pow(1 - u, 0.88) + 0.28;
      var h = H.lerp(1.95, 1.38, u);

      var mesh = new THREE.Mesh(ti % 2 === 0 ? whorlGeoA : whorlGeoB, whorlMat);
      mesh.position.y = y;
      mesh.rotation.y = ti * 0.58 + (rnd() - 0.5) * 0.2;
      mesh.scale.set(0.001, 0.001, 0.001);
      group.add(mesh);

      treeTiers.push({
        obj: mesh,
        tx: rad,
        ty: h,
        tz: rad,
        baseRy: mesh.rotation.y,
        start: H.lerp(0.85, 3.85, u),
      });
    }
    this.refs.treeTiers = treeTiers;

    // 3. Soft Glowing Golden Beaded Garland Spirals (live drawn in Scene 1!)
    var garlandPoints = [];
    var turns = 5.2;
    var segs = Math.max(56, q.garlandSegs);
    for (var gi = 0; gi <= segs; gi++) {
      var gu = gi / segs;
      var gy = H.lerp(1.38, treeHeight - 0.55, gu);
      // Matches the outer scalloped bell silhouette precisely
      var gr = (baseRadius * Math.pow(1 - gu, 0.87) + 0.34) * 1.03;
      var gAng = gu * Math.PI * 2 * turns;
      var sag = Math.abs(Math.sin(gAng * 4.5)) * 0.16 * (1 - gu * 0.5);
      garlandPoints.push(new THREE.Vector3(Math.cos(gAng) * gr, gy - sag, Math.sin(gAng) * gr));
    }
    var garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
    var garlandGeo = new THREE.TubeGeometry(garlandCurve, segs * 2, 0.036, 6, false);
    var garlandTotalIdx = garlandGeo.index ? garlandGeo.index.count : garlandGeo.attributes.position.count;
    garlandGeo.setDrawRange(0, 0);
    var garland = new THREE.Mesh(
      garlandGeo,
      new THREE.MeshStandardMaterial({
        color: 0xf7d278,
        emissive: 0x82590e,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.9,
      })
    );
    group.add(garland);
    this.refs.treeGarland = garland;
    this.refs.treeGarlandTotalIdx = garlandTotalIdx;

    // 4. Glossy Glass & Metallic Baubles with Gold Hanging Caps (ONLY 2 GPU DRAW CALLS!)
    var baubleCount = Math.max(48, q.baubles);
    var baubleGeo = new THREE.SphereGeometry(0.155, 14, 12);
    var capGeo = new THREE.CylinderGeometry(0.044, 0.05, 0.058, 8);
    var baubleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.78,
      emissive: 0x181008,
      emissiveIntensity: 0.25,
    });
    var capMat = new THREE.MeshStandardMaterial({
      color: 0xe8c064,
      metalness: 0.9,
      roughness: 0.2,
    });

    var baubleInst = new THREE.InstancedMesh(baubleGeo, baubleMat, baubleCount);
    var capInst = new THREE.InstancedMesh(capGeo, capMat, baubleCount);
    var palette = this.theme.baublePalette;
    var tmpColor = new THREE.Color();
    var baubleItems = [];

    for (var oi = 0; oi < baubleCount; oi++) {
      var ou = Math.pow(rnd(), 0.9) * 0.85 + 0.05;
      var oy = H.lerp(1.42, treeHeight - 0.75, ou);
      var oRad = (baseRadius * Math.pow(1 - ou, 0.87) + 0.26) * (0.94 + rnd() * 0.14);
      var oAng = rnd() * Math.PI * 2;
      var oSize = H.lerp(1.16, 0.64, ou) * (0.84 + rnd() * 0.32);

      tmpColor.setHex(palette[oi % palette.length]);
      baubleInst.setColorAt(oi, tmpColor);

      baubleItems.push({
        x: Math.cos(oAng) * oRad,
        y: oy,
        z: Math.sin(oAng) * oRad,
        s: oSize,
        start: H.lerp(4.0, 5.35, ou) + rnd() * 0.25,
      });
    }
    if (baubleInst.instanceColor) baubleInst.instanceColor.needsUpdate = true;
    group.add(baubleInst);
    group.add(capInst);
    this.refs.baubleInst = baubleInst;
    this.refs.capInst = capInst;
    this.refs.baubleItems = baubleItems;
    this.refs._tmpObj = new THREE.Object3D();

    // 5. Lush Warm Twinkling Fairy Lights (300+ crisp glowing bulbs!)
    var lightCount = Math.max(260, q.fairyLights + 40);
    var lPos = new Float32Array(lightCount * 3);
    var lCol = new Float32Array(lightCount * 3);
    var lPhase = new Float32Array(lightCount);
    var lSize = new Float32Array(lightCount);
    var lHeightNorm = new Float32Array(lightCount);

    var lightPalette = [
      new THREE.Color(this.theme.treeLightPrimary),
      new THREE.Color(this.theme.treeLightSecondary),
      new THREE.Color(this.theme.treeLightAccent),
    ];

    for (var li = 0; li < lightCount; li++) {
      var lu = li / (lightCount - 1);
      var ly = H.lerp(1.22, treeHeight - 0.28, lu);
      var lRad = (baseRadius * Math.pow(1 - lu, 0.87) + 0.36) * (0.94 + rnd() * 0.14);
      var lAng = lu * Math.PI * 2 * 11.5 + (rnd() - 0.5) * 0.4;
      lPos[li * 3] = Math.cos(lAng) * lRad;
      lPos[li * 3 + 1] = ly + (rnd() - 0.5) * 0.12;
      lPos[li * 3 + 2] = Math.sin(lAng) * lRad;

      var lc = lightPalette[li % lightPalette.length];
      lCol[li * 3] = lc.r;
      lCol[li * 3 + 1] = lc.g;
      lCol[li * 3 + 2] = lc.b;

      lPhase[li] = rnd() * Math.PI * 2;
      lSize[li] = H.lerp(3.1, 1.85, lu) * (0.82 + rnd() * 0.5);
      lHeightNorm[li] = lu;
    }

    var fairyGeo = new THREE.BufferGeometry();
    fairyGeo.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
    fairyGeo.setAttribute("aColor", new THREE.BufferAttribute(lCol, 3));
    fairyGeo.setAttribute("aPhase", new THREE.BufferAttribute(lPhase, 1));
    fairyGeo.setAttribute("aSize", new THREE.BufferAttribute(lSize, 1));
    fairyGeo.setAttribute("aHeight", new THREE.BufferAttribute(lHeightNorm, 1));

    var fairyMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIgniteProgress: { value: -0.1 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, q.maxDpr) },
      },
      vertexShader: [
        "attribute vec3 aColor;",
        "attribute float aPhase;",
        "attribute float aSize;",
        "attribute float aHeight;",
        "uniform float uTime;",
        "uniform float uIgniteProgress;",
        "uniform float uPixelRatio;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  vColor = aColor;",
        "  float ignite = smoothstep(aHeight - 0.08, aHeight + 0.03, uIgniteProgress);",
        "  float twinkle = 0.65 + 0.35 * sin(uTime * (2.2 + mod(aPhase, 2.5)) + aPhase * 7.0);",
        "  vAlpha = ignite * twinkle * 1.12;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = aSize * (0.45 + 0.95 * ignite) * twinkle * uPixelRatio * (195.0 / max(1.0, -mv.z));",
        "  gl_Position = projectionMatrix * mv;",
        "}",
      ].join("\n"),
      fragmentShader: [
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  if (vAlpha < 0.01) discard;",
        "  float d = length(gl_PointCoord - vec2(0.5));",
        "  if (d > 0.5) discard;",
        "  float core = smoothstep(0.18, 0.0, d);",
        "  float halo = pow(smoothstep(0.5, 0.0, d), 2.1);",
        "  vec3 col = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.9);",
        "  gl_FragColor = vec4(col, (core * 0.98 + halo * 0.84) * vAlpha);",
        "}",
      ].join("\n"),
    });

    var fairyPoints = new THREE.Points(fairyGeo, fairyMat);
    group.add(fairyPoints);
    this.refs.fairyPoints = fairyPoints;
    this.refs.fairyShaderMat = fairyMat;

    // 6. Swirling Golden Builder Sparkle Ribbon (Scene 1 only!)
    var sparkCount = 64;
    var sPos = new Float32Array(sparkCount * 3);
    var sMeta = [];
    for (var si = 0; si < sparkCount; si++) {
      sPos[si * 3 + 1] = -99;
      sMeta.push({ angle: (si / sparkCount) * Math.PI * 2 * 4.0, jitter: (rnd() - 0.5) * 0.55 });
    }
    var bSparkGeo = new THREE.BufferGeometry();
    bSparkGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    var buildSparks = new THREE.Points(
      bSparkGeo,
      new THREE.PointsMaterial({
        map: this.refs.glowTex,
        size: 0.65,
        color: 0xffdc85,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    buildSparks.userData = { meta: sMeta };
    group.add(buildSparks);
    this.refs.treeBuildSparks = buildSparks;

    // 7. Radiant 3D Bethlehem / North Star Topper
    var starGroup = new THREE.Group();
    starGroup.position.set(0, treeHeight + 3.2, 0);

    var starShape = new THREE.Shape();
    for (var k = 0; k < 16; k++) {
      var sr = k % 2 === 0 ? (k % 4 === 0 ? 0.62 : 0.4) : 0.16;
      var sa = (k / 16) * Math.PI * 2 - Math.PI / 2;
      if (k === 0) starShape.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
      else starShape.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
    }
    starShape.closePath();

    var starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.032,
      bevelSegments: 2,
    });
    starGeo.center();

    var starMat = new THREE.MeshStandardMaterial({
      color: 0xffe8a8,
      emissive: 0xffc652,
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.92,
    });
    starGroup.add(new THREE.Mesh(starGeo, starMat));

    var flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.starTex,
        color: 0xffe8ad,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flare.scale.set(3.4, 3.4, 1);
    starGroup.add(flare);

    var starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.glowTex,
        color: 0xffd07a,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    starHalo.scale.set(5.0, 5.0, 1);
    starGroup.add(starHalo);

    starGroup.visible = false;
    group.add(starGroup);
    this.refs.starGroup = starGroup;
    this.refs.starHalo = starHalo;
    this.refs.starRaySprite = flare;
    this.refs.starMat = starMat;
    this.refs.treeHeight = treeHeight;
    this.refs.treeBaseRadius = baseRadius;

    this.scene.add(group);
    this.refs.treeGroup = group;

    // Seed initial finished teaser pose for Act 0 curtain
    this._applyTreeBuildPose(false, 10.0);
  };

  function easeOutBack(x) {
    var c1 = 1.35;
    var c3 = c1 + 1;
    var t = H.clamp01(x);
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  CS._applyTreeBuildPose = function (isAnimating, t) {
    var refs = this.refs;
    var d = refs._tmpObj;

    if (refs.treeTiers) {
      for (var i = 0; i < refs.treeTiers.length; i++) {
        var tr = refs.treeTiers[i];
        var prog = isAnimating ? easeOutBack((t - tr.start) / 0.65) : 1.0;
        if (prog <= 0.005) {
          tr.obj.visible = false;
        } else {
          tr.obj.visible = true;
          tr.obj.scale.set(tr.tx * prog, tr.ty * Math.min(1.0, prog), tr.tz * prog);
          // Subtle graceful spiral twist settling into place while blooming!
          tr.obj.rotation.y = tr.baseRy + (isAnimating ? (1 - H.clamp01(prog)) * 0.65 : 0);
        }
      }
    }

    if (refs.treeGarland) {
      var gProg = isAnimating ? H.smoothstep(3.85, 5.55, t) : 1.0;
      refs.treeGarland.geometry.setDrawRange(0, Math.floor(refs.treeGarlandTotalIdx * gProg));
    }

    if (refs.baubleInst && refs.capInst) {
      for (var oi = 0; oi < refs.baubleItems.length; oi++) {
        var bi = refs.baubleItems[oi];
        var op = isAnimating ? easeOutBack((t - bi.start) / 0.48) : 1.0;
        if (op <= 0.005) {
          d.scale.set(0.0001, 0.0001, 0.0001);
          d.updateMatrix();
          refs.baubleInst.setMatrixAt(oi, d.matrix);
          refs.capInst.setMatrixAt(oi, d.matrix);
        } else {
          var s = bi.s * op;
          d.position.set(bi.x, bi.y, bi.z);
          d.rotation.set(0, 0, 0);
          d.scale.set(s, s, s);
          d.updateMatrix();
          refs.baubleInst.setMatrixAt(oi, d.matrix);

          d.position.set(bi.x, bi.y + 0.16 * s, bi.z);
          d.updateMatrix();
          refs.capInst.setMatrixAt(oi, d.matrix);
        }
      }
      refs.baubleInst.instanceMatrix.needsUpdate = true;
      refs.capInst.instanceMatrix.needsUpdate = true;
    }
  };

  // -----------------------------------------------------------------------
  // Wrapped Satin-Ribbon Gift Boxes Sitting Proudly Visible Under Tree!
  // -----------------------------------------------------------------------
  CS.buildGifts = function () {
    var specs = [
      { x: -1.65, z: 2.25, w: 0.98, h: 0.64, d: 0.96, box: 0xb01e36, ribbon: 0xf6cc6e, ry: 0.35 },
      { x: -0.58, z: 2.68, w: 0.72, h: 0.5, d: 0.7, box: 0x165942, ribbon: 0xf2c968, ry: -0.25 },
      { x: 0.52, z: 2.62, w: 0.88, h: 0.58, d: 0.74, box: 0xeee5d6, ribbon: 0xb82236, ry: 0.18 },
      { x: 1.68, z: 2.1, w: 1.08, h: 0.72, d: 0.92, box: 0x1e3c68, ribbon: 0xf7d27c, ry: -0.45 },
      { x: 2.38, z: 0.95, w: 0.76, h: 0.54, d: 0.74, box: 0xc92c42, ribbon: 0xfff0d4, ry: 0.6 },
      { x: -2.42, z: 1.05, w: 0.86, h: 0.6, d: 0.8, box: 0xd9a844, ribbon: 0x94162b, ry: -0.52 },
      { x: -1.25, z: -2.1, w: 0.92, h: 0.64, d: 0.88, box: 0x1a5942, ribbon: 0xf2cb70, ry: 0.4 },
      { x: 1.05, z: -2.02, w: 0.88, h: 0.6, d: 0.84, box: 0x9c1b2f, ribbon: 0xf7d88b, ry: -0.3 },
      { x: -0.08, z: 3.16, w: 0.54, h: 0.38, d: 0.52, box: 0xf5c86b, ribbon: 0xa41c2c, ry: 0.72 },
    ];

    this.refs.giftMeshes = [];
    for (var i = 0; i < specs.length; i++) {
      var s = specs[i];
      var g = new THREE.Group();
      g.position.set(s.x, H.getTerrainHeight(s.x, s.z), s.z);
      g.rotation.y = s.ry;

      var boxMat = new THREE.MeshLambertMaterial({ color: s.box });
      var ribMat = new THREE.MeshStandardMaterial({
        color: s.ribbon,
        roughness: 0.28,
        metalness: 0.72,
      });

      var body = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, s.d), boxMat);
      body.position.y = s.h * 0.5;
      g.add(body);

      var lid = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.05, 0.1, s.d + 0.05), boxMat);
      lid.position.y = s.h - 0.03;
      g.add(lid);

      var ribA = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.07, s.h + 0.04, 0.09), ribMat);
      ribA.position.y = s.h * 0.5 + 0.01;
      g.add(ribA);

      var ribB = new THREE.Mesh(new THREE.BoxGeometry(0.09, s.h + 0.04, s.d + 0.07), ribMat);
      ribB.position.y = s.h * 0.5 + 0.01;
      g.add(ribB);

      var bowGeo = new THREE.TorusGeometry(0.11, 0.032, 6, 10);
      var bowL = new THREE.Mesh(bowGeo, ribMat);
      bowL.position.set(-0.08, s.h + 0.08, 0);
      bowL.rotation.set(0.35, 0.4, 0.65);
      g.add(bowL);

      var bowR = new THREE.Mesh(bowGeo, ribMat);
      bowR.position.set(0.08, s.h + 0.08, 0);
      bowR.rotation.set(0.35, -0.4, -0.65);
      g.add(bowR);

      this.scene.add(g);
      this.refs.giftMeshes.push(g);
    }
  };

  // -----------------------------------------------------------------------
  // Cozy Snowy Wooden Log Cabin with Glowing Windows, Icicles & Smoke
  // -----------------------------------------------------------------------
  CS.buildCabin = function () {
    var rnd = H.mulberry32(5511);
    var group = new THREE.Group();
    var cx = 9.0;
    var cz = -14.2;
    group.position.set(cx, H.getTerrainHeight(cx, cz) - 0.12, cz);
    group.rotation.y = -0.52;

    var woodMat = new THREE.MeshLambertMaterial({ color: 0x3b2416 });
    var darkWoodMat = new THREE.MeshLambertMaterial({ color: 0x24150c });
    var snowRoofMat = new THREE.MeshLambertMaterial({ color: 0x89a4c9 });
    var stoneMat = new THREE.MeshLambertMaterial({ color: 0x4b5362 });

    var body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 4.2), woodMat);
    body.position.y = 1.4;
    group.add(body);

    for (var li = 0; li < 5; li++) {
      var trim = new THREE.Mesh(new THREE.BoxGeometry(5.78, 0.09, 4.38), darkWoodMat);
      trim.position.y = 0.45 + li * 0.5;
      group.add(trim);
    }

    var roofPitch = 0.54;
    var roofL = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 3.15), snowRoofMat);
    roofL.position.set(0, 3.64, 1.24);
    roofL.rotation.x = roofPitch;
    group.add(roofL);

    var roofR = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 3.15), snowRoofMat);
    roofR.position.set(0, 3.64, -1.24);
    roofR.rotation.x = -roofPitch;
    group.add(roofR);

    var icicleMat = new THREE.MeshBasicMaterial({
      color: 0xcbe6ff,
      transparent: true,
      opacity: 0.72,
    });
    var icicleGeo = new THREE.ConeGeometry(0.055, 0.42, 5);
    icicleGeo.rotateX(Math.PI);
    var icInst = new THREE.InstancedMesh(icicleGeo, icicleMat, 14);
    var tmp = new THREE.Object3D();
    for (var ic = 0; ic < 14; ic++) {
      var ix = -2.85 + (ic / 13) * 5.7;
      var icLen = 0.55 + rnd() * 0.85;
      tmp.position.set(ix, 2.74 - icLen * 0.18, 2.52);
      tmp.rotation.set(0, 0, 0);
      tmp.scale.set(0.8 + rnd() * 0.4, icLen, 0.8 + rnd() * 0.4);
      tmp.updateMatrix();
      icInst.setMatrixAt(ic, tmp.matrix);
    }
    icInst.instanceMatrix.needsUpdate = true;
    group.add(icInst);

    var gableGeo = new THREE.ConeGeometry(2.35, 1.7, 4);
    gableGeo.rotateY(Math.PI / 4);
    var gable = new THREE.Mesh(gableGeo, woodMat);
    gable.position.set(0, 3.45, 0);
    gable.scale.set(1.65, 1.0, 0.92);
    group.add(gable);

    var chimney = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.4, 0.86), stoneMat);
    chimney.position.set(1.9, 3.9, -0.95);
    group.add(chimney);

    var chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.16, 1.02), snowRoofMat);
    chimCap.position.set(1.9, 5.12, -0.95);
    group.add(chimCap);

    var smokeTex = H.createGlowTexture(
      "rgba(205,218,236,0.38)",
      "rgba(170,190,218,0.18)",
      "rgba(120,145,180,0)"
    );
    this.refs.smokePuffs = [];
    for (var sp = 0; sp < this.q.smokePuffs; sp++) {
      var puff = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
        })
      );
      var life = sp / this.q.smokePuffs;
      puff.userData = { life: life, speed: 0.11 + rnd() * 0.05 };
      puff.position.set(1.9 + life * 1.4, 5.3 + life * 4.2, -0.95);
      var ps = H.lerp(0.6, 2.6, life);
      puff.scale.set(ps, ps, 1);
      group.add(puff);
      this.refs.smokePuffs.push(puff);
    }

    var winGlowMat = new THREE.MeshBasicMaterial({ color: 0xffc86b });
    [
      { x: -1.55, y: 1.55, z: 2.12, ry: 0 },
      { x: 1.55, y: 1.55, z: 2.12, ry: 0 },
      { x: -2.82, y: 1.55, z: 0, ry: -Math.PI / 2 },
    ].forEach(function (wp) {
      var frame = new THREE.Group();
      frame.position.set(wp.x, wp.y, wp.z);
      frame.rotation.y = wp.ry;
      frame.add(new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), winGlowMat));
      frame.add(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.08), darkWoodMat));
      frame.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 0.08), darkWoodMat));
      var wg = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.refs.glowTex,
          color: 0xffb85c,
          transparent: true,
          opacity: 0.44,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      wg.scale.set(2.9, 2.9, 1);
      wg.position.z = 0.25;
      frame.add(wg);
      group.add(frame);
    }, this);

    // Procedural cozy warm interior doorway texture (looks like peeking inside a lit home!)
    function createCozyInteriorTexture() {
      var c = document.createElement("canvas");
      c.width = 128;
      c.height = 256;
      var ctx = c.getContext("2d");

      // Warm amber wall gradient (darker cozy ceiling & corners, bright hearth center!)
      var wg = ctx.createRadialGradient(64, 132, 12, 64, 132, 150);
      wg.addColorStop(0.0, "#ffe4a0");
      wg.addColorStop(0.38, "#e6a44e");
      wg.addColorStop(0.75, "#7d441e");
      wg.addColorStop(1.0, "#2b1408");
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 128, 256);

      // Subtle dark inner doorway side vignette for genuine recessed room depth
      var sideL = ctx.createLinearGradient(0, 0, 26, 0);
      sideL.addColorStop(0, "rgba(22,10,4,0.85)");
      sideL.addColorStop(1, "rgba(22,10,4,0)");
      ctx.fillStyle = sideL;
      ctx.fillRect(0, 0, 26, 256);

      var sideR = ctx.createLinearGradient(128, 0, 102, 0);
      sideR.addColorStop(0, "rgba(22,10,4,0.85)");
      sideR.addColorStop(1, "rgba(22,10,4,0)");
      ctx.fillStyle = sideR;
      ctx.fillRect(102, 0, 26, 256);

      // Soft warm wooden floor threshold at bottom
      var fg = ctx.createLinearGradient(0, 198, 0, 256);
      fg.addColorStop(0, "#4e2812");
      fg.addColorStop(1, "#2a1409");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 198, 128, 58);

      // Subtle warm glow of distant indoor lamp/hearth
      ctx.fillStyle = "rgba(255, 240, 195, 0.55)";
      ctx.beginPath();
      ctx.arc(76, 118, 22, 0, Math.PI * 2);
      ctx.fill();

      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // Warm recessed doorway casing frame (sits cleanly IN FRONT of wall z=2.10!)
    var casingL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.98, 0.14), darkWoodMat);
    casingL.position.set(-0.54, 0.99, 2.13);
    group.add(casingL);
    var casingR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.98, 0.14), darkWoodMat);
    casingR.position.set(0.54, 0.99, 2.13);
    group.add(casingR);
    var casingTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.16), darkWoodMat);
    casingTop.position.set(0, 1.94, 2.14);
    group.add(casingTop);

    // Cozy lit interior room opening (z = 2.12 — safely IN FRONT of cabin wall 2.10!)
    var doorInnerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 1.85),
      new THREE.MeshBasicMaterial({ map: createCozyInteriorTexture() })
    );
    doorInnerGlow.position.set(0, 0.93, 2.125);
    doorInnerGlow.visible = false;
    group.add(doorInnerGlow);

    // Warm spill glow pouring onto the snowy threshold when door opens
    var doorSpill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.8),
      new THREE.MeshBasicMaterial({
        map: this.refs.glowTex,
        color: 0xffc668,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    doorSpill.rotation.x = -Math.PI / 2;
    doorSpill.position.set(0, 0.16, 2.95);
    group.add(doorSpill);
    this.refs.cabinDoorSpill = doorSpill;

    var doorLightHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.glowTex,
        color: 0xffc668,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    doorLightHalo.scale.set(3.2, 3.0, 1);
    doorLightHalo.position.set(0, 1.0, 2.48);
    group.add(doorLightHalo);

    // Hinged front door (z = 2.17 — sits cleanly in front of interior opening!)
    var doorPivot = new THREE.Group();
    doorPivot.position.set(-0.49, 0.93, 2.17);

    var door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.85, 0.1), darkWoodMat);
    door.position.set(0.49, 0, 0);
    doorPivot.add(door);

    var wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.06, 6, 10),
      new THREE.MeshLambertMaterial({ color: 0x1e5c3a })
    );
    wreath.position.set(0.49, 0.46, 0.08);
    doorPivot.add(wreath);

    var doorKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xe6be63, metalness: 0.85, roughness: 0.25 })
    );
    doorKnob.position.set(0.84, -0.04, 0.08);
    doorPivot.add(doorKnob);

    group.add(doorPivot);

    // Charming 3D Home Resident (walks out from inside when door opens in Scene 5!)
    var person = new THREE.Group();
    person.position.set(0, 0.08, 2.14);
    person.visible = false;

    var sweaterMat = new THREE.MeshLambertMaterial({ color: 0x244c7a });
    var scarfMat = new THREE.MeshLambertMaterial({ color: 0xc92c42 });
    var skinPMat = new THREE.MeshLambertMaterial({ color: 0xe8be9e });
    var beanieMat = new THREE.MeshLambertMaterial({ color: 0x8f1d30 });
    var pantMat = new THREE.MeshLambertMaterial({ color: 0x1b2230 });

    var pTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 10), sweaterMat);
    pTorso.position.y = 0.88;
    person.add(pTorso);
    var pScarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 6, 12), scarfMat);
    pScarf.rotation.x = Math.PI / 2;
    pScarf.position.y = 1.24;
    person.add(pScarf);
    var pHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinPMat);
    pHead.position.y = 1.44;
    person.add(pHead);
    var pBeanie = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), beanieMat);
    pBeanie.position.y = 1.48;
    person.add(pBeanie);
    var pPom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), new THREE.MeshLambertMaterial({ color: 0xe8e2d8 }));
    pPom.position.y = 1.7;
    person.add(pPom);

    var pLegs = [];
    [-0.1, 0.1].forEach(function (lx) {
      var lp = new THREE.Group();
      lp.position.set(lx, 0.52, 0);
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.5, 7), pantMat);
      leg.position.y = -0.25;
      lp.add(leg);
      person.add(lp);
      pLegs.push(lp);
    });

    var pArms = [];
    [-0.28, 0.28].forEach(function (ax) {
      var ap = new THREE.Group();
      ap.position.set(ax, 1.16, 0);
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.48, 7), sweaterMat);
      arm.position.y = -0.22;
      ap.add(arm);
      person.add(ap);
      pArms.push(ap);
    });
    group.add(person);

    this.refs.cabinDoorPivot = doorPivot;
    this.refs.cabinDoorGlow = doorInnerGlow;
    this.refs.cabinDoorHalo = doorLightHalo;
    this.refs.homePerson = person;
    this.refs.homePersonLegs = pLegs;
    this.refs.homePersonArms = pArms;

    var lanternGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.glowTex,
        color: 0xffd078,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    lanternGlow.position.set(0.75, 1.72, 2.38);
    lanternGlow.scale.set(1.6, 1.6, 1);
    group.add(lanternGlow);

    var cabinLight = new THREE.PointLight(0xffb454, 1.45, 15, 1.5);
    cabinLight.position.set(0, 1.8, 3.2);
    group.add(cabinLight);

    this.scene.add(group);
    this.refs.cabinGroup = group;
  };

  // -----------------------------------------------------------------------
  // Update Hero Elements (Zero per-frame matrix updates after t >= 6.4s!)
  // -----------------------------------------------------------------------
  CS.updateHeroElements = function (dt, t) {
    var refs = this.refs;
    var treeH = refs.treeHeight || 8.65;
    var baseR = refs.treeBaseRadius || 3.1;

    if (this.started && t < 0.4) {
      refs.treeBuildLocked = false;
    }

    if (refs.treeGroup) {
      var swayAmt = this.started ? H.smoothstep(3.5, 7.0, t) * 0.008 : 0.005;
      refs.treeGroup.rotation.z = Math.sin(this.elapsedTotal * 0.42) * swayAmt;
    }

    var trunkP = this.started ? H.smoothstep(0.05, 1.45, t) : 1.0;
    if (refs.treeTrunk) refs.treeTrunk.scale.set(1, Math.max(0.01, trunkP), 1);

    if (this.started) {
      if (t < 6.4) {
        this._applyTreeBuildPose(true, t);
      } else if (!refs.treeBuildLocked) {
        this._applyTreeBuildPose(false, t);
        refs.treeBuildLocked = true;
      }
    }

    if (refs.treeBuildSparks) {
      var showSparks = this.started && t >= 0.15 && t < 6.8;
      refs.treeBuildSparks.visible = showSparks;
      if (showSparks) {
        var spProg = H.clamp01((t - 0.15) / 5.4);
        refs.treeBuildSparks.material.opacity = 0.9 * (1.0 - H.smoothstep(5.6, 6.7, t));
        var attr = refs.treeBuildSparks.geometry.attributes.position;
        var arr = attr.array;
        var meta = refs.treeBuildSparks.userData.meta;
        var activeY = H.lerp(0.4, treeH + 0.2, spProg);
        for (var si = 0; si < meta.length; si++) {
          var sm = meta[si];
          var ry = activeY - (si / meta.length) * 2.1 + sm.jitter * 0.45;
          var uY = H.clamp01(ry / treeH);
          var rr = baseR * Math.pow(1 - uY, 0.88) + 0.55 + Math.sin(this.elapsedTotal * 3 + si) * 0.18;
          var ang = sm.angle + this.elapsedTotal * 3.4;
          arr[si * 3] = Math.cos(ang) * rr;
          arr[si * 3 + 1] = Math.max(0.1, ry);
          arr[si * 3 + 2] = Math.sin(ang) * rr;
        }
        attr.needsUpdate = true;
      }
    }

    var ignite = this.started
      ? (t < 5.2 ? -0.1 : H.lerp(-0.02, 1.24, H.smoothstep(5.2, 7.4, t)))
      : 0.24;

    if (refs.fairyShaderMat) {
      refs.fairyShaderMat.uniforms.uTime.value = this.elapsedTotal;
      refs.fairyShaderMat.uniforms.uIgniteProgress.value = ignite;
    }

    var glowStrength = this.started ? H.clamp01((ignite + 0.02) / 1.08) : 0.26;
    if (refs.treeWarmLight) {
      refs.treeWarmLight.intensity =
        H.lerp(0.32, 3.85, glowStrength) + Math.sin(this.elapsedTotal * 3.1) * 0.1 * glowStrength;
    }
    if (refs.treeGlowPool && refs.treeGlowPool.material) {
      refs.treeGlowPool.material.opacity = H.lerp(0.06, 0.84, glowStrength);
    }

    var starShown = !this.started || t >= 6.75;
    if (refs.starGroup) {
      refs.starGroup.visible = starShown;
      if (starShown) {
        var dropP = this.started ? H.smoothstep(6.75, 7.65, t) : 1.0;
        var flareP = this.started ? H.smoothstep(7.4, 8.4, t) : 0.35;
        refs.starGroup.position.y = H.lerp(treeH + 3.6, treeH + 0.45, dropP);
        refs.starGroup.rotation.y = this.started && t < 7.7 ? (1 - dropP) * 4.2 : Math.sin(this.elapsedTotal * 0.55) * 0.22;
        var pulse = 1.0 + Math.sin(this.elapsedTotal * 2.5) * 0.05;
        refs.starGroup.scale.setScalar(H.lerp(0.85, 1.2, flareP) * pulse);
        if (refs.starMat) refs.starMat.emissiveIntensity = H.lerp(0.5, 2.2, flareP);
        if (refs.starRaySprite && refs.starRaySprite.material) {
          refs.starRaySprite.material.opacity = H.lerp(0.25, 0.98, flareP);
          var rs = H.lerp(2.6, 5.4, flareP) * (0.94 + Math.sin(this.elapsedTotal * 2.9) * 0.08);
          refs.starRaySprite.scale.set(rs, rs, 1);
        }
        if (refs.starHalo && refs.starHalo.material) {
          refs.starHalo.material.opacity = H.lerp(0.18, 0.72, flareP);
        }
      }
    }

    if (refs.smokePuffs && refs.smokePuffs.length) {
      for (var si2 = 0; si2 < refs.smokePuffs.length; si2++) {
        var puff = refs.smokePuffs[si2];
        puff.userData.life += puff.userData.speed * dt;
        if (puff.userData.life > 1.0) puff.userData.life -= 1.0;
        var l = puff.userData.life;
        puff.position.x = 1.9 + l * 1.9 + Math.sin(this.elapsedTotal * 0.9 + si2) * 0.22;
        puff.position.y = 5.25 + l * 4.5;
        puff.position.z = -0.95 + Math.cos(this.elapsedTotal * 0.6 + si2) * 0.28;
        var sz = H.lerp(0.55, 2.8, l);
        puff.scale.set(sz, sz, 1);
        puff.material.opacity = Math.sin(l * Math.PI) * 0.32;
      }
    }
  };
})();
