/**
 * Kyyvora — Animated 3D Holographic Dot-Matrix Map of Indonesia (Three.js)
 * Lightweight, theme-aware (dark & light mode), zero external fetches,
 * pauses off-screen via IntersectionObserver for smooth 60fps scrolling.
 */
(function (global) {
  'use strict';

  // Simplified geographic polygons [lon, lat] for Indonesia's major islands
  var ISLANDS = [
    // Sumatra
    [[95.3,5.5],[96.8,5.1],[98.6,3.8],[100.3,2.1],[102.0,0.8],[103.8,-0.8],[104.9,-2.4],[105.9,-4.5],[105.8,-5.9],[104.4,-5.5],[102.2,-3.8],[100.3,-1.2],[98.4,1.2],[96.3,3.7]],
    // Java
    [[105.2,-6.7],[106.6,-6.0],[108.4,-6.3],[110.5,-6.5],[112.7,-7.0],[114.4,-7.9],[114.4,-8.6],[112.4,-8.4],[110.2,-8.0],[107.8,-7.6],[105.8,-7.0]],
    // Bali + Lombok + Sumbawa + Flores + Timor chain
    [[114.5,-8.1],[115.6,-8.2],[115.6,-8.8],[114.5,-8.7]],
    [[116.0,-8.3],[116.7,-8.3],[116.6,-8.9],[116.0,-8.8]],
    [[117.0,-8.4],[119.1,-8.3],[119.0,-8.9],[117.0,-8.9]],
    [[119.8,-8.4],[122.9,-8.2],[122.8,-8.8],[119.8,-8.9]],
    [[123.6,-10.2],[127.0,-8.6],[126.9,-9.2],[124.2,-10.4]],
    // Kalimantan (Borneo - Indonesian region + contour)
    [[108.9,1.2],[110.2,1.6],[112.5,2.2],[115.4,3.8],[117.6,4.2],[118.9,1.4],[117.8,-0.9],[116.3,-2.5],[115.9,-3.8],[114.2,-3.6],[111.7,-3.1],[110.0,-2.6],[109.1,-0.8]],
    // Sulawesi
    [[119.4,-5.5],[119.1,-3.5],[119.6,-1.2],[120.8,1.0],[124.9,1.6],[125.0,0.8],[121.6,0.2],[120.5,-1.5],[123.2,-1.1],[123.6,-1.8],[121.4,-2.4],[122.5,-4.4],[121.4,-4.9],[120.3,-3.2],[120.1,-5.5]],
    // Halmahera / Maluku
    [[127.3,2.0],[128.6,1.6],[128.8,-0.4],[127.5,-0.8],[127.3,0.8]],
    [[126.1,-3.1],[127.2,-3.1],[127.2,-3.8],[126.1,-3.8]],
    [[128.2,-2.9],[130.8,-3.1],[130.7,-3.7],[128.2,-3.5]],
    // Papua
    [[130.9,-1.2],[132.4,-0.8],[134.5,-1.4],[136.4,-2.5],[138.8,-2.2],[140.9,-2.6],[141.0,-8.5],[138.5,-8.3],[136.0,-4.7],[133.2,-3.9],[131.2,-2.4]]
  ];

  // Key cities for pulsing beacons & arcs [lon, lat, isHQ]
  var CITIES = [
    [107.0, -6.24, true],   // Bekasi (HQ)
    [98.67, 3.59, false],   // Medan
    [112.75, -7.25, false], // Surabaya
    [115.19, -8.65, false], // Bali
    [116.85, -1.27, false], // Balikpapan
    [119.43, -5.14, false], // Makassar
    [140.7, -2.53, false]   // Jayapura
  ];

  function pointInPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1];
      var xj = poly[j][0], yj = poly[j][1];
      var intersect = ((yi > y) !== (yj > y)) &&
        (x < (xj - xi) * (y - yi) / (yj - yi + 1e-10) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function toWorld(lon, lat) {
    // Center around lon 118, lat -2.2
    return [(lon - 118.0) * 0.44, (lat + 2.2) * 0.46];
  }

  function isDark() {
    return document.documentElement.dataset.tema !== 'terang';
  }

  function mount(container) {
    if (!container || typeof THREE === 'undefined') return null;

    var w = container.clientWidth || window.innerWidth;
    var h = container.clientHeight || 560;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, w / h, 0.5, 100);
    camera.position.set(0, -1.6, 20.5);
    camera.lookAt(0, -0.3, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    container.appendChild(renderer.domElement);

    var mapGroup = new THREE.Group();
    mapGroup.rotation.x = -0.38;
    scene.add(mapGroup);

    // Subtle longitude/latitude grid plane behind map
    var gridMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 });
    var gridGeo = new THREE.BufferGeometry();
    var gVerts = [];
    for (var gx = -13; gx <= 13; gx += 1.6) {
      gVerts.push(gx, -6.5, -0.25, gx, 5.5, -0.25);
    }
    for (var gy = -6.5; gy <= 5.5; gy += 1.5) {
      gVerts.push(-13, gy, -0.25, 13, gy, -0.25);
    }
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gVerts, 3));
    mapGroup.add(new THREE.LineSegments(gridGeo, gridMat));

    // Build crisp 3D dot-matrix particles for Indonesia's islands
    var dotPositions = [];
    var dotBaseZ = [];
    var step = 0.62;
    for (var lon = 94.5; lon <= 141.6; lon += step) {
      for (var lat = -11.0; lat <= 6.2; lat += step) {
        var hit = false;
        for (var k = 0; k < ISLANDS.length; k++) {
          if (pointInPoly(lon, lat, ISLANDS[k])) { hit = true; break; }
        }
        if (hit) {
          var p = toWorld(lon, lat);
          var z = 0.1 + Math.sin(lon * 0.45) * 0.08 + Math.cos(lat * 0.7) * 0.08;
          dotPositions.push(p[0], p[1], z);
          dotBaseZ.push(z);
        }
      }
    }

    var dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));
    var dotMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.24,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true
    });
    var dots = new THREE.Points(dotGeo, dotMat);
    mapGroup.add(dots);

    // City beacons + animated pulsing rings
    var beaconMat = new THREE.MeshBasicMaterial({ color: 0xe0485e });
    var hqPos = toWorld(CITIES[0][0], CITIES[0][1]);
    var rings = [];
    var arcLines = [];
    var arcMat = new THREE.LineBasicMaterial({ color: 0xc8233f, transparent: true, opacity: 0.55 });

    CITIES.forEach(function (city) {
      var cp = toWorld(city[0], city[1]);
      var r = city[2] ? 0.22 : 0.12;
      var marker = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), beaconMat);
      marker.position.set(cp[0], cp[1], 0.28);
      mapGroup.add(marker);

      // Pulsing halo ring
      var ringMat = new THREE.MeshBasicMaterial({
        color: city[2] ? 0xe0485e : 0xa8243b,
        transparent: true,
        opacity: city[2] ? 0.85 : 0.45,
        side: THREE.DoubleSide
      });
      var ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.25, r * 1.65, 24), ringMat);
      ring.position.set(cp[0], cp[1], 0.24);
      ring.userData = { phase: Math.random() * Math.PI * 2, isHQ: city[2] };
      mapGroup.add(ring);
      rings.push(ring);

      // Curved signal arc from Bekasi HQ to every other major city
      if (!city[2]) {
        var midX = (hqPos[0] + cp[0]) * 0.5;
        var midY = (hqPos[1] + cp[1]) * 0.5 + 0.35;
        var dist = Math.hypot(cp[0] - hqPos[0], cp[1] - hqPos[1]);
        var peakZ = Math.min(2.6, 0.7 + dist * 0.22);
        var curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(hqPos[0], hqPos[1], 0.28),
          new THREE.Vector3(midX, midY, peakZ),
          new THREE.Vector3(cp[0], cp[1], 0.28)
        );
        var arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
        var arcLine = new THREE.Line(arcGeo, arcMat);
        mapGroup.add(arcLine);
        arcLines.push(arcLine);
      }
    });

    function applyTheme() {
      var dark = isDark();
      dotMat.color.setHex(dark ? 0xe4dfe6 : 0x4b3b40);
      dotMat.opacity = dark ? 0.46 : 0.38;
      gridMat.color.setHex(dark ? 0xffffff : 0x24161a);
      gridMat.opacity = dark ? 0.055 : 0.08;
      beaconMat.color.setHex(dark ? 0xff4d6d : 0x8a1628);
      arcMat.color.setHex(dark ? 0xe0485e : 0x8a1628);
      arcMat.opacity = dark ? 0.58 : 0.48;
    }
    applyTheme();

    // Watch data-tema changes cleanly
    var mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(applyTheme) : null;
    if (mo) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });

    // Gentle mouse parallax tilt
    var tgtRX = -0.38, tgtRY = 0;
    function onMove(e) {
      var nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      var ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      tgtRY = nx * 0.16;
      tgtRX = -0.38 + ny * 0.08;
    }
    window.addEventListener('pointermove', onMove, { passive: true });

    function onResize() {
      var nw = container.clientWidth || window.innerWidth;
      var nh = container.clientHeight || 560;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener('resize', onResize);

    var visible = true;
    var io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.02 })
      : null;
    if (io) io.observe(container);

    var start = performance.now();
    var rafId = 0;
    var posAttr = dotGeo.attributes.position;

    function animate() {
      rafId = requestAnimationFrame(animate);
      if (!visible) return;
      var t = (performance.now() - start) * 0.001;

      // Subtle breathing sway + mouse parallax
      mapGroup.rotation.x += (tgtRX + Math.sin(t * 0.45) * 0.03 - mapGroup.rotation.x) * 0.05;
      mapGroup.rotation.y += (tgtRY + Math.sin(t * 0.35) * 0.06 - mapGroup.rotation.y) * 0.05;
      mapGroup.position.y = Math.sin(t * 0.6) * 0.14;

      // Gentle holographic wave across island dots
      for (var i = 0; i < dotBaseZ.length; i++) {
        var x = posAttr.getX(i);
        posAttr.setZ(i, dotBaseZ[i] + Math.sin(t * 1.3 + x * 0.45) * 0.09);
      }
      posAttr.needsUpdate = true;

      // Pulse city beacon rings
      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r];
        var p = ((t * (rg.userData.isHQ ? 0.95 : 0.6) + rg.userData.phase) % 1);
        var sc = 1 + p * (rg.userData.isHQ ? 3.2 : 2.1);
        rg.scale.set(sc, sc, 1);
        rg.material.opacity = (1 - p) * (rg.userData.isHQ ? 0.85 : 0.48);
      }

      renderer.render(scene, camera);
    }
    animate();

    return {
      destroy: function () {
        cancelAnimationFrame(rafId);
        if (mo) mo.disconnect();
        if (io) io.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
      }
    };
  }

  global.IndonesiaMap3D = { mount: mount };
})(window);
