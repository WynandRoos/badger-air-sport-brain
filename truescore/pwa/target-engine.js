(function (global) {
  'use strict';

  // Exact Original Airrifle.co.za A4 25m Target Geometry (297.00mm x 210.00mm)
  // 5x5 Scoring Grid outer box: x = 45.05..252.96mm (w = 207.91mm), y = 4.99..204.90mm (h = 199.91mm)
  // Column pitch = 42.00mm, Row pitch = 40.00mm, Bull boxes = 39.91mm x 39.91mm (19.5mm 5-ring well inside lines!)
  const ORIG_BR_W_MM = 207.91;
  const ORIG_BR_H_MM = 199.91;
  const GRP_FRAME_W_MM = 178.0;
  const GRP_FRAME_H_MM = 228.0;
  const WARP_PX_PER_MM = 10.0;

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

  // Exact 100%-Actual-Size Portrait A4 Printable Official 25m & 50m Targets (210mm x 297mm, True WRABF / ERABSF Millimeter Ring Sizes!)
  function renderOfficialClubA4(canvas, pxPerMm, is50m, withDemoShots) {
    const W = Math.round(210.0 * pxPerMm);
    const H = Math.round(297.0 * pxPerMm);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const blueInk = '#0077be';
    const redInk = '#d63031';

    function drawOfficialBull(cxMm, cyMm, isSighter) {
      const cx = cxMm * pxPerMm, cy = cyMm * pxPerMm;
      const ink = isSighter ? redInk : blueInk;
      const lw = Math.max(0.85, 0.20 * pxPerMm);
      ctx.lineWidth = lw;
      ctx.strokeStyle = ink;

      if (!is50m) {
        // Official 25m WRABF / ERABSF Rings: 1.0, 4.0, 7.0, 11.0..15.0 solid band, 19.50mm (39.00mm outer diameter)
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 16.5 : 19.5) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 13.0 : 15.0) * pxPerMm, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 9.5 : 11.0) * pxPerMm, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 9.5 : 11.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 6.0 : 7.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 3.3 : 4.0) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 1.0 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
      } else {
        // Official 50m WRABF Rings: X-dot=0.198mm, 10=3.175mm, 9=6.350mm, 8=9.525mm, 7..5=12.700..19.050mm solid band (38.10mm outer diameter)
        const rOuter = (isSighter ? 15.2 : 19.05) * pxPerMm;
        const rInner = (isSighter ? 10.2 : 12.70) * pxPerMm;
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(cx, cy, rOuter, 0, Math.PI * 2); ctx.fill();
        if (!isSighter) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(0.9, 0.24 * pxPerMm);
          ctx.beginPath(); ctx.arc(cx, cy, 15.875 * pxPerMm, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw;
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy, rInner, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, rInner, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 7.6 : 9.525) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 5.0 : 6.35) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, (isSighter ? 2.5 : 3.175) * pxPerMm, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(cx, cy, 0.28 * pxPerMm, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Top Official Header Box (Blue/Black so topRed = 0 -> Bull 1 is always upright Top-Left!)
    ctx.strokeStyle = blueInk;
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm);
    ctx.strokeRect(5.15 * pxPerMm, 5.2 * pxPerMm, 199.7 * pxPerMm, 16.2 * pxPerMm);
    ctx.fillStyle = blueInk;
    ctx.font = 'bold ' + Math.round(3.15 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Badger Air Sport · Northcliff 50m Range · Official ' + (is50m ? '50m' : '25m') + ' Benchrest Target', 105.0 * pxPerMm, 10.6 * pxPerMm);
    ctx.fillStyle = '#111111';
    ctx.font = Math.round(2.45 * pxPerMm) + 'px Arial, sans-serif';
    ctx.fillText('Date: ____________   Shooter #10__: _________________   Class: ________   Bench: ___   Score: _____ / 250   X\'s: ___', 105.0 * pxPerMm, 18.2 * pxPerMm);

    // 5x5 Official Blue Scoring Grid (x = 5.10 + c*40.0, y = 24.0 + r*41.2, box = 39.80 x 39.80mm -> 39.0mm/38.1mm bulls stay cleanly inside lines!)
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const num = r * 5 + c + 1;
        const bx = (5.10 + c * 40.0) * pxPerMm;
        const by = (24.0 + r * 41.2) * pxPerMm;
        const bw = 39.80 * pxPerMm, bh = 39.80 * pxPerMm;
        ctx.strokeStyle = blueInk;
        ctx.lineWidth = Math.max(0.75, 0.16 * pxPerMm);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.strokeRect(bx + bw - 5.8 * pxPerMm, by + bh - 5.8 * pxPerMm, 5.8 * pxPerMm, 5.8 * pxPerMm);

        const cxMm = 25.0 + c * 40.0;
        const cyMm = 43.9 + r * 41.2;
        drawOfficialBull(cxMm, cyMm, false);

        ctx.fillStyle = '#111111';
        ctx.font = 'bold ' + Math.round(2.75 * pxPerMm) + 'px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(String(num), bx + 1.1 * pxPerMm, by + 3.4 * pxPerMm);

        if (withDemoShots) {
          ctx.fillStyle = '#181b22';
          ctx.beginPath();
          ctx.arc((cxMm + (c - 2) * 0.65) * pxPerMm, (cyMm + (r - 2) * 0.55) * pxPerMm, 2.25 * pxPerMm, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Bottom Official Red Sighters Box + Badger Airsport Crest
    ctx.strokeStyle = redInk;
    ctx.lineWidth = Math.max(1, 0.28 * pxPerMm);
    ctx.strokeRect(5.15 * pxPerMm, 232.0 * pxPerMm, 199.7 * pxPerMm, 58.5 * pxPerMm);
    ctx.fillStyle = redInk;
    ctx.font = 'bold ' + Math.round(2.7 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('OFFICIAL SIGHTERS (' + (is50m ? '50M' : '25M') + ')', 8.2 * pxPerMm, 236.5 * pxPerMm);

    [25.0, 63.0, 147.0, 185.0].forEach(function (sx) { drawOfficialBull(sx, 260.5, true); });
    if (crestReady && crestImg.naturalWidth > 0) {
      const logoH = 34.0 * pxPerMm;
      const logoW = logoH * (crestImg.naturalWidth / crestImg.naturalHeight);
      ctx.drawImage(crestImg, 105.0 * pxPerMm - logoW / 2, 260.0 * pxPerMm - logoH / 2, logoW, logoH);
    }

    // 200mm Exact Calibration Scale Bar at bottom-right
    ctx.fillStyle = '#111111';
    ctx.font = Math.round(2.2 * pxPerMm) + 'px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Print 100% Actual Size / No Scaling (A4 Portrait · ' + (is50m ? '38.10mm 50m Bulls' : '39.00mm 25m Bulls') + ')', 202.0 * pxPerMm, 288.2 * pxPerMm);
  }

  function renderOfficialClub25mA4(canvas, pxPerMm, withDemoShots) {
    renderOfficialClubA4(canvas, pxPerMm, false, withDemoShots);
  }

  function renderOfficialClub50mA4(canvas, pxPerMm, withDemoShots) {
    renderOfficialClubA4(canvas, pxPerMm, true, withDemoShots);
  }

  // Estimate paper-white RGB gains (78th percentile of bright pixels) so outdoor blue-sky shade & warm indoor bulbs
  // normalize to neutral (255, 255, 255) paper before any blue/red ink classification!
  function estimatePaperWhiteGains(rgba, nPixels, stepPixels) {
    const rs = [], gs = [], bs = [];
    const st = Math.max(1, stepPixels || 16);
    for (let i = 0; i < nPixels; i += st) {
      const p = i * 4;
      const r = rgba[p], g = rgba[p + 1], b = rgba[p + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 110) { rs.push(r); gs.push(g); bs.push(b); }
    }
    if (rs.length < 24) return { gR: 1.0, gG: 1.0, gB: 1.0 };
    rs.sort(function (a, b) { return a - b; });
    gs.sort(function (a, b) { return a - b; });
    bs.sort(function (a, b) { return a - b; });
    const idx = Math.floor(rs.length * 0.78);
    return {
      gR: 255.0 / Math.max(45, rs[idx]),
      gG: 255.0 / Math.max(45, gs[idx]),
      gB: 255.0 / Math.max(45, bs[idx])
    };
  }

  // Auto-orient Official Blue/Red Club Cards AND Black-on-White A4 Cards so Bull 1 is always Top-Left!
  function autoOrientOfficialCardCanvas(srcCanvas) {
    const w = srcCanvas.width, h = srcCanvas.height;
    if (w < 80 || h < 80) return srcCanvas;
    const step = Math.max(3, Math.floor(Math.min(w, h) / 180));
    const data = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const wb = estimatePaperWhiteGains(data, w * h, Math.max(16, step * step));

    let topRed = 0, botRed = 0, leftRed = 0, rightRed = 0, blueCnt = 0;
    let topYSum = 0, botYSum = 0, leftXSum = 0, rightXSum = 0;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const p = (y * w + x) * 4;
        const r = Math.min(255, data[p] * wb.gR);
        const b = Math.min(255, data[p + 2] * wb.gB);
        if (b - r > 55 && b > 105) blueCnt++;
        if (r - b > 60 && r > 140) {
          const u = x / w, v = y / h;
          if (v < 0.24 && u >= 0.18 && u <= 0.82) { topRed++; topYSum += v; }
          else if (v > 0.76 && u >= 0.18 && u <= 0.82) { botRed++; botYSum += (1.0 - v); }
          if (u < 0.24 && v >= 0.18 && v <= 0.82) { leftRed++; leftXSum += u; }
          else if (u > 0.76 && v >= 0.18 && v <= 0.82) { rightRed++; rightXSum += (1.0 - u); }
        }
      }
    }

    let rotQuarterTurnsCW = 0; // 0, 1 (+90 CW), 2 (180), 3 (+270 CW = 90 CCW)
    if (blueCnt >= 80) {
      if (topRed > 50 && botRed > 50 && (topRed + botRed) > (leftRed + rightRed) * 2.2) {
        const topDist = topYSum / topRed;
        const botDist = botYSum / botRed;
        rotQuarterTurnsCW = topDist >= botDist ? 3 : 1;
      } else if (leftRed > 50 && rightRed > 50 && (leftRed + rightRed) > (topRed + botRed) * 2.2) {
        const leftDist = leftXSum / leftRed;
        const rightDist = rightXSum / rightRed;
        if (rightDist > leftDist * 1.35) rotQuarterTurnsCW = 2;
      } else {
        const maxEdge = Math.max(topRed, botRed, leftRed, rightRed);
        const sumOthers = (topRed + botRed + leftRed + rightRed) - maxEdge;
        if (maxEdge > 45 && maxEdge > sumOthers * 2.2) {
          if (maxEdge === topRed) rotQuarterTurnsCW = 2;
          else if (maxEdge === leftRed) rotQuarterTurnsCW = 3;
          else if (maxEdge === rightRed) rotQuarterTurnsCW = 1;
        }
      }
    } else {
      // Black-on-White A4: uses Sighters strip + 100% crop-proof 25-cell printed digit corner signature!
      const det = detect25ScoringBulls(srcCanvas, 640);
      if (det && det.ok && !det.isBlueCard && typeof det.rotNeededCW === 'number') {
        rotQuarterTurnsCW = det.rotNeededCW;
      }
    }

    if (rotQuarterTurnsCW === 0) return srcCanvas;
    const out = document.createElement('canvas');
    if (rotQuarterTurnsCW === 2) {
      out.width = w; out.height = h;
      const octx = out.getContext('2d');
      octx.translate(w, h);
      octx.rotate(Math.PI);
      octx.drawImage(srcCanvas, 0, 0);
    } else {
      out.width = h; out.height = w;
      const octx = out.getContext('2d');
      if (rotQuarterTurnsCW === 1) {
        octx.translate(h, 0);
        octx.rotate(Math.PI / 2);
      } else {
        octx.translate(0, w);
        octx.rotate(-Math.PI / 2);
      }
      octx.drawImage(srcCanvas, 0, 0);
    }
    return out;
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
    return {
      canvas: outCv,
      R: R,
      G: G,
      B: B,
      L: L,
      width: dstW,
      height: dstH,
      pxPerMm: WARP_PX_PER_MM,
      colPitchMm: 42.0,
      rowPitchMm: 40.0,
      startXMm: 19.95,
      startYMm: 19.96
    };
  }

  // 72-Spoke Sub-Pixel Raycast Lock onto each bull's solid aiming donut:
  // Works on Black A4 donuts (11..15mm), Official 25m Blue donuts (11..15mm), and Official 50m Blue donuts (12.70..19.05mm)!
  function lockBullAimingDonut(EL, R, B, wW, wH, nomX, nomY, pxMm, searchMm, isOfficial50m) {
    const rInNom = isOfficial50m ? 12.70 : 11.0;
    const rOutNom = isOfficial50m ? 19.05 : 15.0;
    const rProbeDark = isOfficial50m ? 14.35 : 13.0;
    const rProbeInW = isOfficial50m ? 10.60 : 9.0;
    const rProbeOutW = isOfficial50m ? 20.55 : 16.2;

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
          const bx = Math.round(cx + angs[k][0] * rProbeDark * pxMm), by = Math.round(cy + angs[k][1] * rProbeDark * pxMm);
          const wx1 = Math.round(cx + angs[k][0] * rProbeInW * pxMm), wy1 = Math.round(cy + angs[k][1] * rProbeInW * pxMm);
          const wx2 = Math.round(cx + angs[k][0] * rProbeOutW * pxMm), wy2 = Math.round(cy + angs[k][1] * rProbeOutW * pxMm);
          if (bx >= 0 && bx < wW && by >= 0 && by < wH) dk += EL[by * wW + bx];
          if (wx1 >= 0 && wx1 < wW && wy1 >= 0 && wy1 < wH) lt += EL[wy1 * wW + wx1] * 0.5;
          if (wx2 >= 0 && wx2 < wW && wy2 >= 0 && wy2 < wH) lt += EL[wy2 * wW + wx2] * 0.5;
        }
        if (lt - dk > bestCon) { bestCon = lt - dk; bestCx = cx; bestCy = cy; }
      }
    }

    let finalPxX = pxMm, finalPxY = pxMm;
    const rScanIn0 = isOfficial50m ? 10.6 : 9.3;
    const rScanIn1 = isOfficial50m ? 14.5 : 13.0;
    const rScanOut0 = isOfficial50m ? 16.8 : 13.2;
    const rScanOut1 = isOfficial50m ? 20.8 : 16.6;
    const minBandMm = isOfficial50m ? 4.4 : 2.4;
    const maxBandMm = isOfficial50m ? 8.2 : 5.6;

    for (let iter = 0; iter < 4; iter++) {
      const pts = [];
      for (let a = 0; a < 96; a++) {
        const th = (a / 96) * Math.PI * 2;
        const ca = Math.cos(th), sa = Math.sin(th);
        const effSc = Math.hypot(ca * finalPxX, sa * finalPxY);
        const ixW = Math.round(bestCx + ca * rProbeInW * effSc), iyW = Math.round(bestCy + sa * rProbeInW * effSc);
        const ixK = Math.round(bestCx + ca * rProbeDark * effSc), iyK = Math.round(bestCy + sa * rProbeDark * effSc);
        const oxW = Math.round(bestCx + ca * rProbeOutW * effSc), oyW = Math.round(bestCy + sa * rProbeOutW * effSc);
        if (oxW < 1 || oxW >= wW - 1 || oyW < 1 || oyW >= wH - 1 || ixW < 1 || ixW >= wW - 1 || iyW < 1 || iyW >= wH - 1) continue;
        const lumW = (EL[iyW * wW + ixW] + EL[oyW * wW + oxW]) * 0.5;
        const lumK = EL[iyK * wW + ixK];
        if (lumW - lumK < 34) continue;
        const midThr = (lumW + lumK) * 0.5;

        let rIn = -1, prevV = EL[iyW * wW + ixW];
        for (let rPx = rScanIn0 * effSc; rPx <= rScanIn1 * effSc; rPx += 0.4) {
          const v = EL[Math.round(bestCy + sa * rPx) * wW + Math.round(bestCx + ca * rPx)];
          if (v <= midThr && prevV > midThr) {
            rIn = (rPx - 0.4) + 0.4 * ((prevV - midThr) / Math.max(1e-3, prevV - v));
            break;
          }
          prevV = v;
        }
        let rOut = -1;
        const idxOutStart = Math.round(bestCy + sa * rScanOut0 * effSc) * wW + Math.round(bestCx + ca * rScanOut0 * effSc);
        prevV = (idxOutStart >= 0 && idxOutStart < wW * wH) ? EL[idxOutStart] : lumK;
        for (let rPx = rScanOut0 * effSc; rPx <= rScanOut1 * effSc; rPx += 0.4) {
          const v = EL[Math.round(bestCy + sa * rPx) * wW + Math.round(bestCx + ca * rPx)];
          if (v >= midThr && prevV < midThr) {
            rOut = (rPx - 0.4) + 0.4 * ((midThr - prevV) / Math.max(1e-3, v - prevV));
            break;
          }
          prevV = v;
        }
        if (rIn > 0 && rOut > 0 && (rOut - rIn) > minBandMm * effSc && (rOut - rIn) < maxBandMm * effSc) {
          pts.push({ ca: ca, sa: sa, rMid: (rIn + rOut) * 0.5, scEst: (rIn / rInNom + rOut / rOutNom) * 0.5 });
        }
      }
      if (pts.length >= 24) {
        const dxs = [], dys = [];
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            if (pts[i].ca * pts[j].ca + pts[i].sa * pts[j].sa < -0.988) {
              const shift = (pts[i].rMid - pts[j].rMid) * 0.5;
              dxs.push(shift * pts[i].ca);
              dys.push(shift * pts[i].sa);
            }
          }
        }
        if (dxs.length >= 8) {
          dxs.sort(function (a, b) { return a - b; });
          dys.sort(function (a, b) { return a - b; });
          bestCx += dxs[dxs.length >> 1];
          bestCy += dys[dys.length >> 1];
        }
        const scXs = [], scYs = [];
        for (let i = 0; i < pts.length; i++) {
          if (Math.abs(pts[i].ca) > 0.78) scXs.push(pts[i].scEst);
          if (Math.abs(pts[i].sa) > 0.78) scYs.push(pts[i].scEst);
        }
        if (scXs.length >= 6) { scXs.sort(function (a, b) { return a - b; }); finalPxX = scXs[scXs.length >> 1]; }
        if (scYs.length >= 6) { scYs.sort(function (a, b) { return a - b; }); finalPxY = scYs[scYs.length >> 1]; }
      }
    }

    let blueSum = 0, blueCnt = 0;
    if (R && B) {
      for (let a = 0; a < 24; a++) {
        const th = (a / 24) * Math.PI * 2;
        const bx = Math.round(bestCx + Math.cos(th) * rProbeDark * finalPxX);
        const by = Math.round(bestCy + Math.sin(th) * rProbeDark * finalPxY);
        if (bx >= 0 && bx < wW && by >= 0 && by < wH) {
          blueSum += (B[by * wW + bx] - R[by * wW + bx]);
          blueCnt++;
        }
      }
    }
    return {
      cx: bestCx,
      cy: bestCy,
      pxX: finalPxX,
      pxY: finalPxY,
      isBlueBull: blueCnt > 0 && (blueSum / blueCnt) > 26
    };
  }

  function countVisible10RingSpokes(R, B, L, wW, wH, cxPx, cyPx, pxX, pxY, isBlueBull, wLum, wBlueDiff) {
    let vis = 0;
    const py = pxY || pxX;
    for (let a = 0; a < 72; a++) {
      const th = (a * Math.PI) / 36.0;
      const ca = Math.cos(th), sa = Math.sin(th);
      let seen = false;
      for (let rMm = 0.70; rMm <= 1.35; rMm += 0.08) {
        const ix = Math.round(cxPx + ca * rMm * pxX);
        const iy = Math.round(cyPx + sa * rMm * py);
        if (ix < 0 || ix >= wW || iy < 0 || iy >= wH) continue;
        const ii = iy * wW + ix;
        const pl = L[ii];
        if (isBlueBull) {
          if ((B[ii] - R[ii]) > 22 && pl > 70) {
            seen = true;
            break;
          }
        } else if (pl > 52 && pl < (wLum || 225) - 38 && Math.abs(R[ii] - B[ii]) < 22) {
          seen = true;
          break;
        }
      }
      if (seen) vis++;
    }
    return vis;
  }

  function evaluateBenchrestPlug(cxPx, cyPx, pxX, pxY, hitX, hitY, hasShot, is50m, plugRadiusMm, visible10Spokes, centerWhiteFrac) {
    if (!hasShot) return { score: 0, isX: false };
    const pRad = plugRadiusMm || 2.75;
    const lineOuterMm = 0.14;
    const distMm = Math.hypot((hitX - cxPx) / pxX, (hitY - cyPx) / (pxY || pxX));
    const innerEdgeMm = distMm - pRad;
    if (!is50m) {
      let isPlugOutX = false;
      if (typeof visible10Spokes === 'number') {
        isPlugOutX = innerEdgeMm <= -0.60 || (innerEdgeMm <= -0.15 && visible10Spokes <= 30);
      } else if (typeof centerWhiteFrac === 'number') {
        isPlugOutX = innerEdgeMm <= -0.92 || (innerEdgeMm <= -0.35 && centerWhiteFrac <= 0.36);
      } else {
        isPlugOutX = innerEdgeMm <= -0.92;
      }
      if (isPlugOutX) return { score: 10, isX: true };
      if (innerEdgeMm <= 1.0 + lineOuterMm) return { score: 10, isX: false };
      if (innerEdgeMm <= 4.0 + lineOuterMm) return { score: 9, isX: false };
      if (innerEdgeMm <= 7.0 + lineOuterMm) return { score: 8, isX: false };
      if (innerEdgeMm <= 11.0 + lineOuterMm) return { score: 7, isX: false };
      if (innerEdgeMm <= 15.0 + lineOuterMm) return { score: 6, isX: false };
      if (innerEdgeMm <= 19.5 + lineOuterMm) return { score: 5, isX: false };
      return { score: 4, isX: false };
    }
    if (innerEdgeMm <= 0.198 + lineOuterMm) return { score: 10, isX: true };
    if (innerEdgeMm <= 3.175 + lineOuterMm) return { score: 10, isX: false };
    if (innerEdgeMm <= 6.35 + lineOuterMm) return { score: 9, isX: false };
    if (innerEdgeMm <= 9.525 + lineOuterMm) return { score: 8, isX: false };
    if (innerEdgeMm <= 12.70 + lineOuterMm) return { score: 7, isX: false };
    if (innerEdgeMm <= 15.875 + lineOuterMm) return { score: 6, isX: false };
    if (innerEdgeMm <= 19.05 + lineOuterMm) return { score: 5, isX: false };
    return { score: 4, isX: false };
  }

  function scoreBenchrestExtracted(extracted, is50m, plugRadiusMm, cardOpts) {
    const R = extracted.R, G = extracted.G, B = extracted.B, L = extracted.L;
    const wW = extracted.width, wH = extracted.height;
    const pxMm = extracted.pxPerMm || WARP_PX_PER_MM;
    const colPitch = extracted.colPitchMm || 42.0;
    const rowPitch = extracted.rowPitchMm || 40.0;
    const startX = extracted.startXMm || 19.95;
    const startY = extracted.startYMm || 19.96;
    const pRad = plugRadiusMm || 2.75;
    const bulls = [];

    const EL = new Float32Array(wW * wH);
    for (let i = 0; i < wW * wH; i++) {
      EL[i] = Math.max(0, L[i] - Math.max(0, B[i] - R[i]) * 1.15);
    }

    let isOfficial50m = Boolean(cardOpts && cardOpts.official50mCard);
    if (!isOfficial50m && is50m) {
      let outerDark = 0, innerWhite = 0, cntP = 0;
      const tCx = startX * pxMm, tCy = startY * pxMm;
      for (let a = 0; a < 24; a++) {
        const ca = Math.cos((a * Math.PI) / 12), sa = Math.sin((a * Math.PI) / 12);
        const x1 = Math.round(tCx + ca * 17.4 * pxMm), y1 = Math.round(tCy + sa * 17.4 * pxMm);
        const x2 = Math.round(tCx + ca * 10.6 * pxMm), y2 = Math.round(tCy + sa * 10.6 * pxMm);
        if (x1 >= 0 && x1 < wW && y1 >= 0 && y1 < wH && x2 >= 0 && x2 < wW && y2 >= 0 && y2 < wH) {
          outerDark += EL[y1 * wW + x1]; innerWhite += EL[y2 * wW + x2]; cntP++;
        }
      }
      if (cntP >= 12 && (innerWhite - outerDark) / cntP > 48) isOfficial50m = true;
    }

    const searchCornerMm = colPitch > 48 ? 19.5 : 16.5;
    const cTL = lockBullAimingDonut(EL, R, B, wW, wH, startX * pxMm, startY * pxMm, pxMm, searchCornerMm, isOfficial50m);
    const cTR = lockBullAimingDonut(EL, R, B, wW, wH, (startX + 4 * colPitch) * pxMm, startY * pxMm, pxMm, searchCornerMm, isOfficial50m);
    const cBR = lockBullAimingDonut(EL, R, B, wW, wH, (startX + 4 * colPitch) * pxMm, (startY + 4 * rowPitch) * pxMm, pxMm, searchCornerMm, isOfficial50m);
    const cBL = lockBullAimingDonut(EL, R, B, wW, wH, startX * pxMm, (startY + 4 * rowPitch) * pxMm, pxMm, searchCornerMm, isOfficial50m);
    const expSpanX = 4 * colPitch * pxMm, expSpanY = 4 * rowPitch * pxMm;
    const topSpan = Math.hypot(cTR.cx - cTL.cx, cTR.cy - cTL.cy);
    const botSpan = Math.hypot(cBR.cx - cBL.cx, cBR.cy - cBL.cy);
    const leftSpan = Math.hypot(cBL.cx - cTL.cx, cBL.cy - cTL.cy);
    const rightSpan = Math.hypot(cBR.cx - cTR.cx, cBR.cy - cTR.cy);
    const useCornerSnap =
      topSpan > expSpanX * 0.80 && topSpan < expSpanX * 1.20 &&
      botSpan > expSpanX * 0.80 && botSpan < expSpanX * 1.20 &&
      leftSpan > expSpanY * 0.80 && leftSpan < expSpanY * 1.20 &&
      rightSpan > expSpanY * 0.80 && rightSpan < expSpanY * 1.20;

    const bullCalibs = [];
    const whiteSampleR = isOfficial50m ? [10.2, 11.2, 20.2] : [8.3, 9.5, 16.6, 17.8];
    const sp72 = [];
    for (let a = 0; a < 72; a++) {
      const th = (a * Math.PI) / 36.0;
      sp72.push([Math.cos(th), Math.sin(th)]);
    }

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const bullNum = row * 5 + col + 1;
        let nomX = (startX + col * colPitch) * pxMm;
        let nomY = (startY + row * rowPitch) * pxMm;
        if (useCornerSnap) {
          const u = col / 4.0, v = row / 4.0;
          const tx = cTL.cx + (cTR.cx - cTL.cx) * u, ty = cTL.cy + (cTR.cy - cTL.cy) * u;
          const bx = cBL.cx + (cBR.cx - cBL.cx) * u, by = cBL.cy + (cBR.cy - cBL.cy) * u;
          nomX = tx + (bx - tx) * v;
          nomY = ty + (by - ty) * v;
        }
        const lock = lockBullAimingDonut(EL, R, B, wW, wH, nomX, nomY, pxMm, useCornerSnap ? 6.5 : 9.0, isOfficial50m);
        const bCx = lock.cx, bCy = lock.cy, pxX = lock.pxX, pxY = lock.pxY;
        const wRs = [], wGs = [], wBs = [];
        for (let a = 0; a < 36; a++) {
          const ca = sp72[a * 2][0], sa = sp72[a * 2][1];
          for (let wr = 0; wr < whiteSampleR.length; wr++) {
            const rr = whiteSampleR[wr];
            const xx = Math.round(bCx + ca * rr * pxX), yy = Math.round(bCy + sa * rr * pxY);
            if (xx >= 0 && xx < wW && yy >= 0 && yy < wH) {
              const ii = yy * wW + xx;
              wRs.push(R[ii]); wGs.push(G[ii]); wBs.push(B[ii]);
            }
          }
        }
        wRs.sort(function (a, b) { return a - b; });
        wGs.sort(function (a, b) { return a - b; });
        wBs.sort(function (a, b) { return a - b; });
        const wR = Math.max(40, wRs[Math.floor(wRs.length * 0.72)] || 225);
        const wG = Math.max(40, wGs[Math.floor(wGs.length * 0.72)] || 225);
        const wB = Math.max(40, wBs[Math.floor(wBs.length * 0.72)] || 225);
        const wLum = 0.299 * wR + 0.587 * wG + 0.114 * wB;
        bullCalibs.push({ bullNum: bullNum, lock: lock, wR: wR, wG: wG, wB: wB, wLum: wLum });
      }
    }

    function searchImpactDisk(mapArr, dim, roiR, pxX, pxY, kRad, actThr, minFrac, excludeList, minSepMm) {
      const tapsC = [], tapsF = [];
      for (let ky = -kRad; ky <= kRad; ky += 3) {
        for (let kx = -kRad; kx <= kRad; kx += 3) {
          if (kx * kx + ky * ky <= kRad * kRad) tapsC.push(ky * dim + kx);
        }
      }
      for (let ky = -kRad; ky <= kRad; ky += 2) {
        for (let kx = -kRad; kx <= kRad; kx += 2) {
          if (kx * kx + ky * ky <= kRad * kRad) tapsF.push(ky * dim + kx);
        }
      }
      const hasExcl = Array.isArray(excludeList) && excludeList.length > 0;
      const sepMm = minSepMm || 3.65;
      function isExcluded(cx2, cy2) {
        if (!hasExcl) return false;
        for (let e = 0; e < excludeList.length; e++) {
          if (Math.hypot((cx2 - excludeList[e].ox) / pxX, (cy2 - excludeList[e].oy) / pxY) < sepMm) return true;
        }
        return false;
      }
      const nC = tapsC.length || 1, nF = tapsF.length || 1;
      let c1 = { sc: 0, ox: 0, oy: 0 }, c2 = { sc: 0, ox: 0, oy: 0 };
      for (let cy2 = -roiR + kRad; cy2 <= roiR - kRad; cy2 += 3) {
        const rBase = (cy2 + roiR) * dim + roiR;
        for (let cx2 = -roiR + kRad; cx2 <= roiR - kRad; cx2 += 3) {
          if (Math.hypot(cx2 / pxX, cy2 / pxY) > 18.4) continue;
          if (hasExcl && isExcluded(cx2, cy2)) continue;
          const bIdx = rBase + cx2;
          let sum = 0, act = 0;
          for (let t = 0; t < nC; t++) {
            const v = mapArr[bIdx + tapsC[t]];
            sum += v; if (v > actThr) act++;
          }
          const frac = act / nC;
          if (frac < minFrac * 0.72) continue;
          const scv = (sum / nC) * Math.sqrt(frac);
          if (scv > c1.sc) {
            if (Math.hypot(cx2 - c1.ox, cy2 - c1.oy) > kRad) c2 = c1;
            c1 = { sc: scv, ox: cx2, oy: cy2 };
          } else if (scv > c2.sc && Math.hypot(cx2 - c1.ox, cy2 - c1.oy) > kRad) {
            c2 = { sc: scv, ox: cx2, oy: cy2 };
          }
        }
      }
      let bSc = 0, bx = 0, by = 0;
      const seeds = c2.sc > 0 ? [c1, c2] : (c1.sc > 0 ? [c1] : []);
      for (let s = 0; s < seeds.length; s++) {
        const sx0 = seeds[s].ox, sy0 = seeds[s].oy;
        for (let cy2 = Math.max(-roiR + kRad, sy0 - 3); cy2 <= Math.min(roiR - kRad, sy0 + 3); cy2++) {
          const rBase = (cy2 + roiR) * dim + roiR;
          for (let cx2 = Math.max(-roiR + kRad, sx0 - 3); cx2 <= Math.min(roiR - kRad, sx0 + 3); cx2++) {
            if (Math.hypot(cx2 / pxX, cy2 / pxY) > 18.4) continue;
            if (hasExcl && isExcluded(cx2, cy2)) continue;
            const bIdx = rBase + cx2;
            let sum = 0, act = 0;
            for (let t = 0; t < nF; t++) {
              const v = mapArr[bIdx + tapsF[t]];
              sum += v; if (v > actThr) act++;
            }
            const frac = act / nF;
            if (frac < minFrac) continue;
            const scv = (sum / nF) * Math.sqrt(frac);
            if (scv > bSc) { bSc = scv; bx = cx2; by = cy2; }
          }
        }
      }
      return { sc: bSc, ox: bx, oy: by };
    }

    function refineBwImpactOffset(seedOx, seedOy, anom, nLArr, dim, roiR, pxX, pxY, avgPxMm, useSat, minDarkCorePx) {
      let hOx = seedOx, hOy = seedOy;
      const refR = Math.ceil(2.25 * avgPxMm);
      let darkW = 0, darkX = 0, darkY = 0, darkCnt = 0;
      if (!useSat) {
        for (let ky = -refR; ky <= refR; ky++) {
          for (let kx = -refR; kx <= refR; kx++) {
            if (kx * kx + ky * ky > refR * refR) continue;
            const ox2 = Math.round(hOx) + kx, oy2 = Math.round(hOy) + ky;
            if (ox2 < -roiR || ox2 > roiR || oy2 < -roiR || oy2 > roiR) continue;
            const rMm2 = Math.hypot(ox2 / pxX, oy2 / pxY);
            if (rMm2 >= 10.3 && rMm2 <= 15.7) continue;
            const nl2 = nLArr[(oy2 + roiR) * dim + (ox2 + roiR)];
            if (nl2 < 105) {
              const wt = (125.0 - nl2) * (125.0 - nl2);
              darkW += wt; darkX += ox2 * wt; darkY += oy2 * wt; darkCnt++;
            }
          }
        }
      }
      if (darkCnt >= minDarkCorePx && darkW > 0) {
        hOx = darkX / darkW;
        hOy = darkY / darkW;
      } else {
        let peakVal = 0;
        for (let ky = -refR; ky <= refR; ky++) {
          for (let kx = -refR; kx <= refR; kx++) {
            if (kx * kx + ky * ky > refR * refR) continue;
            const ay = Math.round(hOy) + ky + roiR, ax = Math.round(hOx) + kx + roiR;
            if (ax >= 0 && ax < dim && ay >= 0 && ay < dim && anom[ay * dim + ax] > peakVal) {
              peakVal = anom[ay * dim + ax];
            }
          }
        }
        let wSum = 0, wxS = 0, wyS = 0;
        const coreCut = useSat ? Math.max(16.0, peakVal * 0.35) : 7.0;
        for (let ky = -refR; ky <= refR; ky++) {
          for (let kx = -refR; kx <= refR; kx++) {
            if (kx * kx + ky * ky > refR * refR) continue;
            const ay = Math.round(hOy) + ky + roiR, ax = Math.round(hOx) + kx + roiR;
            if (ax >= 0 && ax < dim && ay >= 0 && ay < dim && anom[ay * dim + ax] >= coreCut) {
              const wt = anom[ay * dim + ax] * anom[ay * dim + ax];
              wSum += wt; wxS += (Math.round(hOx) + kx) * wt; wyS += (Math.round(hOy) + ky) * wt;
            }
          }
        }
        if (wSum > 0) { hOx = wxS / wSum; hOy = wyS / wSum; }
      }
      return { ox: hOx, oy: hOy, darkCnt: darkCnt };
    }

    const rawBullItems = [];

    for (let bi = 0; bi < bullCalibs.length; bi++) {
      const cal = bullCalibs[bi];
      const bullNum = cal.bullNum, lock = cal.lock;
      const bCx = lock.cx, bCy = lock.cy, pxX = lock.pxX, pxY = lock.pxY;
      const avgPxMm = (pxX + pxY) * 0.5;
      const wR = cal.wR, wG = cal.wG, wB = cal.wB, wLum = cal.wLum;
      const gainR = 255.0 / wR, gainG = 255.0 / wG, gainB = 255.0 / wB;
      const wBlueDiff = wB - wR;

      let hasShot = false, hitX = bCx, hitY = bCy;
      let centerWhiteFrac = undefined;
      let primarySc = 0, primaryCoreCnt = 0, minCoreFloor = 4;
      let nearBlobArea = 0, nearElongation = 1.0, lobeSecond = null;
      const extraRawCands = [];

      if (lock.isBlueBull) {
        const roiR = Math.ceil(19.6 * Math.max(pxX, pxY));
        const darkVoidThr = Math.min(70, wLum * 0.34);
        const voidPts = [];
        for (let oy = -roiR; oy <= roiR; oy++) {
          const gy = Math.round(bCy) + oy;
          if (gy < 0 || gy >= wH) continue;
          for (let ox = -roiR; ox <= roiR; ox++) {
            const gx = Math.round(bCx) + ox;
            if (gx < 0 || gx >= wW) continue;
            if (Math.hypot(ox / pxX, oy / pxY) > 19.5) continue;
            const ii = gy * wW + gx;
            const pl = L[ii];
            if (pl < darkVoidThr && (B[ii] - R[ii]) < 30) {
              voidPts.push({ gx: gx, gy: gy, pl: pl });
            }
          }
        }

        const minVoidPx = Math.max(4, Math.round(0.75 * avgPxMm * avgPxMm));
        minCoreFloor = minVoidPx;
        if (voidPts.length >= minVoidPx) {
          const clR2 = Math.pow(2.8 * avgPxMm, 2);
          let bestAnchor = voidPts[0], bestWeight = -1;
          const stepAnchor = Math.max(1, Math.floor(voidPts.length / 90));
          for (let i = 0; i < voidPts.length; i += stepAnchor) {
            const p0 = voidPts[i];
            let wAcc = 0;
            for (let j = 0; j < voidPts.length; j++) {
              const dx = voidPts[j].gx - p0.gx, dy = voidPts[j].gy - p0.gy;
              if (dx * dx + dy * dy <= clR2) {
                const d = Math.max(1, darkVoidThr + 18 - voidPts[j].pl);
                wAcc += d * d;
              }
            }
            if (wAcc > bestWeight) { bestWeight = wAcc; bestAnchor = p0; }
          }
          let sumW = 0, sumX = 0, sumY = 0, coreCnt = 0;
          const refR2 = Math.pow(3.1 * avgPxMm, 2);
          for (let j = 0; j < voidPts.length; j++) {
            const dx = voidPts[j].gx - bestAnchor.gx, dy = voidPts[j].gy - bestAnchor.gy;
            if (dx * dx + dy * dy <= refR2) {
              const wt = Math.pow(Math.max(1, darkVoidThr + 20 - voidPts[j].pl), 2);
              sumW += wt; sumX += voidPts[j].gx * wt; sumY += voidPts[j].gy * wt; coreCnt++;
            }
          }
          if (coreCnt >= minVoidPx && sumW > 0) {
            hasShot = true;
            hitX = sumX / sumW;
            hitY = sumY / sumW;
            primaryCoreCnt = coreCnt;
            primarySc = 28.0 + (coreCnt / Math.max(1, minVoidPx)) * 8.0;

            // Measure keyhole elongation within 5.3mm & extract any separated 2nd/3rd void clusters (> 3.65mm away)
            let sxx = 0, syy = 0, sxy = 0, wNear = 0;
            const nearPts = [];
            let remPts = [];
            for (let j = 0; j < voidPts.length; j++) {
              const vp = voidPts[j];
              const dMm = Math.hypot((vp.gx - hitX) / pxX, (vp.gy - hitY) / pxY);
              if (dMm <= 5.3) {
                const wt = Math.pow(Math.max(1, darkVoidThr + 20 - vp.pl), 2);
                const dx = vp.gx - hitX, dy = vp.gy - hitY;
                sxx += dx * dx * wt; syy += dy * dy * wt; sxy += dx * dy * wt; wNear += wt;
                nearPts.push(vp);
              }
              if (dMm > 3.65) remPts.push(vp);
            }
            nearBlobArea = nearPts.length;
            if (wNear > 0 && nearPts.length >= minVoidPx) {
              sxx /= wNear; syy /= wNear; sxy /= wNear;
              const tr = sxx + syy;
              const disc = Math.sqrt(Math.max(0, (sxx - syy) * (sxx - syy) * 0.25 + sxy * sxy));
              nearElongation = Math.sqrt(Math.max(0.25, tr * 0.5 + disc) / Math.max(0.25, tr * 0.5 - disc));
              if (nearElongation >= 1.46) {
                let bestLobe = null, bestLobeW = 0;
                const lobeR2 = Math.pow(1.35 * avgPxMm, 2);
                const stepL = Math.max(1, Math.floor(nearPts.length / 60));
                for (let li = 0; li < nearPts.length; li += stepL) {
                  const lp = nearPts[li];
                  const dMm = Math.hypot((lp.gx - hitX) / pxX, (lp.gy - hitY) / pxY);
                  if (dMm < 2.35 || dMm > 3.65) continue;
                  let lw = 0;
                  for (let lj = 0; lj < nearPts.length; lj++) {
                    const dx2 = nearPts[lj].gx - lp.gx, dy2 = nearPts[lj].gy - lp.gy;
                    if (dx2 * dx2 + dy2 * dy2 <= lobeR2) lw += Math.max(1, darkVoidThr + 18 - nearPts[lj].pl);
                  }
                  if (lw > bestLobeW) { bestLobeW = lw; bestLobe = lp; }
                }
                if (bestLobe && bestLobeW > minVoidPx * 12) {
                  lobeSecond = { hitX: bestLobe.gx, hitY: bestLobe.gy };
                }
              }
            }

            const minCandVoid = Math.max(4, Math.round(minVoidPx * 0.55));
            for (let exStep = 0; exStep < 3 && remPts.length >= minCandVoid; exStep++) {
              let anc2 = remPts[0], wBest2 = -1;
              const st2 = Math.max(1, Math.floor(remPts.length / 70));
              for (let i2 = 0; i2 < remPts.length; i2 += st2) {
                const p0 = remPts[i2];
                let wA2 = 0;
                for (let j2 = 0; j2 < remPts.length; j2++) {
                  const dx = remPts[j2].gx - p0.gx, dy = remPts[j2].gy - p0.gy;
                  if (dx * dx + dy * dy <= clR2) {
                    const d = Math.max(1, darkVoidThr + 18 - remPts[j2].pl);
                    wA2 += d * d;
                  }
                }
                if (wA2 > wBest2) { wBest2 = wA2; anc2 = p0; }
              }
              let sw2 = 0, sx2 = 0, sy2 = 0, cnt2 = 0, minPl2 = 255;
              for (let j2 = 0; j2 < remPts.length; j2++) {
                const dx = remPts[j2].gx - anc2.gx, dy = remPts[j2].gy - anc2.gy;
                if (dx * dx + dy * dy <= refR2) {
                  const wt = Math.pow(Math.max(1, darkVoidThr + 20 - remPts[j2].pl), 2);
                  sw2 += wt; sx2 += remPts[j2].gx * wt; sy2 += remPts[j2].gy * wt; cnt2++;
                  if (remPts[j2].pl < minPl2) minPl2 = remPts[j2].pl;
                }
              }
              if (cnt2 < minCandVoid || sw2 <= 0) break;
              const gx2 = sx2 / sw2, gy2 = sy2 / sw2;
              extraRawCands.push({
                hitX: gx2,
                hitY: gy2,
                coreCnt: cnt2,
                minPl: minPl2,
                sc: 20.0 + (cnt2 / Math.max(1, minVoidPx)) * 8.0,
                inBlackBand: false
              });
              const nextRem = [];
              for (let j2 = 0; j2 < remPts.length; j2++) {
                if (Math.hypot((remPts[j2].gx - gx2) / pxX, (remPts[j2].gy - gy2) / pxY) > 3.65) {
                  nextRem.push(remPts[j2]);
                }
              }
              remPts = nextRem;
            }
          }
        }

        // Fallback for folded-shut white-on-white paper flaps on Blue/Red cards (e.g. Official 50m T21!)
        if (!hasShot) {
          const dimB = roiR * 2 + 1;
          const nLB = new Float32Array(dimB * dimB);
          for (let oy = -roiR; oy <= roiR; oy++) {
            const gy = Math.round(bCy) + oy;
            for (let ox = -roiR; ox <= roiR; ox++) {
              const gx = Math.round(bCx) + ox;
              const mIdx = (oy + roiR) * dimB + (ox + roiR);
              if (gx < 0 || gx >= wW || gy < 0 || gy >= wH) { nLB[mIdx] = 255; continue; }
              const ii = gy * wW + gx;
              const nr = Math.min(280, R[ii] * gainR), ng = Math.min(280, G[ii] * gainG), nb = Math.min(280, B[ii] * gainB);
              nLB[mIdx] = (nb - nr) > 22 ? 252 : (0.299 * nr + 0.587 * ng + 0.114 * nb);
            }
          }
          const flapB = new Float32Array(dimB * dimB);
          const innerMaxR = isOfficial50m ? 12.1 : 10.4;
          const stepTB = Math.max(1.5, 0.18 * avgPxMm);
          const aspXYB = pxX / Math.max(1e-3, pxY), aspYXB = pxY / Math.max(1e-3, pxX);
          for (let oy = -roiR + 2; oy <= roiR - 2; oy++) {
            for (let ox = -roiR + 2; ox <= roiR - 2; ox++) {
              const rMm = Math.hypot(ox / pxX, oy / pxY);
              if (rMm > innerMaxR) continue;
              const mIdx = (oy + roiR) * dimB + (ox + roiR);
              const nl = nLB[mIdx];
              const dk = Math.max(0, 236 - nl);
              let tg = 0;
              if (rMm >= 0.8) {
                const tx = -oy * aspXYB, ty = ox * aspYXB, tL = Math.hypot(tx, ty) || 1.0;
                const dxT = Math.round((tx / tL) * stepTB), dyT = Math.round((ty / tL) * stepTB);
                const dT = Math.abs(nLB[(oy + dyT + roiR) * dimB + (ox + dxT + roiR)] - nLB[(oy - dyT + roiR) * dimB + (ox - dxT + roiR)]);
                tg = Math.max(0, dT - 14) * 0.9;
              }
              flapB[mIdx] = dk * 1.4 + tg;
            }
          }
          const kRB = Math.max(3, Math.round(2.0 * avgPxMm));
          const fbDisk = searchImpactDisk(flapB, dimB, roiR, pxX, pxY, kRB, 7.0, 0.08);
          primarySc = fbDisk.sc;
          if (fbDisk.sc > 5.0) {
            hasShot = true; hitX = Math.round(bCx) + fbDisk.ox; hitY = Math.round(bCy) + fbDisk.oy;
          }
        }
      } else {
        // Clean-Sheet v9 Polar Azimuthal Self-Template + Multiplicative Von Kries WB Scorer:
        const roiR = Math.ceil(19.2 * Math.max(pxX, pxY));
        const dim = roiR * 2 + 1;
        const nLArr = new Float32Array(dim * dim);
        const satMap = new Float32Array(dim * dim);

        let ctrTot = 0, ctrCleanWhite = 0, maxSat = 0;
        for (let oy = -roiR; oy <= roiR; oy++) {
          const gy = Math.round(bCy) + oy;
          for (let ox = -roiR; ox <= roiR; ox++) {
            const gx = Math.round(bCx) + ox;
            const mIdx = (oy + roiR) * dim + (ox + roiR);
            if (gx < 0 || gx >= wW || gy < 0 || gy >= wH) { nLArr[mIdx] = 255; continue; }
            const ii = gy * wW + gx;
            const nr = Math.min(280, R[ii] * gainR);
            const ng = Math.min(280, G[ii] * gainG);
            const nb = Math.min(280, B[ii] * gainB);
            const nl = 0.299 * nr + 0.587 * ng + 0.114 * nb;
            nLArr[mIdx] = nl;

            const rMm = Math.hypot(ox / pxX, oy / pxY);
            if (rMm > 18.9) continue;
            if (rMm <= 0.72) {
              ctrTot++;
              if (nl > 212 && Math.abs(nr - nb) < 28) ctrCleanWhite++;
            }
            if ((nb - nr) > 25 && (nb - ng) > 12) continue;
            const maxC = Math.max(nr, ng, nb);
            const minC = Math.min(nr, ng, nb);
            const chr = maxC - minC;
            const sat = chr / Math.max(95.0, maxC);
            if (maxC > 75 && chr > 36 && sat > 0.30) {
              const cVal = (sat - 0.26) * 180.0 + (chr - 32.0) * 0.8;
              satMap[mIdx] = cVal;
              if (cVal > maxSat) maxSat = cVal;
            }
          }
        }
        centerWhiteFrac = ctrTot > 0 ? (ctrCleanWhite / ctrTot) : 1.0;

        const radBins = 128;
        const radMed = new Float32Array(radBins);
        const valsBuf = new Float32Array(72);
        for (let rb = 0; rb < radBins; rb++) {
          const rMm = rb * 0.15;
          let cnt = 0;
          for (let a = 0; a < 72; a++) {
            const ox = Math.round(sp72[a][0] * rMm * pxX), oy = Math.round(sp72[a][1] * rMm * pxY);
            if (ox >= -roiR && ox <= roiR && oy >= -roiR && oy <= roiR) {
              valsBuf[cnt++] = nLArr[(oy + roiR) * dim + (ox + roiR)];
            }
          }
          if (cnt > 0) {
            const sub = Array.prototype.slice.call(valsBuf, 0, cnt).sort(function (x, y) { return x - y; });
            radMed[rb] = sub[cnt >> 1];
          } else {
            radMed[rb] = 255;
          }
        }
        let g9Lum = 0;
        for (let rb = 17; rb <= 21; rb++) g9Lum += radMed[rb];
        g9Lum /= 5.0;
        for (let rb = 0; rb <= 4; rb++) radMed[rb] = 252;
        for (let rb = 9; rb <= 15; rb++) radMed[rb] = g9Lum;

        const expMin = new Float32Array(radBins);
        const expMax = new Float32Array(radBins);
        for (let rb = 0; rb < radBins; rb++) {
          let mn = 280, mx = 0;
          const j0 = Math.max(0, rb - 3), j1 = Math.min(radBins - 1, rb + 3);
          for (let j = j0; j <= j1; j++) {
            if (radMed[j] < mn) mn = radMed[j];
            if (radMed[j] > mx) mx = radMed[j];
          }
          expMin[rb] = mn; expMax[rb] = mx;
        }

        const impactMap = new Float32Array(dim * dim);
        const stepTanPx = Math.max(1.5, 0.18 * avgPxMm);
        const aspXY = pxX / Math.max(1e-3, pxY), aspYX = pxY / Math.max(1e-3, pxX);

        for (let oy = -roiR + 2; oy <= roiR - 2; oy++) {
          for (let ox = -roiR + 2; ox <= roiR - 2; ox++) {
            const rMm = Math.hypot(ox / pxX, oy / pxY);
            if (rMm > 18.85) continue;
            const mIdx = (oy + roiR) * dim + (ox + roiR);
            const nl = nLArr[mIdx];
            const rb = Math.min(radBins - 1, Math.round(rMm / 0.15));
            const eMin = expMin[rb], eMax = expMax[rb];

            let darkDiff = Math.max(0, (eMin - 14.0) - nl);
            if (rMm < 10.3 && nl < 105 && eMax > 195) {
              darkDiff = Math.max(darkDiff, (195.0 - nl) * 0.85);
            }
            const brightFlap = (eMax < 245 && rMm <= 14.6) ? Math.max(0, nl - (eMax + 9.5)) * 1.45 : 0;

            if (rMm >= 10.25 && rMm <= 15.75) {
              const deepBandVoid = (rMm >= 11.45 && rMm <= 14.55 && eMin > 26)
                ? Math.max(0, (eMin - 18.0) - nl) * 1.45
                : 0;
              impactMap[mIdx] = (rMm >= 11.4 && rMm <= 14.6) ? Math.max(brightFlap, deepBandVoid) : 0;
            } else {
              let tanGrad = 0;
              if (rMm >= 1.25 && (eMax - eMin) < 48) {
                const tx = -oy * aspXY, ty = ox * aspYX, tLen = Math.hypot(tx, ty) || 1.0;
                const dxT = Math.round((tx / tLen) * stepTanPx), dyT = Math.round((ty / tLen) * stepTanPx);
                const oxA = ox + dxT, oyA = oy + dyT, oxB = ox - dxT, oyB = oy - dyT;
                if (oxA >= -roiR && oxA <= roiR && oyA >= -roiR && oyA <= roiR && oxB >= -roiR && oxB <= roiR && oyB >= -roiR && oyB <= roiR) {
                  const diffT = Math.abs(nLArr[(oyA + roiR) * dim + (oxA + roiR)] - nLArr[(oyB + roiR) * dim + (oxB + roiR)]);
                  tanGrad = Math.max(0, diffT - 14.0) * 0.85;
                }
              }
              impactMap[mIdx] = darkDiff * 1.45 + brightFlap + tanGrad;
            }
          }
        }

        const kRad = Math.max(3, Math.round(2.0 * avgPxMm));
        const cDisk = maxSat > 16.0 ? searchImpactDisk(satMap, dim, roiR, pxX, pxY, kRad, 16.0, 0.09) : { sc: 0, ox: 0, oy: 0 };
        const fDisk = searchImpactDisk(impactMap, dim, roiR, pxX, pxY, kRad, 7.0, 0.08);

        const useSat = cDisk.sc > 18.0 && cDisk.sc > fDisk.sc * 0.45;
        const anom = useSat ? satMap : impactMap;
        const bestSc = useSat ? cDisk.sc : fDisk.sc;
        const seed0Ox = useSat ? cDisk.ox : fDisk.ox, seed0Oy = useSat ? cDisk.oy : fDisk.oy;

        const minDarkCorePx = Math.max(4, Math.round(0.45 * avgPxMm * avgPxMm));
        minCoreFloor = minDarkCorePx;
        const ref0 = refineBwImpactOffset(seed0Ox, seed0Oy, anom, nLArr, dim, roiR, pxX, pxY, avgPxMm, useSat, minDarkCorePx);
        const hOx = ref0.ox, hOy = ref0.oy;
        primarySc = bestSc;
        primaryCoreCnt = ref0.darkCnt;

        hasShot = useSat ? (bestSc > 18.0) : (bestSc > 4.2);
        hitX = Math.round(bCx) + hOx;
        hitY = Math.round(bCy) + hOy;

        if (hasShot) {
          // Check dark-void keyhole elongation within 5.1mm of primary shot
          if (!useSat && ref0.darkCnt >= minDarkCorePx) {
            const kSpan = Math.ceil(5.1 * avgPxMm);
            let sxx = 0, syy = 0, sxy = 0, wNear = 0, nDarkNear = 0;
            for (let ky = -kSpan; ky <= kSpan; ky++) {
              const oy2 = Math.round(hOy) + ky;
              if (oy2 < -roiR || oy2 > roiR) continue;
              for (let kx = -kSpan; kx <= kSpan; kx++) {
                const ox2 = Math.round(hOx) + kx;
                if (ox2 < -roiR || ox2 > roiR) continue;
                const dMm = Math.hypot((ox2 - hOx) / pxX, (oy2 - hOy) / pxY);
                if (dMm > 5.1) continue;
                const rMm2 = Math.hypot(ox2 / pxX, oy2 / pxY);
                if (rMm2 >= 10.3 && rMm2 <= 15.7) continue;
                const nl2 = nLArr[(oy2 + roiR) * dim + (ox2 + roiR)];
                if (nl2 < 105) {
                  const wt = (125.0 - nl2) * (125.0 - nl2);
                  const dx = ox2 - hOx, dy = oy2 - hOy;
                  sxx += dx * dx * wt; syy += dy * dy * wt; sxy += dx * dy * wt;
                  wNear += wt; nDarkNear++;
                }
              }
            }
            nearBlobArea = nDarkNear;
            if (wNear > 0 && nDarkNear >= minDarkCorePx) {
              sxx /= wNear; syy /= wNear; sxy /= wNear;
              const tr = sxx + syy;
              const disc = Math.sqrt(Math.max(0, (sxx - syy) * (sxx - syy) * 0.25 + sxy * sxy));
              nearElongation = Math.sqrt(Math.max(0.25, tr * 0.5 + disc) / Math.max(0.25, tr * 0.5 - disc));
            }
          }

          // Search for any separated 2nd / 3rd shots (>= 3.70mm from accepted peaks)
          const excl = [{ ox: hOx, oy: hOy }];
          const actThr2 = useSat ? 16.0 : 7.0;
          const minFrac2 = useSat ? 0.09 : 0.08;
          for (let exStep = 0; exStep < 3; exStep++) {
            const dNext = searchImpactDisk(anom, dim, roiR, pxX, pxY, kRad, actThr2, minFrac2, excl, 3.55);
            if (dNext.sc < (useSat ? 15.0 : 7.5)) break;
            const refNext = refineBwImpactOffset(dNext.ox, dNext.oy, anom, nLArr, dim, roiR, pxX, pxY, avgPxMm, useSat, minDarkCorePx);
            let tooNearPrev = false;
            for (let ei2 = 0; ei2 < excl.length; ei2++) {
              if (Math.hypot((refNext.ox - excl[ei2].ox) / pxX, (refNext.oy - excl[ei2].oy) / pxY) < 3.20) {
                tooNearPrev = true;
                break;
              }
            }
            excl.push({ ox: refNext.ox, oy: refNext.oy });
            if (tooNearPrev) continue;
            const rMmCand = Math.hypot(refNext.ox / pxX, refNext.oy / pxY);
            extraRawCands.push({
              hitX: Math.round(bCx) + refNext.ox,
              hitY: Math.round(bCy) + refNext.oy,
              coreCnt: refNext.darkCnt,
              sc: dNext.sc,
              inBlackBand: rMmCand >= 10.1 && rMmCand <= 15.9
            });
          }
        }
      }

      rawBullItems.push({
        bullNum: bullNum,
        bCx: bCx,
        bCy: bCy,
        pxX: pxX,
        pxY: pxY,
        avgPxMm: avgPxMm,
        wLum: wLum,
        wBlueDiff: wBlueDiff,
        isBlueBull: lock.isBlueBull,
        hasShot: hasShot,
        hitX: hitX,
        hitY: hitY,
        centerWhiteFrac: centerWhiteFrac,
        primarySc: primarySc,
        primaryCoreCnt: primaryCoreCnt,
        minCoreFloor: minCoreFloor,
        nearBlobArea: nearBlobArea,
        nearElongation: nearElongation,
        lobeSecond: lobeSecond,
        extraRawCands: extraRawCands
      });
    }

    // Pass 2: Card-level self-calibration for zero-regression single shots + accurate Multi-Shot & No-Shot classification!
    const validScList = rawBullItems
      .filter(function (it) { return it.hasShot && it.primarySc > 0; })
      .map(function (it) { return it.primarySc; })
      .sort(function (a, b) { return a - b; });
    const maxSheetSc = validScList.length ? validScList[validScList.length - 1] : 0;
    const refSheetSc = validScList.length >= 6
      ? validScList[Math.floor(validScList.length * 0.65)]
      : (maxSheetSc || 25.0);

    const darkCoreList = rawBullItems
      .filter(function (it) { return it.hasShot && it.primaryCoreCnt >= it.minCoreFloor; })
      .map(function (it) { return it.primaryCoreCnt; })
      .sort(function (a, b) { return a - b; });
    const darkBullCount = darkCoreList.length;
    const medDarkCore = darkBullCount >= 6
      ? darkCoreList[Math.floor(darkBullCount * 0.5)]
      : 0;
    const blobAreaList = rawBullItems
      .filter(function (it) { return it.hasShot && it.nearBlobArea >= it.minCoreFloor; })
      .map(function (it) { return it.nearBlobArea; })
      .sort(function (a, b) { return a - b; });
    const medBlobArea = blobAreaList.length >= 6
      ? blobAreaList[Math.floor(blobAreaList.length * 0.5)]
      : 0;

    for (let bi = 0; bi < rawBullItems.length; bi++) {
      const it = rawBullItems[bi];
      const bCx = it.bCx, bCy = it.bCy, pxX = it.pxX, pxY = it.pxY, avgPxMm = it.avgPxMm;
      let hasShot = it.hasShot;
      let hitX = it.hitX, hitY = it.hitY;

      // Guard against paper/toner grain hallucinating a hit on a genuinely unshot bull
      if (hasShot && it.primaryCoreCnt < it.minCoreFloor) {
        if (!it.isBlueBull) {
          if (maxSheetSc < 10.5 && it.primarySc < 9.5) {
            hasShot = false;
          } else if (validScList.length >= 8 && refSheetSc >= 22.0 && it.primarySc < Math.max(6.2, refSheetSc * 0.14)) {
            hasShot = false;
          }
        } else if (validScList.length >= 8 && darkBullCount >= 12 && it.primarySc < 8.8) {
          hasShot = false;
        }
      }

      const vis10 = (!is50m && it.isBlueBull)
        ? countVisible10RingSpokes(R, B, L, wW, wH, bCx, bCy, pxX, pxY, true, it.wLum, it.wBlueDiff)
        : undefined;

      if (!hasShot) {
        bulls.push({
          bull: it.bullNum,
          cxPx: bCx,
          cyPx: bCy,
          pxX: pxX,
          pxY: pxY,
          pxPerMm: avgPxMm,
          hitX: bCx,
          hitY: bCy,
          hasShot: false,
          noShotConfirmed: false,
          multiWarn: false,
          shotStatus: 'NO_SHOT',
          shotCount: 0,
          penalty: 0,
          rawSingleScore: 0,
          rawSingleIsX: false,
          extraHits: [],
          secondCandidate: null,
          statusReason: 'No shot detected on target (scored 0)',
          isBlueBull: it.isBlueBull,
          visible10Spokes: vis10,
          centerWhiteFrac: it.centerWhiteFrac,
          score: 0,
          isX: false
        });
        continue;
      }

      const sc0 = evaluateBenchrestPlug(bCx, bCy, pxX, pxY, hitX, hitY, true, is50m, pRad, vis10, it.centerWhiteFrac);
      const clearExtras = [];
      const uncertainExtras = [];

      for (let ci = 0; ci < it.extraRawCands.length; ci++) {
        const cand = it.extraRawCands[ci];
        if (it.isBlueBull) {
          const clearCoreMin = medDarkCore > 0 ? Math.max(it.minCoreFloor, Math.round(medDarkCore * 0.40)) : it.minCoreFloor * 2;
          const warnCoreMin = medDarkCore > 0 ? Math.max(it.minCoreFloor, Math.round(medDarkCore * 0.22)) : it.minCoreFloor;
          if (cand.coreCnt >= clearCoreMin) clearExtras.push(cand);
          else if (cand.coreCnt >= warnCoreMin) uncertainExtras.push(cand);
        } else {
          const isDarkHoleCard = darkBullCount >= 10 && medDarkCore >= it.minCoreFloor * 2;
          if (isDarkHoleCard && !cand.inBlackBand) {
            const reqCore = Math.max(it.minCoreFloor, Math.round(medDarkCore * 0.36));
            if (cand.coreCnt >= reqCore && cand.sc >= Math.max(11.5, refSheetSc * 0.34)) {
              clearExtras.push(cand);
            } else if (cand.sc >= Math.max(12.5, refSheetSc * 0.44)) {
              uncertainExtras.push(cand);
            }
          } else {
            if (cand.sc >= Math.max(15.5, refSheetSc * 0.54)) {
              clearExtras.push(cand);
            } else if (cand.sc >= Math.max(11.0, refSheetSc * 0.38)) {
              uncertainExtras.push(cand);
            }
          }
        }
      }

      if (clearExtras.length >= 1) {
        const allHits = [{
          hitX: hitX,
          hitY: hitY,
          distMm: Math.hypot((hitX - bCx) / pxX, (hitY - bCy) / pxY),
          score: sc0.score,
          isX: sc0.isX
        }];
        for (let ei = 0; ei < clearExtras.length; ei++) {
          const eh = clearExtras[ei];
          const eSc = evaluateBenchrestPlug(bCx, bCy, pxX, pxY, eh.hitX, eh.hitY, true, is50m, pRad, vis10, it.centerWhiteFrac);
          allHits.push({
            hitX: eh.hitX,
            hitY: eh.hitY,
            distMm: Math.hypot((eh.hitX - bCx) / pxX, (eh.hitY - bCy) / pxY),
            score: eSc.score,
            isX: eSc.isX
          });
        }
        allHits.sort(function (a, b) {
          return a.score - b.score || Number(a.isX) - Number(b.isX) || b.distMm - a.distMm;
        });
        const lowest = allHits[0];
        const extraCnt = allHits.length - 1;
        const penScore = Math.max(0, lowest.score - extraCnt);
        const descHits = allHits.slice().reverse().map(function (h) { return h.score + (h.isX ? 'X' : ''); }).join(' & ');

        bulls.push({
          bull: it.bullNum,
          cxPx: bCx,
          cyPx: bCy,
          pxX: pxX,
          pxY: pxY,
          pxPerMm: avgPxMm,
          hitX: lowest.hitX,
          hitY: lowest.hitY,
          hasShot: true,
          noShotConfirmed: false,
          multiWarn: false,
          shotStatus: 'CLEAR_MULTI',
          shotCount: allHits.length,
          penalty: extraCnt,
          rawSingleScore: lowest.score,
          rawSingleIsX: lowest.isX,
          extraHits: allHits.slice(1),
          secondCandidate: null,
          statusReason: allHits.length + ' clear shots (' + descHits + ') -> lowest ' + lowest.score + ' minus ' + extraCnt + ' = ' + penScore,
          isBlueBull: it.isBlueBull,
          visible10Spokes: vis10,
          centerWhiteFrac: it.centerWhiteFrac,
          score: penScore,
          isX: false
        });
      } else {
        const isKeyholeDouble =
          (medBlobArea > 0 && it.nearBlobArea > medBlobArea * 1.58 && it.nearElongation >= 1.48) ||
          (medBlobArea > 0 && it.nearBlobArea > medBlobArea * 2.25);
        const hasSecondWarn = uncertainExtras.length > 0;
        const isUncertain = isKeyholeDouble || hasSecondWarn;
        let secCand = null;
        if (hasSecondWarn) {
          const uc = uncertainExtras[0];
          const uSc = evaluateBenchrestPlug(bCx, bCy, pxX, pxY, uc.hitX, uc.hitY, true, is50m, pRad, vis10, it.centerWhiteFrac);
          secCand = { hitX: uc.hitX, hitY: uc.hitY, score: uSc.score, isX: uSc.isX };
        } else if (it.lobeSecond) {
          const lSc = evaluateBenchrestPlug(bCx, bCy, pxX, pxY, it.lobeSecond.hitX, it.lobeSecond.hitY, true, is50m, pRad, vis10, it.centerWhiteFrac);
          secCand = { hitX: it.lobeSecond.hitX, hitY: it.lobeSecond.hitY, score: lSc.score, isX: lSc.isX };
        }

        bulls.push({
          bull: it.bullNum,
          cxPx: bCx,
          cyPx: bCy,
          pxX: pxX,
          pxY: pxY,
          pxPerMm: avgPxMm,
          hitX: hitX,
          hitY: hitY,
          hasShot: true,
          noShotConfirmed: false,
          multiWarn: isUncertain,
          shotStatus: isUncertain ? 'UNCERTAIN_MULTI' : 'SINGLE',
          shotCount: 1,
          penalty: 0,
          rawSingleScore: sc0.score,
          rawSingleIsX: sc0.isX,
          extraHits: [],
          secondCandidate: secCand,
          statusReason: isKeyholeDouble
            ? 'Enlarged / oblong hole — possible 2 overlapping shots. Please confirm.'
            : hasSecondWarn
              ? 'Possible secondary mark detected — confirm 1 shot or apply 2-shot (-1).'
              : '',
          isBlueBull: it.isBlueBull,
          visible10Spokes: vis10,
          centerWhiteFrac: it.centerWhiteFrac,
          score: sc0.score,
          isX: sc0.isX
        });
      }
    }
    return { canvas: extracted.canvas, bulls: bulls, isOfficial50m: isOfficial50m };
  }

  function recomputeBenchrestBull(b, is50m, plugRadiusMm) {
    if (!b.hasShot) {
      b.score = 0;
      b.isX = false;
      b.rawSingleScore = 0;
      b.rawSingleIsX = false;
      b.shotCount = 0;
      b.penalty = 0;
      b.shotStatus = 'NO_SHOT';
      return b;
    }
    const pxX = b.pxX || b.pxPerMm, pxY = b.pxY || b.pxPerMm;
    const sc = evaluateBenchrestPlug(b.cxPx, b.cyPx, pxX, pxY, b.hitX, b.hitY, true, is50m, plugRadiusMm, b.visible10Spokes, b.centerWhiteFrac);
    b.rawSingleScore = sc.score;
    b.rawSingleIsX = sc.isX;
    if ((b.shotCount || 1) >= 2) {
      let minRaw = sc.score;
      if (Array.isArray(b.extraHits)) {
        for (let i = 0; i < b.extraHits.length; i++) {
          const eh = b.extraHits[i];
          const eSc = evaluateBenchrestPlug(b.cxPx, b.cyPx, pxX, pxY, eh.hitX, eh.hitY, true, is50m, plugRadiusMm, b.visible10Spokes, b.centerWhiteFrac);
          eh.score = eSc.score;
          eh.isX = eSc.isX;
          if (eh.score < minRaw) minRaw = eh.score;
        }
      }
      const pen = b.penalty || (b.shotCount - 1);
      b.score = Math.max(0, minRaw - pen);
      b.isX = false;
      b.shotStatus = 'CLEAR_MULTI';
    } else {
      b.score = sc.score;
      b.isX = sc.isX;
      b.shotStatus = b.multiWarn ? 'UNCERTAIN_MULTI' : 'SINGLE';
    }
    return b;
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
    const wb = estimatePaperWhiteGains(rgba, n, 24);
    const L = new Float32Array(n);
    const BminusR = new Float32Array(n);
    const sat = new Float64Array((w + 1) * (h + 1));
    const W1 = w + 1;
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const yOff = y * w, sRow = (y + 1) * W1, sPrev = y * W1;
      for (let x = 0; x < w; x++) {
        const p = (yOff + x) * 4;
        const r = Math.min(255, rgba[p] * wb.gR);
        const g = Math.min(255, rgba[p + 1] * wb.gG);
        const b = Math.min(255, rgba[p + 2] * wb.gB);
        const rawLum = 0.299 * r + 0.587 * g + 0.114 * b;
        // Suppress Red Sighters (r - b > 38 -> bright white) while boosting Cyan-Blue Official Donuts (b - r > 0 -> dark)!
        const effLum = (r - b) > 38
          ? Math.min(255, rawLum + (r - b) * 0.95)
          : Math.max(0, rawLum - Math.max(0, b - r) * 1.15);
        L[yOff + x] = effLum;
        BminusR[yOff + x] = b - r;
        rowSum += effLum;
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
        if (loc > 65 && L[y * w + x] < loc * 0.68) mask[y * w + x] = 1;
      }
    }

    const visited = new Uint8Array(n);
    const q = new Int32Array(n);
    const minDiam = Math.max(10, Math.min(w, h) * 0.036);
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
        if (aspect < 0.62 || aspect > 1.60) continue;
        const fill = tail / (bw * bh);
        if (fill < 0.08 || fill > 0.70) continue;

        const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
        const rx = bw * 0.5, ry = bh * 0.5;
        let ringOk = 0, conSum = 0, blueSum = 0;
        for (let k = 0; k < 12; k++) {
          const ca = spokes12[k][0], sa = spokes12[k][1];
          const mx1 = Math.round(cx + ca * rx * 0.76), my1 = Math.round(cy + sa * ry * 0.76);
          const mx2 = Math.round(cx + ca * rx * 0.88), my2 = Math.round(cy + sa * ry * 0.88);
          const ix = Math.round(cx + ca * rx * 0.57), iy = Math.round(cy + sa * ry * 0.57);
          const ox = Math.round(cx + ca * rx * 1.08), oy = Math.round(cy + sa * ry * 1.08);
          if (ox < 0 || ox >= w || oy < 0 || oy >= h || ix < 0 || ix >= w || iy < 0 || iy >= h) continue;
          const lM = Math.min(L[my1 * w + mx1], L[my2 * w + mx2]);
          const lI = L[iy * w + ix], lO = L[oy * w + ox];
          if (lI - lM > 20 && lO - lM > 20) {
            ringOk++;
            conSum += ((lI + lO) * 0.5 - lM);
            blueSum += Math.max(BminusR[my1 * w + mx1], BminusR[my2 * w + mx2]);
          }
        }
        if (ringOk >= 8) {
          candidates.push({ cx: cx, cy: cy, diam: (bw + bh) * 0.5, sharp: conSum / ringOk, blue: blueSum / ringOk });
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
    const rawPool = candidates
      .filter(function (c) { return c.diam >= refDiam * 0.80 && c.diam <= refDiam * 1.25; })
      .sort(function (a, b) { return b.diam - a.diam; });
    // Deduplicate concentric double-rings (e.g. Official 50m inner + outer blue bands) keeping outer ring
    const pool = [];
    for (let i = 0; i < rawPool.length; i++) {
      let dup = false;
      for (let j = 0; j < pool.length; j++) {
        if (Math.hypot(rawPool[i].cx - pool[j].cx, rawPool[i].cy - pool[j].cy) < refDiam * 0.45) {
          dup = true;
          break;
        }
      }
      if (!dup) pool.push(rawPool[i]);
    }

    const hVecs = [], vVecs = [];
    for (let i = 0; i < pool.length; i++) {
      let bestH = null, bestHD = 1e9, bestV = null, bestVD = 1e9;
      for (let j = 0; j < pool.length; j++) {
        if (i === j) continue;
        const dx = pool[j].cx - pool[i].cx, dy = pool[j].cy - pool[i].cy;
        const dist = Math.hypot(dx, dy);
        if (dist < refDiam * 1.01 || dist > refDiam * 2.15) continue;
        if (dx > 0 && Math.abs(dy) <= dx * 0.58 && dist < bestHD) {
          bestHD = dist; bestH = { dx: dx, dy: dy };
        }
        if (dy > 0 && Math.abs(dx) <= dy * 0.58 && dist < bestVD) {
          bestVD = dist; bestV = { dx: dx, dy: dy };
        }
      }
      if (bestH) hVecs.push(bestH);
      if (bestV) vVecs.push(bestV);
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
      let count = 0, diamSum = 0, sharpSum = 0, blueGridSum = 0;
      for (let b = 0; b < pool.length; b++) {
        const rx = pool[b].cx - ax, ry = pool[b].cy - ay;
        const u = (rx * vy - ry * vx) / det, v = (ux * ry - uy * rx) / det;
        const cu = Math.round(u), cv2 = Math.round(v);
        if (cu >= 0 && cu < 5 && cv2 >= 0 && cv2 < 5 && Math.abs(u - cu) < 0.28 && Math.abs(v - cv2) < 0.28) {
          const gIdx = cv2 * 5 + cu;
          if (!grid[gIdx]) {
            grid[gIdx] = pool[b];
            count++;
            diamSum += pool[b].diam;
            sharpSum += pool[b].sharp;
            blueGridSum += (pool[b].blue || 0);
          }
        }
      }
      const scVal = count * 1000 + (count > 0 ? diamSum / count : 0);
      if (scVal > bestScore) {
        bestScore = scVal;
        bestGrid = {
          ax: ax,
          ay: ay,
          grid: grid,
          count: count,
          avgSharp: count ? sharpSum / count : 0,
          avgBlue: count ? blueGridSum / count : 0,
          avgDiam: count ? diamSum / count : refDiam
        };
      }
    }

    if (!bestGrid || bestGrid.count < 21) {
      return { ok: false, bullsFound: bestGrid ? bestGrid.count : pool.length, candidatesFull: candidatesFull };
    }

    // Dual-Cue 4-Way Orientation for Black-on-White A4 Sheets:
    // Cue 1: Sighter bulls outside the 5x5 grid (widened 0.65..1.03x so perspective foreshortening never drops them)
    // Cue 2 (100% Crop-Proof Fallback): 25-cell internal printed bull digit corner signature (TL digits 1..25 vs blank TR/BR/BL)!
    let sighterSide = null;
    let rotNeededCW = 0;
    if (bestGrid.avgBlue <= 22) {
      let sLeft = 0, sRight = 0, sTop = 0, sBot = 0;
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        if (c.diam < bestGrid.avgDiam * 0.65 || c.diam > bestGrid.avgDiam * 1.03) continue;
        let inGrid = false;
        for (let g = 0; g < 25; g++) {
          if (bestGrid.grid[g] && Math.hypot(c.cx - bestGrid.grid[g].cx, c.cy - bestGrid.grid[g].cy) < bestGrid.avgDiam * 0.48) {
            inGrid = true;
            break;
          }
        }
        if (inGrid) continue;
        const rx = c.cx - bestGrid.ax, ry = c.cy - bestGrid.ay;
        const u = (rx * vy - ry * vx) / det, v = (ux * ry - uy * rx) / det;
        if (u > -1.65 && u < -0.42 && v >= -0.55 && v <= 4.55) sLeft++;
        else if (u > 4.42 && u < 5.65 && v >= -0.55 && v <= 4.55) sRight++;
        else if (v > -1.65 && v < -0.42 && u >= -0.55 && u <= 4.55) sTop++;
        else if (v > 4.42 && v < 5.65 && u >= -0.55 && u <= 4.55) sBot++;
      }
      const sMax = Math.max(sLeft, sRight, sTop, sBot);
      const sTot = sLeft + sRight + sTop + sBot;
      if (sMax >= 1 && (sTot - sMax) === 0) {
        if (sMax === sLeft) { sighterSide = 'LEFT'; rotNeededCW = 0; }
        else if (sMax === sBot) { sighterSide = 'BOTTOM'; rotNeededCW = 1; }
        else if (sMax === sRight) { sighterSide = 'RIGHT'; rotNeededCW = 2; }
        else if (sMax === sTop) { sighterSide = 'TOP'; rotNeededCW = 3; }
      } else {
        const cornerDark = [0, 0, 0, 0]; // 0=TL, 1=TR, 2=BR, 3=BL
        const cOffs = [[-0.425, -0.415], [0.425, -0.415], [0.425, 0.415], [-0.425, 0.415]];
        const patchR = Math.max(2, Math.round(bestGrid.avgDiam * 0.085));
        for (let gi = 0; gi < 25; gi++) {
          const cell = bestGrid.grid[gi];
          if (!cell) continue;
          for (let k = 0; k < 4; k++) {
            const ou = cOffs[k][0], ov = cOffs[k][1];
            const px = Math.round(cell.cx + ou * ux + ov * vx);
            const py = Math.round(cell.cy + ou * uy + ov * vy);
            let minL = 255;
            for (let dy = -patchR; dy <= patchR; dy++) {
              const yy = py + dy;
              if (yy < 0 || yy >= h) continue;
              for (let dx = -patchR; dx <= patchR; dx++) {
                const xx = px + dx;
                if (xx >= 0 && xx < w && L[yy * w + xx] < minL) minL = L[yy * w + xx];
              }
            }
            cornerDark[k] += Math.max(0, 220 - minL);
          }
        }
        let bestCorner = 0;
        for (let k = 1; k < 4; k++) if (cornerDark[k] > cornerDark[bestCorner]) bestCorner = k;
        rotNeededCW = (4 - bestCorner) % 4;
      }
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
    const pitchRatio = ((Math.hypot(ux, uy) + Math.hypot(vx, vy)) * 0.5) / Math.max(1e-3, bestGrid.avgDiam);

    return {
      ok: true,
      bullsFound: bestGrid.count,
      sharpness: bestGrid.avgSharp,
      isBlueCard: bestGrid.avgBlue > 22,
      sighterSide: sighterSide,
      rotNeededCW: rotNeededCW,
      pitchRatio: pitchRatio,
      gridBulls: pts,
      cornersFull: cornersFull,
      candidatesFull: candidatesFull
    };
  }

  function solveLinearSystem(M, rhs) {
    const n = rhs.length;
    const A = [];
    for (let i = 0; i < n; i++) {
      const row = new Float64Array(n + 1);
      for (let j = 0; j < n; j++) row[j] = M[i][j];
      row[n] = rhs[i];
      A.push(row);
    }
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
      const tmp = A[col]; A[col] = A[piv]; A[piv] = tmp;
      const div = Math.abs(A[col][col]) < 1e-12 ? 1e-12 : A[col][col];
      for (let j = col; j <= n; j++) A[col][j] /= div;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = A[r][col];
        for (let j = col; j <= n; j++) A[r][j] -= f * A[col][j];
      }
    }
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = A[i][n];
    return out;
  }

  // 6-DOF Smooth Quadratic 25-Bull Surface Mesh Warp (flattens perspective, paper bow & wide-angle lens distortion!)
  // Falls back cleanly to 8-DOF 4-corner projective homography if gridBulls are not provided.
  function warpFrom4CornerBulls(sourceCanvas, c4, cardOpts) {
    const detMeta = cardOpts && cardOpts.det;
    const isOff50 = Boolean(cardOpts && cardOpts.official50mCard);
    const isA3Square = Boolean(
      (cardOpts && cardOpts.isA3Pitch) ||
      (detMeta && detMeta.isBlueCard && detMeta.pitchRatio > (isOff50 ? 1.26 : 1.60))
    );
    const pxMm = isA3Square ? 8.0 : WARP_PX_PER_MM;
    const colPitchMm = isA3Square ? 55.12 : 42.0;
    const rowPitchMm = isA3Square ? 55.12 : 40.0;
    const startXMm = isA3Square ? 27.56 : 19.95;
    const startYMm = isA3Square ? 27.56 : 19.96;
    const outWMm = isA3Square ? 275.60 : ORIG_BR_W_MM;
    const outHMm = isA3Square ? 275.60 : ORIG_BR_H_MM;

    const dstW = Math.round(outWMm * pxMm);
    const dstH = Math.round(outHMm * pxMm);
    const useQuadSurface = Boolean(detMeta && Array.isArray(detMeta.gridBulls) && detMeta.gridBulls.length >= 16);

    let cxCoef = null, cyCoef = null;
    let h0 = 0, h1 = 0, h2 = 0, h3 = 0, h4 = 0, h5 = 0, h6 = 0, h7 = 0;

    if (useQuadSurface) {
      const m = 6;
      const ATA = [];
      for (let i = 0; i < m; i++) ATA.push(new Float64Array(m));
      const ATx = new Float64Array(m), ATy = new Float64Array(m);
      for (let k = 0; k < detMeta.gridBulls.length; k++) {
        const gb = detMeta.gridBulls[k];
        const u = gb.c / 4.0, v = gb.r / 4.0;
        const phi = [1.0, u, v, u * v, u * u, v * v];
        for (let i = 0; i < m; i++) {
          ATx[i] += phi[i] * gb.x; ATy[i] += phi[i] * gb.y;
          for (let j = 0; j < m; j++) ATA[i][j] += phi[i] * phi[j];
        }
      }
      cxCoef = solveLinearSystem(ATA, ATx);
      cyCoef = solveLinearSystem(ATA, ATy);
    } else {
      const dPts = [
        [startXMm * pxMm, startYMm * pxMm],
        [(startXMm + 4 * colPitchMm) * pxMm, startYMm * pxMm],
        [(startXMm + 4 * colPitchMm) * pxMm, (startYMm + 4 * rowPitchMm) * pxMm],
        [startXMm * pxMm, (startYMm + 4 * rowPitchMm) * pxMm]
      ];
      const M = [];
      const rhs = new Float64Array(8);
      for (let i = 0; i < 4; i++) {
        const x = dPts[i][0], y = dPts[i][1], X = c4[i].x, Y = c4[i].y;
        M.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); rhs[i * 2] = X;
        M.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); rhs[i * 2 + 1] = Y;
      }
      const H = solveLinearSystem(M, rhs);
      h0 = H[0]; h1 = H[1]; h2 = H[2]; h3 = H[3]; h4 = H[4]; h5 = H[5]; h6 = H[6]; h7 = H[7];
    }

    const sW = sourceCanvas.width, sH = sourceCanvas.height;
    const srcData = sourceCanvas.getContext('2d').getImageData(0, 0, sW, sH).data;
    const outCv = document.createElement('canvas');
    outCv.width = dstW; outCv.height = dstH;
    const octx = outCv.getContext('2d');
    const outImg = octx.createImageData(dstW, dstH);
    const od = outImg.data;
    const n = dstW * dstH;
    const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), L = new Float32Array(n);
    const invSpanX = 1.0 / (4.0 * colPitchMm), invSpanY = 1.0 / (4.0 * rowPitchMm);

    for (let y = 0; y < dstH; y++) {
      const yOff = y * dstW;
      const v = ((y / pxMm) - startYMm) * invSpanY;
      const vv = v * v;
      for (let x = 0; x < dstW; x++) {
        let sx, sy;
        if (useQuadSurface) {
          const u = ((x / pxMm) - startXMm) * invSpanX;
          const uv = u * v, uu = u * u;
          sx = cxCoef[0] + cxCoef[1] * u + cxCoef[2] * v + cxCoef[3] * uv + cxCoef[4] * uu + cxCoef[5] * vv;
          sy = cyCoef[0] + cyCoef[1] * u + cyCoef[2] * v + cyCoef[3] * uv + cyCoef[4] * uu + cyCoef[5] * vv;
        } else {
          const den = h6 * x + h7 * y + 1.0;
          sx = (h0 * x + h1 * y + h2) / den;
          sy = (h3 * x + h4 * y + h5) / den;
        }
        const x0 = Math.floor(sx), y0 = Math.floor(sy);
        const ii = yOff + x, pOut = ii * 4;
        if (x0 >= 0 && x0 < sW - 1 && y0 >= 0 && y0 < sH - 1) {
          const fx = sx - x0, fy = sy - y0;
          const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
          const p00 = (y0 * sW + x0) * 4, p10 = p00 + 4, p01 = p00 + sW * 4, p11 = p01 + 4;
          const r = srcData[p00] * w00 + srcData[p10] * w10 + srcData[p01] * w01 + srcData[p11] * w11;
          const g = srcData[p00 + 1] * w00 + srcData[p10 + 1] * w10 + srcData[p01 + 1] * w01 + srcData[p11 + 1] * w11;
          const b = srcData[p00 + 2] * w00 + srcData[p10 + 2] * w10 + srcData[p01 + 2] * w01 + srcData[p11 + 2] * w11;
          od[pOut] = Math.round(r); od[pOut + 1] = Math.round(g); od[pOut + 2] = Math.round(b); od[pOut + 3] = 255;
          R[ii] = r; G[ii] = g; B[ii] = b;
          L[ii] = 0.299 * r + 0.587 * g + 0.114 * b;
        } else {
          od[pOut] = 255; od[pOut + 1] = 255; od[pOut + 2] = 255; od[pOut + 3] = 255;
          R[ii] = 255; G[ii] = 255; B[ii] = 255; L[ii] = 255;
        }
      }
    }
    octx.putImageData(outImg, 0, 0);
    return {
      canvas: outCv,
      R: R,
      G: G,
      B: B,
      L: L,
      width: dstW,
      height: dstH,
      pxPerMm: pxMm,
      colPitchMm: colPitchMm,
      rowPitchMm: rowPitchMm,
      startXMm: startXMm,
      startYMm: startYMm
    };
  }

  // Single-Sharpest-Frame Peak Selector: selects ONLY the single sharpest steady frame (never averages handheld frames -> zero ghosting!)
  function warpAndStackBurstFrames(burstItems, cardOpts) {
    if (!burstItems || !burstItems.length) return null;
    const sorted = burstItems.slice().sort(function (a, b) { return (b.sharpness || 0) - (a.sharpness || 0); });
    const best = sorted[0];
    const bestDet = EngineDetectHighRes(best.canvas) || best.det || (cardOpts && cardOpts.det);
    const firstOpts = Object.assign({}, cardOpts || {}, { det: bestDet });
    const c4 = (bestDet && bestDet.cornersFull) || best.cornersFull;
    return warpFrom4CornerBulls(best.canvas, c4, firstOpts);
  }

  function EngineDetectHighRes(cv) {
    const d = detect25ScoringBulls(cv, 680);
    return (d && d.ok) ? d : null;
  }

  // Natural Full-Camera / Gallery View with Live Green 25-Bull Lock Rings + Smooth Focus-Lock Progress Bar
  function drawAutoBullOverlay(ctx, canvas, mediaSource, detResult, badgeText, isLocked, lockProgress) {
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

      if (typeof lockProgress === 'number' && lockProgress > 0.02) {
        const pct = Math.max(0, Math.min(1, lockProgress));
        ctx.fillStyle = 'rgba(14, 16, 20, 0.88)';
        ctx.fillRect(bx, 45, bw, 6);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(bx, 45, Math.round(bw * pct), 6);
      }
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
    renderOfficialClub25mA4: renderOfficialClub25mA4,
    renderOfficialClub50mA4: renderOfficialClub50mA4,
    renderGroupingPortraitA4: renderGroupingPortraitA4,
    autoOrientOfficialCardCanvas: autoOrientOfficialCardCanvas,
    autoFitTransform: autoFitTransform,
    extractFixedFrameRegion: extractFixedFrameRegion,
    countVisible10RingSpokes: countVisible10RingSpokes,
    evaluateBenchrestPlug: evaluateBenchrestPlug,
    recomputeBenchrestBull: recomputeBenchrestBull,
    scoreBenchrestExtracted: scoreBenchrestExtracted,
    scoreGroupingExtracted: scoreGroupingExtracted,
    analyzeLiveCameraFrame: analyzeLiveCameraFrame,
    computeFixedFrameRect: computeFixedFrameRect,
    drawFixedFrameStage: drawFixedFrameStage,
    bindStageGestures: bindStageGestures,
    detect25ScoringBulls: detect25ScoringBulls,
    warpFrom4CornerBulls: warpFrom4CornerBulls,
    warpAndStackBurstFrames: warpAndStackBurstFrames,
    drawAutoBullOverlay: drawAutoBullOverlay
  };
})(window);
