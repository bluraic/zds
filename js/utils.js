(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});

  ZDS.TOPICS = [
    { id: 'boolean', name: 'Booleova algebra', short: 'Booleova algebra' },
    { id: 'kmap', name: 'Mintermy, maxtermy, K-mapy a hradla', short: 'K-mapy a hradla' },
    { id: 'systems', name: 'Číselné soustavy, endianita a jednotky', short: 'Soustavy & jednotky' },
    { id: 'integers', name: 'Celá čísla, doplňky a BCD', short: 'Celá čísla & BCD' },
    { id: 'arith', name: 'Aritmetika, NZVC a posunutí', short: 'Aritmetika & NZVC' },
    { id: 'fixed', name: 'Pevná řádová čárka (Qm.f)', short: 'Pevná čárka (Qm.f)' },
    { id: 'unicode', name: 'Kódování znaků (ASCII, UTF-8/16/32)', short: 'ASCII & Unicode' },
    { id: 'float', name: 'Pohyblivá řádová čárka (IEEE 754)', short: 'Float (IEEE 754)' },
    { id: 'fsm_c', name: 'Konečné automaty (FSM) a C', short: 'FSM & bitové op. v C' },
    { id: 'extra_exam', name: 'Nové zkouškové úlohy (fotky)', short: 'Nové zkouškové úlohy' }
  ];

  const U = {};

  U.randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  U.choice = function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  };

  U.shuffle = function (arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  U.sample = function (arr, k) {
    return U.shuffle(arr).slice(0, k);
  };

  U.toBin = function (n, bits) {
    const mask = bits >= 32 ? 0xffffffff : (1 << bits) - 1;
    const val = (n & mask) >>> 0;
    return val.toString(2).padStart(bits, '0');
  };

  U.toBinGrouped = function (n, bits) {
    const s = U.toBin(n, bits);
    const out = [];
    for (let i = s.length; i > 0; i -= 4) {
      out.unshift(s.slice(Math.max(0, i - 4), i));
    }
    return out.join(' ');
  };

  U.toHex = function (n, digits) {
    return (n >>> 0).toString(16).toUpperCase().padStart(digits || 1, '0');
  };

  U.parseDec = function (str) {
    if (typeof str !== 'string') return NaN;
    const clean = str.trim().replace(/\s+/g, '').replace(',', '.');
    if (!clean || !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(clean)) return NaN;
    return Number(clean);
  };

  U.eqInt = function (userStr, expected) {
    if (typeof userStr !== 'string') return false;
    const clean = userStr.trim().replace(/\s+/g, '');
    if (!/^[+-]?\d+$/.test(clean)) return false;
    return parseInt(clean, 10) === expected;
  };

  U.eqFloat = function (userStr, expected, eps) {
    const val = U.parseDec(userStr);
    if (Number.isNaN(val)) return false;
    return Math.abs(val - expected) <= (eps !== undefined ? eps : 1e-6);
  };

  U.eqDecExact = function (userStr, expectedFormatted) {
    const cleanUser = (userStr || '').trim().replace(/\s+/g, '').replace(',', '.');
    const cleanExp = String(expectedFormatted).trim().replace(/\s+/g, '').replace(',', '.');
    if (!/^[+-]?\d+(\.\d+)?$/.test(cleanUser)) return false;
    if (cleanUser === cleanExp) return true;
    const a = Number(cleanUser);
    const b = Number(cleanExp);
    return !Number.isNaN(a) && Math.abs(a - b) <= 1e-9;
  };

  U.eqHex = function (userStr, expectedInt) {
    if (typeof userStr !== 'string') return false;
    let clean = userStr.trim().replace(/\s+/g, '');
    clean = clean.replace(/^0x/i, '').replace(/h$/i, '');
    if (!/^[0-9a-f]+$/i.test(clean)) return false;
    return parseInt(clean, 16) === (expectedInt >>> 0);
  };

  U.eqBin = function (userStr, expectedBinStr, exactLength) {
    if (typeof userStr !== 'string') return false;
    const clean = userStr.trim().replace(/\s+/g, '');
    if (!/^[01]+$/.test(clean)) return false;
    if (exactLength) return clean === expectedBinStr;
    return parseInt(clean, 2) === parseInt(expectedBinStr, 2);
  };

  U.eqBaseStr = function (userStr, expectedStr) {
    if (typeof userStr !== 'string') return false;
    const u = userStr.trim().replace(/\s+/g, '').replace(',', '.').toUpperCase();
    const e = String(expectedStr).trim().replace(/\s+/g, '').replace(',', '.').toUpperCase();
    return u === e;
  };

  U.ov = function (html) {
    return '<span class="ov">' + html + '</span>';
  };

  U.fmtNumCs = function (num) {
    return String(num).replace('.', ',');
  };

  U.makeMcq = function (base) {
    return Object.assign({}, base, {
      type: 'mcq',
      options: U.shuffle(base.options)
    });
  };

  U.makeMulti = function (base) {
    return Object.assign({}, base, {
      type: 'multi',
      options: U.shuffle(base.options)
    });
  };

  // Tabulky a SVG diagramy
  U.renderAsciiTable = function () {
    const ctrl0 = ['NUL','SOH','STX','ETX','EOT','ENQ','ACK','BEL','BS','HT','LF','VT','FF','CR','SO','SI'];
    const ctrl1 = ['DLE','DC1','DC2','DC3','DC4','NAK','SYN','ETB','CAN','EM','SUB','ESC','FS','GS','RS','US'];
    const hex = '0123456789ABCDEF'.split('');
    let html = '<div class="ref-table-wrap"><table class="ref-table"><thead><tr><th></th>';
    for (const c of hex) html += `<th>${c}</th>`;
    html += '</tr></thead><tbody>';
    for (let r = 0; r < 8; r++) {
      html += `<tr><th>${r}</th>`;
      for (let c = 0; c < 16; c++) {
        const code = r * 16 + c;
        let label = '';
        if (r === 0) label = ctrl0[c];
        else if (r === 1) label = ctrl1[c];
        else if (code === 32) label = 'SP';
        else if (code === 127) label = 'DEL';
        else {
          const ch = String.fromCharCode(code);
          label = ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch;
        }
        html += `<td>${label}</td>`;
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    return html;
  };

  U.renderUtf8Table = function () {
    return `
      <div class="ref-table-wrap">
        <table class="ref-table">
          <thead>
            <tr>
              <th>Počet bitů</th>
              <th>Poslední kód. pozice</th>
              <th>Byte 1 (Leading)</th>
              <th>Byte 2 (Cont.)</th>
              <th>Byte 3 (Cont.)</th>
              <th>Byte 4 (Cont.)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>7</td><td>U+007F</td><td>0xxx xxxx</td><td></td><td></td><td></td></tr>
            <tr><td>11</td><td>U+07FF</td><td>110x xxxx</td><td>10xx xxxx</td><td></td><td></td></tr>
            <tr><td>16</td><td>U+FFFF</td><td>1110 xxxx</td><td>10xx xxxx</td><td>10xx xxxx</td><td></td></tr>
            <tr><td>21</td><td>U+1FFFFF</td><td>1111 0xxx</td><td>10xx xxxx</td><td>10xx xxxx</td><td>10xx xxxx</td></tr>
          </tbody>
        </table>
      </div>
    `;
  };

  U.renderIeeeTable = function () {
    return `
      <div class="ref-table-wrap">
        <table class="ref-table">
          <thead>
            <tr>
              <th>Parametr</th>
              <th>binary16</th>
              <th>binary32</th>
              <th>binary64</th>
              <th>binary128</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Celková šířka k (bity)</td><td>16</td><td>32</td><td>64</td><td>128</td></tr>
            <tr><td>Přesnost p (bity)</td><td>11</td><td>24</td><td>53</td><td>113</td></tr>
            <tr><td>Šířka exponentu w (bity)</td><td>5</td><td>8</td><td>11</td><td>15</td></tr>
            <tr><td>Pole T (t = p − 1)</td><td>10</td><td>23</td><td>52</td><td>112</td></tr>
            <tr><td>Posunutí bias (E − e)</td><td>15</td><td>127</td><td>1023</td><td>16383</td></tr>
            <tr><td>emax</td><td>15</td><td>127</td><td>1023</td><td>16383</td></tr>
          </tbody>
        </table>
      </div>
    `;
  };

  // VŠB konvence 3-proměnné Karnaughovy mapy:
  // Sloupce (zleva doprava): ab = 00, 10, 11, 01
  // Čára 'a' nad prostředními 2 sloupci (10, 11), čára 'b' nad pravými 2 sloupci (11, 01)
  // Řádek 0: c=0, Řádek 1: c=1 (popisek 'c' vlevo u řádku 1)
  // Vstup cells: pole 8 hodnot pro mintermy m0..m7 v indexaci (a*4 + b*2 + c)
  U.renderKmap3Svg = function (cells) {
    const colOrder = [
      { a: 0, b: 0 },
      { a: 1, b: 0 },
      { a: 1, b: 1 },
      { a: 0, b: 1 }
    ];
    const cw = 42;
    const ch = 36;
    const ox = 46;
    const oy = 46;
    let svg = `<div class="svg-wrap"><svg width="240" height="132" viewBox="0 0 240 132" xmlns="http://www.w3.org/2000/svg" style="font-family: ui-monospace, monospace; font-size: 14px;">`;
    // b bar over cols 2,3
    svg += `<text x="${ox + cw * 3}" y="15" text-anchor="middle" font-weight="bold" fill="#111827">b</text>`;
    svg += `<line x1="${ox + cw * 2 + 2}" y1="21" x2="${ox + cw * 4 - 2}" y2="21" stroke="#111827" stroke-width="1.6"/>`;
    // a bar over cols 1,2
    svg += `<text x="${ox + cw * 2}" y="31" text-anchor="middle" font-weight="bold" fill="#111827">a</text>`;
    svg += `<line x1="${ox + cw * 1 + 2}" y1="37" x2="${ox + cw * 3 - 2}" y2="37" stroke="#111827" stroke-width="1.6"/>`;
    // c label left of row 1
    svg += `<text x="20" y="${oy + ch * 1.5 + 5}" text-anchor="middle" font-weight="bold" fill="#111827">c</text>`;
    svg += `<line x1="34" y1="${oy + ch + 2}" x2="34" y2="${oy + ch * 2 - 2}" stroke="#111827" stroke-width="1.6"/>`;

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const { a, b } = colOrder[c];
        const idx = a * 4 + b * 2 + r;
        const val = cells[idx];
        const x = ox + c * cw;
        const y = oy + r * ch;
        svg += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#fff" stroke="#111827" stroke-width="1.5"/>`;
        svg += `<text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-weight="bold" font-size="16" fill="#111827">${val}</text>`;
      }
    }
    svg += '</svg></div>';
    return svg;
  };

  // Kreslení 2-úrovňového hradlového schématu (AND/OR/NAND/NOR)
  U.renderGateCircuitSvg = function (spec) {
    // spec: { g1Type, g2Type, outType, g1Inputs: [str...], g2Inputs: [str...] }
    function drawGateShape(type, x, y, w, h) {
      const cy = y + h / 2;
      const isNeg = type === 'NAND' || type === 'NOR';
      const isOr = type === 'OR' || type === 'NOR';
      let path = '';
      if (!isOr) {
        // AND / NAND
        const r = h / 2;
        path = `<path d="M ${x} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} L ${x} ${y + h} Z" fill="#fff" stroke="#111827" stroke-width="1.6"/>`;
      } else {
        // OR / NOR
        path = `<path d="M ${x} ${y} Q ${x + w * 0.65} ${y} ${x + w} ${cy} Q ${x + w * 0.65} ${y + h} ${x} ${y + h} Q ${x + w * 0.28} ${cy} ${x} ${y} Z" fill="#fff" stroke="#111827" stroke-width="1.6"/>`;
      }
      if (isNeg) {
        path += `<circle cx="${x + w + 4}" cy="${cy}" r="4" fill="#fff" stroke="#111827" stroke-width="1.5"/>`;
      }
      return { svg: path, outX: x + w + (isNeg ? 8 : 0), outY: cy, inOffsetX: isOr ? x + 6 : x };
    }

    let svg = `<div class="svg-wrap"><svg width="290" height="146" viewBox="0 0 290 146" xmlns="http://www.w3.org/2000/svg" style="font-family: ui-monospace, monospace; font-size: 13px;">`;
    const g1 = drawGateShape(spec.g1Type, 68, 12, 46, 44);
    const g2 = drawGateShape(spec.g2Type, 68, 86, 46, 44);
    const gOut = drawGateShape(spec.outType, 176, 48, 48, 48);
    svg += g1.svg + g2.svg + gOut.svg;

    function drawInputs(inputs, yTop, h, inX) {
      const n = inputs.length;
      inputs.forEach((lbl, idx) => {
        const iy = yTop + ((idx + 1) * h) / (n + 1);
        svg += `<line x1="30" y1="${iy}" x2="${inX}" y2="${iy}" stroke="#111827" stroke-width="1.4"/>`;
        svg += `<text x="24" y="${iy + 4}" text-anchor="end" font-style="italic" font-weight="bold" fill="#111827">${lbl}</text>`;
      });
    }
    drawInputs(spec.g1Inputs, 12, 44, g1.inOffsetX);
    drawInputs(spec.g2Inputs, 86, 44, g2.inOffsetX);

    // Wire g1 -> gOut top input
    const outIn1Y = 48 + 48 * 0.32;
    const outIn2Y = 48 + 48 * 0.68;
    svg += `<polyline points="${g1.outX},${g1.outY} 146,${g1.outY} 146,${outIn1Y} ${gOut.inOffsetX},${outIn1Y}" fill="none" stroke="#111827" stroke-width="1.4"/>`;
    svg += `<polyline points="${g2.outX},${g2.outY} 146,${g2.outY} 146,${outIn2Y} ${gOut.inOffsetX},${outIn2Y}" fill="none" stroke="#111827" stroke-width="1.4"/>`;

    // Output wire f
    svg += `<line x1="${gOut.outX}" y1="${gOut.outY}" x2="262" y2="${gOut.outY}" stroke="#111827" stroke-width="1.5"/>`;
    svg += `<text x="268" y="${gOut.outY + 4}" font-style="italic" font-weight="bold" fill="#111827">f</text>`;
    svg += '</svg></div>';
    return svg;
  };

  // Kreslení 4-stavového Mealyho FSM grafu
  U.renderFsmSvg = function (nodes, edges, highlightIdx) {
    // nodes: 4 názvy stavů [top, right, bottom, left]
    // edges: [{ from, to, label, self?: boolean }]
    const pos = [
      { x: 210, y: 55 },   // 0: top
      { x: 350, y: 125 },  // 1: right
      { x: 210, y: 195 },  // 2: bottom
      { x: 70, y: 125 }    // 3: left
    ];
    let svg = `<div class="svg-wrap"><svg width="420" height="250" viewBox="0 0 420 250" xmlns="http://www.w3.org/2000/svg" style="font-family: system-ui, sans-serif; font-size: 12px;">
      <defs>
        <marker id="arrow-blk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1f2937"/>
        </marker>
        <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
        </marker>
      </defs>`;

    edges.forEach((e, idx) => {
      const isHi = idx === highlightIdx;
      const stroke = isHi ? '#dc2626' : '#374151';
      const sw = isHi ? '2.4' : '1.4';
      const marker = isHi ? 'url(#arrow-red)' : 'url(#arrow-blk)';
      const p1 = pos[e.from];
      const p2 = pos[e.to];
      let d = '';
      let lx = 0;
      let ly = 0;

      if (e.from === e.to) {
        // self-loop on top node (or side)
        const dir = e.from === 0 ? -1 : 1;
        const cx = p1.x;
        const cy = p1.y + dir * 20;
        d = `M ${cx - 14} ${cy} C ${cx - 24} ${cy + dir * 32}, ${cx + 24} ${cy + dir * 32}, ${cx + 14} ${cy}`;
        lx = cx;
        ly = cy + dir * 30;
      } else {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const curve = e.curve || 22;
        const sx = p1.x + ux * 34 + nx * (curve * 0.25);
        const sy = p1.y + uy * 20 + ny * (curve * 0.25);
        const ex = p2.x - ux * 36 + nx * (curve * 0.25);
        const ey = p2.y - uy * 22 + ny * (curve * 0.25);
        const mx = (sx + ex) / 2 + nx * curve;
        const my = (sy + ey) / 2 + ny * curve;
        d = `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;
        lx = (sx + ex) / 2 + nx * (curve * 0.72) + (e.dxLabel || 0);
        ly = (sy + ey) / 2 + ny * (curve * 0.72) + (e.dyLabel || 0);
      }

      svg += `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" marker-end="${marker}"/>`;
      svg += `<rect x="${lx - 38}" y="${ly - 10}" width="76" height="16" rx="4" fill="rgba(255,255,255,0.88)"/>`;
      svg += `<text x="${lx}" y="${ly + 2}" text-anchor="middle" font-weight="${isHi ? '700' : '500'}" fill="${isHi ? '#dc2626' : '#111827'}">${e.label}</text>`;
    });

    nodes.forEach((name, idx) => {
      const p = pos[idx];
      svg += `<ellipse cx="${p.x}" cy="${p.y}" rx="38" ry="20" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.8"/>`;
      svg += `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-weight="700" fill="#1e293b">${name}</text>`;
    });

    svg += '</svg></div>';
    return svg;
  };

  // Kreslení 8-bitového registru (0..7 vlevo..vpravo, MSB vlevo, LSB vpravo)
  U.renderBitRegisterSvg = function (bitsStr) {
    const bw = 34;
    const bh = 32;
    const ox = 16;
    const oy = 24;
    let svg = `<div class="svg-wrap"><svg width="308" height="84" viewBox="0 0 308 84" xmlns="http://www.w3.org/2000/svg" style="font-family: ui-monospace, monospace; font-size: 13px;">`;
    svg += `<text x="${ox + bw / 2}" y="16" text-anchor="middle" font-size="11" fill="#374151">0</text>`;
    svg += `<text x="${ox + bw * 7 + bw / 2}" y="16" text-anchor="middle" font-size="11" fill="#374151">7</text>`;
    for (let i = 0; i < 8; i++) {
      const x = ox + i * bw;
      svg += `<rect x="${x}" y="${oy}" width="${bw}" height="${bh}" fill="#fff" stroke="#111827" stroke-width="1.5"/>`;
      svg += `<text x="${x + bw / 2}" y="${oy + 21}" text-anchor="middle" font-weight="700" fill="#111827">${bitsStr[i]}</text>`;
    }
    svg += `<text x="${ox + bw / 2}" y="${oy + bh + 18}" text-anchor="middle" font-weight="700" font-size="12" fill="#111827">MSB</text>`;
    svg += `<text x="${ox + bw * 7 + bw / 2}" y="${oy + bh + 18}" text-anchor="middle" font-weight="700" font-size="12" fill="#111827">LSB</text>`;
    svg += '</svg></div>';
    return svg;
  };

  // Kreslení rozložení bitových polí IEEE 754-2008 ve stylu Úlohy 21
  U.renderIeeeFieldSvg = function (fmt) {
    const specs = {
      binary16: { k: 16, w: 5, t: 10 },
      binary32: { k: 32, w: 8, t: 23 },
      binary64: { k: 64, w: 11, t: 52 },
      binary128: { k: 128, w: 15, t: 112 }
    };
    const sp = specs[fmt] || specs.binary16;
    const msb = sp.k - 1;
    const expHi = sp.k - 2;
    const expLo = sp.t;
    const fracHi = sp.t - 1;
    const pad2 = (n) => (n < 10 ? '0' + n : String(n));

    const ox = 16;
    const oy = 26;
    const bw = 26;
    const bh = 28;
    // Struktura boxů: [S] | [expHi][...][expLo] | [fracHi][][...][][0]
    let svg = `<div class="svg-wrap"><svg width="310" height="72" viewBox="0 0 310 72" xmlns="http://www.w3.org/2000/svg" style="font-family: ui-monospace, monospace; font-size: 12px;">`;
    const cells = [
      { top: String(msb), text: '' },
      { top: String(expHi), text: '' },
      { top: '', text: '...' },
      { top: String(expLo), text: '' },
      { top: pad2(fracHi), text: '' },
      { top: '', text: '' },
      { top: '', text: '...' },
      { top: '', text: '' },
      { top: '0', text: '' }
    ];
    cells.forEach((c, idx) => {
      const x = ox + idx * bw;
      svg += `<rect x="${x}" y="${oy}" width="${bw}" height="${bh}" fill="#fff" stroke="#111827" stroke-width="1.4"/>`;
      if (c.top) {
        svg += `<text x="${x + bw / 2}" y="${oy - 6}" text-anchor="middle" font-weight="700" fill="#111827">${c.top}</text>`;
      }
      if (c.text) {
        svg += `<text x="${x + bw / 2}" y="${oy + 18}" text-anchor="middle" font-weight="700" fill="#111827">${c.text}</text>`;
      }
    });
    // Tečkované oddělovače polí S|E a E|T
    svg += `<line x1="${ox + bw}" y1="8" x2="${ox + bw}" y2="${oy + bh + 6}" stroke="#111827" stroke-width="1.2" stroke-dasharray="2,2"/>`;
    svg += `<line x1="${ox + bw * 4}" y1="8" x2="${ox + bw * 4}" y2="${oy + bh + 6}" stroke="#111827" stroke-width="1.2" stroke-dasharray="2,2"/>`;
    svg += '</svg></div>';
    return svg;
  };

  ZDS.utils = U;
})(window);
