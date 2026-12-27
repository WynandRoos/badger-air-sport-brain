(function (global) {
  'use strict';

  const PORTRAIT_BR_W_MM = 199.91;
  const PORTRAIT_BR_H_MM = 207.91;
  const GRP_FRAME_W_MM = 178.0;
  const GRP_FRAME_H_MM = 228.0;
  const WARP_PX_PER_MM = 8.0;
  const PLUG_RADIUS_MM = 2.75;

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
    if (customUri) {
      crestImg.src = customUri;
      return;
    }
    if (global.BADGER_CREST_DATA_URI) {
      crestImg.src = global.BADGER_CREST_DATA_URI;
      return;
    }
    const p = String(global.location && global.location.pathname || '');
    crestImg.src = p.indexOf('/pwa/') >= 0 ? './icons/badger-crest.png' : './pwa/icons/badger-crest.png';
  }
  initCrest();

  function onCrestReady(fn) {
    if (crestReady) fn();
    else readyCallbacks.push(fn);
  }

  function drawFiducialCorners(ctx, pxPerMm, x0Mm, y0Mm, x1Mm, y1Mm) {
    const coords = [
      [x0Mm, y0Mm, 1, 1],
      [x1Mm, y0Mm, -1, 1],
      [x1Mm, y1Mm, -1, -1],
      [x0Mm, y1Mm, 1, -1]
    ];
    ctx.fillStyle = '#000000';
    coords.forEach(function (fc) {
      const fx = fc[0] * pxPerMm, fy = fc[1] * pxPerMm, sx = fc[2], sy = fc[3];
      ctx.fillRect(fx - (sx > 0 ? 1.3 : 5.6) * pxPerMm, fy - (sy > 0 ? 1.3 : 0) * pxPerMm, 6.9 * pxPerMm, 1.3 * pxPerMm);
      ctx.fillRect(fx - (sx > 0 ? 1.3 : 0) * pxPerMm, fy - (sy > 0 ? 1.3 : 5.6) * pxPerMm, 1.3 * pxPerMm, 6.9 * pxPerMm);
    });
  }

  function renderBenchrestPortraitA4(canvas, pxPerMm, withDemoShots) {
    const W = Math.round(210.0 * pxPerMm);
    const H = Math.round(297.0 * pxPerMm);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    function drawBull(cxMm, cyMm, isSighter) {
      const cx = cxMm * pxPerMm, cy = cyMm * pxPerMm;
      ctx.lineWidth = Math.max(1, 0.16 * pxPerMm);
      ctx.strokeStyle = '#000000';
      if (!isSighter) {
        ctx.beginPath(); ctx.arc(cx, cy, 19.5 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(cx, cy, 15.0 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, 11.0 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 11.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 7.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d4d6da';
      ctx.beginPath(); ctx.arc(cx, cy, 4.0 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 4.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, 1.0 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 1.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm);
    ctx.strokeRect(5.0 * pxPerMm, 5.0 * pxPerMm, 200.0 * pxPerMm, 17.5 * pxPerMm);
    ctx.fillStyle = '#000000';
    ctx.font = 'bold ' + Math.round(3.15 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Badger Air Sport · Northcliff 50m Range · Official 25m & 50m Benchrest Target', 105.0 * pxPerMm, 10.6 * pxPerMm);
    ctx.font = Math.round(2.5 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Date: ____________   Shooter #10__: __________________   Dist: [ ] 25m  [ ] 50m   Score: ____ / 250   X: ___', 105.0 * pxPerMm, 18.8 * pxPerMm);

    const offsets = [
      [0.4, -0.3], [1.9, 0.5], [-0.6, 0.5], [0.2, 0.3], [3.6, -1.5],
      [-1.2, 0.8], [0.5, 0.2], [5.8, 2.1], [-0.4, -0.4], [1.5, -0.9],
      [0.1, -0.5], [-2.2, 1.4], [0.6, 0.4], [-0.3, 0.2], [2.4, 1.8],
      [0.5, -0.2], [1.1, 1.2], [-0.5, 0.3], [4.4, -2.0], [0.3, -0.4],
      [-0.2, 0.5], [1.8, -0.6], [0.4, 0.4], [-1.5, -1.1], [0.2, -0.2]
    ];

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const num = r * 5 + c + 1;
        const bx = (5.045 + c * 40.0) * pxPerMm;
        const by = (26.545 + r * 42.0) * pxPerMm;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(1, 0.24 * pxPerMm);
        ctx.strokeRect(bx, by, 39.91 * pxPerMm, 39.91 * pxPerMm);

        const cxMm = 25.0 + c * 40.0;
        const cyMm = 47.5 + r * 42.0;
        drawBull(cxMm, cyMm, false);

        ctx.fillStyle = '#000000';
        ctx.font = 'bold ' + Math.round(3.1 * pxPerMm) + 'px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(String(num), bx + 1.3 * pxPerMm, by + 3.9 * pxPerMm);

        if (withDemoShots) {
          const off = offsets[num - 1];
          ctx.fillStyle = '#23272f';
          ctx.beginPath();
          ctx.arc((cxMm + off[0]) * pxPerMm, (cyMm + off[1]) * pxPerMm, 2.35 * pxPerMm, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawFiducialCorners(ctx, pxPerMm, 5.045, 26.545, 204.955, 234.455);

    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = Math.max(1.2, 0.35 * pxPerMm);
    ctx.strokeRect(5.0 * pxPerMm, 239.5 * pxPerMm, 200.0 * pxPerMm, 52.0 * pxPerMm);
    [26.0, 64.0, 146.0, 184.0].forEach(function (sxMm) { drawBull(sxMm, 265.5, true); });

    if (crestReady && crestImg.naturalWidth > 0) {
      const logoH = 44.0 * pxPerMm;
      const logoW = logoH * (crestImg.naturalWidth / crestImg.naturalHeight);
      ctx.drawImage(crestImg, 105.0 * pxPerMm - logoW / 2, 241.5 * pxPerMm, logoW, logoH);
    }

    ctx.fillStyle = '#000000';
    ctx.font = 'bold ' + Math.round(2.65 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SIGHTERS', 7.5 * pxPerMm, 244.0 * pxPerMm);
    ctx.textAlign = 'right';
    ctx.font = Math.round(2.25 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('200 mm Scale Bar · Print 100% Actual Size (A4 Portrait)', 202.5 * pxPerMm, 289.6 * pxPerMm);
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
      ctx.fillStyle = '#14171d';
      clusters.forEach(function (cl) {
        cl.pts.forEach(function (pt) {
          ctx.beginPath();
          ctx.arc((cl.cx + pt[0]) * pxPerMm, (cl.cy + pt[1]) * pxPerMm, 2.35 * pxPerMm, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    }

    drawFiducialCorners(ctx, pxPerMm, 16.0, 26.0, 194.0, 254.0);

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
  function autoDetectQuad(sourceCanvas, scanMode) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const img = sourceCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    let minX = w, maxX = 0, minY = h, maxY = 0, whiteCnt = 0;
    const step = Math.max(2, Math.floor(Math.min(w, h) / 240));
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const p = (y * w + x) * 4;
        if (img[p] * 0.299 + img[p + 1] * 0.587 + img[p + 2] * 0.114 > 165) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          whiteCnt++;
        }
      }
    }
    if (whiteCnt < 100 || (minX <= step * 2 && maxX >= w - step * 3 && minY <= step * 2 && maxY >= h - step * 3)) {
      minX = 0; maxX = w; minY = 0; maxY = h;
    }
    const pw = maxX - minX, ph = maxY - minY;

    if (scanMode === 'GROUPING') {
      return [
        { x: minX + pw * (16.0 / 210.0), y: minY + ph * (26.0 / 297.0) },
        { x: minX + pw * (194.0 / 210.0), y: minY + ph * (26.0 / 297.0) },
        { x: minX + pw * (194.0 / 210.0), y: minY + ph * (254.0 / 297.0) },
        { x: minX + pw * (16.0 / 210.0), y: minY + ph * (254.0 / 297.0) }
      ];
    }
    if (ph >= pw * 1.05) {
      return [
        { x: minX + pw * (5.045 / 210.0), y: minY + ph * (26.545 / 297.0) },
        { x: minX + pw * (204.955 / 210.0), y: minY + ph * (26.545 / 297.0) },
        { x: minX + pw * (204.955 / 210.0), y: minY + ph * (234.455 / 297.0) },
        { x: minX + pw * (5.045 / 210.0), y: minY + ph * (234.455 / 297.0) }
      ];
    }
    return [
      { x: minX + pw * (45.05 / 297.0), y: minY + ph * (4.99 / 210.0) },
      { x: minX + pw * (252.96 / 297.0), y: minY + ph * (4.99 / 210.0) },
      { x: minX + pw * (252.96 / 297.0), y: minY + ph * (204.90 / 210.0) },
      { x: minX + pw * (45.05 / 297.0), y: minY + ph * (204.90 / 210.0) }
    ];
  }

  function computeHomographyDstToSrc(dstW, dstH, srcQuad) {
    const dstQuad = [{ x: 0, y: 0 }, { x: dstW, y: 0 }, { x: dstW, y: dstH }, { x: 0, y: dstH }];
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const X = dstQuad[i].x, Y = dstQuad[i].y, u = srcQuad[i].x, v = srcQuad[i].y;
      A.push([X, Y, 1, 0, 0, 0, -u * X, -u * Y]); B.push(u);
      A.push([0, 0, 0, X, Y, 1, -v * X, -v * Y]); B.push(v);
    }
    for (let col = 0; col < 8; col++) {
      let pivot = col;
      for (let r = col + 1; r < 8; r++) if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
      const tA = A[col]; A[col] = A[pivot]; A[pivot] = tA;
      const tB = B[col]; B[col] = B[pivot]; B[pivot] = tB;
      const div = A[col][col] || 1e-12;
      for (let c = col; c < 8; c++) A[col][c] /= div;
      B[col] /= div;
      for (let r = 0; r < 8; r++) {
        if (r === col) continue;
        const f = A[r][col];
        for (let c = col; c < 8; c++) A[r][c] -= f * A[col][c];
        B[r] -= f * B[col];
      }
    }
    return [B[0], B[1], B[2], B[3], B[4], B[5], B[6], B[7], 1];
  }

  function warpCanvasRegion(sourceCanvas, quadPts, wMm, hMm) {
    const dstW = Math.round(wMm * WARP_PX_PER_MM);
    const dstH = Math.round(hMm * WARP_PX_PER_MM);
    const H = computeHomographyDstToSrc(dstW, dstH, quadPts);
    const srcW = sourceCanvas.width, srcH = sourceCanvas.height;
    const srcData = sourceCanvas.getContext('2d').getImageData(0, 0, srcW, srcH).data;
    const outCv = document.createElement('canvas');
    outCv.width = dstW; outCv.height = dstH;
    const wCtx = outCv.getContext('2d');
    const dstImg = wCtx.createImageData(dstW, dstH);
    const dst = dstImg.data;
    const gray = new Float32Array(dstW * dstH);

    for (let y = 0; y < dstH; y++) {
      for (let x = 0; x < dstW; x++) {
        const den = H[6] * x + H[7] * y + 1.0;
        const sx = Math.max(0, Math.min(srcW - 1, Math.floor((H[0] * x + H[1] * y + H[2]) / den)));
        const sy = Math.max(0, Math.min(srcH - 1, Math.floor((H[3] * x + H[4] * y + H[5]) / den)));
        const si = (sy * srcW + sx) * 4, di = (y * dstW + x) * 4;
        dst[di] = srcData[si]; dst[di + 1] = srcData[si + 1]; dst[di + 2] = srcData[si + 2]; dst[di + 3] = 255;
        gray[y * dstW + x] = srcData[si] * 0.299 + srcData[si + 1] * 0.587 + srcData[si + 2] * 0.114;
      }
    }
    wCtx.putImageData(dstImg, 0, 0);
    return { canvas: outCv, gray: gray, width: dstW, height: dstH };
  }

  function evaluateBenchrestPlug(cxPx, cyPx, pxPerMm, hitX, hitY, hasShot, is50m) {
    if (!hasShot) return { score: 0, isX: false };
    const innerEdgeMm = (Math.hypot(hitX - cxPx, hitY - cyPx) / pxPerMm) - PLUG_RADIUS_MM;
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

  function scoreBenchrestFromCanvas(sourceCanvas, quadPts, is50m) {
    const qW = Math.hypot(quadPts[1].x - quadPts[0].x, quadPts[1].y - quadPts[0].y);
    const qH = Math.hypot(quadPts[3].x - quadPts[0].x, quadPts[3].y - quadPts[0].y);
    const isLand = qW > qH * 1.015;
    const gridW = isLand ? 207.91 : PORTRAIT_BR_W_MM;
    const gridH = isLand ? 199.91 : PORTRAIT_BR_H_MM;
    const colPitch = isLand ? 42.0 : 40.0;
    const rowPitch = isLand ? 40.0 : 42.0;
    const startX = 19.955, startY = isLand ? 19.955 : 20.955;

    const warped = warpCanvasRegion(sourceCanvas, quadPts, gridW, gridH);
    const gray = warped.gray, wW = warped.width, wH = warped.height;
    const angs = [];
    for (let a = 0; a < 24; a++) angs.push({ c: Math.cos((a / 24) * Math.PI * 2), s: Math.sin((a / 24) * Math.PI * 2) });

    const bulls = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const bullNum = r * 5 + c + 1;
        const nomX = (startX + c * colPitch) * WARP_PX_PER_MM;
        const nomY = (startY + r * rowPitch) * WARP_PX_PER_MM;
        let bCx = nomX, bCy = nomY, bSc = 1.0, bCon = -1e9;

        for (let dy = -26; dy <= 26; dy += 4) {
          for (let dx = -26; dx <= 26; dx += 4) {
            const cx = nomX + dx, cy = nomY + dy;
            let dk = 0, lt = 0;
            for (let k = 0; k < angs.length; k++) {
              const bx = Math.round(cx + angs[k].c * 13.0 * WARP_PX_PER_MM), by = Math.round(cy + angs[k].s * 13.0 * WARP_PX_PER_MM);
              const wx = Math.round(cx + angs[k].c * 9.0 * WARP_PX_PER_MM), wy = Math.round(cy + angs[k].s * 9.0 * WARP_PX_PER_MM);
              if (bx >= 0 && bx < wW && by >= 0 && by < wH) dk += gray[by * wW + bx];
              if (wx >= 0 && wx < wW && wy >= 0 && wy < wH) lt += gray[wy * wW + wx];
            }
            if (lt - dk > bCon) { bCon = lt - dk; bCx = cx; bCy = cy; }
          }
        }

        const lPx = WARP_PX_PER_MM * bSc;
        let wRef = 0, kRef = 0;
        for (let k = 0; k < angs.length; k++) {
          const wx = Math.round(bCx + angs[k].c * 9.2 * lPx), wy = Math.round(bCy + angs[k].s * 9.2 * lPx);
          const kx = Math.round(bCx + angs[k].c * 13.0 * lPx), ky = Math.round(bCy + angs[k].s * 13.0 * lPx);
          if (wx >= 0 && wx < wW && wy >= 0 && wy < wH) wRef += gray[wy * wW + wx];
          if (kx >= 0 && kx < wW && ky >= 0 && ky < wH) kRef += gray[ky * wW + kx];
        }
        wRef /= angs.length; kRef /= angs.length;

        const sR = Math.round(19.2 * lPx), pR = Math.round(1.9 * lPx);
        let bestAnom = 0, hitX = bCx, hitY = bCy;
        for (let py = Math.round(bCy - sR); py <= Math.round(bCy + sR); py += 2) {
          for (let px = Math.round(bCx - sR); px <= Math.round(bCx + sR); px += 2) {
            if (px < pR || px >= wW - pR || py < pR || py >= wH - pR) continue;
            if (Math.hypot(px - bCx, py - bCy) / lPx > 19.4) continue;
            let anom = 0, smp = 0;
            for (let oy = -pR; oy <= pR; oy += 2) {
              for (let ox = -pR; ox <= pR; ox += 2) {
                if (ox * ox + oy * oy > pR * pR) continue;
                const sx = px + ox, sy = py + oy;
                const srMm = Math.hypot(sx - bCx, sy - bCy) / lPx;
                const lum = gray[sy * wW + sx];
                smp++;
                if (srMm >= 10.9 && srMm <= 15.1) {
                  const df = lum - (kRef + 26);
                  if (df > 0) anom += df * 1.25;
                } else {
                  const nearR = Math.abs(srMm - 0.95) < 0.35 || Math.abs(srMm - 3.95) < 0.35 || Math.abs(srMm - 6.95) < 0.35;
                  const df = (nearR ? wRef - 75 : wRef - 42) - lum;
                  if (df > 0) anom += df;
                }
              }
            }
            if (smp > 0 && anom / smp > bestAnom) { bestAnom = anom / smp; hitX = px; hitY = py; }
          }
        }

        const hasShot = bestAnom > 14.0;
        const sc = evaluateBenchrestPlug(bCx, bCy, lPx, hitX, hitY, hasShot, is50m);
        bulls.push({ bull: bullNum, cxPx: bCx, cyPx: bCy, pxPerMm: lPx, hitX: hitX, hitY: hitY, hasShot: hasShot, score: sc.score, isX: sc.isX });
      }
    }
    return { canvas: warped.canvas, bulls: bulls };
  }

  function scoreGroupingFromCanvas(sourceCanvas, quadPts, calibreMm) {
    const warped = warpCanvasRegion(sourceCanvas, quadPts, GRP_FRAME_W_MM, GRP_FRAME_H_MM);
    const gray = warped.gray, wW = warped.width, wH = warped.height;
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
        for (let sy = Math.max(4, ey - roiSpan); sy <= Math.min(wH - 5, ey + roiSpan); sy += 2) s += gray[sy * wW + sx];
        if (s < minCol) { minCol = s; bestX = sx; }
      }
      let bestY = ey, minRow = 1e12;
      for (let sy = Math.max(4, ey - sr); sy <= Math.min(wH - 5, ey + sr); sy++) {
        let s = 0;
        for (let sx = Math.max(4, bestX - roiSpan); sx <= Math.min(wW - 5, bestX + roiSpan); sx += 2) s += gray[sy * wW + sx];
        if (s < minRow) { minRow = s; bestY = sy; }
      }

      const rO = 29.0 * WARP_PX_PER_MM, rW = 22.86 * WARP_PX_PER_MM, rI = 15.24 * WARP_PX_PER_MM, rB = 7.62 * WARP_PX_PER_MM;
      const border = Math.max(2.5, 1.05 * WARP_PX_PER_MM);
      const minProj = new Float64Array(36).fill(1e9), maxProj = new Float64Array(36).fill(-1e9);
      const minPt = new Array(36), maxPt = new Array(36);
      let darkCount = 0;

      for (let gy = Math.max(2, Math.round(bestY - rO)); gy <= Math.min(wH - 3, Math.round(bestY + rO)); gy++) {
        const dy = gy - bestY;
        if (Math.abs(dy) <= border) continue;
        for (let gx = Math.max(2, Math.round(bestX - rO)); gx <= Math.min(wW - 3, Math.round(bestX + rO)); gx++) {
          const dx = gx - bestX;
          if (Math.abs(dx) <= border) continue;
          const d = Math.hypot(dx, dy);
          if (d > rO) continue;
          if (Math.abs(d - rB) <= border || Math.abs(d - rI) <= border || Math.abs(d - rW) <= border) continue;
          if (gray[gy * wW + gx] < 86) {
            darkCount++;
            for (let k = 0; k < 36; k++) {
              const pr = gx * dirs[k][0] + gy * dirs[k][1];
              if (pr < minProj[k]) { minProj[k] = pr; minPt[k] = { x: gx, y: gy }; }
              if (pr > maxProj[k]) { maxProj[k] = pr; maxPt[k] = { x: gx, y: gy }; }
            }
          }
        }
      }

      const singlePelletArea = Math.PI * Math.pow((calibreMm * 0.5) * WARP_PX_PER_MM, 2);
      if (darkCount < singlePelletArea * 0.22) {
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
        bulls[spec.id] = { id: spec.id, label: spec.label, cx: bestX, cy: bestY, isUnshot: false, suspectedShort: darkCount < singlePelletArea * 1.55, confirmed5: false, disqualified: false, ptA: ptA, ptB: ptB, outerMm: outerMm, ctcMm: ctcMm };
      }
    });

    return { canvas: warped.canvas, bulls: bulls };
  }

  global.BadgerTargetEngine = {
    WARP_PX_PER_MM: WARP_PX_PER_MM,
    PLUG_RADIUS_MM: PLUG_RADIUS_MM,
    GRP_FRAME_W_MM: GRP_FRAME_W_MM,
    GRP_FRAME_H_MM: GRP_FRAME_H_MM,
    GRP_BULL_SPECS: GRP_BULL_SPECS,
    initCrest: initCrest,
    onCrestReady: onCrestReady,
    renderBenchrestPortraitA4: renderBenchrestPortraitA4,
    renderGroupingPortraitA4: renderGroupingPortraitA4,
    autoDetectQuad: autoDetectQuad,
    evaluateBenchrestPlug: evaluateBenchrestPlug,
    scoreBenchrestFromCanvas: scoreBenchrestFromCanvas,
    scoreGroupingFromCanvas: scoreGroupingFromCanvas
  };
})(window);
