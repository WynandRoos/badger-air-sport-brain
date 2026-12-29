(function (global) {
  'use strict';

  // Exact Original Airrifle.co.za A4 25m Target Geometry (297.00mm x 210.00mm)
  // 5x5 Scoring Grid outer box: x = 45.05..252.96mm (w = 207.91mm), y = 4.99..204.90mm (h = 199.91mm)
  // Column pitch = 42.00mm, Row pitch = 40.00mm, Bull boxes = 39.91mm x 39.91mm (19.5mm 5-ring well inside lines!)
  const ORIG_BR_W_MM = 207.91;
  const ORIG_BR_H_MM = 199.91;
  const GRP_FRAME_W_MM = 178.0;
  const GRP_FRAME_H_MM = 228.0;
  const WARP_PX_PER_MM = 8.0;

  const GRP_BULL_SPECS = [
    { id: 'TL', label: '1. Top-Left', wxMm: 40.0, wyMm: 36.0 },
    { id: 'TR', label: '2. Top-Right', wxMm: 138.0, wyMm: 36.0 },
    { id: 'BL', label: '3. Bottom-Left', wxMm: 40.0, wyMm: 192.0 },
    { id: 'BR', label: '4. Bottom-Right', wxMm: 138.0, wyMm: 192.0 }
  ];

  const crestImg = new Image();
  let crestReady = false;
  const readyCallbacks = [];

  crestImg.onload = function () {
    crestReady = true;
    while (readyCallbacks.length) {
      try { readyCallbacks.shift()(); } catch (_e) {}
    }
  };

  function initCrest(customUri) {
    if (crestReady) return;
    if (customUri) { crestImg.src = customUri; return; }
    if (global.BADGER_CREST_DATA_URI) { crestImg.src = global.BADGER_CREST_DATA_URI; return; }
    const p = String((global.location && global.location.pathname) || '');
    crestImg.src = p.indexOf('/pwa/') >= 0 ? './icons/badger-crest.png' : './pwa/icons/badger-crest.png';
  }
  initCrest();

  function onCrestReady(fn) {
    if (crestReady) fn();
    else readyCallbacks.push(fn);
  }

  // Exact replica of original Airrifle.co.za A4 Target (297mm x 210mm) with ONLY middle sighter emblem replaced by Badger Crest
  function renderBenchrestOriginalA4(canvas, pxPerMm, withDemoShots) {
    const W = Math.round(297.0 * pxPerMm);
    const H = Math.round(210.0 * pxPerMm);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    function drawBull(cxMm, cyMm, isSighter) {
      const cx = cxMm * pxPerMm, cy = cyMm * pxPerMm;
      ctx.lineWidth = Math.max(0.8, 0.14 * pxPerMm);
      ctx.strokeStyle = '#000000';
      if (!isSighter) {
        ctx.beginPath(); ctx.arc(cx, cy, 19.5 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 13.5 : 15.0) * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 9.8 : 11.0) * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 9.8 : 11.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 6.2 : 7.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d4d6da';
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 3.5 : 4.0) * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 3.5 : 4.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, 1.0 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 1.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
    }

    // Left Sighters Box (exact 12.12mm, 5.12mm, 29.76mm x 199.76mm)
    ctx.strokeStyle = '#d63031';
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm);
    ctx.strokeRect(12.12 * pxPerMm, 5.12 * pxPerMm, 29.76 * pxPerMm, 199.76 * pxPerMm);
    ctx.fillStyle = '#000000';
    ctx.font = Math.round(3.1 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SIGHTERS', 27.0 * pxPerMm, 9.0 * pxPerMm);
    ctx.font = 'bold ' + Math.round(2.7 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('30 mm', 27.0 * pxPerMm, 203.8 * pxPerMm);

    ctx.save();
    ctx.translate(40.2 * pxPerMm, 197.0 * pxPerMm);
    ctx.rotate(-Math.PI / 2);
    ctx.font = 'bold ' + Math.round(2.7 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('200 mm', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(14.6 * pxPerMm, 105.0 * pxPerMm);
    ctx.rotate(Math.PI / 2);
    ctx.font = Math.round(2.5 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Print actual size / no scaling on A4 size paper.', 0, 0);
    ctx.restore();

    [25.0, 65.0, 145.0, 185.0].forEach(function (sy) { drawBull(27.0, sy, true); });
    [45.0, 84.0, 126.0, 165.0].forEach(function (dy) {
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(27.0 * pxPerMm, dy * pxPerMm, 0.95 * pxPerMm, 0, Math.PI * 2); ctx.fill();
    });

    // Replace ONLY the middle sighter emblem (y = 105mm) with Badger Airsport Crest!
    if (crestReady && crestImg.naturalWidth > 0) {
      const logoH = 22.0 * pxPerMm;
      const logoW = logoH * (crestImg.naturalWidth / crestImg.naturalHeight);
      ctx.drawImage(crestImg, 27.4 * pxPerMm - logoW / 2, 105.0 * pxPerMm - logoH / 2, logoW, logoH);
    }

    // 5x5 Scoring Grid (exact x = 45.05 + col*42.0, y = 4.99 + row*40.0, box = 39.91 x 39.91mm)
    const demoOffsets = [
      [0.4, -0.3], [-3.8, 0.4], [-0.9, -0.6], [0.5, 0.4], [-3.5, -1.2],
      [1.8, 0.4], [3.6, 2.5], [1.9, 1.8], [1.5, -0.6], [0.6, 0.5],
      [0.3, 0.4], [-0.4, 0.5], [-0.5, -0.3], [-0.3, 0.2], [0.2, 0.1],
      [0.5, 0.3], [-0.6, 1.9], [-1.8, 0.4], [-4.8, -3.6], [-0.8, 1.7],
      [-0.9, 0.8], [-1.1, -1.2], [0.4, 0.3], [-0.5, 0.4], [-3.4, -1.6]
    ];

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const num = r * 5 + c + 1;
        const bx = (45.05 + c * 42.0) * pxPerMm;
        const by = (4.99 + r * 40.0) * pxPerMm;
        const bw = 39.91 * pxPerMm, bh = 39.91 * pxPerMm;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(0.8, 0.18 * pxPerMm);
        ctx.strokeRect(bx, by, bw, bh);
        // Bottom-right score corner box like original
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = Math.max(0.6, 0.12 * pxPerMm);
        ctx.strokeRect(bx + bw - 6.2 * pxPerMm, by + bh - 6.2 * pxPerMm, 6.2 * pxPerMm, 6.2 * pxPerMm);

        const cxMm = 65.0 + c * 42.0;
        const cyMm = 24.95 + r * 40.0;
        drawBull(cxMm, cyMm, false);

        ctx.fillStyle = '#000000';
        ctx.font = Math.round(3.1 * pxPerMm) + 'px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(String(num), bx + 1.4 * pxPerMm, by + 3.8 * pxPerMm);

        if (withDemoShots) {
          const off = demoOffsets[num - 1];
          ctx.fillStyle = '#9e472a';
          ctx.beginPath();
          ctx.arc((cxMm + off[0]) * pxPerMm, (cyMm + off[1]) * pxPerMm, 2.2 * pxPerMm, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Red row-score boxes on right of each row
      ctx.strokeStyle = '#d63031';
      ctx.lineWidth = Math.max(0.8, 0.22 * pxPerMm);
      ctx.strokeRect(255.6 * pxPerMm, (19.5 + r * 40.0) * pxPerMm, 10.2 * pxPerMm, 10.8 * pxPerMm);
    }

    // Right Header Strip (exact original layout)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(0.8, 0.22 * pxPerMm);
    ctx.strokeRect(271.2 * pxPerMm, 5.0 * pxPerMm, 14.8 * pxPerMm, 199.9 * pxPerMm);
    ctx.save();
    ctx.translate(281.5 * pxPerMm, 105.0 * pxPerMm);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#000000';
    ctx.font = Math.round(3.3 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Airrifle.co.za Informal Benchrest: 25m Target', 0, 0);
    ctx.font = Math.round(2.8 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Date: ____________   Name : ________________________   Rifle : ___________________   Score ______   X ____', 0, 7.2 * pxPerMm);
    ctx.restore();
  }

  function renderGroupingPortraitA4(canvas, pxPerMm, withDemoShots) {
    const W = Math.round(210.0 * pxPerMm);
    const H = Math.round(297.0 * pxPerMm);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm);
    ctx.strokeRect(12.0 * pxPerMm, 5.5 * pxPerMm, 186.0 * pxPerMm, 16.5 * pxPerMm);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold ' + Math.round(3.05 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Badger Air Sport · Northcliff 50m Range · Official 5-Shot Grouping Target', 105.0 * pxPerMm, 10.8 * pxPerMm);
    ctx.font = Math.round(2.4 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Date: ____________   Shooter #10__: _________________   Dist: [ ] 25m  [ ] 50m   Calibre: _____mm   Best CTC: ______ mm', 105.0 * pxPerMm, 18.6 * pxPerMm);

    function drawGrpBull(cxMm, cyMm, tagText) {
      const cx = cxMm * pxPerMm, cy = cyMm * pxPerMm;
      const rO = 30.48 * pxPerMm, rW = 22.86 * pxPerMm, rI = 15.24 * pxPerMm, rB = 7.62 * pxPerMm;
      ctx.fillStyle = '#dce7ef'; ctx.beginPath(); ctx.arc(cx, cy, rO, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, rW, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dce7ef'; ctx.beginPath(); ctx.arc(cx, cy, rI, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f29b7e'; ctx.beginPath(); ctx.arc(cx, cy, rB, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, rO, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = Math.max(0.6, 0.12 * pxPerMm);
      for (let g = -3; g <= 3; g++) {
        if (g === 0) continue;
        const off = g * 7.62 * pxPerMm;
        ctx.beginPath(); ctx.moveTo(cx + off, cy - rO); ctx.lineTo(cx + off, cy + rO); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - rO, cy + off); ctx.lineTo(cx + rO, cy + off); ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#181b22';
      ctx.lineWidth = Math.max(1.1, 0.32 * pxPerMm);
      [rO, rW, rI, rB].forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1.3, 0.42 * pxPerMm);
      ctx.beginPath(); ctx.moveTo(cx - rO, cy); ctx.lineTo(cx + rO, cy); ctx.moveTo(cx, cy - rO); ctx.lineTo(cx, cy + rO); ctx.stroke();

      ctx.fillStyle = '#111111';
      ctx.font = 'bold ' + Math.round(2.65 * pxPerMm) + 'px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tagText, cx, cy - rO - 1.5 * pxPerMm);
    }

    drawGrpBull(56.0, 62.0, '1. TOP-LEFT (5 SHOTS)');
    drawGrpBull(154.0, 62.0, '2. TOP-RIGHT (5 SHOTS)');
    drawGrpBull(105.0, 140.0, 'CENTER SIGHTER');
    drawGrpBull(56.0, 218.0, '3. BOTTOM-LEFT (5 SHOTS)');
    drawGrpBull(154.0, 218.0, '4. BOTTOM-RIGHT (5 SHOTS)');

    if (withDemoShots) {
      const clusters = [
        { cx: 56.0, cy: 62.0, pts: [[-3.1, -1.8], [-1.2, 2.4], [1.8, -2.1], [2.9, 1.9], [-0.4, 0.6]] },
        { cx: 154.0, cy: 62.0, pts: [[1.5, -1.4], [3.6, 0.8], [2.1, 2.2], [4.9, -0.9], [2.8, 0.4]] },
        { cx: 56.0, cy: 218.0, pts: [[-4.8, 1.5], [-1.5, 4.2], [2.8, -2.5], [1.2, 2.8], [-2.1, -1.9]] },
        { cx: 154.0, cy: 218.0, pts: [[-2.5, -2.2], [-2.1, -1.8]] }
      ];
      ctx.fillStyle = '#9e472a';
      clusters.forEach(function (cl) {
        cl.pts.forEach(function (pt) {
          ctx.beginPath();
          ctx.arc((cl.cx + pt[0]) * pxPerMm, (cl.cy + pt[1]) * pxPerMm, 2.3 * pxPerMm, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    // 4 Corner Fiducial L-Markers around [16..194mm, 26..254mm]
    [[16.0, 26.0, 1, 1], [194.0, 26.0, -1, 1], [194.0, 254.0, -1, -1], [16.0, 254.0, 1, -1]].forEach(function (fc) {
      const fx = fc[0] * pxPerMm, fy = fc[1] * pxPerMm, sx = fc[2], sy = fc[3];
      ctx.fillStyle = '#000000';
      ctx.fillRect(fx - (sx > 0 ? 1.3 : 5.6) * pxPerMm, fy - (sy > 0 ? 1.3 : 0) * pxPerMm, 6.9 * pxPerMm, 1.3 * pxPerMm);
      ctx.fillRect(fx - (sx > 0 ? 1.3 : 0) * pxPerMm, fy - (sy > 0 ? 1.3 : 5.6) * pxPerMm, 1.3 * pxPerMm, 6.9 * pxPerMm);
    });

    if (crestReady && crestImg.naturalWidth > 0) {
      const logoH = 35.5 * pxPerMm;
      const logoW = logoH * (crestImg.naturalWidth / crestImg.naturalHeight);
      ctx.drawImage(crestImg, 105.0 * pxPerMm - logoW / 2, 256.5 * pxPerMm, logoW, logoH);
    }

    ctx.fillStyle = '#111111';
    ctx.font = 'bold ' + Math.round(2.45 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Shoot 5 Shots per Bull (1–4)', 16.0 * pxPerMm, 273.0 * pxPerMm);
    ctx.font = Math.round(2.2 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Smallest valid 5-shot CTC counts', 16.0 * pxPerMm, 278.0 * pxPerMm);

    ctx.textAlign = 'right';
    ctx.font = 'bold ' + Math.round(2.45 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Print 100% Scale (A4 Portrait)', 194.0 * pxPerMm, 273.0 * pxPerMm);
    ctx.font = Math.round(2.2 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Scan in Badger TrueScore App', 194.0 * pxPerMm, 278.0 * pxPerMm);
  }
  // Auto-compute initial pan/zoom transform so a Gallery photo lands pre-aligned inside Fixed Frame!
  function autoFitTransform(sourceCanvas, frameRect, scanMode) {
    const sw = sourceCanvas.width, sh = sourceCanvas.height;
    const data = sourceCanvas.getContext('2d').getImageData(0, 0, sw, sh).data;
    let minX = sw, maxX = 0, minY = sh, maxY = 0, cnt = 0;
    const step = Math.max(2, Math.floor(Math.min(sw, sh) / 220));
    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        const p = (y * sw + x) * 4;
        if (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114 > 158) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          cnt++;
        }
      }
    }
    if (cnt < 80 || (minX <= step * 2 && maxX >= sw - step * 3 && minY <= step * 2 && maxY >= sh - step * 3)) {
      minX = 0; maxX = sw; minY = 0; maxY = sh;
    }
    const pw = Math.max(40, maxX - minX), ph = Math.max(40, maxY - minY);

    let gx0, gx1, gy0, gy1;
    if (scanMode === 'GROUPING') {
      gx0 = minX + pw * (16.0 / 210.0); gx1 = minX + pw * (194.0 / 210.0);
      gy0 = minY + ph * (26.0 / 297.0); gy1 = minY + ph * (254.0 / 297.0);
    } else if (pw >= ph * 1.05) {
      // Original Airrifle.co.za A4 Target (Sighters on Left, 5x5 Grid x=45.05..252.96 / 297, y=4.99..204.90 / 210)
      gx0 = minX + pw * (45.05 / 297.0); gx1 = minX + pw * (252.96 / 297.0);
      gy0 = minY + ph * (4.99 / 210.0);  gy1 = minY + ph * (204.90 / 210.0);
    } else {
      // Portrait-printed sheet
      gx0 = minX + pw * (5.05 / 210.0);  gx1 = minX + pw * (204.95 / 210.0);
      gy0 = minY + ph * (26.55 / 297.0); gy1 = minY + ph * (234.45 / 297.0);
    }

    const gW = Math.max(20, gx1 - gx0), gH = Math.max(20, gy1 - gy0);
    const scale = (frameRect.w / gW + frameRect.h / gH) * 0.5;
    const gCx = (gx0 + gx1) * 0.5, gCy = (gy0 + gy1) * 0.5;
    const fCx = frameRect.x + frameRect.w * 0.5, fCy = frameRect.y + frameRect.h * 0.5;
    return {
      scale: scale,
      rotDeg: 0,
      cx: fCx - (gCx - sw * 0.5) * scale,
      cy: fCy - (gCy - sh * 0.5) * scale
    };
  }

  // Render the user's pan/zoom/tilted photo underneath the Fixed Frame into a flat 8 px/mm scoring canvas!
  function extractFixedFrameRegion(sourceCanvas, viewState, frameRect, outWMm, outHMm) {
    const dstW = Math.round(outWMm * WARP_PX_PER_MM);
    const dstH = Math.round(outHMm * WARP_PX_PER_MM);
    const outCv = document.createElement('canvas');
    outCv.width = dstW;
    outCv.height = dstH;
    const octx = outCv.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, dstW, dstH);

    const scaleToOutX = dstW / frameRect.w;
    const scaleToOutY = dstH / frameRect.h;

    octx.save();
    octx.scale(scaleToOutX, scaleToOutY);
    octx.translate(-frameRect.x, -frameRect.y);
    octx.translate(viewState.cx, viewState.cy);
    octx.rotate(((viewState.rotDeg || 0) * Math.PI) / 180.0);
    octx.scale(viewState.scale, viewState.scale);
    octx.drawImage(sourceCanvas, -sourceCanvas.width * 0.5, -sourceCanvas.height * 0.5);
    octx.restore();

    const imgData = octx.getImageData(0, 0, dstW, dstH).data;
    const n = dstW * dstH;
    const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), L = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * 4;
      const r = imgData[p], g = imgData[p + 1], b = imgData[p + 2];
      R[i] = r; G[i] = g; B[i] = b;
      L[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }
    return { canvas: outCv, R: R, G: G, B: B, L: L, width: dstW, height: dstH };
  }

  // 72-Spoke Sub-Pixel Raycast Lock onto each bull's 11..15mm solid black aiming donut!
  function lockBullBlackDonut(L, wW, wH, nomX, nomY, pxMm, searchMm) {
    const angs = [];
    for (let a = 0; a < 36; a++) {
      const t = (a / 36) * Math.PI * 2;
      angs.push([Math.cos(t), Math.sin(t)]);
    }
    let bestCx = nomX, bestCy = nomY, bestCon = -1e9;
    const maxS = Math.round((searchMm || 7.5) * pxMm);
    const stepPx = maxS > 70 ? 4 : 3;
    for (let dy = -maxS; dy <= maxS; dy += stepPx) {
      for (let dx = -maxS; dx <= maxS; dx += stepPx) {
        const cx = nomX + dx, cy = nomY + dy;
        let dk = 0, lt = 0;
        for (let k = 0; k < 36; k++) {
          const bx = Math.round(cx + angs[k][0] * 13.0 * pxMm), by = Math.round(cy + angs[k][1] * 13.0 * pxMm);
          const wx1 = Math.round(cx + angs[k][0] * 9.0 * pxMm), wy1 = Math.round(cy + angs[k][1] * 9.0 * pxMm);
          const wx2 = Math.round(cx + angs[k][0] * 16.2 * pxMm), wy2 = Math.round(cy + angs[k][1] * 16.2 * pxMm);
          if (bx >= 0 && bx < wW && by >= 0 && by < wH) dk += L[by * wW + bx];
          if (wx1 >= 0 && wx1 < wW && wy1 >= 0 && wy1 < wH) lt += L[wy1 * wW + wx1] * 0.5;
          if (wx2 >= 0 && wx2 < wW && wy2 >= 0 && wy2 < wH) lt += L[wy2 * wW + wx2] * 0.5;
        }
        if (lt - dk > bestCon) { bestCon = lt - dk; bestCx = cx; bestCy = cy; }
      }
    }

    for (let iter = 0; iter < 3; iter++) {
      const radii11 = [], radii15 = [], cosSin = [];
      for (let a = 0; a < 72; a++) {
        const th = (a / 72) * Math.PI * 2;
        const ca = Math.cos(th), sa = Math.sin(th);
        const ixW = Math.round(bestCx + ca * 9.1 * pxMm), iyW = Math.round(bestCy + sa * 9.1 * pxMm);
        const ixK = Math.round(bestCx + ca * 13.0 * pxMm), iyK = Math.round(bestCy + sa * 13.0 * pxMm);
        const oxW = Math.round(bestCx + ca * 16.3 * pxMm), oyW = Math.round(bestCy + sa * 16.3 * pxMm);
        if (oxW < 1 || oxW >= wW - 1 || oyW < 1 || oyW >= wH - 1 || ixW < 1 || ixW >= wW - 1 || iyW < 1 || iyW >= wH - 1) continue;
        const lumW = (L[iyW * wW + ixW] + L[oyW * wW + oxW]) * 0.5;
        const lumK = L[iyK * wW + ixK];
        if (lumW - lumK < 42) continue;
        const midThr = (lumW + lumK) * 0.5;

        let rIn = -1, prevV = L[iyW * wW + ixW];
        for (let rPx = 9.3 * pxMm; rPx <= 13.0 * pxMm; rPx += 0.5) {
          const v = L[Math.round(bestCy + sa * rPx) * wW + Math.round(bestCx + ca * rPx)];
          if (v <= midThr && prevV > midThr) {
            rIn = (rPx - 0.5) + 0.5 * ((prevV - midThr) / Math.max(1e-3, prevV - v));
            break;
          }
          prevV = v;
        }
        let rOut = -1;
        prevV = lumK;
        for (let rPx = 13.2 * pxMm; rPx <= 16.6 * pxMm; rPx += 0.5) {
          const v = L[Math.round(bestCy + sa * rPx) * wW + Math.round(bestCx + ca * rPx)];
          if (v >= midThr && prevV < midThr) {
            rOut = (rPx - 0.5) + 0.5 * ((midThr - prevV) / Math.max(1e-3, v - prevV));
            break;
          }
          prevV = v;
        }
        if (rIn > 0 && rOut > 0 && (rOut - rIn) > 2.4 * pxMm && (rOut - rIn) < 5.6 * pxMm) {
          radii11.push(rIn);
          radii15.push(rOut);
          cosSin.push({ ca: ca, sa: sa, rMid: (rIn + rOut) * 0.5 });
        }
      }
      if (cosSin.length >= 20) {
        const dxs = [], dys = [];
        for (let i = 0; i < cosSin.length; i++) {
          for (let j = i + 1; j < cosSin.length; j++) {
            if (cosSin[i].ca * cosSin[j].ca + cosSin[i].sa * cosSin[j].sa < -0.985) {
              const shift = (cosSin[i].rMid - cosSin[j].rMid) * 0.5;
              dxs.push(shift * cosSin[i].ca);
              dys.push(shift * cosSin[i].sa);
            }
          }
        }
        if (dxs.length >= 6) {
          dxs.sort(function (a, b) { return a - b; });
          dys.sort(function (a, b) { return a - b; });
          bestCx += dxs[Math.floor(dxs.length / 2)];
          bestCy += dys[Math.floor(dys.length / 2)];
        }
        if (iter === 2) {
          let sumX = 0, cntX = 0, sumY = 0, cntY = 0;
          for (let i = 0; i < cosSin.length; i++) {
            const scEst = (radii11[i] / 11.0 + radii15[i] / 15.0) * 0.5;
            if (Math.abs(cosSin[i].ca) > 0.75) { sumX += scEst; cntX++; }
            if (Math.abs(cosSin[i].sa) > 0.75) { sumY += scEst; cntY++; }
          }
          const pxX = cntX >= 4 ? sumX / cntX : pxMm;
          const pxY = cntY >= 4 ? sumY / cntY : pxMm;
          return { cx: bestCx, cy: bestCy, pxX: pxX, pxY: pxY };
        }
      }
    }
    return { cx: bestCx, cy: bestCy, pxX: pxMm, pxY: pxMm };
  }

  function evaluateBenchrestPlug(cxPx, cyPx, pxX, pxY, hitX, hitY, hasShot, is50m, plugRadiusMm) {
    if (!hasShot) return { score: 0, isX: false };
    const pRad = plugRadiusMm || 2.75;
    const distMm = Math.hypot((hitX - cxPx) / pxX, (hitY - cyPx) / (pxY || pxX));
    const innerEdgeMm = distMm - pRad;
    if (!is50m) {
      if (innerEdgeMm <= -1.0) return { score: 10, isX: true };
      if (innerEdgeMm <= 1.0) return { score: 10, isX: false };
      if (innerEdgeMm <= 4.0) return { score: 9, isX: false };
      if (innerEdgeMm <= 7.0) return { score: 8, isX: false };
      if (innerEdgeMm <= 11.0) return { score: 7, isX: false };
      if (innerEdgeMm <= 15.0) return { score: 6, isX: false };
      if (innerEdgeMm <= 19.5) return { score: 5, isX: false };
      return { score: 4, isX: false };
    }
    if (innerEdgeMm <= 0.198) return { score: 10, isX: true };
    if (innerEdgeMm <= 3.175) return { score: 10, isX: false };
    if (innerEdgeMm <= 6.35) return { score: 9, isX: false };
    if (innerEdgeMm <= 9.525) return { score: 8, isX: false };
    if (innerEdgeMm <= 12.70) return { score: 7, isX: false };
    if (innerEdgeMm <= 15.875) return { score: 6, isX: false };
    if (innerEdgeMm <= 19.05) return { score: 5, isX: false };
    return { score: 4, isX: false };
  }

  function scoreBenchrestExtracted(extracted, is50m, plugRadiusMm) {
    const R = extracted.R, G = extracted.G, B = extracted.B, L = extracted.L;
    const wW = extracted.width, wH = extracted.height;
    const colPitch = 42.0, rowPitch = 40.0, startX = 19.95, startY = 19.96;
    const pRad = plugRadiusMm || 2.75;
    const bulls = [];

    // Auto-snap 5x5 grid onto the 4 outer corner black donuts (Bull 1 TL, Bull 5 TR, Bull 25 BR, Bull 21 BL)
    // Forgives +-16mm pan/zoom offset, camera tilt, and minor printer aspect differences automatically!
    const cTL = lockBullBlackDonut(L, wW, wH, startX * WARP_PX_PER_MM, startY * WARP_PX_PER_MM, WARP_PX_PER_MM, 16.5);
    const cTR = lockBullBlackDonut(L, wW, wH, (startX + 4 * colPitch) * WARP_PX_PER_MM, startY * WARP_PX_PER_MM, WARP_PX_PER_MM, 16.5);
    const cBR = lockBullBlackDonut(L, wW, wH, (startX + 4 * colPitch) * WARP_PX_PER_MM, (startY + 4 * rowPitch) * WARP_PX_PER_MM, WARP_PX_PER_MM, 16.5);
    const cBL = lockBullBlackDonut(L, wW, wH, startX * WARP_PX_PER_MM, (startY + 4 * rowPitch) * WARP_PX_PER_MM, WARP_PX_PER_MM, 16.5);
    const topSpan = Math.hypot(cTR.cx - cTL.cx, cTR.cy - cTL.cy);
    const botSpan = Math.hypot(cBR.cx - cBL.cx, cBR.cy - cBL.cy);
    const leftSpan = Math.hypot(cBL.cx - cTL.cx, cBL.cy - cTL.cy);
    const rightSpan = Math.hypot(cBR.cx - cTR.cx, cBR.cy - cTR.cy);
    const useCornerSnap =
      topSpan > 135 * WARP_PX_PER_MM && topSpan < 200 * WARP_PX_PER_MM &&
      botSpan > 135 * WARP_PX_PER_MM && botSpan < 200 * WARP_PX_PER_MM &&
      leftSpan > 130 * WARP_PX_PER_MM && leftSpan < 195 * WARP_PX_PER_MM &&
      rightSpan > 130 * WARP_PX_PER_MM && rightSpan < 195 * WARP_PX_PER_MM;

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const bullNum = row * 5 + col + 1;
        let nomX = (startX + col * colPitch) * WARP_PX_PER_MM;
        let nomY = (startY + row * rowPitch) * WARP_PX_PER_MM;
        if (useCornerSnap) {
          const u = col / 4.0, v = row / 4.0;
          const tx = cTL.cx + (cTR.cx - cTL.cx) * u, ty = cTL.cy + (cTR.cy - cTL.cy) * u;
          const bx = cBL.cx + (cBR.cx - cBL.cx) * u, by = cBL.cy + (cBR.cy - cBL.cy) * u;
          nomX = tx + (bx - tx) * v;
          nomY = ty + (by - ty) * v;
        }
        const lock = lockBullBlackDonut(L, wW, wH, nomX, nomY, WARP_PX_PER_MM, useCornerSnap ? 6.0 : 8.5);
        const bCx = lock.cx, bCy = lock.cy, pxX = lock.pxX, pxY = lock.pxY;

        const wRs = [], wGs = [], wBs = [], kRs = [], kGs = [], kBs = [];
        for (let a = 0; a < 36; a++) {
          const ca = Math.cos((a * Math.PI) / 18), sa = Math.sin((a * Math.PI) / 18);
          [8.0, 9.0, 10.0].forEach(function (rr) {
            const xx = Math.round(bCx + ca * rr * pxX), yy = Math.round(bCy + sa * rr * pxY);
            if (xx >= 0 && xx < wW && yy >= 0 && yy < wH) { const ii = yy * wW + xx; wRs.push(R[ii]); wGs.push(G[ii]); wBs.push(B[ii]); }
          });
          [12.3, 13.0, 13.7].forEach(function (rr) {
            const xx = Math.round(bCx + ca * rr * pxX), yy = Math.round(bCy + sa * rr * pxY);
            if (xx >= 0 && xx < wW && yy >= 0 && yy < wH) { const ii = yy * wW + xx; kRs.push(R[ii]); kGs.push(G[ii]); kBs.push(B[ii]); }
          });
        }
        wRs.sort(function (a, b) { return a - b; }); wGs.sort(function (a, b) { return a - b; }); wBs.sort(function (a, b) { return a - b; });
        kRs.sort(function (a, b) { return a - b; }); kGs.sort(function (a, b) { return a - b; }); kBs.sort(function (a, b) { return a - b; });
        const wR = wRs[Math.floor(wRs.length * 0.75)] || 220, wG = wGs[Math.floor(wGs.length * 0.75)] || 220, wB = wBs[Math.floor(wBs.length * 0.75)] || 220;
        const kR = kRs[Math.floor(kRs.length * 0.30)] || 35, kG = kGs[Math.floor(kGs.length * 0.30)] || 35, kB = kBs[Math.floor(kBs.length * 0.30)] || 35;
        const wLum = 0.299 * wR + 0.587 * wG + 0.114 * wB;
        const kLum = 0.299 * kR + 0.587 * kG + 0.114 * kB;

        const roiR = Math.ceil(19.2 * Math.max(pxX, pxY));
        const dim = roiR * 2 + 1;
        const anom = new Float32Array(dim * dim);

        for (let oy = -roiR; oy <= roiR; oy++) {
          const gy = Math.round(bCy) + oy;
          if (gy < 0 || gy >= wH) continue;
          for (let ox = -roiR; ox <= roiR; ox++) {
            const gx = Math.round(bCx) + ox;
            if (gx < 0 || gx >= wW) continue;
            const rMm = Math.hypot(ox / pxX, oy / pxY);
            if (rMm > 19.0) continue;
            const ii = gy * wW + gx;
            const pr = R[ii], pg = G[ii], pb = B[ii], pl = L[ii];
            if ((pb - pr) > 18 && (pb - pg) > 8) continue; // Ignore blue ballpoint pen
            const chroma = Math.max(pr, pg, pb) - Math.min(pr, pg, pb);
            const warmth = Math.max(0, (pr - pb) - (wR - wB));
            const colorHit = Math.max(0, warmth - 13) * 2.6 + Math.max(0, chroma - 21) * 1.6;
            let sig = 0;
            if (rMm >= 10.65 && rMm <= 15.35) {
              let br = Math.max(0, pl - (kLum + 34)) * 0.9;
              if (rMm < 11.35 || rMm > 14.65) br *= 0.12;
              sig = colorHit + br;
            } else {
              const expLum = (rMm >= 1.0 && rMm <= 4.0) ? (wLum * 0.84 + kLum * 0.16) : wLum;
              let dk = Math.max(0, (expLum - 46) - pl);
              if (Math.abs(rMm - 1.0) < 0.42 || Math.abs(rMm - 4.0) < 0.42 || Math.abs(rMm - 7.0) < 0.42) dk *= 0.22;
              sig = dk + colorHit;
            }
            anom[(oy + roiR) * dim + (ox + roiR)] = sig;
          }
        }

        const avgPxMm = (pxX + pxY) * 0.5;
        const kRad = Math.max(3, Math.round(1.65 * avgPxMm));
        let bestSc = 0, hOx = 0, hOy = 0;
        for (let cy2 = -roiR + kRad; cy2 <= roiR - kRad; cy2++) {
          for (let cx2 = -roiR + kRad; cx2 <= roiR - kRad; cx2++) {
            if (Math.hypot(cx2 / pxX, cy2 / pxY) > 18.4) continue;
            let sum = 0, act = 0, tot = 0;
            for (let ky = -kRad; ky <= kRad; ky += 2) {
              for (let kx = -kRad; kx <= kRad; kx += 2) {
                if (kx * kx + ky * ky > kRad * kRad) continue;
                tot++;
                const v = anom[(cy2 + ky + roiR) * dim + (cx2 + kx + roiR)];
                sum += v;
                if (v > 14) act++;
              }
            }
            const frac = act / Math.max(1, tot);
            if (frac < 0.52) continue;
            const scv = (sum / tot) * frac;
            if (scv > bestSc) { bestSc = scv; hOx = cx2; hOy = cy2; }
          }
        }

        const refR = Math.ceil(1.9 * avgPxMm);
        let wSum = 0, wxS = 0, wyS = 0;
        for (let ky = -refR; ky <= refR; ky++) {
          for (let kx = -refR; kx <= refR; kx++) {
            if (kx * kx + ky * ky > refR * refR) continue;
            const ay = Math.round(hOy) + ky + roiR, ax = Math.round(hOx) + kx + roiR;
            if (ax >= 0 && ax < dim && ay >= 0 && ay < dim) {
              const v = anom[ay * dim + ax];
              if (v > bestSc * 0.35) {
                const wt = Math.pow(v, 1.5);
                wSum += wt; wxS += (Math.round(hOx) + kx) * wt; wyS += (Math.round(hOy) + ky) * wt;
              }
            }
          }
        }
        if (wSum > 0) { hOx = wxS / wSum; hOy = wyS / wSum; }

        const hasShot = bestSc > 10.0;
        const hitX = Math.round(bCx) + hOx, hitY = Math.round(bCy) + hOy;
        const sc = evaluateBenchrestPlug(bCx, bCy, pxX, pxY, hitX, hitY, hasShot, is50m, pRad);
        bulls.push({
          bull: bullNum,
          cxPx: bCx,
          cyPx: bCy,
          pxX: pxX,
          pxY: pxY,
          pxPerMm: avgPxMm,
          hitX: hitX,
          hitY: hitY,
          hasShot: hasShot,
          score: sc.score,
          isX: sc.isX
        });
      }
    }
    return { canvas: extracted.canvas, bulls: bulls };
  }
  function scoreGroupingExtracted(extracted, calibreMm) {
    const R = extracted.R, G = extracted.G, B = extracted.B, L = extracted.L;
    const wW = extracted.width, wH = extracted.height;
    const dirs = [];
    for (let a = 0; a < 36; a++) {
      const rad = (a * Math.PI) / 36;
      dirs.push([Math.cos(rad), Math.sin(rad)]);
    }

    const bulls = {};
    GRP_BULL_SPECS.forEach(function (spec) {
      const ex = Math.round(spec.wxMm * WARP_PX_PER_MM), ey = Math.round(spec.wyMm * WARP_PX_PER_MM);
      const sr = Math.round(14 * WARP_PX_PER_MM), roiSpan = Math.round(29 * WARP_PX_PER_MM);

      let bestX = ex, minCol = 1e12;
      for (let sx = Math.max(4, ex - sr); sx <= Math.min(wW - 5, ex + sr); sx++) {
        let s = 0;
        for (let sy = Math.max(4, ey - roiSpan); sy <= Math.min(wH - 5, ey + roiSpan); sy += 2) s += L[sy * wW + sx];
        if (s < minCol) { minCol = s; bestX = sx; }
      }
      let bestY = ey, minRow = 1e12;
      for (let sy = Math.max(4, ey - sr); sy <= Math.min(wH - 5, ey + sr); sy++) {
        let s = 0;
        for (let sx = Math.max(4, bestX - roiSpan); sx <= Math.min(wW - 5, bestX + roiSpan); sx += 2) s += L[sy * wW + sx];
        if (s < minRow) { minRow = s; bestY = sy; }
      }

      const rO = 29.0 * WARP_PX_PER_MM, rW = 22.86 * WARP_PX_PER_MM, rI = 15.24 * WARP_PX_PER_MM, rB = 7.62 * WARP_PX_PER_MM;
      const border = Math.max(2.5, 1.05 * WARP_PX_PER_MM);
      const minProj = new Float64Array(36).fill(1e9), maxProj = new Float64Array(36).fill(-1e9);
      const minPt = new Array(36), maxPt = new Array(36);
      let holePxCount = 0;

      // Measure clean white paper reference around r = 19mm
      let wLumSum = 0, wCnt = 0;
      for (let a = 0; a < 24; a++) {
        const xx = Math.round(bestX + Math.cos((a * Math.PI) / 12) * 19.0 * WARP_PX_PER_MM);
        const yy = Math.round(bestY + Math.sin((a * Math.PI) / 12) * 19.0 * WARP_PX_PER_MM);
        if (xx >= 0 && xx < wW && yy >= 0 && yy < wH) { wLumSum += L[yy * wW + xx]; wCnt++; }
      }
      const wLum = wCnt ? wLumSum / wCnt : 215;

      for (let gy = Math.max(2, Math.round(bestY - rO)); gy <= Math.min(wH - 3, Math.round(bestY + rO)); gy++) {
        const dy = gy - bestY;
        if (Math.abs(dy) <= border) continue;
        for (let gx = Math.max(2, Math.round(bestX - rO)); gx <= Math.min(wW - 3, Math.round(bestX + rO)); gx++) {
          const dx = gx - bestX;
          if (Math.abs(dx) <= border) continue;
          const d = Math.hypot(dx, dy);
          if (d > rO) continue;
          if (Math.abs(d - rB) <= border || Math.abs(d - rI) <= border || Math.abs(d - rW) <= border) continue;
          const ii = gy * wW + gx;
          const pr = R[ii], pg = G[ii], pb = B[ii], pl = L[ii];
          if ((pb - pr) > 18 && (pb - pg) > 8) continue;
          // Inside coral center bull (d < rB), ignore printed coral hue unless darker or deeper brown
          const isHit = d < rB
            ? (pl < wLum * 0.56)
            : (pl < wLum * 0.62 || ((pr - pb) > 34 && pl < wLum * 0.80));
          if (isHit) {
            holePxCount++;
            for (let k = 0; k < 36; k++) {
              const prj = gx * dirs[k][0] + gy * dirs[k][1];
              if (prj < minProj[k]) { minProj[k] = prj; minPt[k] = { x: gx, y: gy }; }
              if (prj > maxProj[k]) { maxProj[k] = prj; maxPt[k] = { x: gx, y: gy }; }
            }
          }
        }
      }

      const singlePelletArea = Math.PI * Math.pow((calibreMm * 0.5) * WARP_PX_PER_MM, 2);
      if (holePxCount < singlePelletArea * 0.25) {
        bulls[spec.id] = { id: spec.id, label: spec.label, cx: bestX, cy: bestY, isUnshot: true, suspectedShort: false, confirmed5: false, disqualified: false, ptA: null, ptB: null, outerMm: 0, ctcMm: 0 };
      } else {
        const hull = minPt.concat(maxPt).filter(Boolean);
        let maxD2 = 0, ptA = hull[0], ptB = hull[0];
        for (let i = 0; i < hull.length; i++) {
          for (let j = i + 1; j < hull.length; j++) {
            const d2 = Math.pow(hull[i].x - hull[j].x, 2) + Math.pow(hull[i].y - hull[j].y, 2);
            if (d2 > maxD2) { maxD2 = d2; ptA = hull[i]; ptB = hull[j]; }
          }
        }
        const outerMm = Math.round(((Math.sqrt(maxD2) + 1) / WARP_PX_PER_MM) * 100) / 100;
        const ctcMm = Math.round(Math.max(0.05, outerMm - calibreMm) * 100) / 100;
        bulls[spec.id] = { id: spec.id, label: spec.label, cx: bestX, cy: bestY, isUnshot: false, suspectedShort: holePxCount < singlePelletArea * 1.55, confirmed5: false, disqualified: false, ptA: ptA, ptB: ptB, outerMm: outerMm, ctcMm: ctcMm };
      }
    });

    return { canvas: extracted.canvas, bulls: bulls };
  }

  // Real-time Live Camera Coach + Concentric Bull-Ring Auto-Shutter Detector!
  function analyzeLiveCameraFrame(ctx, sW, sH, frameRect, scanMode, prevLums) {
    const img = ctx.getImageData(0, 0, sW, sH).data;
    const isGrp = scanMode === 'GROUPING';
    let corners = [false, false, false, false];
    let sharpTotal = 0, sharpCnt = 0;

    if (isGrp) {
      const grpZones = [
        { u: 40 / 178, v: 36 / 228 },
        { u: 138 / 178, v: 36 / 228 },
        { u: 138 / 178, v: 192 / 228 },
        { u: 40 / 178, v: 192 / 228 }
      ];
      const rad = Math.max(10, Math.round(Math.min(frameRect.w, frameRect.h) * 0.09));
      corners = grpZones.map(function (cz) {
        const cx = Math.round(frameRect.x + frameRect.w * cz.u);
        const cy = Math.round(frameRect.y + frameRect.h * cz.v);
        let brightCnt = 0, darkCnt = 0, tot = 0, gradSum = 0;
        for (let y = Math.max(2, cy - rad); y <= Math.min(sH - 3, cy + rad); y += 2) {
          for (let x = Math.max(2, cx - rad); x <= Math.min(sW - 3, cx + rad); x += 2) {
            const p = (y * sW + x) * 4;
            const lum = img[p] * 0.299 + img[p + 1] * 0.587 + img[p + 2] * 0.114;
            const lumR = img[p + 8] * 0.299 + img[p + 9] * 0.587 + img[p + 10] * 0.114;
            gradSum += Math.abs(lum - lumR);
            tot++;
            if (lum > 142) brightCnt++;
            if (lum < 95) darkCnt++;
          }
        }
        if (tot > 0) { sharpTotal += (gradSum / tot) * 3.2; sharpCnt++; }
        return tot > 0 && (brightCnt / tot) > 0.35 && (darkCnt / tot) > 0.04 && (darkCnt / tot) < 0.45;
      });
    } else {
      // Concentric 16-spoke bullseye ring detector around Bull 1 (TL), Bull 5 (TR), Bull 25 (BR), Bull 21 (BL)
      const pxMm = frameRect.w / ORIG_BR_W_MM;
      const rIn = 8.5 * pxMm, rMid = 13.0 * pxMm, rOut = 16.5 * pxMm;
      const maxOff = Math.max(10, Math.round(11.5 * pxMm));
      const step = Math.max(3, Math.round(pxMm * 1.35));
      const spokes = [];
      for (let a = 0; a < 16; a++) {
        const th = (a * Math.PI) / 8.0;
        spokes.push([Math.cos(th), Math.sin(th)]);
      }
      const brZones = [
        { u: 19.95 / ORIG_BR_W_MM, v: 19.96 / ORIG_BR_H_MM },
        { u: 187.95 / ORIG_BR_W_MM, v: 19.96 / ORIG_BR_H_MM },
        { u: 187.95 / ORIG_BR_W_MM, v: 179.96 / ORIG_BR_H_MM },
        { u: 19.95 / ORIG_BR_W_MM, v: 179.96 / ORIG_BR_H_MM }
      ];
      corners = brZones.map(function (bz) {
        const nomX = Math.round(frameRect.x + frameRect.w * bz.u);
        const nomY = Math.round(frameRect.y + frameRect.h * bz.v);
        let bestSym = 0, bestContrast = 0;
        for (let dy = -maxOff; dy <= maxOff; dy += step) {
          const cy = nomY + dy;
          if (cy - rOut < 1 || cy + rOut >= sH - 1) continue;
          for (let dx = -maxOff; dx <= maxOff; dx += step) {
            const cx = nomX + dx;
            if (cx - rOut < 1 || cx + rOut >= sW - 1) continue;
            let sym = 0, conSum = 0;
            for (let k = 0; k < 16; k++) {
              const ca = spokes[k][0], sa = spokes[k][1];
              const pIn = (Math.round(cy + sa * rIn) * sW + Math.round(cx + ca * rIn)) * 4;
              const pMd = (Math.round(cy + sa * rMid) * sW + Math.round(cx + ca * rMid)) * 4;
              const pOt = (Math.round(cy + sa * rOut) * sW + Math.round(cx + ca * rOut)) * 4;
              const lIn = img[pIn] * 0.299 + img[pIn + 1] * 0.587 + img[pIn + 2] * 0.114;
              const lMd = img[pMd] * 0.299 + img[pMd + 1] * 0.587 + img[pMd + 2] * 0.114;
              const lOt = img[pOt] * 0.299 + img[pOt + 1] * 0.587 + img[pOt + 2] * 0.114;
              const wAvg = (lIn + lOt) * 0.5;
              const diff = wAvg - lMd;
              conSum += diff;
              if (diff > 32 && lIn > 110 && lMd < 128) sym++;
            }
            if (sym > bestSym || (sym === bestSym && conSum > bestContrast)) {
              bestSym = sym;
              bestContrast = conSum;
            }
          }
        }
        sharpTotal += bestContrast / 16.0;
        sharpCnt++;
        return bestSym >= 11 && (bestContrast / 16.0) >= 38;
      });
    }

    let lumSum = 0, glareCnt = 0, sampleIdx = 0, motionSum = 0;
    const curLums = new Float32Array(256);
    for (let gy = 0; gy < 16; gy++) {
      const y = Math.min(sH - 1, Math.round(frameRect.y + (frameRect.h * (gy + 0.5)) / 16));
      for (let gx = 0; gx < 16; gx++) {
        const x = Math.min(sW - 1, Math.round(frameRect.x + (frameRect.w * (gx + 0.5)) / 16));
        const p = (y * sW + x) * 4;
        const lum = img[p] * 0.299 + img[p + 1] * 0.587 + img[p + 2] * 0.114;
        curLums[sampleIdx] = lum;
        if (prevLums && prevLums.length === 256) motionSum += Math.abs(lum - prevLums[sampleIdx]);
        sampleIdx++;
        lumSum += lum;
        if (lum > 249) glareCnt++;
      }
    }

    const avgLum = lumSum / 256;
    const glarePct = (glareCnt / 256) * 100;
    const motion = prevLums ? motionSum / 256 : 0;
    const sharpness = sharpCnt > 0 ? sharpTotal / sharpCnt : 0;
    const lockedCount = corners.filter(Boolean).length;
    const allLocked = lockedCount === 4 && avgLum >= 68 && glarePct < 90 && motion < 28 && sharpness >= 28;

    let msg = 'Fit the 4 bulls inside the frame (' + lockedCount + '/4 locked)';
    let level = 'warn';
    if (avgLum < 68) {
      msg = 'Lighting is dim — tap Torch / Light or move into brighter light';
    } else if (glarePct >= 90) {
      msg = 'Strong reflection — tilt phone slightly (~5°)';
    } else if (lockedCount < 4) {
      msg = 'Point camera at the 4 grouping bulls (' + lockedCount + '/4 locked)';
    } else {
      msg = 'All 4 Bulls Locked — Auto-Snapping!';
      level = 'ok';
    }

    return {
      corners: corners,
      lockedCount: lockedCount,
      allLocked: allLocked,
      avgLum: avgLum,
      glarePct: glarePct,
      motion: motion,
      sharpness: sharpness,
      lockProgress: 0,
      nextLums: curLums,
      message: msg,
      level: level
    };
  }

  function computeFixedFrameRect(w, h, scanMode) {
    const aspect = scanMode === 'GROUPING'
      ? (GRP_FRAME_W_MM / GRP_FRAME_H_MM)
      : (ORIG_BR_W_MM / ORIG_BR_H_MM);
    const padX = Math.round(w * 0.068);
    const padY = Math.round(h * 0.072);
    const availW = Math.max(120, w - padX * 2);
    const availH = Math.max(120, h - padY * 2);
    let fw = availW;
    let fh = fw / aspect;
    if (fh > availH) {
      fh = availH;
      fw = fh * aspect;
    }
    return {
      x: Math.round((w - fw) * 0.5),
      y: Math.round((h - fh) * 0.5),
      w: Math.round(fw),
      h: Math.round(fh)
    };
  }

  function drawFixedFrameStage(ctx, w, h, mediaSource, viewState, frameRect, scanMode, coachState) {
    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, w, h);

    if (mediaSource) {
      const mw = mediaSource.videoWidth || mediaSource.width || 1;
      const mh = mediaSource.videoHeight || mediaSource.height || 1;
      ctx.save();
      ctx.translate(viewState.cx, viewState.cy);
      ctx.rotate(((viewState.rotDeg || 0) * Math.PI) / 180.0);
      ctx.scale(viewState.scale, viewState.scale);
      ctx.drawImage(mediaSource, -mw * 0.5, -mh * 0.5, mw, mh);
      ctx.restore();
    }

    // Dim outside Fixed Frame while keeping surrounding paper/sighters visible
    ctx.fillStyle = 'rgba(14, 16, 20, 0.58)';
    ctx.fillRect(0, 0, w, frameRect.y);
    ctx.fillRect(0, frameRect.y + frameRect.h, w, h - (frameRect.y + frameRect.h));
    ctx.fillRect(0, frameRect.y, frameRect.x, frameRect.h);
    ctx.fillRect(frameRect.x + frameRect.w, frameRect.y, w - (frameRect.x + frameRect.w), frameRect.h);

    ctx.save();
    const isLiveOk = coachState && coachState.allLocked;
    ctx.strokeStyle = coachState ? (isLiveOk ? '#34d399' : 'rgba(251, 191, 36, 0.85)') : 'rgba(240, 125, 38, 0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(frameRect.x, frameRect.y, frameRect.w, frameRect.h);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
    ctx.lineWidth = 1.4;
    if (scanMode === 'GROUPING') {
      GRP_BULL_SPECS.forEach(function (g) {
        const cx = frameRect.x + (g.wxMm / GRP_FRAME_W_MM) * frameRect.w;
        const cy = frameRect.y + (g.wyMm / GRP_FRAME_H_MM) * frameRect.h;
        const rPx = (30.48 / GRP_FRAME_W_MM) * frameRect.w;
        ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.stroke();
      });
    } else {
      for (let i = 1; i < 5; i++) {
        const gx = frameRect.x + (frameRect.w * i) / 5;
        const gy = frameRect.y + (frameRect.h * i) / 5;
        ctx.beginPath(); ctx.moveTo(gx, frameRect.y); ctx.lineTo(gx, frameRect.y + frameRect.h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(frameRect.x, gy); ctx.lineTo(frameRect.x + frameRect.w, gy); ctx.stroke();
      }
      // 4 Corner Bull Ring Guides (15mm black ring radius) so user aligns Bull 1, 5, 21, 25 effortlessly
      const cCols = [[0, 0], [4, 0], [4, 4], [0, 4]];
      ctx.setLineDash([4, 3]);
      cCols.forEach(function (rc, idx) {
        const cx = frameRect.x + ((19.95 + rc[0] * 42.0) / ORIG_BR_W_MM) * frameRect.w;
        const cy = frameRect.y + ((19.96 + rc[1] * 40.0) / ORIG_BR_H_MM) * frameRect.h;
        const r15 = (15.0 / ORIG_BR_W_MM) * frameRect.w;
        ctx.strokeStyle = coachState
          ? (coachState.corners[idx] ? '#34d399' : 'rgba(251, 191, 36, 0.85)')
          : 'rgba(56, 189, 248, 0.78)';
        ctx.beginPath(); ctx.arc(cx, cy, r15, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    // 4 Fixed Corner L-Brackets + Orientation Labels
    const arm = Math.max(22, Math.round(Math.min(frameRect.w, frameRect.h) * 0.085));
    const corners = [
      { x: frameRect.x, y: frameRect.y, sx: 1, sy: 1, tag: scanMode === 'GROUPING' ? 'G1 (TL)' : 'Bull 1 (TL)' },
      { x: frameRect.x + frameRect.w, y: frameRect.y, sx: -1, sy: 1, tag: scanMode === 'GROUPING' ? 'G2 (TR)' : 'Bull 5 (TR)' },
      { x: frameRect.x + frameRect.w, y: frameRect.y + frameRect.h, sx: -1, sy: -1, tag: scanMode === 'GROUPING' ? 'G4 (BR)' : 'Bull 25 (BR)' },
      { x: frameRect.x, y: frameRect.y + frameRect.h, sx: 1, sy: -1, tag: scanMode === 'GROUPING' ? 'G3 (BL)' : 'Bull 21 (BL)' }
    ];
    ctx.lineWidth = 4.5;
    ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    corners.forEach(function (c, i) {
      const col = coachState ? (coachState.corners[i] ? '#34d399' : '#fbbf24') : '#f07d26';
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y + c.sy * arm);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(c.x + c.sx * arm, c.y);
      ctx.stroke();

      const tw = ctx.measureText(c.tag).width + 12;
      const bx = c.sx > 0 ? c.x + 4 : c.x - tw - 4;
      const by = c.sy > 0 ? c.y - 24 : c.y + 6;
      ctx.fillStyle = '#0e1014';
      ctx.fillRect(bx, by, tw, 19);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(bx, by, tw, 19);
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.tag, bx + tw * 0.5, by + 9.5);
      ctx.lineWidth = 4.5;
    });

    // Hands-Free Auto-Shutter Progress Bar + In-Viewfinder Lock Badge
    if (coachState && coachState.lockProgress > 0.02) {
      const pct = Math.min(1, coachState.lockProgress);
      const barH = 6;
      ctx.fillStyle = 'rgba(14, 16, 20, 0.85)';
      ctx.fillRect(frameRect.x, frameRect.y - barH - 2, frameRect.w, barH);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(frameRect.x, frameRect.y - barH - 2, Math.round(frameRect.w * pct), barH);

      const badgeTxt = 'TARGET LOCKED — AUTO-SNAPPING ' + Math.round(pct * 100) + '%';
      ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const bw = ctx.measureText(badgeTxt).width + 24;
      const bx = Math.round(frameRect.x + (frameRect.w - bw) * 0.5);
      const by = Math.round(frameRect.y + 12);
      ctx.fillStyle = 'rgba(14, 16, 20, 0.92)';
      ctx.fillRect(bx, by, bw, 28);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, bw, 28);
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, bx + bw * 0.5, by + 14);
    }
    ctx.restore();
  }

  function bindStageGestures(canvas, getState, onTransformChange) {
    let dragging = false;
    let lastPt = null;
    let pinch = null;

    function toCanvasPt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
        y: ((clientY - rect.top) / Math.max(1, rect.height)) * canvas.height
      };
    }

    canvas.addEventListener('mousedown', function (e) {
      if (getState().liveActive) return;
      dragging = true;
      lastPt = toCanvasPt(e.clientX, e.clientY);
      e.preventDefault();
    });
    global.addEventListener('mousemove', function (e) {
      if (!dragging || getState().liveActive) return;
      const p = toCanvasPt(e.clientX, e.clientY);
      const vs = getState().viewState;
      vs.cx += p.x - lastPt.x;
      vs.cy += p.y - lastPt.y;
      lastPt = p;
      onTransformChange();
    });
    global.addEventListener('mouseup', function () { dragging = false; });

    canvas.addEventListener('wheel', function (e) {
      if (getState().liveActive) return;
      e.preventDefault();
      const p = toCanvasPt(e.clientX, e.clientY);
      const vs = getState().viewState;
      const factor = e.deltaY < 0 ? 1.07 : 0.935;
      const nextScale = Math.max(0.08, Math.min(6.0, vs.scale * factor));
      const actual = nextScale / vs.scale;
      vs.cx = p.x + (vs.cx - p.x) * actual;
      vs.cy = p.y + (vs.cy - p.y) * actual;
      vs.scale = nextScale;
      onTransformChange();
    }, { passive: false });

    canvas.addEventListener('touchstart', function (e) {
      if (getState().liveActive) return;
      if (e.touches.length === 1) {
        dragging = true;
        pinch = null;
        lastPt = toCanvasPt(e.touches[0].clientX, e.touches[0].clientY);
        e.preventDefault();
      } else if (e.touches.length >= 2) {
        dragging = false;
        const p1 = toCanvasPt(e.touches[0].clientX, e.touches[0].clientY);
        const p2 = toCanvasPt(e.touches[1].clientX, e.touches[1].clientY);
        pinch = {
          mid: { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 },
          dist: Math.max(8, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
          ang: Math.atan2(p2.y - p1.y, p2.x - p1.x)
        };
        e.preventDefault();
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', function (e) {
      if (getState().liveActive) return;
      const vs = getState().viewState;
      if (e.touches.length === 1 && dragging) {
        e.preventDefault();
        const p = toCanvasPt(e.touches[0].clientX, e.touches[0].clientY);
        vs.cx += p.x - lastPt.x;
        vs.cy += p.y - lastPt.y;
        lastPt = p;
        onTransformChange();
      } else if (e.touches.length >= 2 && pinch) {
        e.preventDefault();
        const p1 = toCanvasPt(e.touches[0].clientX, e.touches[0].clientY);
        const p2 = toCanvasPt(e.touches[1].clientX, e.touches[1].clientY);
        const mid = { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 };
        const dist = Math.max(8, Math.hypot(p2.x - p1.x, p2.y - p1.y));
        const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const ratio = dist / pinch.dist;
        const dAng = ang - pinch.ang;
        const nextScale = Math.max(0.08, Math.min(6.0, vs.scale * ratio));
        const actual = nextScale / vs.scale;
        const dx = vs.cx - pinch.mid.x, dy = vs.cy - pinch.mid.y;
        const ca = Math.cos(dAng), sa = Math.sin(dAng);
        vs.cx = mid.x + (dx * ca - dy * sa) * actual;
        vs.cy = mid.y + (dx * sa + dy * ca) * actual;
        vs.scale = nextScale;
        vs.rotDeg = Math.max(-25, Math.min(25, (vs.rotDeg || 0) + (dAng * 180) / Math.PI));
        pinch = { mid: mid, dist: dist, ang: ang };
        onTransformChange();
      }
    }, { passive: false });

    canvas.addEventListener('touchend', function (e) {
      if (e.touches.length === 0) { dragging = false; pinch = null; }
      else if (e.touches.length === 1) {
        pinch = null;
        dragging = true;
        lastPt = toCanvasPt(e.touches[0].clientX, e.touches[0].clientY);
      }
    });
  }

  // Automatic 5x5 (25-Bull) Scoring Grid Detector — ignores A4 paper edges, margins & 27mm sighters!
  function detect25ScoringBulls(sourceMedia, maxWorkDim) {
    const srcW = sourceMedia.videoWidth || sourceMedia.width || 0;
    const srcH = sourceMedia.videoHeight || sourceMedia.height || 0;
    if (srcW < 40 || srcH < 40) return { ok: false, bullsFound: 0, candidatesFull: [] };

    const maxDim = maxWorkDim || 480;
    const sc = Math.min(1, maxDim / Math.max(srcW, srcH));
    const w = Math.max(80, Math.round(srcW * sc));
    const h = Math.max(80, Math.round(srcH * sc));

    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(sourceMedia, 0, 0, w, h);
    const rgba = ctx.getImageData(0, 0, w, h).data;

    const n = w * h;
    const L = new Float32Array(n);
    const sat = new Float64Array((w + 1) * (h + 1));
    const W1 = w + 1;
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const yOff = y * w, sRow = (y + 1) * W1, sPrev = y * W1;
      for (let x = 0; x < w; x++) {
        const p = (yOff + x) * 4;
        const lum = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
        L[yOff + x] = lum;
        rowSum += lum;
        sat[sRow + x + 1] = sat[sPrev + x + 1] + rowSum;
      }
    }

    const winR = Math.max(11, Math.round(Math.min(w, h) * 0.075));
    const mask = new Uint8Array(n);
    for (let y = 1; y < h - 1; y++) {
      const ay0 = Math.max(0, y - winR), ay1 = Math.min(h, y + winR);
      for (let x = 1; x < w - 1; x++) {
        const ax0 = Math.max(0, x - winR), ax1 = Math.min(w, x + winR);
        const area = (ax1 - ax0) * (ay1 - ay0);
        const loc = (sat[ay1 * W1 + ax1] - sat[ay0 * W1 + ax1] - sat[ay1 * W1 + ax0] + sat[ay0 * W1 + ax0]) / area;
        if (loc > 72 && L[y * w + x] < loc * 0.66) mask[y * w + x] = 1;
      }
    }

    const visited = new Uint8Array(n);
    const q = new Int32Array(n);
    const minDiam = Math.max(11, Math.min(w, h) * 0.042);
    const maxDiam = Math.min(w, h) * 0.27;
    const candidates = [];
    const spokes12 = [];
    for (let a = 0; a < 12; a++) {
      const th = (a * Math.PI) / 6;
      spokes12.push([Math.cos(th), Math.sin(th)]);
    }

    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!mask[idx] || visited[idx]) continue;
        let head = 0, tail = 0;
        q[tail++] = idx;
        visited[idx] = 1;
        let minX = x, maxX = x, minY = y, maxY = y;
        while (head < tail) {
          const cur = q[head++];
          const cy = (cur / w) | 0, cx = cur - cy * w;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
          const nb1 = cur - 1, nb2 = cur + 1, nb3 = cur - w, nb4 = cur + w;
          if (cx > 0 && mask[nb1] && !visited[nb1]) { visited[nb1] = 1; q[tail++] = nb1; }
          if (cx < w - 1 && mask[nb2] && !visited[nb2]) { visited[nb2] = 1; q[tail++] = nb2; }
          if (cy > 0 && mask[nb3] && !visited[nb3]) { visited[nb3] = 1; q[tail++] = nb3; }
          if (cy < h - 1 && mask[nb4] && !visited[nb4]) { visited[nb4] = 1; q[tail++] = nb4; }
        }
        const bw = maxX - minX + 1, bh = maxY - minY + 1;
        if (bw < minDiam || bh < minDiam || bw > maxDiam || bh > maxDiam) continue;
        const aspect = bw / bh;
        if (aspect < 0.65 || aspect > 1.54) continue;
        const fill = tail / (bw * bh);
        if (fill < 0.16 || fill > 0.62) continue;

        const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
        const rx = bw * 0.5, ry = bh * 0.5;
        let ringOk = 0, conSum = 0;
        for (let k = 0; k < 12; k++) {
          const ca = spokes12[k][0], sa = spokes12[k][1];
          const mx = Math.round(cx + ca * rx * 0.86), my = Math.round(cy + sa * ry * 0.86);
          const ix = Math.round(cx + ca * rx * 0.50), iy = Math.round(cy + sa * ry * 0.50);
          const ox = Math.round(cx + ca * rx * 1.16), oy = Math.round(cy + sa * ry * 1.16);
          if (ox < 0 || ox >= w || oy < 0 || oy >= h || ix < 0 || ix >= w || iy < 0 || iy >= h) continue;
          const lM = L[my * w + mx], lI = L[iy * w + ix], lO = L[oy * w + ox];
          if (lI - lM > 22 && lO - lM > 22) { ringOk++; conSum += ((lI + lO) * 0.5 - lM); }
        }
        if (ringOk >= 8) {
          candidates.push({ cx: cx, cy: cy, diam: (bw + bh) * 0.5, sharp: conSum / ringOk });
        }
      }
    }

    const candidatesFull = candidates.map(function (c) {
      return { x: c.cx / sc, y: c.cy / sc, r: (c.diam * 0.5) / sc };
    });
    if (candidates.length < 15) {
      return { ok: false, bullsFound: candidates.length, candidatesFull: candidatesFull };
    }

    const diams = candidates.map(function (c) { return c.diam; }).sort(function (a, b) { return a - b; });
    const refDiam = diams[Math.floor(diams.length * 0.65)];
    const pool = candidates.filter(function (c) { return c.diam >= refDiam * 0.80 && c.diam <= refDiam * 1.25; });

    const hVecs = [], vVecs = [];
    for (let i = 0; i < pool.length; i++) {
      for (let j = 0; j < pool.length; j++) {
        if (i === j) continue;
        const dx = pool[j].cx - pool[i].cx, dy = pool[j].cy - pool[i].cy;
        const dist = Math.hypot(dx, dy);
        if (dist >= refDiam * 1.08 && dist <= refDiam * 1.72) {
          if (dx > 0 && Math.abs(dx) >= Math.abs(dy)) hVecs.push({ dx: dx, dy: dy });
          else if (dy > 0 && Math.abs(dy) > Math.abs(dx)) vVecs.push({ dx: dx, dy: dy });
        }
      }
    }
    if (hVecs.length < 6 || vVecs.length < 6) {
      return { ok: false, bullsFound: pool.length, candidatesFull: candidatesFull };
    }
    hVecs.sort(function (a, b) { return a.dx - b.dx; });
    vVecs.sort(function (a, b) { return a.dy - b.dy; });
    const ux = hVecs[Math.floor(hVecs.length / 2)].dx, uy = hVecs[Math.floor(hVecs.length / 2)].dy;
    const vx = vVecs[Math.floor(vVecs.length / 2)].dx, vy = vVecs[Math.floor(vVecs.length / 2)].dy;
    const det = ux * vy - uy * vx || 1e-9;

    let bestGrid = null, bestScore = -1;
    for (let a = 0; a < pool.length; a++) {
      const ax = pool[a].cx, ay = pool[a].cy;
      const grid = new Array(25).fill(null);
      let count = 0, diamSum = 0, sharpSum = 0;
      for (let b = 0; b < pool.length; b++) {
        const rx = pool[b].cx - ax, ry = pool[b].cy - ay;
        const u = (rx * vy - ry * vx) / det, v = (ux * ry - uy * rx) / det;
        const cu = Math.round(u), cv2 = Math.round(v);
        if (cu >= 0 && cu < 5 && cv2 >= 0 && cv2 < 5 && Math.abs(u - cu) < 0.28 && Math.abs(v - cv2) < 0.28) {
          const gIdx = cv2 * 5 + cu;
          if (!grid[gIdx]) { grid[gIdx] = pool[b]; count++; diamSum += pool[b].diam; sharpSum += pool[b].sharp; }
        }
      }
      const scVal = count * 1000 + (count > 0 ? diamSum / count : 0);
      if (scVal > bestScore) bestScore = scVal, bestGrid = { grid: grid, count: count, avgSharp: count ? sharpSum / count : 0 };
    }

    if (!bestGrid || bestGrid.count < 21) {
      return { ok: false, bullsFound: bestGrid ? bestGrid.count : pool.length, candidatesFull: candidatesFull };
    }

    const pts = [];
    const ATA = [new Float64Array(4), new Float64Array(4), new Float64Array(4), new Float64Array(4)];
    const ATx = new Float64Array(4), ATy = new Float64Array(4);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const cell = bestGrid.grid[r * 5 + c];
        if (!cell) continue;
        const fx = cell.cx / sc, fy = cell.cy / sc, fr = (cell.diam * 0.5) / sc;
        pts.push({ c: c, r: r, x: fx, y: fy, rad: fr });
        const u = c / 4.0, v = r / 4.0;
        const wts = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
        for (let i = 0; i < 4; i++) {
          ATx[i] += wts[i] * fx; ATy[i] += wts[i] * fy;
          for (let j = 0; j < 4; j++) ATA[i][j] += wts[i] * wts[j];
        }
      }
    }

    function solve4(M, rhs) {
      const A = M.map(function (row, i) { return [row[0], row[1], row[2], row[3], rhs[i]]; });
      for (let col = 0; col < 4; col++) {
        let piv = col;
        for (let r = col + 1; r < 4; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
        const tmp = A[col]; A[col] = A[piv]; A[piv] = tmp;
        const div = A[col][col] || 1e-9;
        for (let j = col; j < 5; j++) A[col][j] /= div;
        for (let r = 0; r < 4; r++) {
          if (r === col) continue;
          const f = A[r][col];
          for (let j = col; j < 5; j++) A[r][j] -= f * A[col][j];
        }
      }
      return [A[0][4], A[1][4], A[2][4], A[3][4]];
    }

    const px4 = solve4(ATA, ATx), py4 = solve4(ATA, ATy);
    const cornersFull = [
      { x: bestGrid.grid[0] ? bestGrid.grid[0].cx / sc : px4[0], y: bestGrid.grid[0] ? bestGrid.grid[0].cy / sc : py4[0] },
      { x: bestGrid.grid[4] ? bestGrid.grid[4].cx / sc : px4[1], y: bestGrid.grid[4] ? bestGrid.grid[4].cy / sc : py4[1] },
      { x: bestGrid.grid[24] ? bestGrid.grid[24].cx / sc : px4[2], y: bestGrid.grid[24] ? bestGrid.grid[24].cy / sc : py4[2] },
      { x: bestGrid.grid[20] ? bestGrid.grid[20].cx / sc : px4[3], y: bestGrid.grid[20] ? bestGrid.grid[20].cy / sc : py4[3] }
    ];

    return {
      ok: true,
      bullsFound: bestGrid.count,
      sharpness: bestGrid.avgSharp,
      gridBulls: pts,
      cornersFull: cornersFull,
      candidatesFull: candidatesFull
    };
  }

  // 8-DOF True Projective Homography Warp directly from the 4 detected corner bull centers -> exact 207.91 x 199.91mm scoring canvas!
  function warpFrom4CornerBulls(sourceCanvas, c4) {
    const dstW = Math.round(ORIG_BR_W_MM * WARP_PX_PER_MM);
    const dstH = Math.round(ORIG_BR_H_MM * WARP_PX_PER_MM);
    const dPts = [
      [19.95 * WARP_PX_PER_MM, 19.96 * WARP_PX_PER_MM],
      [187.95 * WARP_PX_PER_MM, 19.96 * WARP_PX_PER_MM],
      [187.95 * WARP_PX_PER_MM, 179.96 * WARP_PX_PER_MM],
      [19.95 * WARP_PX_PER_MM, 179.96 * WARP_PX_PER_MM]
    ];
    const M = [];
    for (let i = 0; i < 4; i++) {
      const x = dPts[i][0], y = dPts[i][1], X = c4[i].x, Y = c4[i].y;
      M.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X]);
      M.push([0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]);
    }
    for (let col = 0; col < 8; col++) {
      let piv = col;
      for (let r = col + 1; r < 8; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      const tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      const div = M[col][col] || 1e-12;
      for (let j = col; j < 9; j++) M[col][j] /= div;
      for (let r = 0; r < 8; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j < 9; j++) M[r][j] -= f * M[col][j];
      }
    }
    const h0 = M[0][8], h1 = M[1][8], h2 = M[2][8], h3 = M[3][8], h4 = M[4][8], h5 = M[5][8], h6 = M[6][8], h7 = M[7][8];

    const sW = sourceCanvas.width, sH = sourceCanvas.height;
    const srcData = sourceCanvas.getContext('2d').getImageData(0, 0, sW, sH).data;
    const outCv = document.createElement('canvas');
    outCv.width = dstW; outCv.height = dstH;
    const octx = outCv.getContext('2d');
    const outImg = octx.createImageData(dstW, dstH);
    const od = outImg.data;
    const n = dstW * dstH;
    const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), L = new Float32Array(n);

    for (let y = 0; y < dstH; y++) {
      const yOff = y * dstW;
      for (let x = 0; x < dstW; x++) {
        const den = h6 * x + h7 * y + 1.0;
        const sx = (h0 * x + h1 * y + h2) / den;
        const sy = (h3 * x + h4 * y + h5) / den;
        const ix = Math.round(sx), iy = Math.round(sy);
        const ii = yOff + x, pOut = ii * 4;
        if (ix >= 0 && ix < sW && iy >= 0 && iy < sH) {
          const pIn = (iy * sW + ix) * 4;
          const r = srcData[pIn], g = srcData[pIn + 1], b = srcData[pIn + 2];
          od[pOut] = r; od[pOut + 1] = g; od[pOut + 2] = b; od[pOut + 3] = 255;
          R[ii] = r; G[ii] = g; B[ii] = b;
          L[ii] = 0.299 * r + 0.587 * g + 0.114 * b;
        } else {
          od[pOut] = 255; od[pOut + 1] = 255; od[pOut + 2] = 255; od[pOut + 3] = 255;
          R[ii] = 255; G[ii] = 255; B[ii] = 255; L[ii] = 255;
        }
      }
    }
    octx.putImageData(outImg, 0, 0);
    return { canvas: outCv, R: R, G: G, B: B, L: L, width: dstW, height: dstH };
  }

  // Natural Full-Camera / Gallery View with Live Green 25-Bull Lock Rings (Zero Corner Fighting!)
  function drawAutoBullOverlay(ctx, canvas, mediaSource, detResult, badgeText, isLocked) {
    const mw = mediaSource.videoWidth || mediaSource.width || 720;
    const mh = mediaSource.videoHeight || mediaSource.height || 540;
    const targetW = 720;
    const targetH = Math.max(360, Math.min(980, Math.round(targetW * (mh / Math.max(1, mw)))));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(mediaSource, 0, 0, targetW, targetH);
    const kx = targetW / mw, ky = targetH / mh;

    ctx.save();
    if (detResult && detResult.ok && detResult.gridBulls) {
      // Emerald lock rings on all detected scoring bulls (sighters excluded automatically!)
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      detResult.gridBulls.forEach(function (b) {
        ctx.beginPath();
        ctx.arc(b.x * kx, b.y * ky, Math.max(11, b.rad * kx * 0.92), 0, Math.PI * 2);
        ctx.stroke();
      });

      const c4 = detResult.cornersFull;
      ctx.strokeStyle = isLocked ? '#34d399' : '#f07d26';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(c4[0].x * kx, c4[0].y * ky);
      ctx.lineTo(c4[1].x * kx, c4[1].y * ky);
      ctx.lineTo(c4[2].x * kx, c4[2].y * ky);
      ctx.lineTo(c4[3].x * kx, c4[3].y * ky);
      ctx.closePath();
      ctx.stroke();

      const cTags = ['Bull 1', 'Bull 5', 'Bull 25', 'Bull 21'];
      ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      c4.forEach(function (pt, idx) {
        const px = pt.x * kx, py = pt.y * ky - 22;
        const tw = ctx.measureText(cTags[idx]).width + 12;
        ctx.fillStyle = 'rgba(14, 16, 20, 0.9)';
        ctx.fillRect(px - tw * 0.5, py - 10, tw, 20);
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(px - tw * 0.5, py - 10, tw, 20);
        ctx.fillStyle = '#34d399';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cTags[idx], px, py);
      });
    } else if (detResult && detResult.candidatesFull && detResult.candidatesFull.length) {
      // Show amber feedback rings on partial bulls while user brings target into view
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2.2;
      detResult.candidatesFull.forEach(function (c) {
        ctx.beginPath();
        ctx.arc(c.x * kx, c.y * ky, Math.max(9, c.r * kx * 0.9), 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    if (badgeText) {
      ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const bw = Math.min(targetW - 24, ctx.measureText(badgeText).width + 26);
      const bx = Math.round((targetW - bw) * 0.5);
      ctx.fillStyle = 'rgba(14, 16, 20, 0.9)';
      ctx.fillRect(bx, 12, bw, 30);
      ctx.strokeStyle = isLocked ? '#34d399' : '#f07d26';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, 12, bw, 30);
      ctx.fillStyle = isLocked ? '#34d399' : '#f3f5f8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, targetW * 0.5, 27);
    }
    ctx.restore();
  }

  global.BadgerTargetEngine = {
    ORIG_BR_W_MM: ORIG_BR_W_MM,
    ORIG_BR_H_MM: ORIG_BR_H_MM,
    GRP_FRAME_W_MM: GRP_FRAME_W_MM,
    GRP_FRAME_H_MM: GRP_FRAME_H_MM,
    WARP_PX_PER_MM: WARP_PX_PER_MM,
    PLUG_RADIUS_MM: 2.75,
    GRP_BULL_SPECS: GRP_BULL_SPECS,
    initCrest: initCrest,
    onCrestReady: onCrestReady,
    renderBenchrestOriginalA4: renderBenchrestOriginalA4,
    renderBenchrestPortraitA4: renderBenchrestOriginalA4,
    renderGroupingPortraitA4: renderGroupingPortraitA4,
    autoFitTransform: autoFitTransform,
    extractFixedFrameRegion: extractFixedFrameRegion,
    evaluateBenchrestPlug: evaluateBenchrestPlug,
    scoreBenchrestExtracted: scoreBenchrestExtracted,
    scoreGroupingExtracted: scoreGroupingExtracted,
    analyzeLiveCameraFrame: analyzeLiveCameraFrame,
    computeFixedFrameRect: computeFixedFrameRect,
    drawFixedFrameStage: drawFixedFrameStage,
    bindStageGestures: bindStageGestures,
    detect25ScoringBulls: detect25ScoringBulls,
    warpFrom4CornerBulls: warpFrom4CornerBulls,
    drawAutoBullOverlay: drawAutoBullOverlay
  };
})(window);
