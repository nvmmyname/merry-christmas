/**
 * SaklinCodes Gifts — 100% Pure-Code 3D Santa Claus, Ornate Victorian Sleigh
 * & 4 Articulated Galloping Reindeer (Zero image assets!)
 *
 * Local coordinate system: +X is forward flight direction, +Y is up.
 * Optimized with shared geometries & materials for silky 30–60 FPS on low-end phones.
 */

(function () {
  "use strict";

  var CS = window.ChristmasScene;
  if (!CS) return;
  var H = CS._helpers;

  CS.buildSanta3D = function () {
    var root = new THREE.Group();
    root.name = "Santa3DRig";

    // Shared realistic PBR materials
    var woodDarkMat = new THREE.MeshStandardMaterial({
      color: 0x3b1812,
      roughness: 0.42,
      metalness: 0.16,
    });
    var woodTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4a442,
      roughness: 0.22,
      metalness: 0.88,
      emissive: 0x3b2606,
      emissiveIntensity: 0.35,
    });
    var velvetRedMat = new THREE.MeshStandardMaterial({
      color: 0x8f1626,
      roughness: 0.78,
      metalness: 0.05,
    });
    var velvetDarkRedMat = new THREE.MeshStandardMaterial({
      color: 0x5c0d18,
      roughness: 0.85,
    });
    var furWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xeae5dc,
      roughness: 0.94,
      metalness: 0.02,
    });
    var leatherMat = new THREE.MeshStandardMaterial({
      color: 0x1d1410,
      roughness: 0.56,
      metalness: 0.12,
    });
    var skinMat = new THREE.MeshStandardMaterial({
      color: 0xebc1a4,
      roughness: 0.65,
    });
    var cheekMat = new THREE.MeshStandardMaterial({
      color: 0xd98074,
      roughness: 0.72,
    });
    var deerFurMat = new THREE.MeshStandardMaterial({
      color: 0x6b472d,
      roughness: 0.88,
      metalness: 0.03,
    });
    var deerBellyMat = new THREE.MeshStandardMaterial({
      color: 0xb7997a,
      roughness: 0.92,
    });
    var deerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x24170f,
      roughness: 0.65,
    });
    var antlerMat = new THREE.MeshStandardMaterial({
      color: 0x8d7862,
      roughness: 0.76,
    });
    var harnessMat = new THREE.MeshStandardMaterial({
      color: 0x4d171c,
      roughness: 0.55,
      metalness: 0.12,
    });
    var sackMat = new THREE.MeshStandardMaterial({
      color: 0x7c5a38,
      roughness: 0.95,
    });

    // -------------------------------------------------------------------
    // 1. Ornate Victorian Sleigh
    // -------------------------------------------------------------------
    var sleigh = new THREE.Group();

    // Sweeping gilded-brass steel runners (left & right)
    var runnerCurvePts = [
      new THREE.Vector3(-1.75, 0.22, 0),
      new THREE.Vector3(-1.45, 0.0, 0),
      new THREE.Vector3(0.95, 0.0, 0),
      new THREE.Vector3(1.58, 0.16, 0),
      new THREE.Vector3(1.88, 0.58, 0),
      new THREE.Vector3(1.72, 0.94, 0),
      new THREE.Vector3(1.48, 0.84, 0),
    ];
    var runnerGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(runnerCurvePts),
      32,
      0.048,
      8,
      false
    );

    [-0.78, 0.78].forEach(function (zOff) {
      var rMesh = new THREE.Mesh(runnerGeo, woodTrimMat);
      rMesh.position.z = zOff;
      sleigh.add(rMesh);

      // Curved runner struts connecting runners to sleigh hull
      [-0.85, 0.05, 0.9].forEach(function (xStrut) {
        var strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 0.44, 6),
          woodTrimMat
        );
        strut.position.set(xStrut, 0.22, zOff);
        strut.rotation.z = xStrut < 0 ? 0.18 : -0.14;
        sleigh.add(strut);
      });
    });

    // Classic Victorian curved sleigh side panel profile (ExtrudeGeometry)
    var sideShape = new THREE.Shape();
    sideShape.moveTo(-1.55, 0.36);
    sideShape.lineTo(1.28, 0.36);
    sideShape.quadraticCurveTo(1.58, 0.56, 1.5, 1.12);
    sideShape.quadraticCurveTo(1.28, 1.38, 1.06, 1.04);
    sideShape.quadraticCurveTo(0.45, 0.88, -0.25, 0.94);
    sideShape.quadraticCurveTo(-0.98, 1.08, -1.35, 1.66);
    sideShape.quadraticCurveTo(-1.58, 1.78, -1.68, 1.48);
    sideShape.quadraticCurveTo(-1.78, 0.9, -1.55, 0.36);

    var sideGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });

    var leftSide = new THREE.Mesh(sideGeo, woodDarkMat);
    leftSide.position.z = -0.83;
    sleigh.add(leftSide);
    var rightSide = new THREE.Mesh(sideGeo, woodDarkMat);
    rightSide.position.z = 0.73;
    sleigh.add(rightSide);

    // Golden decorative side rail tubes along top rim
    var railPts = [
      new THREE.Vector3(-1.62, 1.52, 0),
      new THREE.Vector3(-1.35, 1.66, 0),
      new THREE.Vector3(-0.7, 1.02, 0),
      new THREE.Vector3(0.45, 0.9, 0),
      new THREE.Vector3(1.12, 1.12, 0),
      new THREE.Vector3(1.48, 1.16, 0),
    ];
    var railGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.036, 6, false);
    [-0.78, 0.78].forEach(function (zOff) {
      var rail = new THREE.Mesh(railGeo, woodTrimMat);
      rail.position.z = zOff;
      sleigh.add(rail);
    });

    // Sleigh floor, curved front cowling & high backrest
    var floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.52), woodDarkMat);
    floor.position.set(-0.1, 0.42, 0);
    sleigh.add(floor);

    var frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.54), woodDarkMat);
    frontPanel.position.set(1.36, 0.78, 0);
    frontPanel.rotation.z = -0.22;
    sleigh.add(frontPanel);

    var backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.24, 1.54), woodDarkMat);
    backPanel.position.set(-1.42, 1.05, 0);
    backPanel.rotation.z = 0.24;
    sleigh.add(backPanel);

    // Tufted crimson velvet bench seat
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 1.42), velvetDarkRedMat);
    seat.position.set(-0.18, 0.68, 0);
    sleigh.add(seat);
    var seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 1.42), velvetDarkRedMat);
    seatBack.position.set(-0.48, 1.05, 0);
    seatBack.rotation.z = 0.18;
    sleigh.add(seatBack);

    // Overflowing Burlap Toy Sack + Wrapped Gift Boxes in back
    var sack = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), sackMat);
    sack.scale.set(1.0, 1.15, 1.1);
    sack.position.set(-0.98, 1.12, -0.22);
    sleigh.add(sack);
    var sackNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.3, 10), sackMat);
    sackNeck.position.set(-0.98, 1.66, -0.22);
    sleigh.add(sackNeck);
    var sackRope = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 12), woodTrimMat);
    sackRope.rotation.x = Math.PI / 2;
    sackRope.position.set(-0.98, 1.56, -0.22);
    sleigh.add(sackRope);

    var giftDefs = [
      { x: -0.96, y: 1.08, z: 0.36, w: 0.44, h: 0.44, d: 0.42, c: 0x9b1b30, r: 0xf4c96b },
      { x: -1.12, y: 1.46, z: 0.24, w: 0.34, h: 0.3, d: 0.34, c: 0x164a38, r: 0xf4c96b },
      { x: -0.68, y: 1.0, z: 0.46, w: 0.34, h: 0.32, d: 0.34, c: 0xd4a442, r: 0x8f1629 },
    ];
    giftDefs.forEach(function (gd) {
      var gm = new THREE.Mesh(
        new THREE.BoxGeometry(gd.w, gd.h, gd.d),
        new THREE.MeshStandardMaterial({ color: gd.c, roughness: 0.45 })
      );
      gm.position.set(gd.x, gd.y, gd.z);
      gm.rotation.set(0.08, 0.22, -0.06);
      sleigh.add(gm);
      var rm = new THREE.Mesh(
        new THREE.BoxGeometry(gd.w + 0.03, gd.h + 0.03, 0.06),
        new THREE.MeshStandardMaterial({ color: gd.r, metalness: 0.75, roughness: 0.25 })
      );
      gm.add(rm);
    });

    // Hanging Brass Bow Lantern (Key warm light illuminating Santa's real 3D face!)
    var lanternArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.56, 6),
      woodTrimMat
    );
    lanternArm.position.set(1.66, 1.02, 0.0);
    lanternArm.rotation.z = -0.35;
    sleigh.add(lanternArm);

    var lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 6), woodTrimMat);
    lanternCap.position.set(1.82, 1.16, 0.0);
    sleigh.add(lanternCap);

    var lanternBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff0be })
    );
    lanternBulb.position.set(1.82, 1.04, 0.0);
    sleigh.add(lanternBulb);

    var lanternHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.glowTex,
        color: 0xffc668,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    lanternHalo.scale.set(2.4, 2.4, 1);
    lanternHalo.position.set(1.82, 1.04, 0.0);
    sleigh.add(lanternHalo);

    // Real warm point light illuminating Santa's beard & sleigh without washing out cabin!
    var lanternLight = new THREE.PointLight(0xffb852, 2.2, 8.5, 1.6);
    lanternLight.position.set(1.82, 1.18, 0.2);
    sleigh.add(lanternLight);

    root.add(sleigh);

    // -------------------------------------------------------------------
    // 2. Sculpted 3D Santa Claus
    // -------------------------------------------------------------------
    var santa = new THREE.Group();
    santa.position.set(-0.04, 0.86, 0);

    // Torso (plump crimson velvet coat)
    var torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), velvetRedMat);
    torso.scale.set(0.95, 1.12, 1.08);
    torso.position.set(0, 0.44, 0);
    santa.add(torso);

    // Coat fur hem, front placket & shoulder cape
    var hemFur = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.085, 8, 18), furWhiteMat);
    hemFur.rotation.x = Math.PI / 2;
    hemFur.position.set(0.02, 0.14, 0);
    santa.add(hemFur);

    var collarFur = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.095, 8, 16), furWhiteMat);
    collarFur.rotation.x = Math.PI / 2;
    collarFur.position.set(0.02, 0.86, 0);
    santa.add(collarFur);

    // Leather belt + solid brass buckle
    var belt = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 6, 18), leatherMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0.01, 0.34, 0);
    santa.add(belt);
    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.22), woodTrimMat);
    buckle.position.set(0.46, 0.34, 0);
    santa.add(buckle);

    // Head group (animated slight nod / wind sway!)
    var headGroup = new THREE.Group();
    headGroup.position.set(0.04, 1.08, 0);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), skinMat);
    headGroup.add(head);

    // Warm rosy cheeks & round nose
    [-0.11, 0.11].forEach(function (cz) {
      var cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), cheekMat);
      cheek.position.set(0.21, -0.02, cz);
      headGroup.add(cheek);

      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), leatherMat);
      eye.position.set(0.23, 0.06, cz * 0.78);
      headGroup.add(eye);
    });
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), cheekMat);
    nose.position.set(0.26, 0.01, 0);
    headGroup.add(nose);

    // Layered flowing white beard & mustache
    var beardMain = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), furWhiteMat);
    beardMain.scale.set(0.86, 1.28, 1.05);
    beardMain.position.set(0.16, -0.22, 0);
    headGroup.add(beardMain);
    var beardTip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), furWhiteMat);
    beardTip.scale.set(0.85, 1.25, 0.9);
    beardTip.position.set(0.21, -0.39, 0);
    headGroup.add(beardTip);
    [-0.085, 0.085].forEach(function (mz) {
      var stache = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), furWhiteMat);
      stache.scale.set(0.8, 0.6, 1.2);
      stache.position.set(0.24, -0.06, mz);
      headGroup.add(stache);
    });

    // Classic curved velvet Santa Hat + fur brim + bobbing pom-pom
    var hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.072, 8, 18), furWhiteMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.rotation.y = 0.14;
    hatBrim.position.set(-0.02, 0.14, 0);
    headGroup.add(hatBrim);

    var hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.18, 0),
      new THREE.Vector3(-0.12, 0.42, 0.02),
      new THREE.Vector3(-0.34, 0.56, 0.05),
      new THREE.Vector3(-0.56, 0.42, 0.06),
    ]);
    var hatGeo = new THREE.TubeGeometry(hatCurve, 16, 0.11, 10, false);
    // Taper hat toward tip naturally
    var hPos = hatGeo.attributes.position;
    for (var hi = 0; hi < hPos.count; hi++) {
      var hx = hPos.getX(hi);
      var ht = H.clamp01((-hx) / 0.56);
      var center = hatCurve.getPoint(ht);
      var taper = H.lerp(1.9, 0.25, ht);
      hPos.setXYZ(
        hi,
        center.x + (hPos.getX(hi) - center.x) * taper,
        center.y + (hPos.getY(hi) - center.y) * taper,
        center.z + (hPos.getZ(hi) - center.z) * taper
      );
    }
    hatGeo.computeVertexNormals();
    var hatMesh = new THREE.Mesh(hatGeo, velvetRedMat);
    headGroup.add(hatMesh);

    var pom = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), furWhiteMat);
    pom.position.set(-0.58, 0.4, 0.06);
    headGroup.add(pom);

    santa.add(headGroup);

    // Arms reaching forward gripping golden reins
    var handPositions = [];
    [-0.42, 0.42].forEach(function (az) {
      var armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.72, az),
        new THREE.Vector3(0.32, 0.62, az * 0.96),
        new THREE.Vector3(0.66, 0.58, az * 0.78),
      ]);
      var arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.125, 8, false), velvetRedMat);
      santa.add(arm);
      var cuff = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.042, 6, 12), furWhiteMat);
      cuff.position.set(0.64, 0.58, az * 0.78);
      cuff.rotation.y = Math.PI / 2;
      santa.add(cuff);
      var mitten = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), leatherMat);
      mitten.position.set(0.74, 0.58, az * 0.78);
      santa.add(mitten);
      handPositions.push(new THREE.Vector3(0.74, 1.44, az * 0.78));
    });

    root.add(santa);

    // -------------------------------------------------------------------
    // 3. Articulated Galloping 3D Reindeer Team (2x2 formation!)
    // -------------------------------------------------------------------
    var deerSpecs = [
      { x: 3.95, y: 0.62, z: -0.76, phase: 0.0, rudolph: false },
      { x: 3.95, y: 0.58, z: 0.76, phase: 1.65, rudolph: false },
      { x: 7.35, y: 0.88, z: -0.72, phase: 3.1, rudolph: true }, // Lead Rudolph!
      { x: 7.35, y: 0.82, z: 0.72, phase: 4.5, rudolph: false },
    ];

    // Shared reindeer geometries
    var upperLegGeo = new THREE.CylinderGeometry(0.082, 0.056, 0.58, 7);
    upperLegGeo.translate(0, -0.28, 0);
    var lowerLegGeo = new THREE.CylinderGeometry(0.052, 0.036, 0.56, 7);
    lowerLegGeo.translate(0, -0.27, 0);
    var hoofGeo = new THREE.CylinderGeometry(0.044, 0.055, 0.09, 6);

    function buildAntler(side) {
      var ag = new THREE.Group();
      var mainBeam = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.08, 0.3, side * 0.16),
        new THREE.Vector3(-0.02, 0.58, side * 0.36),
        new THREE.Vector3(0.24, 0.78, side * 0.42),
      ]);
      ag.add(new THREE.Mesh(new THREE.TubeGeometry(mainBeam, 10, 0.028, 5, false), antlerMat));

      var tines = [
        [new THREE.Vector3(-0.04, 0.22, side * 0.12), new THREE.Vector3(0.22, 0.38, side * 0.16)],
        [new THREE.Vector3(-0.04, 0.42, side * 0.26), new THREE.Vector3(-0.22, 0.64, side * 0.38)],
        [new THREE.Vector3(0.08, 0.64, side * 0.38), new THREE.Vector3(0.18, 0.9, side * 0.48)],
      ];
      tines.forEach(function (pair) {
        var tCurve = new THREE.CatmullRomCurve3(pair);
        ag.add(new THREE.Mesh(new THREE.TubeGeometry(tCurve, 5, 0.02, 5, false), antlerMat));
      });
      return ag;
    }

    var deerAnimList = [];
    for (var di = 0; di < deerSpecs.length; di++) {
      var ds = deerSpecs[di];
      var dg = new THREE.Group();
      dg.position.set(ds.x, ds.y, ds.z);

      // Barrel torso + proud muscular chest + cream belly
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), deerFurMat);
      body.scale.set(1.92, 0.9, 0.88);
      dg.add(body);
      var chest = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), deerFurMat);
      chest.position.set(0.55, 0.08, 0);
      chest.scale.set(1.1, 1.05, 0.9);
      dg.add(chest);
      var belly = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), deerBellyMat);
      belly.scale.set(1.8, 0.55, 0.72);
      belly.position.set(-0.05, -0.18, 0);
      dg.add(belly);

      // Fluffy short tail
      var tail = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), furWhiteMat);
      tail.scale.set(1.3, 0.9, 0.8);
      tail.position.set(-0.84, 0.14, 0);
      dg.add(tail);

      // Crimson collar harness wrapped snugly around chest/neck + brass sleigh bells!
      var collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 6, 14), harnessMat);
      collar.rotation.order = "YXZ";
      collar.position.set(0.6, 0.2, 0);
      collar.rotation.set(0.45, Math.PI / 2, 0);
      dg.add(collar);
      for (var bi = 0; bi < 5; bi++) {
        var bAng = ((bi / 4) - 0.5) * Math.PI * 0.9;
        var bell = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), woodTrimMat);
        bell.position.set(0.7 + Math.cos(bAng) * 0.06, 0.06, Math.sin(bAng) * 0.29);
        dg.add(bell);
      }

      // Neck & sculpted head group
      var neckGroup = new THREE.Group();
      neckGroup.position.set(0.58, 0.22, 0);
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.78, 10), deerFurMat);
      neck.position.set(0.22, 0.34, 0);
      neck.rotation.z = -0.56;
      neckGroup.add(neck);

      var dHead = new THREE.Group();
      dHead.position.set(0.46, 0.68, 0);
      var cranium = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), deerFurMat);
      cranium.scale.set(1.25, 0.95, 0.86);
      dHead.add(cranium);
      // Negated PI/2 rotation puts NARROW tapered tip cleanly FORWARD toward nose!
      var snout = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.13, 0.34, 10), deerFurMat);
      snout.rotation.z = -Math.PI / 2 - 0.16;
      snout.position.set(0.26, -0.05, 0);
      dHead.add(snout);

      // Nose (Rudolph gets warm glowing crimson beacon + subtle point halo!)
      if (ds.rudolph) {
        var rNose = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xff3b3b })
        );
        rNose.position.set(0.43, -0.07, 0);
        dHead.add(rNose);
        var rHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.refs.glowTex,
            color: 0xff4242,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        );
        rHalo.scale.set(1.45, 1.45, 1);
        rHalo.position.set(0.44, -0.07, 0);
        dHead.add(rHalo);
      } else {
        var dNose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), deerDarkMat);
        dNose.position.set(0.42, -0.07, 0);
        dHead.add(dNose);
      }

      // Ears & Branching Antlers
      [-0.14, 0.14].forEach(function (ez) {
        var ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), deerFurMat);
        ear.position.set(-0.08, 0.16, ez);
        ear.rotation.set(ez > 0 ? 0.45 : -0.45, 0, 0.52);
        dHead.add(ear);
      });
      var antL = buildAntler(-1);
      antL.position.set(-0.02, 0.14, -0.06);
      dHead.add(antL);
      var antR = buildAntler(1);
      antR.position.set(-0.02, 0.14, 0.06);
      dHead.add(antR);

      neckGroup.add(dHead);
      dg.add(neckGroup);

      // 4 Articulated Hinged Legs (frontL, frontR, backL, backR)
      var legs = [];
      var legConfigs = [
        { x: 0.52, z: -0.22, front: true },
        { x: 0.52, z: 0.22, front: true },
        { x: -0.58, z: -0.22, front: false },
        { x: -0.58, z: 0.22, front: false },
      ];
      legConfigs.forEach(function (lc) {
        var hip = new THREE.Group();
        hip.position.set(lc.x, -0.14, lc.z);
        var upper = new THREE.Mesh(upperLegGeo, deerFurMat);
        hip.add(upper);

        var knee = new THREE.Group();
        knee.position.set(0, -0.54, 0);
        var lower = new THREE.Mesh(lowerLegGeo, deerFurMat);
        knee.add(lower);
        var hoof = new THREE.Mesh(hoofGeo, deerDarkMat);
        hoof.position.set(0, -0.56, 0);
        knee.add(hoof);

        hip.add(knee);
        dg.add(hip);
        legs.push({ hip: hip, knee: knee, front: lc.front, side: lc.z > 0 ? 1 : -1 });
      });

      root.add(dg);
      deerAnimList.push({
        group: dg,
        baseY: ds.y,
        phase: ds.phase,
        neck: neckGroup,
        legs: legs,
      });
    }

    // -------------------------------------------------------------------
    // 4. Curved Glowing Golden Reins linking Santa -> Rear Pair -> Lead Pair
    // -------------------------------------------------------------------
    [-0.74, 0.74].forEach(function (rz, idx) {
      var hPos = handPositions[idx];
      var rCurve = new THREE.CatmullRomCurve3([
        hPos,
        new THREE.Vector3(2.3, 1.05, rz * 0.92),
        new THREE.Vector3(4.2, 0.94, rz * 1.02),
        new THREE.Vector3(5.8, 0.92, rz * 0.98),
        new THREE.Vector3(7.6, 1.24, rz * 0.96),
      ]);
      var reinMesh = new THREE.Mesh(
        new THREE.TubeGeometry(rCurve, 26, 0.022, 5, false),
        woodTrimMat
      );
      root.add(reinMesh);
    });

    // Subtle wooden hitch shafts from sleigh to rear harness
    [-0.74, 0.74].forEach(function (sz) {
      var sCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.45, 0.56, sz),
        new THREE.Vector3(2.65, 0.54, sz),
        new THREE.Vector3(3.85, 0.62, sz),
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 12, 0.026, 5, false), woodDarkMat));
    });

    // Place Santa high in the starry midnight sky right across from the moon!
    root.position.set(-14, 15.2, -32);
    root.scale.setScalar(1.08);
    this.scene.add(root);

    this.refs.santaRig = root;
    this.refs.santaHead = headGroup;
    this.refs.santaSeated = santa;
    this.refs.santaDeer = deerAnimList;
    this.refs.santaLanternLight = lanternLight;

    // -------------------------------------------------------------------
    // 4b. Walking 3D Santa Figure (Steps out of sleigh & delivers gifts at cabin door!)
    // -------------------------------------------------------------------
    var walker = new THREE.Group();
    walker.name = "WalkingSanta";

    var wBody = new THREE.Group(); // tilts slightly when bending to place gifts!
    wBody.position.y = 0.78;

    var wTorso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), velvetRedMat);
    wTorso.scale.set(0.95, 1.15, 1.04);
    wTorso.position.y = 0.36;
    wBody.add(wTorso);

    var wHem = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.075, 6, 14), furWhiteMat);
    wHem.rotation.x = Math.PI / 2;
    wHem.position.y = 0.04;
    wBody.add(wHem);

    var wCollar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.085, 6, 14), furWhiteMat);
    wCollar.rotation.x = Math.PI / 2;
    wCollar.position.y = 0.74;
    wBody.add(wCollar);

    var wBelt = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.048, 6, 14), leatherMat);
    wBelt.rotation.x = Math.PI / 2;
    wBelt.position.y = 0.28;
    wBody.add(wBelt);
    var wBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.2), woodTrimMat);
    wBuckle.position.set(0.42, 0.28, 0);
    wBody.add(wBuckle);

    // Head, beard, rosy cheeks & curved hat
    var wHead = new THREE.Group();
    wHead.position.set(0.02, 0.96, 0);
    wHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat));
    var wBeard = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), furWhiteMat);
    wBeard.scale.set(0.84, 1.24, 1.0);
    wBeard.position.set(0.14, -0.2, 0);
    wHead.add(wBeard);
    var wNose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), cheekMat);
    wNose.position.set(0.24, 0.01, 0);
    wHead.add(wNose);
    var wBrim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.064, 6, 14), furWhiteMat);
    wBrim.rotation.x = Math.PI / 2;
    wBrim.position.set(-0.02, 0.13, 0);
    wHead.add(wBrim);
    var wHatCone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.52, 10), velvetRedMat);
    wHatCone.position.set(-0.14, 0.36, 0);
    wHatCone.rotation.z = 0.45;
    wHead.add(wHatCone);
    var wPom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), furWhiteMat);
    wPom.position.set(-0.26, 0.58, 0);
    wHead.add(wPom);
    wBody.add(wHead);

    // Articulated arms (front arm carries gift -> waves joyfully!)
    var wArmL = new THREE.Group();
    wArmL.position.set(0.06, 0.62, -0.36);
    var armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.54, 7), velvetRedMat);
    armMeshL.position.set(0.18, -0.14, 0);
    armMeshL.rotation.z = 1.05;
    wArmL.add(armMeshL);
    var mitL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), leatherMat);
    mitL.position.set(0.4, -0.26, 0.05);
    wArmL.add(mitL);
    wBody.add(wArmL);

    var wArmR = new THREE.Group();
    wArmR.position.set(0.06, 0.62, 0.36);
    var armMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.54, 7), velvetRedMat);
    armMeshR.position.set(0.18, -0.14, 0);
    armMeshR.rotation.z = 1.05;
    wArmR.add(armMeshR);
    var mitR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), leatherMat);
    mitR.position.set(0.4, -0.26, -0.05);
    wArmR.add(mitR);
    wBody.add(wArmR);

    // Carried Gift Box in Santa's hands!
    var carriedGift = new THREE.Group();
    carriedGift.position.set(0.56, 0.36, 0);
    var cgBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.44),
      new THREE.MeshLambertMaterial({ color: 0xb01e36 })
    );
    carriedGift.add(cgBody);
    carriedGift.add(
      new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.07), woodTrimMat)
    );
    carriedGift.add(
      new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.46), woodTrimMat)
    );
    wBody.add(carriedGift);

    walker.add(wBody);

    // Articulated Walking Legs & Black Winter Boots
    var wLegs = [];
    [-0.17, 0.17].forEach(function (lz) {
      var legPivot = new THREE.Group();
      legPivot.position.set(0, 0.72, lz);
      var lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.1, 0.52, 7), velvetRedMat);
      lMesh.position.y = -0.26;
      legPivot.add(lMesh);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.18), leatherMat);
      boot.position.set(0.06, -0.62, 0);
      legPivot.add(boot);
      walker.add(legPivot);
      wLegs.push(legPivot);
    });

    walker.visible = false;
    this.scene.add(walker);

    // -------------------------------------------------------------------
    // 4c. Delivered Festive Gift Boxes Placed Right at Cabin Front Door!
    // -------------------------------------------------------------------
    var doorX = 9.0 + Math.sin(-0.52) * 2.85;
    var doorZ = -14.2 + Math.cos(-0.52) * 2.85;
    var doorY = H.getTerrainHeight(doorX, doorZ);

    var doorGifts = new THREE.Group();
    doorGifts.position.set(doorX, doorY, doorZ);
    doorGifts.rotation.y = -0.52;

    var dgSpecs = [
      { x: 0.0, z: 0.0, w: 0.56, h: 0.42, d: 0.52, c: 0xb51e36, r: 0xf4cb6e, ry: 0.18 },
      { x: -0.54, z: 0.16, w: 0.44, h: 0.34, d: 0.42, c: 0x165942, r: 0xf4cb6e, ry: -0.35 },
      { x: 0.48, z: 0.22, w: 0.4, h: 0.3, d: 0.38, c: 0xd9a844, r: 0x94162b, ry: 0.42 },
    ];
    dgSpecs.forEach(function (dg) {
      var box = new THREE.Group();
      box.position.set(dg.x, 0, dg.z);
      box.rotation.y = dg.ry;
      var bm = new THREE.Mesh(
        new THREE.BoxGeometry(dg.w, dg.h, dg.d),
        new THREE.MeshLambertMaterial({ color: dg.c })
      );
      bm.position.y = dg.h * 0.5;
      box.add(bm);
      var rm = new THREE.MeshStandardMaterial({ color: dg.r, metalness: 0.75, roughness: 0.25 });
      var r1 = new THREE.Mesh(new THREE.BoxGeometry(dg.w + 0.04, dg.h + 0.03, 0.065), rm);
      r1.position.y = dg.h * 0.5;
      box.add(r1);
      var r2 = new THREE.Mesh(new THREE.BoxGeometry(0.065, dg.h + 0.03, dg.d + 0.04), rm);
      r2.position.y = dg.h * 0.5;
      box.add(r2);
      doorGifts.add(box);
    });

    // Subtle warm golden glow halo around the delivered doorstep gifts!
    var doorGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.refs.glowTex,
        color: 0xffd27a,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    doorGlow.scale.set(2.4, 1.8, 1);
    doorGlow.position.set(0, 0.4, 0.1);
    doorGifts.add(doorGlow);

    doorGifts.visible = false;
    this.scene.add(doorGifts);

    this.refs.walkerSanta = walker;
    this.refs.walkerBody = wBody;
    this.refs.walkerLegs = wLegs;
    this.refs.walkerArmL = wArmL;
    this.refs.walkerArmR = wArmR;
    this.refs.carriedGift = carriedGift;
    this.refs.doorGifts = doorGifts;
    this.refs.doorWorldPos = { x: doorX, y: doorY, z: doorZ };

    // -------------------------------------------------------------------
    // 5. Golden Magic Stardust Runner Trail (Zero-GC ring buffer)
    // -------------------------------------------------------------------
    var maxTrail = this.qualityName === "lite" ? 80 : 160;
    var tPos = new Float32Array(maxTrail * 3);
    for (var ti = 0; ti < maxTrail; ti++) tPos[ti * 3 + 1] = -999;
    var tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3));
    var tMat = new THREE.PointsMaterial({
      map: this.refs.glowTex,
      size: 0.78,
      color: 0xffd578,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    var trail = new THREE.Points(tGeo, tMat);
    this.scene.add(trail);
    this.refs.santaTrail = trail;
    this.refs.santaTrailMax = maxTrail;
    this.refs.santaTrailCursor = 0;
  };

  // -----------------------------------------------------------------------
  // Animate Santa Entering FROM OFF-SCREEN LEFT -> Descending -> Landing at Cabin!
  // -----------------------------------------------------------------------
  CS.updateSanta3D = function (dt, t) {
    var rig = this.refs.santaRig;
    if (!rig || !this.config.features.showSanta) return;

    // Start far off-screen left (x = -58, beyond 16:9 left edge -33.4)
    // so Santa NEVER pops in mid-screen!
    var active = this.started && t >= 9.0;
    rig.visible = active;

    var landX = 3.2;
    var landZ = -9.6;
    var landY = H.getTerrainHeight(landX, landZ) + 0.04;
    var landYaw = -0.34; // Angled gracefully across the front yard of the cabin!

    if (active) {
      var flyT = H.clamp01((t - 9.0) / 8.4); // 9.0s off-screen -> ~11.1s enters screen -> 17.4s lands!
      var easeLand = 1 - Math.pow(1 - flyT, 1.85);
      var landed = t >= 17.4;

      var sx, sy, sz, pitchZ, yawY, gallopSpeed;

      if (t >= 24.4) {
        // Scene 5: Santa takes off gently & flies away subtly in the dark
        // background sky behind the house while the resident discovers the gifts!
        var awayT = H.clamp01((t - 24.4) / 6.2);
        var awayEase = Math.pow(awayT, 1.25);
        sx = H.lerp(landX, 42.0, awayEase);
        sy = H.lerp(landY, 21.5, Math.pow(awayT, 0.9)) + Math.sin(awayT * Math.PI) * 1.2;
        sz = H.lerp(landZ, -46.0, awayEase);
        pitchZ = 0.14;
        yawY = -0.18;
        gallopSpeed = H.smoothstep(0.0, 0.18, awayT);
        rig.visible = awayT < 0.98;
      } else if (!landed) {
        // Off-screen left (-58) -> enters left screen edge at ~11.4s (-42.. -36)
        // -> curves gracefully down to rest on the snow right in front of the cabin!
        sx = H.lerp(-58.0, landX, easeLand);
        var descendHeight = H.lerp(18.5, landY, easeLand) + Math.sin(flyT * Math.PI) * 1.4;
        sy = Math.max(landY, descendHeight);
        sz = H.lerp(-32.0, landZ, easeLand);

        // Gentle pitch flare right before runners kiss the snow!
        var flare = Math.sin(H.clamp01((flyT - 0.76) / 0.24) * Math.PI) * 0.14;
        pitchZ = H.lerp(0.09, 0.0, easeLand) + flare;
        yawY = H.lerp(-0.08, landYaw, easeLand);
        gallopSpeed = H.lerp(1.0, 0.0, H.smoothstep(0.78, 1.0, flyT));
      } else {
        // Parked calmly right in front of the glowing cozy cabin!
        sx = landX;
        sy = landY;
        sz = landZ;
        pitchZ = 0.0;
        yawY = landYaw;
        gallopSpeed = 0.0;
      }

      rig.position.set(sx, sy, sz);
      rig.rotation.z = pitchZ + (gallopSpeed > 0.05 ? Math.sin(this.elapsedTotal * 1.8) * 0.018 * gallopSpeed : 0);
      rig.rotation.y = yawY;

      // Subtle living Santa nod & breathing
      if (this.refs.santaHead) {
        this.refs.santaHead.rotation.z = Math.sin(this.elapsedTotal * 1.8) * 0.04;
        this.refs.santaHead.rotation.y = Math.sin(this.elapsedTotal * 1.1) * 0.12;
      }

      // Warm lantern organic flicker (balanced so cabin wood stays rich dark brown!)
      if (this.refs.santaLanternLight) {
        this.refs.santaLanternLight.intensity = 2.2 + Math.sin(this.elapsedTotal * 12.0) * 0.16;
      }

      // Reindeer smoothly transition from mid-air GALLOP -> calm standing pose ON snow!
      var gTime = this.elapsedTotal * 7.6;
      for (var i = 0; i < this.refs.santaDeer.length; i++) {
        var d = this.refs.santaDeer[i];
        var ph = gTime + d.phase;
        var idleBreath = Math.sin(this.elapsedTotal * 1.5 + d.phase) * 0.02;

        // Raised to 1.24 when landed so all 4 hooves rest FLUSH right ON TOP of snow!
        var deerBaseY = H.lerp(d.baseY, 1.24, 1 - gallopSpeed);
        d.group.position.y = deerBaseY + Math.sin(ph) * 0.14 * gallopSpeed + idleBreath;
        d.group.rotation.z = Math.cos(ph) * 0.075 * gallopSpeed;
        d.neck.rotation.z = Math.sin(ph + 0.5) * 0.05 * gallopSpeed + Math.sin(this.elapsedTotal * 0.9 + i) * 0.04;

        for (var li = 0; li < d.legs.length; li++) {
          var leg = d.legs[li];
          var lph = ph + (leg.front ? 0 : Math.PI * 0.85) + (leg.side > 0 ? 0.32 : 0);
          var gallopingHip = Math.sin(lph) * 0.62 + (leg.front ? 0.22 : -0.18);
          var gallopingKnee = leg.front
            ? -Math.abs(Math.cos(lph)) * 0.72
            : Math.abs(Math.cos(lph)) * 0.45;

          // Blend seamlessly into calm proud standing legs!
          var standHip = leg.front ? 0.04 : -0.05;
          var standKnee = 0.02;
          leg.hip.rotation.z = H.lerp(standHip, gallopingHip, gallopSpeed);
          leg.knee.rotation.z = H.lerp(standKnee, gallopingKnee, gallopSpeed);
        }
      }

      // Emit golden stardust trail while flying in or departing into background sky!
      if (this.refs.santaTrail && (!landed || t >= 24.4 || t < 20.6)) {
        var tAttr = this.refs.santaTrail.geometry.attributes.position;
        var tArr = tAttr.array;
        var emitCount = landed ? 1 : 3;
        for (var e = 0; e < emitCount; e++) {
          var cur = this.refs.santaTrailCursor % this.refs.santaTrailMax;
          var zSide = (e % 2 === 0 ? -0.78 : 0.78) + (Math.random() - 0.5) * 0.45;
          tArr[cur * 3] = sx - 1.2 + (Math.random() - 0.5) * (landed ? 2.4 : 0.8);
          tArr[cur * 3 + 1] = sy + 0.12 + (Math.random() - 0.5) * 0.4;
          tArr[cur * 3 + 2] = sz + zSide;
          this.refs.santaTrailCursor++;
        }
        tAttr.needsUpdate = true;
      }
    }

    // Gently fall & drift existing stardust across midnight sky
    if (this.refs.santaTrail) {
      var stAttr = this.refs.santaTrail.geometry.attributes.position;
      var stArr = stAttr.array;
      for (var k = 0; k < this.refs.santaTrailMax; k++) {
        var ki = k * 3;
        if (stArr[ki + 1] > -50) {
          stArr[ki + 1] -= 0.78 * dt;
          stArr[ki] += Math.sin(this.elapsedTotal * 1.4 + k) * 0.28 * dt;
        }
      }
      stAttr.needsUpdate = true;
    }

    // -------------------------------------------------------------------
    // Scene 4 (18.4s -> 24.4s): Santa steps out of sleigh, walks across
    // snow to the glowing cabin door, places 3 wrapped gifts, waves warmly,
    // and heads back toward his sleigh!
    // -------------------------------------------------------------------
    var walker = this.refs.walkerSanta;
    var seated = this.refs.santaSeated;
    var doorGifts = this.refs.doorGifts;
    var dp = this.refs.doorWorldPos;

    if (walker && seated && doorGifts && dp) {
      var startWalkX = landX + 0.8;
      var startWalkZ = landZ - 0.6;
      var startWalkY = H.getTerrainHeight(startWalkX, startWalkZ);
      var goalX = dp.x - 0.55;
      var goalZ = dp.z + 0.82;
      var goalY = H.getTerrainHeight(goalX, goalZ);

      var deliveryActive = this.started && t >= 18.4 && t < 24.4;
      var giftsPlaced = this.started && t >= 21.15;

      // Show doorstep gifts with a charming pop right as Santa bends down!
      if (giftsPlaced) {
        doorGifts.visible = true;
        var gPop = H.clamp01((t - 21.15) / 0.45);
        var easePop = 1 + 1.4 * Math.pow(gPop - 1, 3) + 1.4 * Math.pow(gPop - 1, 2);
        doorGifts.scale.setScalar(Math.max(0.01, gPop < 1 ? easePop : 1.0));
      } else {
        doorGifts.visible = false;
      }

      if (deliveryActive) {
        seated.visible = false;
        walker.visible = true;
        var local = t - 18.4; // 0 -> 6.0s total door delivery sequence!

        if (local < 2.2) {
          // Walk cheerfully from sleigh straight to cabin front door carrying gift!
          var wp = H.smoothstep(0.0, 2.2, local);
          var wx = H.lerp(startWalkX, goalX, wp);
          var wz = H.lerp(startWalkZ, goalZ, wp);
          var wy = H.getTerrainHeight(wx, wz);
          walker.position.set(wx, wy, wz);
          walker.rotation.y = -Math.atan2(goalZ - startWalkZ, goalX - startWalkX);
          var stride = Math.sin(local * 9.2);
          this.refs.walkerLegs[0].rotation.z = stride * 0.46;
          this.refs.walkerLegs[1].rotation.z = -stride * 0.46;
          this.refs.walkerBody.rotation.z = -0.06;
          this.refs.walkerBody.rotation.x = Math.sin(local * 9.2) * 0.04;
          this.refs.walkerArmR.rotation.z = 0;
          this.refs.carriedGift.visible = true;
        } else if (local < 3.25) {
          // Bend gently down & set gifts right at the glowing doorstep!
          var bp = Math.sin(H.clamp01((local - 2.2) / 1.05) * Math.PI);
          walker.position.set(goalX, goalY, goalZ);
          walker.rotation.y = -Math.atan2(dp.z - goalZ, dp.x - goalX);
          this.refs.walkerLegs[0].rotation.z = 0;
          this.refs.walkerLegs[1].rotation.z = 0;
          this.refs.walkerBody.rotation.z = -bp * 0.56;
          this.refs.walkerBody.rotation.x = 0;
          this.refs.walkerArmR.rotation.z = 0;
          this.refs.carriedGift.visible = local < 2.75;
        } else if (local < 4.35) {
          // Joyful warm wave toward camera/house!
          walker.position.set(goalX, goalY, goalZ);
          walker.rotation.y = -0.95; // turn warmly toward front camera
          this.refs.walkerLegs[0].rotation.z = 0;
          this.refs.walkerLegs[1].rotation.z = 0;
          this.refs.walkerBody.rotation.z = 0;
          this.refs.walkerBody.rotation.x = 0;
          this.refs.carriedGift.visible = false;
          this.refs.walkerArmR.rotation.z = 1.65 + Math.sin(local * 14.0) * 0.35;
        } else {
          // Walk warmly back toward sleigh
          var rp = H.smoothstep(4.35, 6.0, local);
          var rwx = H.lerp(goalX, startWalkX, rp);
          var rwz = H.lerp(goalZ, startWalkZ, rp);
          walker.position.set(rwx, H.getTerrainHeight(rwx, rwz), rwz);
          walker.rotation.y = -Math.atan2(startWalkZ - goalZ, startWalkX - goalX);
          var rStride = Math.sin(local * 9.0);
          this.refs.walkerLegs[0].rotation.z = rStride * 0.44;
          this.refs.walkerLegs[1].rotation.z = -rStride * 0.44;
          this.refs.walkerBody.rotation.z = -0.04;
          this.refs.walkerArmR.rotation.z = 0;
          this.refs.carriedGift.visible = false;
        }
      } else {
        walker.visible = false;
        seated.visible = true;
      }
    }

    // -------------------------------------------------------------------
    // Scene 5 (24.4s -> 30.8s+): Cabin Door Opens, Warm Light Pours Out &
    // Resident Steps Out Joyfully to See the Gifts while Santa Flies Away!
    // -------------------------------------------------------------------
    var dPivot = this.refs.cabinDoorPivot;
    var dGlow = this.refs.cabinDoorGlow;
    var dHalo = this.refs.cabinDoorHalo;
    var person = this.refs.homePerson;

    if (dPivot && dGlow && dHalo && person) {
      if (this.started && t >= 24.4) {
        var openP = H.smoothstep(24.55, 25.8, t);
        dPivot.rotation.y = -openP * 1.48; // swings open warmly!
        dGlow.visible = openP > 0.02;
        dHalo.material.opacity = openP * 0.62;
        if (this.refs.cabinDoorSpill) {
          this.refs.cabinDoorSpill.material.opacity = openP * 0.58;
        }

        // Person walks out cleanly from INSIDE the glowing doorway (z = 2.14 -> z = 2.75)
        var stepP = H.smoothstep(25.35, 27.15, t);
        person.visible = t >= 25.25;
        person.position.z = H.lerp(2.14, 2.75, stepP);
        person.position.x = 0.0;
        person.position.y = 0.08;

        var walkingOut = t >= 25.35 && t < 27.15;
        var pStride = walkingOut ? Math.sin((t - 25.35) * 9.5) * 0.36 : 0;
        this.refs.homePersonLegs[0].rotation.x = pStride;
        this.refs.homePersonLegs[1].rotation.x = -pStride;

        // Once outside beside the gifts, raise arms happily in awe!
        var joyP = H.smoothstep(27.1, 28.0, t);
        var wave = Math.sin(this.elapsedTotal * 5.0) * 0.14 * joyP;
        this.refs.homePersonArms[0].rotation.z = -joyP * 2.25 + wave;
        this.refs.homePersonArms[1].rotation.z = joyP * 2.25 - wave;
        this.refs.homePersonArms[0].rotation.x = 0;
        this.refs.homePersonArms[1].rotation.x = 0;
      } else {
        dPivot.rotation.y = 0;
        dGlow.visible = false;
        dHalo.material.opacity = 0;
        if (this.refs.cabinDoorSpill) this.refs.cabinDoorSpill.material.opacity = 0;
        person.visible = false;
      }
    }
  };
})();
