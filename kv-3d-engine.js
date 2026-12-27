/**
 * Kyyvora Shared 3D Engine (Three.js)
 * - Realistic MacBook Pro-style 3D Laptop (Pembuatan Website)
 * - Realistic 3D Smartphone + Luxury Envelope & Card (Undangan Digital)
 * - Full 360° damped drag-orbit, wheel zoom, lid/envelope open slider, camera presets
 */
(function (global) {
  'use strict';

  function roundRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function makeKeyboardTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 420;
    const x = c.getContext('2d');
    // Dark recessed well
    x.fillStyle = '#0d0e11';
    x.fillRect(0, 0, c.width, c.height);

    // Speaker grilles (left & right)
    x.fillStyle = '#23262c';
    for (let sx of [26, 956]) {
      for (let r = 0; r < 24; r++) {
        for (let col = 0; col < 5; col++) {
          x.beginPath();
          x.arc(sx + col * 9, 44 + r * 14, 2.2, 0, Math.PI * 2);
          x.fill();
        }
      }
    }

    const kx = 92, kw = 840;
    const rows = [
      { y: 26, h: 36, keys: 14 },
      { y: 74, h: 52, keys: 14 },
      { y: 138, h: 52, keys: 14 },
      { y: 202, h: 52, keys: 13 },
      { y: 266, h: 52, keys: 12 },
      { y: 330, h: 56, keys: [1, 1, 1, 1.3, 4.6, 1.3, 1, 1, 1.2] }
    ];

    rows.forEach((row, ri) => {
      const gap = 8;
      if (Array.isArray(row.keys)) {
        const total = row.keys.reduce((a, b) => a + b, 0);
        let cx = kx;
        row.keys.forEach((u) => {
          const w = ((kw - gap * (row.keys.length - 1)) * u) / total;
          drawKey(x, cx, row.y, w, row.h);
          cx += w + gap;
        });
      } else {
        const w = (kw - gap * (row.keys - 1)) / row.keys;
        for (let i = 0; i < row.keys; i++) {
          drawKey(x, kx + i * (w + gap), row.y, w, row.h, ri === 0 && i === row.keys - 1);
        }
      }
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function drawKey(x, px, py, w, h, isPower) {
    x.fillStyle = isPower ? '#14171d' : '#1b1d23';
    x.strokeStyle = '#2d313a';
    x.lineWidth = 2;
    const r = 7;
    x.beginPath();
    x.moveTo(px + r, py);
    x.lineTo(px + w - r, py);
    x.quadraticCurveTo(px + w, py, px + w, py + r);
    x.lineTo(px + w, py + h - r);
    x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
    x.lineTo(px + r, py + h);
    x.quadraticCurveTo(px, py + h, px, py + h - r);
    x.lineTo(px, py + r);
    x.quadraticCurveTo(px, py, px + r, py);
    x.closePath();
    x.fill();
    x.stroke();
    // Subtle key glow
    if (!isPower && w < 140) {
      x.fillStyle = 'rgba(255,255,255,0.22)';
      x.fillRect(px + w * 0.36, py + h * 0.46, w * 0.28, 3);
    }
    if (isPower) {
      x.strokeStyle = 'rgba(255,255,255,0.38)';
      x.beginPath();
      x.arc(px + w / 2, py + h / 2, 10, 0, Math.PI * 2);
      x.stroke();
    }
  }

  function makeLaptopScreenTexture(accentHexStr, bgHexStr) {
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 800;
    const x = c.getContext('2d');

    function rRect(px, py, pw, ph, pr) {
      x.beginPath();
      x.moveTo(px + pr, py);
      x.lineTo(px + pw - pr, py);
      x.quadraticCurveTo(px + pw, py, px + pw, py + pr);
      x.lineTo(px + pw, py + ph - pr);
      x.quadraticCurveTo(px + pw, py + ph, px + pw - pr, py + ph);
      x.lineTo(px + pr, py + ph);
      x.quadraticCurveTo(px, py + ph, px, py + ph - pr);
      x.lineTo(px, py + pr);
      x.quadraticCurveTo(px, py, px + pr, py);
      x.closePath();
    }

    // Modern macOS-inspired dark burgundy aurora wallpaper
    const wp = x.createLinearGradient(0, 0, 1280, 800);
    wp.addColorStop(0, '#0a070b');
    wp.addColorStop(0.5, '#190b12');
    wp.addColorStop(1, '#09090d');
    x.fillStyle = wp;
    x.fillRect(0, 0, 1280, 800);

    const orb1 = x.createRadialGradient(260, 140, 20, 260, 140, 420);
    orb1.addColorStop(0, 'rgba(184, 38, 66, 0.36)');
    orb1.addColorStop(1, 'rgba(184, 38, 66, 0)');
    x.fillStyle = orb1; x.fillRect(0, 0, 1280, 800);

    const orb2 = x.createRadialGradient(1040, 620, 20, 1040, 620, 380);
    orb2.addColorStop(0, 'rgba(138, 22, 40, 0.30)');
    orb2.addColorStop(1, 'rgba(138, 22, 40, 0)');
    x.fillStyle = orb2; x.fillRect(0, 0, 1280, 800);

    // Sleek macOS Top Menu Bar
    x.fillStyle = 'rgba(20, 16, 22, 0.65)';
    x.fillRect(0, 0, 1280, 34);
    x.fillStyle = '#f5f3f7';
    x.font = '700 14px system-ui, sans-serif';
    x.fillText('Kyyvora', 26, 22);
    x.fillStyle = 'rgba(255,255,255,0.62)';
    x.font = '500 13px system-ui, sans-serif';
    x.fillText('File   Edit   View   Preview   Deploy', 110, 22);
    x.fillStyle = 'rgba(255,255,255,0.78)';
    x.fillText('Wi-Fi  ·  100%  ·  09:41', 1098, 22);

    // Full-width floating Safari/Arc Browser Window
    const wx = 52, wy = 56, ww = 1176, wh = 652;
    rRect(wx, wy, ww, wh, 20);
    x.fillStyle = 'rgba(14, 12, 17, 0.92)';
    x.fill();
    x.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    x.lineWidth = 2;
    x.stroke();

    // Browser Chrome Bar
    rRect(wx + 2, wy + 2, ww - 4, 52, 18);
    x.fillStyle = 'rgba(28, 24, 33, 0.92)';
    x.fill();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      x.fillStyle = col;
      x.beginPath(); x.arc(wx + 30 + i * 24, wy + 28, 6.5, 0, Math.PI * 2); x.fill();
    });
    // Centered pill URL bar
    rRect(wx + 340, wy + 12, 496, 30, 9);
    x.fillStyle = 'rgba(255, 255, 255, 0.08)';
    x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.72)';
    x.font = '500 13px system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('kyyvora.id  —  Studio Website & Undangan Digital', wx + 588, wy + 31);
    x.textAlign = 'left';

    // Inside Web App — Minimal Top Nav
    const ix = wx + 56, iy = wy + 92;
    x.fillStyle = '#ffffff';
    x.font = '700 22px system-ui, sans-serif';
    x.fillText('Kyyvora.', ix, iy + 8);
    x.fillStyle = 'rgba(255,255,255,0.6)';
    x.font = '500 15px system-ui, sans-serif';
    x.fillText('Layanan      Katalog      Proyek      Kontak', ix + 340, iy + 6);
    rRect(wx + ww - 208, iy - 16, 152, 38, 19);
    x.fillStyle = accentHexStr || '#a8243b';
    x.fill();
    x.fillStyle = '#fff';
    x.font = '700 14px system-ui, sans-serif';
    x.fillText('Chat WhatsApp', wx + ww - 184, iy + 8);

    // Centered Hero Headline (clean Indonesian Apple-editorial vibe)
    x.textAlign = 'center';
    rRect(wx + ww / 2 - 122, iy + 48, 244, 28, 14);
    x.fillStyle = 'rgba(168, 36, 59, 0.24)';
    x.fill();
    x.strokeStyle = 'rgba(224, 72, 94, 0.55)';
    x.lineWidth = 1.5;
    x.stroke();
    x.fillStyle = '#f8d2d9';
    x.font = '700 12px system-ui, sans-serif';
    x.fillText('DIGITAL STUDIO · BEKASI', wx + ww / 2, iy + 66);

    x.fillStyle = '#ffffff';
    x.font = '700 54px system-ui, sans-serif';
    x.fillText('Bangun Website &', wx + ww / 2, iy + 138);
    x.fillStyle = '#e0485e';
    x.fillText('Undangan Digital.', wx + ww / 2, iy + 198);

    x.fillStyle = 'rgba(255,255,255,0.66)';
    x.font = '400 18px system-ui, sans-serif';
    x.fillText('Cepat, responsif, dan tampil mewah di setiap layar.', wx + ww / 2, iy + 236);
    x.textAlign = 'left';

    // 3 Rich Bento Showcase Cards at Bottom
    const cy = iy + 276;
    const ch = 228;

    // Card 1: Mobile Invite Mini Preview
    rRect(ix, cy, 326, ch, 16);
    x.fillStyle = '#18141d'; x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#e0485e'; x.font = '700 12px system-ui, sans-serif';
    x.fillText('UNDANGAN DIGITAL', ix + 24, cy + 34);
    x.fillStyle = '#ffffff'; x.font = '700 22px system-ui, sans-serif';
    x.fillText('RSVP & Musik Latar', ix + 24, cy + 64);
    // Tiny stylized phone silhouette inside card
    rRect(ix + 196, cy + 80, 96, 130, 14);
    const invG = x.createLinearGradient(0, cy + 80, 0, cy + 210);
    invG.addColorStop(0, '#2a1622'); invG.addColorStop(1, '#120a10');
    x.fillStyle = invG; x.fill();
    x.strokeStyle = 'rgba(224,72,94,0.65)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#fff'; x.font = '700 12px system-ui, sans-serif';
    x.textAlign = 'center'; x.fillText('Save', ix + 244, cy + 138); x.fillText('the Date', ix + 244, cy + 154);
    x.textAlign = 'left';
    x.fillStyle = 'rgba(255,255,255,0.58)'; x.font = '400 14px system-ui, sans-serif';
    x.fillText('Wedding · Aqiqah', ix + 24, cy + 108);
    x.fillText('Khitan · Ulang Tahun', ix + 24, cy + 130);
    rRect(ix + 24, cy + 162, 134, 34, 10);
    x.fillStyle = 'rgba(168,36,59,0.28)'; x.fill();
    x.fillStyle = '#ffd5dc'; x.font = '700 12px system-ui, sans-serif';
    x.fillText('Unlimited Edit', ix + 46, cy + 184);

    // Card 2: Website Performance Bar Chart
    const c2x = ix + 348;
    rRect(c2x, cy, 368, ch, 16);
    x.fillStyle = '#18141d'; x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#4ade80'; x.font = '700 12px system-ui, sans-serif';
    x.fillText('PERFORMA WEBSITE', c2x + 24, cy + 34);
    x.fillStyle = '#ffffff'; x.font = '700 34px system-ui, sans-serif';
    x.fillText('99 / 100', c2x + 24, cy + 74);
    const bars = [42, 68, 54, 88, 76, 104, 118, 96];
    bars.forEach((bh, i) => {
      const bx = c2x + 26 + i * 40;
      rRect(bx, cy + 196 - bh, 24, bh, 6);
      x.fillStyle = i >= 6 ? '#e0485e' : 'rgba(255,255,255,0.2)';
      x.fill();
    });

    // Card 3: Stats Highlight Card
    const c3x = ix + 738;
    rRect(c3x, cy, 326, ch, 16);
    x.fillStyle = '#221118'; x.fill();
    x.strokeStyle = 'rgba(224,72,94,0.45)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#f8d2d9'; x.font = '700 12px system-ui, sans-serif';
    x.fillText('DIPERCAYA KLIEN', c3x + 24, cy + 34);
    x.fillStyle = '#ffffff'; x.font = '700 44px system-ui, sans-serif';
    x.fillText('150+', c3x + 24, cy + 92);
    x.fillStyle = 'rgba(255,255,255,0.68)'; x.font = '400 15px system-ui, sans-serif';
    x.fillText('Proyek website & undangan', c3x + 24, cy + 122);
    rRect(c3x + 24, cy + 152, 278, 48, 12);
    x.fillStyle = 'rgba(255,255,255,0.08)'; x.fill();
    x.fillStyle = '#4ade80'; x.beginPath(); x.arc(c3x + 48, cy + 176, 6, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff'; x.font = '600 14px system-ui, sans-serif';
    x.fillText('99% Tingkat Kepuasan Klien', c3x + 66, cy + 181);

    // Floating macOS Dock at bottom
    rRect(440, 728, 400, 54, 18);
    x.fillStyle = 'rgba(255, 255, 255, 0.14)'; x.fill();
    x.strokeStyle = 'rgba(255, 255, 255, 0.28)'; x.lineWidth = 1.5; x.stroke();
    const dockCols = ['#3b82f6', '#a8243b', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#e5e7eb'];
    dockCols.forEach((dc, i) => {
      rRect(466 + i * 50, 738, 34, 34, 9);
      x.fillStyle = dc; x.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function makePhoneInviteTexture(accentHexStr, coupleName, dateText) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 1024;
    const x = c.getContext('2d');

    // Luxury warm ivory backdrop
    const grad = x.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#141317');
    grad.addColorStop(0.54, '#241a1d');
    grad.addColorStop(1, '#0e0e11');
    x.fillStyle = grad;
    x.fillRect(0, 0, 512, 1024);

    // Inner frame
    x.strokeStyle = accentHexStr;
    x.lineWidth = 4;
    x.strokeRect(28, 56, 456, 912);
    x.strokeStyle = 'rgba(255,255,255,0.22)';
    x.lineWidth = 1.5;
    x.strokeRect(40, 68, 432, 888);

    // Top notch spacer + badge
    x.fillStyle = '#e5dccb';
    x.font = '600 18px system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('THE WEDDING OF', 256, 178);

    // Arch photo placeholder motif
    x.save();
    x.beginPath();
    x.arc(256, 360, 128, Math.PI, 0);
    x.lineTo(384, 530);
    x.lineTo(128, 530);
    x.closePath();
    x.fillStyle = '#2d2326';
    x.fill();
    x.strokeStyle = accentHexStr;
    x.lineWidth = 4;
    x.stroke();
    // Minimal rings icon inside arch
    x.strokeStyle = '#f5e8d0';
    x.lineWidth = 5;
    x.beginPath(); x.arc(230, 396, 38, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(282, 396, 38, 0, Math.PI * 2); x.stroke();
    x.restore();

    // Couple names
    x.fillStyle = '#ffffff';
    x.font = '700 52px system-ui, sans-serif';
    x.fillText(coupleName, 256, 626);
    x.fillStyle = '#d4cbbd';
    x.font = '500 24px system-ui, sans-serif';
    x.fillText(dateText, 256, 672);

    // Countdown boxes
    ['12', '08', '45'].forEach((n, i) => {
      const bx = 104 + i * 110;
      x.fillStyle = 'rgba(255,255,255,0.08)';
      x.fillRect(bx, 720, 86, 74);
      x.fillStyle = '#fff';
      x.font = '700 32px sans-serif';
      x.fillText(n, bx + 43, 762);
      x.fillStyle = '#b9b2a7';
      x.font = '500 13px sans-serif';
      x.fillText(['HARI', 'JAM', 'MENIT'][i], bx + 43, 784);
    });

    // RSVP Button
    x.fillStyle = accentHexStr;
    x.fillRect(96, 842, 320, 68);
    x.fillStyle = '#fff';
    x.font = '700 24px system-ui, sans-serif';
    x.fillText('Buka Undangan & RSVP', 256, 885);

    x.textAlign = 'left';
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function makeCardTexture(accentHexStr, coupleName, dateText) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 420;
    const x = c.getContext('2d');
    x.fillStyle = '#faf6ef';
    x.fillRect(0, 0, 640, 420);
    x.strokeStyle = accentHexStr;
    x.lineWidth = 6;
    x.strokeRect(24, 24, 592, 372);
    x.strokeStyle = 'rgba(0,0,0,0.18)';
    x.lineWidth = 2;
    x.strokeRect(38, 38, 564, 344);
    x.fillStyle = accentHexStr;
    x.font = '700 22px system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('UNDANGAN DIGITAL', 320, 128);
    x.fillStyle = '#141414';
    x.font = '700 54px system-ui, sans-serif';
    x.fillText(coupleName, 320, 212);
    x.fillStyle = '#55524c';
    x.font = '500 24px system-ui, sans-serif';
    x.fillText(dateText, 320, 266);
    x.fillStyle = accentHexStr;
    x.fillRect(248, 298, 144, 5);
    x.fillStyle = '#6c6860';
    x.font = '500 18px system-ui, sans-serif';
    x.fillText('RSVP · Google Maps · Galeri · Musik', 320, 344);
    x.textAlign = 'left';
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function buildLaptopModel(opts) {
    const accent = opts.accentHex || 0xa8243b;
    const accentStr = opts.accentStr || '#a8243b';
    const metalColor = opts.metalHex || 0x262930;

    const g = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({
      color: metalColor, roughness: 0.28, metalness: 0.85
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x101216, roughness: 0.45, metalness: 0.35
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c10, roughness: 0.14, metalness: 0.6
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accent, roughness: 0.28, metalness: 0.55
    });

    // Ultra-thin modern MacBook unibody base (razor-slim anodized aluminum)
    const macMat = new THREE.MeshStandardMaterial({
      color: 0x353942, roughness: 0.22, metalness: 0.94
    });
    const baseGeo = new THREE.ExtrudeGeometry(roundRectShape(3.68, 2.46, 0.17), {
      depth: 0.028, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.014, bevelSegments: 4
    });
    baseGeo.rotateX(Math.PI / 2);
    const base = new THREE.Mesh(baseGeo, macMat);
    base.position.set(0, -0.78, 0.28);
    g.add(base);

    // Subtle precision thumb notch on ultra-thin front lip
    const lipNotch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.011, 0.024), darkMat);
    lipNotch.position.set(0, -0.777, 1.515);
    g.add(lipNotch);

    // Low-profile flat MacBook rubber feet
    [[-1.48, -0.68], [1.48, -0.68], [-1.48, 1.22], [1.48, 1.22]].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.012, 24), darkMat);
      foot.position.set(fx, -0.822, fz);
      g.add(foot);
    });

    // Keyboard recessed well (anodized black well flush on thin deck)
    const kbWell = new THREE.Mesh(
      new THREE.PlaneGeometry(3.34, 1.38),
      new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.65, metalness: 0.1 })
    );
    kbWell.rotation.x = -Math.PI / 2;
    kbWell.position.set(0, -0.77, -0.02);
    g.add(kbWell);

    const kbPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.26, 1.32),
      new THREE.MeshStandardMaterial({ map: makeKeyboardTexture(), roughness: 0.5, metalness: 0.16 })
    );
    kbPlane.rotation.x = -Math.PI / 2;
    kbPlane.position.set(0, -0.768, -0.02);
    g.add(kbPlane);

    // Flush wide Force Touch glass trackpad
    const tp = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.004, 0.8), new THREE.MeshStandardMaterial({
      color: 0x2a2d35, roughness: 0.16, metalness: 0.8
    }));
    tp.position.set(0, -0.771, 1.03);
    g.add(tp);

    // Slim left-side MagSafe 3 + 2x Thunderbolt USB-C + headphone jack
    const magSafe = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.14), darkMat);
    magSafe.position.set(-1.852, -0.794, -0.56);
    g.add(magSafe);
    [-0.3, -0.06].forEach((pz) => {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.09), darkMat);
      port.position.set(-1.852, -0.794, pz);
      g.add(port);
    });
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 16), darkMat);
    jack.rotation.z = Math.PI / 2;
    jack.position.set(-1.852, -0.794, 0.16);
    g.add(jack);
    // Right side: HDMI + USB-C + SD slot (razor-slim)
    const hdmi = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.013, 0.11), darkMat);
    hdmi.position.set(1.852, -0.794, -0.46);
    g.add(hdmi);
    const usbR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.09), darkMat);
    usbR.position.set(1.852, -0.794, -0.2);
    g.add(usbR);
    const sdSlot = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.16), darkMat);
    sdSlot.position.set(1.852, -0.794, 0.08);
    g.add(sdSlot);

    // Sleek low-profile hidden MacBook hinge
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.88, 24), darkMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, -0.77, -0.92);
    g.add(hinge);

    // Paper-thin Display Lid (modern MacBook M4 profile)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.77, -0.92);

    const lidGeo = new THREE.ExtrudeGeometry(roundRectShape(3.68, 2.38, 0.17), {
      depth: 0.016, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.01, bevelSegments: 4
    });
    const lidShell = new THREE.Mesh(lidGeo, macMat);
    lidShell.position.set(0, 1.19, -0.016);
    lidPivot.add(lidShell);

    // Crisp Kyyvora "K" logo on back of MacBook Pro lid (flush mirror-metallic badge)
    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 512; logoCanvas.height = 512;
    const lx = logoCanvas.getContext('2d');
    lx.clearRect(0, 0, 512, 512);
    // Subtle dark-metallic slanted parallelogram + bold white/silver K cut
    lx.save();
    lx.beginPath();
    lx.moveTo(154, 96);
    lx.lineTo(404, 96);
    lx.lineTo(358, 416);
    lx.lineTo(108, 416);
    lx.closePath();
    const lg = lx.createLinearGradient(110, 96, 404, 416);
    lg.addColorStop(0, '#f4f4f6');
    lg.addColorStop(0.45, '#b8bcc4');
    lg.addColorStop(1, '#e8eaee');
    lx.fillStyle = lg;
    lx.fill();
    // Cut out bold "K"
    lx.globalCompositeOperation = 'destination-out';
    lx.beginPath();
    // Vertical slanted stem
    lx.moveTo(190, 152);
    lx.lineTo(234, 152);
    lx.lineTo(212, 360);
    lx.lineTo(168, 360);
    lx.closePath();
    // Upper arm
    lx.moveTo(222, 248);
    lx.lineTo(318, 152);
    lx.lineTo(366, 152);
    lx.lineTo(256, 260);
    lx.closePath();
    // Lower leg
    lx.moveTo(226, 250);
    lx.lineTo(260, 238);
    lx.lineTo(324, 360);
    lx.lineTo(276, 360);
    lx.closePath();
    lx.fill();
    lx.restore();

    const logoTex = new THREE.CanvasTexture(logoCanvas);
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = 4;
    const logoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.44),
      new THREE.MeshStandardMaterial({
        map: logoTex,
        transparent: true,
        roughness: 0.12,
        metalness: 0.96,
        emissive: 0x16181d,
        emissiveIntensity: 0.12
      })
    );
    logoPlane.rotation.y = Math.PI;
    logoPlane.position.set(0, 1.22, -0.024);
    lidPivot.add(logoPlane);

    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.56, 2.28), glassMat);
    bezel.position.set(0, 1.19, 0.008);
    lidPivot.add(bezel);

    // Real Web Development Retina Screen
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.42, 2.14),
      new THREE.MeshStandardMaterial({
        map: makeLaptopScreenTexture(accentStr, opts.screenBg || '#0c0e14'),
        roughness: 0.16,
        metalness: 0.08,
        emissive: 0x11131a,
        emissiveIntensity: 0.36
      })
    );
    screen.position.set(0, 1.19, 0.011);
    lidPivot.add(screen);

    // MacBook Pro Camera Notch
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.082, 0.01), darkMat);
    notch.position.set(0, 2.22, 0.013);
    lidPivot.add(notch);
    const camDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.015, 16),
      new THREE.MeshBasicMaterial({ color: 0x28c840 })
    );
    camDot.position.set(0.08, 2.22, 0.019);
    lidPivot.add(camDot);

    lidPivot.rotation.x = -0.22;
    g.add(lidPivot);
    g.userData = { lidPivot, type: 'laptop' };
    return g;
  }

  function buildInvitationModel(opts) {
    const accent = opts.accentHex || 0xa8243b;
    const accentStr = opts.accentStr || '#a8243b';
    const couple = opts.couple || 'Rina & Dimas';
    const dateText = opts.dateText || '24 · 08 · 2026 · Bekasi';
    const envHex = opts.envHex || 0x1a1c22;

    const g = new THREE.Group();
    const envMat = new THREE.MeshStandardMaterial({ color: envHex, roughness: 0.44, metalness: 0.22 });
    const trimMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.26, metalness: 0.72 });

    const envGroup = new THREE.Group();
    envGroup.position.set(-0.68, -0.1, 0);
    envGroup.rotation.y = 0.16;

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.82, 0.18), envMat);
    envGroup.add(body);
    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.07, 0.21), trimMat);
    trimBand.position.y = -0.74;
    envGroup.add(trimBand);

    // Sliding printed invitation card
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 1.6, 0.04),
      new THREE.MeshStandardMaterial({ map: makeCardTexture(accentStr, couple, dateText), roughness: 0.36 })
    );
    card.position.set(0, 0.36, 0.03);
    envGroup.add(card);

    // Articulated envelope flap + wax seal
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, 0.91, 0.09);
    const s = new THREE.Shape();
    s.moveTo(-1.375, 0); s.lineTo(1.375, 0); s.lineTo(0, -1.04); s.closePath();
    const flap = new THREE.Mesh(
      new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }),
      envMat
    );
    flapPivot.add(flap);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.075, 32), trimMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.92, 0.06);
    flapPivot.add(seal);
    envGroup.add(flapPivot);

    g.add(envGroup);

    // Paired 3D Smartphone showing the live Digital Invitation (VideoTexture when phoneVideoSrc provided!)
    const phoneGroup = new THREE.Group();
    if (opts.phoneOnly) {
      phoneGroup.position.set(0, 0, 0);
      phoneGroup.rotation.y = 0;
      phoneGroup.scale.setScalar(1.26);
      envGroup.visible = false;
    } else {
      phoneGroup.position.set(1.22, 0.04, 0.52);
      phoneGroup.rotation.y = -0.22;
    }

    const frameGeo = new THREE.ExtrudeGeometry(roundRectShape(1.52, 3.04, 0.18), {
      depth: 0.12, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3
    });
    const phoneFrame = new THREE.Mesh(frameGeo, new THREE.MeshStandardMaterial({
      color: 0x2a2e38, roughness: 0.24, metalness: 0.88
    }));
    phoneFrame.position.z = -0.06;
    phoneGroup.add(phoneFrame);

    const fallbackPhoneTex = makePhoneInviteTexture(accentStr, couple, dateText);
    const phoneScreenMat = new THREE.MeshBasicMaterial({
      map: fallbackPhoneTex
    });
    const phoneScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 2.86),
      phoneScreenMat
    );
    phoneScreen.position.z = 0.088;
    phoneGroup.add(phoneScreen);

    let videoEl = null;
    if (opts.phoneVideoSrc) {
      videoEl = document.createElement('video');
      videoEl.src = opts.phoneVideoSrc;
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;
      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('muted', '');
      videoEl.autoplay = true;
      videoEl.preload = 'auto';

      const applyVideoCover = () => {
        if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
        const vidTex = new THREE.VideoTexture(videoEl);
        vidTex.colorSpace = THREE.SRGBColorSpace;
        vidTex.minFilter = THREE.LinearFilter;
        vidTex.magFilter = THREE.LinearFilter;

        // Proper cover crop onto 1.38 x 2.86 (~9:18.6) phone screen
        const videoAspect = videoEl.videoWidth / videoEl.videoHeight;
        const screenAspect = 1.38 / 2.86;
        if (videoAspect > screenAspect) {
          const rx = screenAspect / videoAspect;
          vidTex.repeat.set(rx, 1);
          vidTex.offset.set((1 - rx) / 2, 0);
        } else {
          const ry = videoAspect / screenAspect;
          vidTex.repeat.set(1, ry);
          vidTex.offset.set(0, (1 - ry) / 2);
        }
        phoneScreenMat.map = vidTex;
        phoneScreenMat.needsUpdate = true;
      };

      videoEl.addEventListener('loadeddata', () => {
        applyVideoCover();
        videoEl.play().catch(() => {});
      });
      videoEl.addEventListener('error', () => {
        phoneScreenMat.map = fallbackPhoneTex;
        phoneScreenMat.needsUpdate = true;
      });
    }

    // Dynamic Island pill
    const island = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.072, 0.01), new THREE.MeshBasicMaterial({ color: 0x050507 }));
    island.position.set(0, 1.28, 0.092);
    phoneGroup.add(island);

    g.add(phoneGroup);

    if (opts.orbitalRing) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.028, 16, 88), trimMat);
      ring.rotation.set(1.22, 0.2, 0.12);
      g.add(ring);
      g.userData.ring = ring;
    }

    g.userData = Object.assign(g.userData, { flapPivot, card, phoneGroup, envGroup, videoEl, type: 'invitation' });
    return g;
  }

  function createStage(container, opts) {
    if (!global.THREE || !container) return null;
    opts = opts || {};
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1.2, 0.1, 100);
    let camDist = opts.distance || 7.8;
    camera.position.set(0, 0.25, camDist);

    // Studio 4-point lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const key = new THREE.DirectionalLight(0xfffaf0, 1.9);
    key.position.set(5, 7, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xcbe0ff, 0.95);
    fill.position.set(-5, 3, 4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(opts.accentHex || 0xa8243b, 1.25);
    rim.position.set(-4, 2, -6);
    scene.add(rim);

    // Soft contact shadow disc
    const shC = document.createElement('canvas'); shC.width = 256; shC.height = 256;
    const shX = shC.getContext('2d');
    const sg = shX.createRadialGradient(128, 128, 12, 128, 128, 118);
    sg.addColorStop(0, 'rgba(0,0,0,0.48)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    shX.fillStyle = sg; shX.fillRect(0, 0, 256, 256);
    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shC), transparent: true, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.35;
    scene.add(shadowDisc);

    const rootG = new THREE.Group();
    const invitation = buildInvitationModel(opts);
    const laptop = buildLaptopModel(opts);
    const initialMode = opts.initialMode || 'undangan';
    invitation.visible = initialMode === 'undangan';
    laptop.visible = initialMode === 'website';
    rootG.add(invitation, laptop);
    scene.add(rootG);

    container.appendChild(renderer.domElement);
    container.classList.add('webgl-ok');

    const resize = () => {
      const w = Math.max(container.clientWidth, 10);
      const h = Math.max(container.clientHeight, 10);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    new ResizeObserver(resize).observe(container);

    // Interactive orbit state
    let targetYaw = opts.initialYaw !== undefined ? opts.initialYaw : -0.35;
    let targetPitch = opts.initialPitch !== undefined ? opts.initialPitch : 0.24;
    let yaw = targetYaw, pitch = targetPitch;
    let targetDist = camDist;
    let openVal = opts.initialOpen !== undefined ? opts.initialOpen : 0.65;
    let autoOrbit = opts.autoOrbit !== false;
    let dragging = false, lastX = 0, lastY = 0;

    if (opts.interactive !== false) {
      container.style.cursor = 'grab';
      container.style.touchAction = 'none';
      const onDown = (e) => {
        dragging = true;
        autoOrbit = false; // Hand full manual control to the user once they drag
        lastX = e.clientX; lastY = e.clientY;
        container.style.cursor = 'grabbing';
        if (container.setPointerCapture && e.pointerId != null) {
          try { container.setPointerCapture(e.pointerId); } catch (_) {}
        }
      };
      const onUp = () => {
        dragging = false;
        container.style.cursor = 'grab';
      };
      const onMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        targetYaw += dx * 0.009;
        targetPitch = Math.max(-0.6, Math.min(1.05, targetPitch + dy * 0.007));
      };
      container.addEventListener('pointerdown', onDown);
      global.addEventListener('pointerup', onUp);
      global.addEventListener('pointercancel', onUp);
      global.addEventListener('pointermove', onMove);
      container.addEventListener('wheel', (e) => {
        if (opts.allowWheelZoom) {
          e.preventDefault();
          targetDist = Math.max(4.4, Math.min(12.0, targetDist + e.deltaY * 0.004));
        }
      }, { passive: !opts.allowWheelZoom });
    }

    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let clock = 0;
    let rafId = 0;

    function tick() {
      clock += reduced ? 0 : 0.012;
      if (autoOrbit && !dragging && !reduced) {
        targetYaw += 0.0018;
      }
      yaw += (targetYaw - yaw) * 0.09;
      pitch += (targetPitch - pitch) * 0.09;
      camDist += (targetDist - camDist) * 0.1;

      rootG.rotation.y = yaw;
      rootG.rotation.x = pitch;
      rootG.position.y = Math.sin(clock * 1.1) * 0.06;
      camera.position.z = camDist;

      // Animate invitation flap + card + gentle phone float
      if (!opts.phoneOnly) {
        invitation.userData.flapPivot.rotation.x = -openVal * 1.95;
        invitation.userData.card.position.y = 0.08 + openVal * 0.88;
      }
      invitation.userData.phoneGroup.position.y = 0.04 + Math.sin(clock * 1.4) * (opts.phoneOnly ? 0.05 : 0.08);
      if (invitation.userData.ring) {
        invitation.userData.ring.rotation.z += reduced ? 0 : 0.005;
      }

      // Animate laptop lid smoothly (0 = closed, 1 = wide open 115°)
      laptop.userData.lidPivot.rotation.x = 1.48 - openVal * 1.72;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }
    tick();

    return {
      setMode(mode) {
        invitation.visible = mode === 'undangan';
        laptop.visible = mode === 'website';
        const v = invitation.userData.videoEl;
        if (v) {
          if (mode === 'undangan') v.play().catch(() => {});
          else v.pause();
        }
      },
      toggleVideo() {
        const v = invitation.userData.videoEl;
        if (!v) return false;
        if (v.paused) { v.play().catch(() => {}); return true; }
        v.pause(); return false;
      },
      toggleMute() {
        const v = invitation.userData.videoEl;
        if (!v) return true;
        v.muted = !v.muted;
        return v.muted;
      },
      setOpen(v) { openVal = Math.max(0, Math.min(1, v)); },
      setPreset(name) {
        autoOrbit = false;
        if (name === 'front') { targetYaw = 0; targetPitch = 0.12; targetDist = 7.4; }
        else if (name === 'side') { targetYaw = -1.25; targetPitch = 0.18; targetDist = 7.8; }
        else if (name === 'top') { targetYaw = 0; targetPitch = 0.92; targetDist = 8.4; }
        else if (name === 'angle') { targetYaw = -0.45; targetPitch = 0.24; targetDist = 7.6; }
      },
      zoomBy(delta) { targetDist = Math.max(4.6, Math.min(12.0, targetDist + delta)); },
      setScrollPose(y, p, o) {
        autoOrbit = false;
        targetYaw = y; targetPitch = p;
        if (o !== undefined) openVal = o;
      },
      destroy() { cancelAnimationFrame(rafId); renderer.dispose(); }
    };
  }

  global.Kyyvora3D = { createStage };
})(window);
