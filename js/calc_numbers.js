(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;

  // ==================== 3. SOUSTAVY, ENDIANITA, JEDNOTKY ====================
  function gen_sys_to_dec() {
    const mode = U.randInt(0, 3);
    let numStr = '';
    let base = 2;
    let decVal = 0;
    let exp = '';

    if (mode === 0) {
      // Celé binární 6-8 bitů
      base = 2;
      decVal = U.randInt(35, 240);
      numStr = decVal.toString(2);
      const bits = numStr.split('').reverse();
      const terms = bits.map((b, i) => (b === '1' ? `2<sup>${i}</sup> (${Math.pow(2, i)})` : null)).filter(Boolean).reverse();
      exp = `Sečteme váhy jedničkových bitů: ${terms.join(' + ')} = <strong>${decVal}</strong>.`;
    } else if (mode === 1) {
      // Desetinné binární (např. 1101,001)
      base = 2;
      const intPart = U.randInt(5, 31);
      const fracBits = U.choice(['1', '01', '11', '001', '011', '101', '111']);
      numStr = intPart.toString(2) + ',' + fracBits;
      let fracVal = 0;
      const fTerms = [];
      for (let i = 0; i < fracBits.length; i++) {
        if (fracBits[i] === '1') {
          const w = Math.pow(2, -(i + 1));
          fracVal += w;
          fTerms.push(`2<sup>−${i + 1}</sup> (${w})`);
        }
      }
      decVal = intPart + fracVal;
      exp = `Celá část (${intPart.toString(2)})₂ = ${intPart}. Zlomková část: ${fTerms.join(' + ')} = ${fracVal}.<br>Celkem = <strong>${U.fmtNumCs(decVal)}</strong>.`;
    } else if (mode === 2) {
      // Základ 6, 8 nebo 16 (celé)
      base = U.choice([5, 6, 8, 16]);
      decVal = U.randInt(40, 420);
      numStr = decVal.toString(base).toUpperCase();
      const digits = numStr.split('');
      const terms = digits.map((d, i) => `${parseInt(d, base)}·${base}<sup>${digits.length - 1 - i}</sup>`);
      exp = `Rozpis podle polynomu: ${terms.join(' + ')} = <strong>${decVal}</strong>.`;
    } else {
      // Oktální desetinné (např. 76,4_8)
      base = 8;
      const intPart = U.randInt(10, 63);
      const fracDigit = U.choice([2, 4, 6]);
      numStr = intPart.toString(8) + ',' + fracDigit;
      decVal = intPart + fracDigit / 8;
      exp = `(${intPart.toString(8)})₈ = ${intPart}, zlomková část ${fracDigit} · 8<sup>−1</sup> = ${fracDigit}/8 = ${fracDigit / 8}.<br>Celkem = <strong>${U.fmtNumCs(decVal)}</strong>.`;
    }

    return {
      id: 'calc_sys_to_dec',
      topic: 'systems',
      category: 'calc',
      type: 'input',
      title: `Převod ze soustavy o základu ${base} do dekadické`,
      promptHtml: `<p>Napište dekadickou hodnotu čísla <span class="expr">(${numStr})<sub>${base}</sub></span>.${mode === 1 || mode === 3 ? ' Nezaokrouhlujte.' : ''}</p>`,
      placeholder: 'Dekadické číslo',
      expectedDisplay: U.fmtNumCs(decVal),
      check: (v) => U.eqFloat(v, decVal, 1e-9),
      hint: `Použijte polynom číselné soustavy: jednotlivé číslice násobte mocninami základu ${base} (před čárkou ${base}⁰, ${base}¹, …; za čárkou ${base}⁻¹ = 1/${base}, …).`,
      explanation: exp
    };
  }

  function gen_sys_from_dec() {
    const mode = U.randInt(0, 3);
    if (mode === 0) {
      // Trikové výrazy 2^k, 2^k - 1, 2^k + 1, N - 2^k (04.01 úlohy 6-9)
      const k = U.randInt(4, 7);
      const variant = U.randInt(0, 3);
      let label = '';
      let val = 0;
      if (variant === 0) {
        val = Math.pow(2, k);
        label = `2<sup>${k}</sup>`;
      } else if (variant === 1) {
        val = Math.pow(2, k) - 1;
        label = `(2<sup>${k}</sup> − 1)`;
      } else if (variant === 2) {
        val = Math.pow(2, k) + 1;
        label = `(2<sup>${k}</sup> + 1)`;
      } else {
        const baseN = Math.pow(2, k) + U.randInt(15, 60);
        val = baseN - Math.pow(2, k - 1);
        label = `(${baseN} − 2<sup>${k - 1}</sup>)`;
      }
      const bin = val.toString(2);
      return {
        id: 'calc_sys_dec_to_bin_trick',
        topic: 'systems',
        category: 'calc',
        type: 'input',
        title: 'Převod dekadického výrazu do binární soustavy',
        promptHtml: `<p>Převeďte dekadické číslo <span class="expr">${label}</span> do binární soustavy.</p>`,
        placeholder: 'Binární číslo',
        expectedDisplay: bin,
        check: (v) => U.eqBin(v, bin, false),
        hint: `2^k má v binární soustavě jedničku následovanou k nulami; 2^k − 1 je tvořeno k jedničkami.`,
        explanation: `Hodnota výrazu je ${val}₁₀. Binární zápis: <strong>${bin}</strong>.`
      };
    }

    if (mode === 1) {
      // Desetinné dekadické do binární (např. 0.375, 0.875, 0.625, 0.3125)
      const fracChoices = [
        { d: '0.125', b: '0.001' },
        { d: '0.25', b: '0.01' },
        { d: '0.375', b: '0.011' },
        { d: '0.625', b: '0.101' },
        { d: '0.75', b: '0.11' },
        { d: '0.875', b: '0.111' },
        { d: '0.1875', b: '0.0011' },
        { d: '0.3125', b: '0.0101' },
        { d: '0.4375', b: '0.0111' },
        { d: '0.5625', b: '0.1001' },
        { d: '0.6875', b: '0.1011' },
        { d: '0.8125', b: '0.1101' }
      ];
      const item = U.choice(fracChoices);
      return {
        id: 'calc_sys_dec_frac_bin',
        topic: 'systems',
        category: 'calc',
        type: 'input',
        title: 'Převod desetinného čísla do binární soustavy',
        promptHtml: `<p>Převeďte dekadické desetinné číslo <span class="expr">${item.d}<sub>D</sub></span> do binární soustavy. Použijte radix tečku (nebo čárku).</p>`,
        suffixHtml: '<sub>B</sub>',
        placeholder: 'např. 0.101',
        expectedDisplay: item.b,
        check: (v) => {
          const clean = v.trim().replace(/\s+/g, '').replace(',', '.');
          return clean === item.b;
        },
        hint: 'Zlomkovou část opakovaně násobte 2: celá část před tečkou dává postupně bity zleva doprava za tečkou.',
        explanation: `Opakovaným násobením 2 dostáváme bity za desetinnou tečkou: ${item.d}<sub>D</sub> = <strong>${item.b}</strong><sub>B</sub>.`
      };
    }

    if (mode === 2) {
      // Převod do soustavy se základem b (Test 2: 7.8_D do základu 5 na 2 místa k nule)
      const b = U.choice([3, 4, 5]);
      const intVal = U.randInt(5, 25);
      const tenths = U.randInt(1, 9);
      const numStr = `${intVal}.${tenths}`;
      // Přesný výpočet v desetinách
      const intOut = intVal.toString(b);
      let rem = tenths; // reprezentuje rem / 10
      const d1 = Math.floor((rem * b) / 10);
      rem = (rem * b) % 10;
      const d2 = Math.floor((rem * b) / 10);
      let fracOut = `${d1}${d2}`.replace(/0+$/, '');
      const expected = fracOut ? `${intOut}.${fracOut}` : intOut;

      return {
        id: 'calc_sys_dec_to_base_frac',
        topic: 'systems',
        category: 'calc',
        type: 'input',
        title: `Převod do soustavy se základem ${b} (se zaokrouhlením)`,
        promptHtml: `<p>Zadané dekadické číslo převeďte do soustavy se základem <strong>${b}</strong>. Výsledek zaokrouhlete na <strong>dvě pozice ve zlomkové části směrem k nule</strong>.</p>
          <p><span class="expr">${numStr}<sub>D</sub> =</span> ?</p>`,
        suffixHtml: `<sub>${b}</sub>`,
        placeholder: 'např. 12.4',
        expectedDisplay: expected,
        check: (v) => {
          const clean = v.trim().replace(/\s+/g, '').replace(',', '.');
          const expPad = `${intOut}.${d1}${d2}`;
          return clean === expected || clean === expPad;
        },
        hint: `Celou část ${intVal} dělte se zbytkem číslem ${b}. Zlomkovou část 0.${tenths} násobte ${b} a berte celé části (jen první 2 číslice = zaokrouhlení k nule).`,
        explanation: `Celá část ${intVal}<sub>D</sub> = ${intOut}<sub>${b}</sub>.<br>
          Zlomková část: 0.${tenths} · ${b} = ${(tenths * b) / 10} (1. číslice: ${d1}); zbytek 0.${rem} · ${b} = ${(rem * b) / 10} (2. číslice: ${d2}).<br>
          Po odříznutí dalších pozic (k nule) je výsledek <strong>${expected}</strong> (případně s koncovou nulou ${intOut}.${d1}${d2}).`
      };
    }

    // Převod celého dekadického do základu 3, 4, 5 nebo 6
    const base = U.choice([3, 4, 5, 6]);
    const val = U.randInt(15, 95);
    const conv = val.toString(base);
    return {
      id: 'calc_sys_dec_to_base',
      topic: 'systems',
      category: 'calc',
      type: 'input',
      title: `Převod do soustavy se základem ${base}`,
      promptHtml: `<p>Převeďte dekadické číslo <strong>${val}</strong> do soustavy se základem <strong>${base}</strong>.</p>`,
      suffixHtml: `<sub>${base}</sub>`,
      placeholder: 'číslo',
      expectedDisplay: conv,
      check: (v) => U.eqBaseStr(v, conv),
      hint: `Dělte číslo ${val} opakovaně základem ${base} a zbytky čtěte od posledního k prvnímu.`,
      explanation: `Opakovaným dělením základem ${base} dostaneme: ${val}₁₀ = <strong>(${conv})<sub>${base}</sub></strong>.`
    };
  }

  function gen_sys_bin_oct_hex() {
    const variant = U.randInt(0, 2);
    if (variant === 0) {
      // Zkouška Úloha 9: (XX.YY)_8 -> BIN a HEX
      const oInt = [U.randInt(1, 7), U.randInt(0, 7)];
      const oFrac = [U.randInt(0, 7), U.randInt(1, 7)];
      const octStr = `${oInt[0]}${oInt[1]}.${oFrac[0]}${oFrac[1]}`;
      const binInt = (oInt[0].toString(2).padStart(3, '0') + oInt[1].toString(2).padStart(3, '0')).replace(/^0+/, '') || '0';
      const binFracFull = oFrac[0].toString(2).padStart(3, '0') + oFrac[1].toString(2).padStart(3, '0');
      const binFracTrim = binFracFull.replace(/0+$/, '');
      const binFull = `${binInt}.${binFracTrim}`;
      const binFullPadded = `${binInt}.${binFracFull}`;
      const hexInt = parseInt(binInt, 2).toString(16).toUpperCase();
      const hexFracBits = binFracFull.padEnd(8, '0');
      const hexFrac = (parseInt(hexFracBits.slice(0, 4), 2).toString(16) + parseInt(hexFracBits.slice(4, 8), 2).toString(16)).toUpperCase().replace(/0+$/, '');
      const hexFull = `${hexInt}.${hexFrac}`;

      return {
        id: 'calc_sys_oct_bin_hex',
        topic: 'systems',
        category: 'calc',
        type: 'fields',
        title: 'Převod z oktální do binární a hexadecimální soustavy',
        promptHtml: `<p>Převeďte číslo <span class="expr">(${octStr})<sub>8</sub></span> do dvojkové a hexadecimální soustavy:</p>`,
        fields: [
          {
            key: 'bin',
            labelHtml: '2 soustava:',
            suffix: '<sub>2</sub>',
            placeholder: 'např. 101110.110001',
            expectedDisplay: binFull,
            check: (v) => {
              const c = v.trim().replace(/\s+/g, '').replace(',', '.');
              return c === binFull || c === binFullPadded;
            }
          },
          {
            key: 'hex',
            labelHtml: '16 soustava:',
            suffix: '<sub>16</sub>',
            placeholder: 'např. 2E.C4',
            expectedDisplay: hexFull,
            check: (v) => {
              const c = v.trim().replace(/\s+/g, '').replace(',', '.').toUpperCase();
              return c === hexFull || c === `${hexInt}.${(parseInt(hexFracBits.slice(0, 4), 2).toString(16) + parseInt(hexFracBits.slice(4, 8), 2).toString(16)).toUpperCase()}`;
            }
          }
        ],
        hint: 'Každou oktální číslici nahraďte trojicí bitů. Pak bity přeskupujte po čtveřicích směrem od řádové tečky doleva i doprava (zprava doplňte nuly).',
        explanation: `1) Oktální číslice jako trojice bitů: ${oInt[0]}→${oInt[0].toString(2).padStart(3,'0')}, ${oInt[1]}→${oInt[1].toString(2).padStart(3,'0')} . ${oFrac[0]}→${oFrac[0].toString(2).padStart(3,'0')}, ${oFrac[1]}→${oFrac[1].toString(2).padStart(3,'0')} ⇒ <strong>${binFull}</strong>.<br>
          2) Seskupení po 4 bitech od tečky: celá část <code>${binInt.padStart(8,'0')}</code> = <code>${hexInt}</code>, zlomková část <code>${hexFracBits.slice(0,4)} ${hexFracBits.slice(4,8)}</code> = <code>${hexFrac}</code> ⇒ <strong>${hexFull}</strong>.`
      };
    }

    // Celé převody mezi BIN / OCT / HEX (04.02)
    const val = U.randInt(0x1200, 0xFFFF);
    if (variant === 1) {
      const binG = U.toBinGrouped(val, 16);
      const toOct = U.randInt(0, 1) === 1;
      const ans = toOct ? val.toString(8) : val.toString(16).toUpperCase();
      return {
        id: 'calc_sys_bin_to_oct_hex',
        topic: 'systems',
        category: 'calc',
        type: 'input',
        title: `Převod z binární do ${toOct ? 'oktální' : 'hexadecimální'} soustavy`,
        promptHtml: `<p>Převeďte číslo <span class="expr">(${binG})<sub>2</sub></span> do <strong>${toOct ? 'oktální' : 'hexadecimální'}</strong> soustavy.</p>`,
        suffixHtml: `<sub>${toOct ? 8 : 16}</sub>`,
        placeholder: toOct ? 'oktálně' : 'hexa',
        expectedDisplay: ans,
        check: (v) => toOct ? U.eqBaseStr(v, ans) : U.eqHex(v, val),
        hint: toOct ? 'Rozdělte bity po trojicích zprava doleva.' : 'Rozdělte bity po čtveřicích zprava doleva.',
        explanation: `Rozdělením bitů ${binG} po ${toOct ? 'trojicích' : 'čtveřicích'} zprava získáme <strong>(${ans})<sub>${toOct ? 8 : 16}</sub></strong>.`
      };
    }
    const octToHex = U.randInt(0, 1) === 1;
    const srcStr = octToHex ? val.toString(8) : val.toString(16).toUpperCase();
    const dstStr = octToHex ? val.toString(16).toUpperCase() : val.toString(8);
    return {
      id: 'calc_sys_oct_hex',
      topic: 'systems',
      category: 'calc',
      type: 'input',
      title: `Převod ${octToHex ? 'OCT → HEX' : 'HEX → OCT'}`,
      promptHtml: `<p>Převeďte číslo <span class="expr">(${srcStr})<sub>${octToHex ? 8 : 16}</sub></span> do <strong>${octToHex ? 'hexadecimální' : 'oktální'}</strong> soustavy.</p>`,
      suffixHtml: `<sub>${octToHex ? 16 : 8}</sub>`,
      placeholder: octToHex ? 'hexa' : 'oktálně',
      expectedDisplay: dstStr,
      check: (v) => octToHex ? U.eqHex(v, val) : U.eqBaseStr(v, dstStr),
      hint: 'Nejrychlejší cesta vede přes binární soustavu (3 bity na oktální číslici, 4 bity na hexadecimální číslici).',
      explanation: `Přes binární tvar (${U.toBinGrouped(val, 16)})₂ převedeme na <strong>(${dstStr})<sub>${octToHex ? 16 : 8}</sub></strong>.`
    };
  }

  function gen_sys_endianness() {
    const byWords = U.randInt(0, 1) === 1;
    const isLittle = U.randInt(0, 1) === 1;
    const endianName = isLittle ? 'little-endian' : 'big-endian';

    if (!byWords) {
      // 4 různé byty
      const bytes = [];
      const used = new Set();
      while (bytes.length < 4) {
        const b = U.toHex(U.randInt(0x12, 0xFE), 2);
        if (!used.has(b)) { used.add(b); bytes.push(b); }
      }
      const correct = isLittle
        ? `0x ${bytes[3]}${bytes[2]}${bytes[1]}${bytes[0]}`
        : `0x ${bytes[0]}${bytes[1]}${bytes[2]}${bytes[3]}`;
      const opp = !isLittle
        ? `0x ${bytes[3]}${bytes[2]}${bytes[1]}${bytes[0]}`
        : `0x ${bytes[0]}${bytes[1]}${bytes[2]}${bytes[3]}`;
      const rot = `0x ${bytes[2]}${bytes[3]}${bytes[0]}${bytes[1]}`;
      const pad1 = `0x ${bytes[0]}000000`;
      const pad2 = `0x 000000${bytes[0]}`;

      return U.makeMcq({
        id: 'calc_sys_endian_bytes',
        topic: 'systems',
        category: 'calc',
        title: 'Endianita — čtení po bytech',
        promptHtml: `
          <div class="ref-table-wrap"><table class="ref-table">
            <thead><tr><th>a<sub>n</sub></th><th>a<sub>n+1</sub></th><th>a<sub>n+2</sub></th><th>a<sub>n+3</sub></th></tr></thead>
            <tbody><tr><td>${bytes[0]}<sub>h</sub></td><td>${bytes[1]}<sub>h</sub></td><td>${bytes[2]}<sub>h</sub></td><td>${bytes[3]}<sub>h</sub></td></tr></tbody>
          </table></div>
          <p>Jaké 32-bitové číslo bude načteno z adresy <strong>a<sub>n</sub></strong>, jestliže se při ukládání do paměti <strong>po bytech</strong> uplatnil princip <strong>${endianName}</strong>?</p>`,
        options: [
          { id: 'c', html: `<span class="mono">${correct}</span>`, isCorrect: true },
          { id: 'd1', html: `<span class="mono">${opp}</span>`, isCorrect: false },
          { id: 'd2', html: `<span class="mono">${rot}</span>`, isCorrect: false },
          { id: 'd3', html: `<span class="mono">${pad1}</span>`, isCorrect: false },
          { id: 'd4', html: `<span class="mono">${pad2}</span>`, isCorrect: false }
        ],
        hint: isLittle
          ? 'Little-endian: na nejnižší adrese a_n je nejméně významný byte (LSB, úplně vpravo v zápisu čísla).'
          : 'Big-endian: na nejnižší adrese a_n je nejvýznamnější byte (MSB, úplně vlevo v zápisu čísla).',
        explanation: `Při ukládání po bytech v režimu ${endianName} je na adrese a<sub>n</sub> uložen ${isLittle ? 'nejméně významný byte' : 'nejvíce významný byte'} (${bytes[0]}). Výsledné 32-bitové číslo je tedy <strong>${correct}</strong>.`
      });
    }

    // Po 16-bitových slovech (4 adresy: a_n .. a_{n+3}, 32-bitové číslo tvoří první 2 slova: a_n a a_{n+1}!)
    const words = [];
    const usedW = new Set();
    while (words.length < 4) {
      const w = U.toHex(U.randInt(0x1020, 0xFEFE), 4);
      if (!usedW.has(w)) { usedW.add(w); words.push(w); }
    }
    const correct = isLittle ? `0x ${words[1]} ${words[0]}` : `0x ${words[0]} ${words[1]}`;
    const opp = !isLittle ? `0x ${words[1]} ${words[0]}` : `0x ${words[0]} ${words[1]}`;
    const all64 = `0x ${words[0]} ${words[1]} ${words[2]} ${words[3]}`;
    const p1 = `0x 0000 ${words[0]}`;
    const p2 = `0x ${words[0]} 0000`;

    return U.makeMcq({
      id: 'calc_sys_endian_words',
      topic: 'systems',
      category: 'calc',
      title: 'Endianita — čtení po slovech',
      promptHtml: `
        <div class="ref-table-wrap"><table class="ref-table">
          <thead><tr><th>a<sub>n</sub></th><th>a<sub>n+1</sub></th><th>a<sub>n+2</sub></th><th>a<sub>n+3</sub></th></tr></thead>
          <tbody><tr><td>${words[0]}<sub>h</sub></td><td>${words[1]}<sub>h</sub></td><td>${words[2]}<sub>h</sub></td><td>${words[3]}<sub>h</sub></td></tr></tbody>
        </table></div>
        <p>Jaké 32-bitové číslo bude načteno z adresy <strong>a<sub>n</sub></strong>, jestliže se při ukládání do paměti <strong>po slovech</strong> (16 bitů) uplatnil princip <strong>${endianName}</strong>?</p>`,
      options: [
        { id: 'c', html: `<span class="mono">${correct}</span>`, isCorrect: true },
        { id: 'd1', html: `<span class="mono">${opp}</span>`, isCorrect: false },
        { id: 'd2', html: `<span class="mono">${all64}</span>`, isCorrect: false },
        { id: 'd3', html: `<span class="mono">${p1}</span>`, isCorrect: false },
        { id: 'd4', html: `<span class="mono">${p2}</span>`, isCorrect: false }
      ],
      hint: '32-bitové číslo zabírá dvě 16-bitová slova (a_n a a_{n+1}). U little-endian je na a_n nižší slovo, u big-endian vyšší slovo.',
      explanation: `Na adresách a<sub>n</sub> a a<sub>n+1</sub> leží dvě 16-bitová slova: ${words[0]} a ${words[1]}. V režimu ${endianName} je výsledné 32-bitové číslo <strong>${correct}</strong>.`
    });
  }

  function gen_sys_units() {
    const mode = U.randInt(0, 1);
    const prefixes = [
      { p: 'Ki', exp: 10 },
      { p: 'Mi', exp: 20 },
      { p: 'Gi', exp: 30 },
      { p: 'Ti', exp: 40 },
      { p: 'Pi', exp: 50 }
    ];

    if (mode === 0) {
      // 2^k bitů nebo bytů -> nejvhodnější násobná jednotka bitu nebo bytu
      const srcIsBits = U.randInt(0, 1) === 1;
      const dstIsBits = U.randInt(0, 1) === 1;
      // Ujistíme se, že při převodu bitů na byte je exponent >= 13 a celočíselný výsledek
      const k = srcIsBits && !dstIsBits ? U.randInt(13, 45) : U.randInt(12, 48);
      const totalBitsExp = srcIsBits ? k : k + 3;
      const targetUnitExp = dstIsBits ? totalBitsExp : totalBitsExp - 3;

      // Vyber nejvyšší prefix dělitelný 10 <= targetUnitExp tak, aby číslo bylo v [1..1023]
      let prefIdx = Math.floor(targetUnitExp / 10) - 1;
      if (prefIdx < 0) prefIdx = 0;
      if (prefIdx >= prefixes.length) prefIdx = prefixes.length - 1;
      const pref = prefixes[prefIdx];
      const numVal = Math.pow(2, targetUnitExp - pref.exp);
      const unitStr = dstIsBits ? `${pref.p}bit` : `${pref.p}B`;
      const unitChoices = prefixes.map((x) => dstIsBits ? `${x.p}bit` : `${x.p}B`);

      return {
        id: 'calc_sys_units_pow2',
        topic: 'systems',
        category: 'calc',
        type: 'fields',
        title: 'Datové jednotky a binární prefixy',
        promptHtml: `<p>Do odpovědi zapište údaj <span class="expr">2<sup>${k}</sup> ${srcIsBits ? 'bitů' : 'bytů'}</span>.<br>
          Zápis uveďte s <strong>celočíselnou hodnotou</strong> a s použitím nejvhodnější násobné jednotky <strong>${dstIsBits ? 'bitu' : 'bytu'} s binárním prefixem</strong>.</p>`,
        fields: [
          {
            key: 'val',
            labelHtml: 'Celočíselná hodnota:',
            placeholder: 'např. 32',
            expectedDisplay: String(numVal),
            check: (v) => U.eqInt(v, numVal)
          },
          {
            key: 'unit',
            labelHtml: `Jednotka (${unitChoices.join(' / ')}):`,
            placeholder: dstIsBits ? 'např. Mibit' : 'např. MiB',
            expectedDisplay: unitStr,
            check: (v) => v.trim().toLowerCase() === unitStr.toLowerCase() || (dstIsBits && v.trim().toLowerCase() === `${pref.p.toLowerCase()}bitů`)
          }
        ],
        hint: `1 byte = 2³ bitů. Binární prefixy rostou po 2¹⁰ (Ki = 2¹⁰, Mi = 2²⁰, Gi = 2³⁰, Ti = 2⁴⁰, Pi = 2⁵⁰).`,
        explanation: `2<sup>${k}</sup> ${srcIsBits ? 'bitů' : 'bytů'} = 2<sup>${targetUnitExp}</sup> ${dstIsBits ? 'bitů' : 'bytů'} = 2<sup>${targetUnitExp - pref.exp}</sup> · 2<sup>${pref.exp}</sup> ${dstIsBits ? 'bitů' : 'bytů'} = <strong>${numVal} ${unitStr}</strong>.`
      };
    }

    // Přenosová rychlost (04.03 úlohy 3, 5)
    const speedKib = U.choice([16, 32, 60, 64, 120, 128, 256, 512, 1024, 2048]);
    if (speedKib >= 1024) {
      const mibit = speedKib / 1024;
      const kibyte = speedKib / 8;
      const askByte = U.randInt(0, 1) === 1;
      const ansText = askByte ? `${kibyte} KiB/s` : `${mibit} Mibit/s`;
      const allOpts = askByte
        ? [`${kibyte} KiB/s`, `${kibyte * 4} KiB/s`, `${mibit} MiB/s`, `${speedKib * 2} KiB/s`, `${kibyte / 2} KiB/s`]
        : [`${mibit} Mibit/s`, `${mibit * 8} Mibit/s`, `${mibit} MiB/s`, `${speedKib / 8} Mibit/s`, `${mibit * 2} Mibit/s`];
      return U.makeMcq({
        id: 'calc_sys_speed',
        topic: 'systems',
        category: 'calc',
        title: 'Převod přenosové rychlosti',
        promptHtml: `<p>Přenosovou rychlost <strong>${speedKib} Kibit/s</strong> převeďte na údaj ${askByte ? 'v bytech za sekundu (KiB/s)' : 's vyšší násobnou jednotkou bitu'} (nezaokrouhlujte):</p>`,
        options: allOpts.map((o, i) => ({ id: 'o' + i, html: `<span class="mono">${o}</span>`, isCorrect: o === ansText })),
        hint: '1 Mi = 1024 Ki; 1 B = 8 bitů.',
        explanation: askByte
          ? `${speedKib} Kibit/s ÷ 8 = <strong>${kibyte} KiB/s</strong>.`
          : `${speedKib} Kibit/s ÷ 1024 = <strong>${mibit} Mibit/s</strong>.`
      });
    }
    const kiBs = speedKib / 8;
    const ansStr = `${U.fmtNumCs(kiBs)} KiB/s`;
    const distractors = [
      `${U.fmtNumCs(speedKib / 4)} KiB/s`,
      `${U.fmtNumCs(speedKib * 8)} KiB/s`,
      `${U.fmtNumCs(kiBs / 2)} KiB/s`,
      `${U.fmtNumCs(speedKib / 10)} KiB/s`
    ];
    const opts = [{ id: 'c', html: `<span class="mono">${ansStr}</span>`, isCorrect: true }];
    distractors.forEach((d, i) => opts.push({ id: 'd' + i, html: `<span class="mono">${d}</span>`, isCorrect: false }));
    return U.makeMcq({
      id: 'calc_sys_speed_kib',
      topic: 'systems',
      category: 'calc',
      title: 'Převod přenosové rychlosti na KiB/s',
      promptHtml: `<p>Přenosovou rychlost <strong>${speedKib} Kibit/s</strong> převeďte na KiB/s. Nezaokrouhlujte.</p>`,
      options: opts,
      hint: '1 byte (B) = 8 bitů (bit). Stačí vydělit osmi.',
      explanation: `${speedKib} Kibit/s ÷ 8 = <strong>${ansStr}</strong>.`
    });
  }

  // ==================== 4. CELÁ ČÍSLA, DOPLŇKY, BCD ====================
  function gen_int_8bit() {
    const dir = U.randInt(0, 1); // 0: dec -> bin, 1: bin -> dec
    const kinds = ['unsigned', 'sm', 'ones', 'twos', 'offset'];
    const kind = U.choice(kinds);

    if (dir === 0) {
      let dec = 0;
      let bin = '';
      let desc = '';
      let exp = '';
      if (kind === 'sm') {
        const sign = U.randInt(0, 1);
        const mag = U.randInt(5, 125);
        dec = sign ? -mag : mag;
        bin = String(sign) + U.toBin(mag, 7);
        desc = 'přímém kódu (znaménko a amplituda)';
        exp = `Znaménkový bit = ${sign}, absolutní hodnota ${mag} na 7 bitech = ${U.toBin(mag, 7)} ⇒ <strong>${bin}</strong>.`;
      } else if (kind === 'ones') {
        dec = -U.randInt(5, 120);
        const magBin = U.toBin(-dec, 8);
        bin = magBin.split('').map((b) => (b === '1' ? '0' : '1')).join('');
        desc = 'jednotkovém doplňku';
        exp = `Absolutní hodnota ${-dec} je ${magBin}. Invertujeme všechny bity ⇒ <strong>${bin}</strong>.`;
      } else if (kind === 'twos') {
        dec = -U.randInt(5, 125);
        bin = U.toBin(dec & 0xFF, 8);
        desc = 'dvojkovém doplňku';
        exp = `Absolutní hodnota ${-dec} je ${U.toBin(-dec, 8)}, bitová negace je ${U.toBin((~(-dec)) & 0xFF, 8)}, přičteme 1 ⇒ <strong>${bin}</strong>.`;
      } else if (kind === 'offset') {
        dec = U.randInt(-60, 60);
        const bias = 127;
        bin = U.toBin(dec + bias, 8);
        desc = `aditivním kódu (kód s posunutou 0) s typickou hodnotou posunutí b = ${bias}`;
        exp = `Přičteme posunutí b = ${bias}: ${dec} + ${bias} = ${dec + bias} ⇒ binárně <strong>${bin}</strong>.`;
      } else {
        dec = U.randInt(130, 250);
        bin = U.toBin(dec, 8);
        desc = 'neznaménkové reprezentaci (unsigned)';
        exp = `Číslo ${dec} převedeme přímo na 8 bitů ⇒ <strong>${bin}</strong>.`;
      }

      return {
        id: 'calc_int_dec_to_8bit',
        topic: 'integers',
        category: 'calc',
        type: 'input',
        title: 'Kódování do 8-bitového binárního tvaru',
        promptHtml: `<p>Převeďte číslo s dekadickou hodnotou <strong>(${dec > 0 && kind === 'sm' ? '+' + dec : dec})</strong> na osmibitové binární číslo v <strong>${desc}</strong>.</p>`,
        placeholder: '8 bitů (např. 11011010)',
        expectedDisplay: bin,
        check: (v) => U.eqBin(v, bin, true),
        hint: 'Zapište výsledek přesně na 8 bitů (včetně vedoucích nul).',
        explanation: exp
      };
    }

    // bin -> dec
    const byteVal = U.randInt(0x82, 0xFE);
    const bin = U.toBin(byteVal, 8);
    let dec = 0;
    let desc = '';
    let exp = '';
    if (kind === 'unsigned') {
      dec = byteVal;
      desc = 'neznaménkové číslo';
      exp = `Sečteme váhy jedničkových bitů (${bin})₂ = <strong>${dec}</strong>.`;
    } else if (kind === 'sm') {
      const mag = byteVal & 0x7F;
      dec = -mag;
      desc = 'znaménkové číslo v přímém kódu (znaménko a amplituda)';
      exp = `První bit je 1 (záporné), zbylých 7 bitů (${bin.slice(1)})₂ = ${mag} ⇒ <strong>${dec}</strong>.`;
    } else if (kind === 'offset') {
      const bias = 127;
      dec = byteVal - bias;
      desc = `znaménkové číslo v aditivním kódu (s posunutou 0) s typickou hodnotou posunutí b = ${bias}`;
      exp = `Hodnota bitů bez znaménka je ${byteVal}. Odečteme posunutí ${bias}: ${byteVal} − ${bias} = <strong>${dec}</strong>.`;
    } else if (kind === 'ones') {
      const inv = (~byteVal) & 0xFF;
      dec = -inv;
      desc = 'znaménkové číslo kódované v jednotkovém doplňku';
      exp = `První bit je 1 (záporné). Invertujeme bity: ${U.toBin(inv, 8)} = ${inv} ⇒ <strong>${dec}</strong>.`;
    } else {
      dec = byteVal - 256;
      desc = 'znaménkové číslo kódované ve dvojkovém doplňku';
      exp = `První bit je 1 (záporné). Hodnota = ${byteVal} − 256 = <strong>${dec}</strong> (nebo invertovat bity + 1).`;
    }

    return {
      id: 'calc_int_8bit_to_dec',
      topic: 'integers',
      category: 'calc',
      type: 'input',
      title: 'Dekódování 8-bitového binárního čísla',
      promptHtml: `<p>Zápis <span class="expr">(${bin})</span> reprezentuje na osmi bitech <strong>${desc}</strong>.<br>Napište dekadickou hodnotu zobrazovaného čísla.</p>`,
      placeholder: 'dekadicky',
      expectedDisplay: String(dec),
      check: (v) => U.eqInt(v, dec),
      hint: 'U všech znaménkových kódů (kromě posunutí) znamená MSB = 1 záporné číslo. U posunutí odečtěte b od neznaménkové hodnoty.',
      explanation: exp
    };
  }

  function gen_int_4_reps_hex() {
    const is8bit = U.randInt(0, 1) === 1;
    const digits = is8bit ? 2 : 1;
    const bits = is8bit ? 8 : 4;
    const absA = is8bit ? U.randInt(11, 45) : U.randInt(2, 7);
    const negA = -absA;
    // Posunutí b zvolíme tak, aby b - absA bylo v [0, 2^bits - 1]
    const b = is8bit ? U.randInt(absA + 10, absA + 60) : U.randInt(absA, absA + 4);

    const twos = ((1 << bits) - absA) & ((1 << bits) - 1);
    const sm = (1 << (bits - 1)) | absA;
    const off = (negA + b) & ((1 << bits) - 1);

    const hexAbs = U.toHex(absA, digits);
    const hexTwos = U.toHex(twos, digits);
    const hexSm = U.toHex(sm, digits);
    const hexOff = U.toHex(off, digits);

    return {
      id: 'calc_int_4_reps_hex',
      topic: 'integers',
      category: 'calc',
      type: 'fields',
      title: `4 reprezentace záporného čísla (${bits} bity v HEX)`,
      promptHtml: `<p>Je dané decimální číslo <strong>${negA}</strong>.<br>
        Stanovte hodnotu skupiny <strong>${bits} bitů</strong> jako hexa číslo (odpovídejte vždy ${is8bit ? 'dvěma hexa číslicemi' : 'jednou hexa číslicí'}), pokud uvedené číslo bude zobrazeno jako:</p>`,
      fields: [
        {
          key: 'abs',
          labelHtml: 'Absolutní hodnota:',
          suffix: '<sub>H</sub>',
          placeholder: is8bit ? '2 hexa' : '1 hexa',
          expectedDisplay: hexAbs,
          check: (v) => U.eqHex(v, absA)
        },
        {
          key: 'twos',
          labelHtml: 'Dvojkový doplněk <sup>2</sup>A:',
          suffix: '<sub>H</sub>',
          placeholder: is8bit ? '2 hexa' : '1 hexa',
          expectedDisplay: hexTwos,
          check: (v) => U.eqHex(v, twos)
        },
        {
          key: 'sm',
          labelHtml: 'Přímý kód <sup>SM</sup>A:',
          suffix: '<sub>H</sub>',
          placeholder: is8bit ? '2 hexa' : '1 hexa',
          expectedDisplay: hexSm,
          check: (v) => U.eqHex(v, sm)
        },
        {
          key: 'off',
          labelHtml: `S posunutím b = ${b}<sub>D</sub> (<sup>P</sup>A):`,
          suffix: '<sub>H</sub>',
          placeholder: is8bit ? '2 hexa' : '1 hexa',
          expectedDisplay: hexOff,
          check: (v) => U.eqHex(v, off)
        }
      ],
      hint: `Na ${bits} bitech: absolutní hodnota = ${absA}; dvojkový doplněk = 2^${bits} − ${absA}; přímý kód = MSB nastaven na 1 + amplituda (${1 << (bits - 1)} + ${absA}); s posunutím = ${negA} + ${b}.`,
      explanation: `Pro číslo ${negA} na ${bits} bitech:<br>
        • Absolutní hodnota |${negA}| = ${absA} = <strong>0x${hexAbs}</strong><br>
        • Dvojkový doplněk: ${1 << bits} − ${absA} = ${twos} = <strong>0x${hexTwos}</strong><br>
        • Přímý kód (MSB=1): ${1 << (bits - 1)} + ${absA} = ${sm} = <strong>0x${hexSm}</strong><br>
        • S posunutím b=${b}: ${negA} + ${b} = ${off} = <strong>0x${hexOff}</strong>.`
    };
  }

  function gen_int_bcd() {
    const mode = U.randInt(0, 3);
    if (mode === 0) {
      // 16-bit BCD v 10. doplňku -> dekadicky
      const mag = U.randInt(15, 950);
      const comp = 10000 - mag;
      const digits = String(comp).padStart(4, '0').split('').map(Number);
      const bcdStr = digits.map((d) => U.toBin(d, 4)).join(' ');
      return {
        id: 'calc_int_bcd_decode_10s',
        topic: 'integers',
        category: 'calc',
        type: 'input',
        title: 'Dekódování 16-bit BCD v desítkovém doplňku',
        promptHtml: `<p>Zápis <span class="expr">(${bcdStr})</span> reprezentuje na šestnácti bitech znaménkové číslo v <strong>desítkovém doplňku v BCD kódu</strong>.<br>Napište dekadickou hodnotu zobrazovaného čísla.</p>`,
        placeholder: 'např. -125',
        expectedDisplay: String(-mag),
        check: (v) => U.eqInt(v, -mag),
        hint: 'Převeďte každou čtveřici bitů na desítkovou číslici. Začíná-li 9, jde o záporné číslo: hodnotu určíte jako (číslo − 10 000), tedy devítkový doplněk každé cifry + 1.',
        explanation: `Jednotlivé BCD čtveřice dávají číslo ${digits.join('')}. Protože první číslice je 9, je číslo záporné: ${comp} − 10 000 = <strong>−${mag}</strong>.`
      };
    }
    if (mode === 1) {
      // 16-bit BCD bez znaménka -> dekadicky
      const val = U.randInt(105, 998);
      const digits = String(val).padStart(4, '0').split('').map(Number);
      const bcdStr = digits.map((d) => U.toBin(d, 4)).join(' ');
      return {
        id: 'calc_int_bcd_decode_u',
        topic: 'integers',
        category: 'calc',
        type: 'input',
        title: 'Dekódování 16-bit BCD bez znaménka',
        promptHtml: `<p>Zápis <span class="expr">(${bcdStr})</span> reprezentuje na šestnácti bitech číslo v <strong>BCD kódu bez znaménka</strong>.<br>Napište dekadickou hodnotu zobrazovaného čísla.</p>`,
        placeholder: 'např. 450',
        expectedDisplay: String(val),
        check: (v) => U.eqInt(v, val),
        hint: 'Každá čtveřice bitů představuje jednu desítkovou číslici (0–9).',
        explanation: `Jednotlivé 4-bitové skupiny kódují číslice ${digits.join(', ')} ⇒ hodnota je <strong>${val}</strong>.`
      };
    }
    if (mode === 2) {
      // Kódování záporného čísla do 16-bit BCD v desítkovém doplňku (4 číslice)
      const mag = U.randInt(4, 950);
      const compStr = String(10000 - mag).padStart(4, '0');
      return {
        id: 'calc_int_bcd_encode_10s',
        topic: 'integers',
        category: 'calc',
        type: 'input',
        title: 'Kódování do 16-bit BCD v desítkovém doplňku',
        promptHtml: `<p>Převeďte číslo s dekadickou hodnotou <strong>(−${mag})</strong> na šestnáctibitové BCD číslo v <strong>desítkovém doplňku</strong>.<br>Každou čtveřici bitů zapište pomocí decimálních číslic (4 číslice).</p>`,
        placeholder: '4 číslice (např. 9973)',
        expectedDisplay: compStr,
        check: (v) => v.trim().replace(/\s+/g, '') === compStr,
        hint: 'Na 16 bitech (4 BCD číslice) je rozsah 10⁴ = 10 000. Desítkový doplněk k −X spočítejte jako 10 000 − X (neboli devítkový doplněk + 1).',
        explanation: `10 000 − ${mag} = <strong>${compStr}</strong>.`
      };
    }
    // Zkouška Úloha 22: rozsah -9 999 až +9 999 -> 5 číslic (0x0883 -> 99117)
    const val = U.randInt(101, 999);
    const hexStr = String(val).padStart(3, '0');
    const comp5 = String(100000 - val).padStart(5, '0');
    return {
      id: 'calc_int_bcd_10s_5digit',
      topic: 'integers',
      category: 'calc',
      type: 'input',
      title: 'Desítkový doplněk BCD (rozsah −9 999 až +9 999)',
      promptHtml: `<p>Pro výpočet rozdílu čísel zobrazených v BCD kódu se používá 10. doplněk: <sup>10</sup>y = 10<sup>n+1</sup> − y = 9_doplněk(y) + 1.<br>
        Převeďte číslo v BCD kódu do desítkového doplňku při požadovaném rozsahu zobrazení od −9 999 až +9 999.<br>
        Číslo je <strong>0x${hexStr}</strong> (BCD hodnota ${val}).</p>`,
      prefixHtml: '0x',
      placeholder: '5 číslic (např. 99117)',
      expectedDisplay: `0x${comp5}`,
      check: (v) => {
        const clean = v.trim().replace(/\s+/g, '').replace(/^0x/i, '');
        return clean === comp5;
      },
      hint: 'Rozsah ±9 999 vyžaduje 4 cifry pro hodnotu + 1 cifru pro znaménko (celkem 5 cifer, tj. 10⁵ = 100 000). Počítejte 99999 − číslo + 1.',
      explanation: `Číslo ${val} na 5 BCD pozicích je 00${hexStr}. Devítkový doplněk (9−cifra): 99999 − ${val} = ${99999 - val}. Přičteme 1 ⇒ <strong>${comp5}</strong>.`
    };
  }

  // ==================== 5. ARITMETIKA, NZVC A POSUNUTÍ ====================
  function gen_arith_nzvc_4bit() {
    const useSignedPrompt = U.randInt(0, 1) === 1;
    const a = U.randInt(1, 15);
    const b = U.randInt(1, 15);
    const sumFull = a + b;
    const res = sumFull & 0xF;
    const binA = U.toBin(a, 4);
    const binB = U.toBin(b, 4);
    const binRes = U.toBin(res, 4);

    const unsignedRes = res;
    const signedRes = res >= 8 ? res - 16 : res;
    const sa = a >= 8 ? a - 16 : a;
    const sb = b >= 8 ? b - 16 : b;

    const flagN = (res >> 3) & 1;
    const flagZ = res === 0 ? 1 : 0;
    const flagC = sumFull > 15 ? 1 : 0;
    const flagV = ((~(a ^ b) & (a ^ res)) >> 3) & 1;

    const promptBody = useSignedPrompt
      ? `<p>Jsou dány čísla <em>a</em> a <em>b</em>. Pro zobrazení záporných čísel je použitý dvojkový doplněk. Vypočtěte jejich součet na 4 bity a nastavte příznaky NZVC (0 nebo 1).<br>
         Jedná se o čísla <strong>a = ${sa > 0 ? '+' + sa : sa}</strong> a <strong>b = ${sb > 0 ? '+' + sb : sb}</strong>.</p>`
      : `<p>Jsou dána čísla <em>a</em> a <em>b</em>. Vypočtěte jejich součet na 4 bity, výsledek zobrazte jako číslo bez znaménka, jako dvojkový doplněk a nastavte příznaky NZVC (0 nebo 1):</p>
         <div class="expr-block">&nbsp;${binA}<br>+${binB}</div>`;

    const fields = [];
    if (useSignedPrompt) {
      fields.push({ key: 'opA', labelHtml: `Operand a = ${sa} (4 bity binárně):`, suffix: '<sub>B</sub>', placeholder: '4 bity', expectedDisplay: binA, check: (v) => U.eqBin(v, binA, true) });
      fields.push({ key: 'opB', labelHtml: `Operand b = ${sb} (4 bity binárně):`, suffix: '<sub>B</sub>', placeholder: '4 bity', expectedDisplay: binB, check: (v) => U.eqBin(v, binB, true) });
    }
    fields.push({ key: 'sumBin', labelHtml: 'Binární součet (4 bity):', suffix: '<sub>B</sub>', placeholder: '4 bity', expectedDisplay: binRes, check: (v) => U.eqBin(v, binRes, true) });
    if (!useSignedPrompt) {
      fields.push({ key: 'uRes', labelHtml: 'Výsledek jako číslo bez znaménka:', suffix: '<sub>D</sub>', placeholder: '0..15', expectedDisplay: String(unsignedRes), check: (v) => U.eqInt(v, unsignedRes) });
      fields.push({ key: 'sRes', labelHtml: 'Výsledek jako dvojkový doplněk:', suffix: '<sub>D</sub>', placeholder: '-8..7', expectedDisplay: String(signedRes), check: (v) => U.eqInt(v, signedRes) });
    }
    fields.push(
      { key: 'N', labelHtml: 'Příznak N:', placeholder: '0/1', expectedDisplay: String(flagN), check: (v) => U.eqInt(v, flagN) },
      { key: 'Z', labelHtml: 'Příznak Z:', placeholder: '0/1', expectedDisplay: String(flagZ), check: (v) => U.eqInt(v, flagZ) },
      { key: 'V', labelHtml: 'Příznak V:', placeholder: '0/1', expectedDisplay: String(flagV), check: (v) => U.eqInt(v, flagV) },
      { key: 'C', labelHtml: 'Příznak C:', placeholder: '0/1', expectedDisplay: String(flagC), check: (v) => U.eqInt(v, flagC) }
    );

    return {
      id: 'calc_arith_nzvc_4bit',
      topic: 'arith',
      category: 'calc',
      type: 'fields',
      title: '4-bitové sčítání a příznaky NZVC',
      promptHtml: promptBody,
      fields: fields,
      hint: 'N = MSB výsledku (bit 3). Z = 1, pokud je výsledek 0000. C = přenos ven ze 4. bitu (součet ≥ 16). V = 1, pokud oba operandy mají stejný MSB, ale výsledek má opačný MSB.',
      explanation: `Sčítání: ${binA} + ${binB} = (${sumFull > 15 ? '1 ' : ''}${binRes})₂.<br>
        • Bez znaménka: ${unsignedRes}, ve 2. doplňku: ${signedRes}<br>
        • N = ${flagN} (MSB výsledku)<br>
        • Z = ${flagZ} (je výsledek 0000?)<br>
        • V = ${flagV} (operandy mají MSB ${a >> 3} a ${b >> 3}, výsledek ${flagN})<br>
        • C = ${flagC} (přenos z 4. bitu: ${a} + ${b} = ${sumFull}).`
    };
  }

  function gen_arith_bcd_or_8bit() {
    const isBcd = U.randInt(0, 1) === 1;
    if (!isBcd) {
      const a = U.randInt(-80, 60);
      const b = U.randInt(-40, 60);
      const aByte = a & 0xFF;
      const bByte = b & 0xFF;
      const sumByte = (aByte + bByte) & 0xFF;
      const resSigned = sumByte >= 128 ? sumByte - 256 : sumByte;
      return {
        id: 'calc_arith_8bit_2c',
        topic: 'arith',
        category: 'calc',
        type: 'input',
        title: 'Součet 8-bitových čísel v doplňkovém kódu',
        promptHtml: `<p>Jsou zadaná dvě osmibitová čísla v doplňkovém kódu:<br>
          <span class="expr">a = ${U.toBin(aByte, 8)}</span>, <span class="expr">b = ${U.toBin(bByte, 8)}</span>.<br>
          Určete dekadickou hodnotu součtu těchto čísel na osmibitové sčítačce.</p>`,
        placeholder: 'např. -12',
        expectedDisplay: String(resSigned),
        check: (v) => U.eqInt(v, resSigned),
        hint: 'Můžete obě čísla převést na dekadická čísla (ve 2. doplňku), sečíst je, případně zohlednit přetečení přes 8 bitů (−128..127), nebo sečíst přímo binárně.',
        explanation: `a = ${a}, b = ${b}. Binární součet na 8 bitech dává ${U.toBin(sumByte, 8)}, což ve dvojkovém doplňku odpovídá hodnotě <strong>${resSigned}</strong>.`
      };
    }

    // Součet dvou 8-bitových nebo 16-bitových znaménkových BCD čísel (06.03 úloha 5, 6)
    const is16 = U.randInt(0, 1) === 1;
    if (!is16) {
      const a = -U.randInt(1, 9);
      const b = U.randInt(1, 9);
      const encA = 100 + a; // 91..99
      const encB = b;       // 01..09
      const bcdA = `${U.toBin(Math.floor(encA / 10), 4)} ${U.toBin(encA % 10, 4)}`;
      const bcdB = `0000 ${U.toBin(encB, 4)}`;
      const sum = a + b;
      return {
        id: 'calc_arith_bcd_sum',
        topic: 'arith',
        category: 'calc',
        type: 'input',
        title: 'Součet znaménkových BCD čísel',
        promptHtml: `<p>Jsou zadaná dvě 8-bitová znaménková BCD čísla (v desítkovém doplňku):<br>
          <span class="expr">a = ${bcdA}</span><br>
          <span class="expr">b = ${bcdB}</span><br>
          Určete dekadickou hodnotu součtu těchto čísel.</p>`,
        placeholder: 'např. -3',
        expectedDisplay: String(sum),
        check: (v) => U.eqInt(v, sum),
        hint: 'Dekódujte BCD čtveřice: začíná-li 1001 (9), jde o záporné číslo v desítkovém doplňku.',
        explanation: `a = (${encA} v 10. doplňku) = ${a}; b = ${b}. Součet: ${a} + ${b} = <strong>${sum}</strong>.`
      };
    }

    const a = -U.randInt(15, 95);
    const b = U.randInt(10, 95);
    const encA = 10000 + a;
    const encB = b;
    const fmt16 = (num) => String(num).padStart(4, '0').split('').map((d) => U.toBin(Number(d), 4)).join(' ');
    const sum = a + b;
    return {
      id: 'calc_arith_bcd_sum16',
      topic: 'arith',
      category: 'calc',
      type: 'input',
      title: 'Součet 16-bitových znaménkových BCD čísel',
      promptHtml: `<p>Jsou zadaná dvě 16-bitová znaménková BCD čísla (v desítkovém doplňku):<br>
        <span class="expr">a = ${fmt16(encA)}</span><br>
        <span class="expr">b = ${fmt16(encB)}</span><br>
        Určete dekadickou hodnotu součtu těchto čísel.</p>`,
      placeholder: 'např. 15',
      expectedDisplay: String(sum),
      check: (v) => U.eqInt(v, sum),
      hint: 'Dekódujte každou čtveřici bitů jako desítkovou číslici. Čísla začínající 9 jsou v 10. doplňku (odečtěte 10 000).',
      explanation: `a = ${encA} ⇒ ${a}; b = ${encB}. Součet: ${a} + ${b} = <strong>${sum}</strong>.`
    };
  }

  function gen_arith_offset_4bit() {
    const isSub = U.randInt(0, 1) === 1;
    const b = U.randInt(5, 8);
    // Vyber A, B tak aby A+b, B+b i (A±B)+b byly v [1..14] (žádné přetečení)
    let A, B, R;
    do {
      A = U.randInt(-4, 7);
      B = U.randInt(-4, 7);
      R = isSub ? (A - B) : (A + B);
    } while (A + b < 1 || A + b > 14 || B + b < 1 || B + b > 14 || R + b < 1 || R + b > 14);

    const bA = (A + b) & 0xF;
    const bB = (B + b) & 0xF;
    const op2 = isSub ? ((~bB) & 0xF) : bB;
    const s1 = (bA + op2) & 0xF;
    const corr = isSub ? ((b + 1) & 0xF) : (((~b) + 1) & 0xF);
    const res = (s1 + corr) & 0xF;

    const binA = U.toBin(bA, 4);
    const binOp2 = U.toBin(op2, 4);
    const binS1 = U.toBin(s1, 4);
    const binCorr = U.toBin(corr, 4);
    const binRes = U.toBin(res, 4);

    return {
      id: 'calc_arith_offset_4bit',
      topic: 'arith',
      category: 'calc',
      type: 'fields',
      title: `${isSub ? 'Rozdíl' : 'Součet'} v kódu s posunutím (4 bity)`,
      promptHtml: `<p>Operace ${isSub ? 'rozdílu' : 'součtu'} při zobrazení čísel pomocí posunutí je dána vzorcem:<br>
        <span class="expr">${isSub ? '<sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B) + b + 1' : '<sup>b</sup>S = <sup>b</sup>A + <sup>b</sup>B + (~b) + 1'}</span></p>
        <p>Vypočtěte ${isSub ? 'rozdíl' : 'součet'} dvou čísel v posunutí, kde hodnota posunutí je <strong>b = ${b}</strong>.<br>
        Čísla jsou <strong>A = ${A}, B = ${B}</strong>. Všechny operace se provádějí ve <strong>4 bitech</strong> a odpovědi jsou v binárním tvaru.</p>`,
      fields: [
        { key: 'bA', labelHtml: 'operand <sup>b</sup>A:', prefix: 'B(', suffix: ')', placeholder: '4 bity', expectedDisplay: binA, check: (v) => U.eqBin(v, binA, true) },
        { key: 'op2', labelHtml: isSub ? 'operand (~<sup>b</sup>B):' : 'operand <sup>b</sup>B:', prefix: 'B(', suffix: ')', placeholder: '4 bity', expectedDisplay: binOp2, check: (v) => U.eqBin(v, binOp2, true) },
        { key: 's1', labelHtml: 'binární součet:', prefix: 'B(', suffix: ')', placeholder: '4 bity', expectedDisplay: binS1, check: (v) => U.eqBin(v, binS1, true) },
        { key: 'corr', labelHtml: isSub ? 'b + 1:' : '(~b) + 1:', prefix: 'B(', suffix: ')', placeholder: '4 bity', expectedDisplay: binCorr, check: (v) => U.eqBin(v, binCorr, true) },
        { key: 'res', labelHtml: isSub ? 'Výsledek <sup>b</sup>R:' : 'Součet <sup>b</sup>S:', prefix: 'B(', suffix: ')', placeholder: '4 bity', expectedDisplay: binRes, check: (v) => U.eqBin(v, binRes, true) }
      ],
      hint: `Nejprve spočtěte ${isSub ? '<sup>b</sup>A = A+b a <sup>b</sup>B = B+b (tu pak bitově znegujte)' : '<sup>b</sup>A = A+b a <sup>b</sup>B = B+b'}. Při sčítání ve 4 bitech přenos nad 4. bit zahazujte.`,
      explanation: `• <sup>b</sup>A = ${A} + ${b} = ${bA} = <strong>${binA}</strong><br>
        • ${isSub ? `<sup>b</sup>B = ${B} + ${b} = ${bB} (${U.toBin(bB, 4)}), po negaci ~<sup>b</sup>B = <strong>${binOp2}</strong>` : `<sup>b</sup>B = ${B} + ${b} = ${bB} = <strong>${binOp2}</strong>`}<br>
        • Binární součet (mod 16): ${binA} + ${binOp2} = <strong>${binS1}</strong><br>
        • Korekce ${isSub ? `b + 1 = ${b} + 1 = ${corr}` : `(~b) + 1 = −${b} (mod 16) = ${corr}`} = <strong>${binCorr}</strong><br>
        • Výsledek (mod 16): ${binS1} + ${binCorr} = <strong>${binRes}</strong> (což odpovídá ${R} + ${b} = ${R + b}).`
    };
  }

  ZDS.CALC_NUMBERS = [
    gen_sys_to_dec,
    gen_sys_from_dec,
    gen_sys_bin_oct_hex,
    gen_sys_endianness,
    gen_sys_units,
    gen_int_8bit,
    gen_int_4_reps_hex,
    gen_int_bcd,
    gen_arith_nzvc_4bit,
    gen_arith_bcd_or_8bit,
    gen_arith_offset_4bit
  ];
})(window);
