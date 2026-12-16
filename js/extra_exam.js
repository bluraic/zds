(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;

  // ==================== TEORIE (Z NOVÝCH FOTEK) ====================

  // Úloha 19: Standard IEEE 754-2008 uvádí formuli (-1)^S * m * b^e, kde e / S / b...
  function ex_th_ieee_formula_parts() {
    const ask = U.choice(['e', 'e', 'S', 'b']); // častěji e jako na fotce
    let correct = '';
    let exp = '';
    if (ask === 'e') {
      correct = 'je exponent v rozmezí <em>e<sub>min</sub> ≤ e ≤ e<sub>max</sub></em>';
      exp = 'Ve formuli <span class="expr">(−1)<sup>S</sup> · m · b<sup>e</sup></span> představuje malé <strong>e</strong> skutečný (neposunutý) exponent v rozmezí <em>e<sub>min</sub> ≤ e ≤ e<sub>max</sub></em>. Pozor na chyták: posunutý exponent se značí velkým <em>E</em>.';
    } else if (ask === 'S') {
      correct = 'je znaménkový bit';
      exp = 'Symbol <strong>S</strong> (sign) je znaménkový bit: pro S = 0 je číslo kladné (−1)⁰ = +1, pro S = 1 je záporné (−1)¹ = −1.';
    } else {
      correct = 'je základ číselné soustavy';
      exp = 'Symbol <strong>b</strong> (base/radix) je základ číselné soustavy (pro binární formát b = 2, pro dekadický b = 10).';
    }

    const allOpts = [
      'je znaménkový bit',
      'je posunutý exponent v rozmezí <em>e<sub>min</sub> ≤ E ≤ e<sub>max</sub></em>',
      'je základ číselné soustavy',
      'je exponent v rozmezí <em>e<sub>min</sub> ≤ e ≤ e<sub>max</sub></em>',
      'je hodnota posunutí',
      'jiná možnost'
    ];

    return U.makeMcq({
      id: 'ex_th_ieee_formula_parts',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Význam proměnných ve formuli IEEE 754-2008',
      promptHtml: `<p>Standard IEEE 754-2008 uvádí formuli:</p>
        <div class="expr-block">(−1)<sup>S</sup> · m · b<sup>e</sup></div>
        <p>kde <strong>${ask}</strong>:</p>`,
      options: allOpts.map((txt, i) => ({
        id: 'o' + i,
        html: txt,
        isCorrect: txt === correct
      })),
      hint: 'Rozlišujte: S = znaménko, m = significand, b = základ (2 nebo 10), e = skutečný (neposunutý) exponent, E = posunutý exponent.',
      explanation: exp
    });
  }

  // Fotka Qm.f: kde m + f (nebo m + f + 1) značí...
  function ex_th_qmf_m_plus_f() {
    const withSign = U.randInt(0, 1) === 1;
    const exprLabel = withSign ? 'm + f + 1' : 'm + f';
    const correct = withSign
      ? 'celkový počet bitů reálného čísla včetně znaménkového bitu.'
      : 'celkový počet bitů reálného čísla bez znaménkového bitu.';

    const allOpts = [
      'počet bitů integer části reálného čísla.',
      'celkový počet bitů reálného čísla včetně znaménkového bitu.',
      'počet bitů při převodu do dvojkového doplňku.',
      'celkový počet bitů reálného čísla bez znaménkového bitu.',
      'jiná možnost.',
      'počet bitů měřítka.'
    ];

    return U.makeMcq({
      id: 'ex_th_qmf_m_plus_f',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Počet bitů formátu Qm.f',
      promptHtml: `<p>Pro zobrazení binárních čísel v pevné řádové čárce se používá formát <strong>Qm.f</strong>, kde:</p>
        <ul><li><span class="expr">${exprLabel}</span> značí:</li></ul>`,
      options: allOpts.map((txt, i) => ({
        id: 'o' + i,
        html: txt,
        isCorrect: txt === correct
      })),
      hint: 'Ve znaménkovém Qm.f je m bitů před tečkou (celá část), f bitů za tečkou (zlomková část) a ještě 1 znaménkový bit navíc.',
      explanation: withSign
        ? 'Součet <strong>m + f + 1</strong> udává celkový počet bitů formátu Qm.f včetně znaménkového bitu.'
        : 'Součet <strong>m + f</strong> udává počet bitů celočíselné a zlomkové části dohromady, tedy celkový počet bitů reálného čísla <strong>bez znaménkového bitu</strong> (pozor na chyták: se znaménkem je to m + f + 1!).'
    });
  }

  // Úloha 14: Na každé dva sousední čtverečky Karnaughovy mapy je možné aplikovat Boolean teorém r.r.r ... = r.
  function ex_th_kmap_idempotence() {
    return U.makeMcq({
      id: 'ex_th_kmap_idempotence',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Teorém pro sousední buňky Karnaughovy mapy',
      promptHtml: '<p>Na každé dva sousední čtverečky Karnaughovy mapy je možné aplikovat Boolean teorém <span class="expr">r · r · r … = r</span>.</p>',
      options: [
        { id: 'y', html: 'Ano', isCorrect: false },
        { id: 'n', html: 'Ne', isCorrect: true }
      ],
      hint: 'Vzpomeňte si, jaký zákon umožňuje sloučit dvě sousední buňky do jedné smyčky (vypadne měnící se proměnná), vs. k čemu slouží idempotence r·r = r.',
      explanation: '<strong>Ne!</strong> Spojování dvou sousedních čtverečků využívá <strong>teorém slučování</strong> (<span class="expr">a·b + a·b\' = a</span> nebo <span class="expr">(a+b)·(a+b\') = a</span>). Zákon idempotence (<span class="expr">r·r = r</span> resp. <span class="expr">r+r = r</span>) pouze umožňuje tutéž buňku pokrýt více smyčkami najednou.'
    });
  }

  // Úloha 15: Rozsah zobrazení pro jednotkový doplněk / dvojkový doplněk / unsigned / posunutí
  function ex_th_int_range_formula() {
    const variants = [
      {
        name: "jednotkový doplněk (one's complement)",
        correct: '−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)',
        exp: "Jednotkový doplněk má dvě nuly (+0 a −0), proto je rozsah symetrický: <span class=\"expr\">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>."
      },
      {
        name: 'přímý kód (sign and magnitude)',
        correct: '−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)',
        exp: 'Přímý kód (znaménko a amplituda) má rovněž dvě nuly (+0 a −0), rozsah je tedy symetrický: <span class="expr">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>.'
      },
      {
        name: "dvojkový doplněk (two's complement)",
        correct: '−(2<sup>n−1</sup>) ≤ int ≤ +(2<sup>n−1</sup> − 1)',
        exp: 'Dvojkový doplněk má jedinou nulu, takže záporný rozsah je o jedno číslo širší: <span class="expr">−(2<sup>n−1</sup>) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>.'
      },
      {
        name: 'číslo bez znaménka (unsigned integer)',
        correct: '0 ≤ int ≤ 2<sup>n</sup> − 1',
        exp: 'Neznaménkové n-bitové číslo pokrývá hodnoty od 0 do 2<sup>n</sup> − 1.'
      },
      {
        name: 'kód s posunutím (offset binary) s hodnotou posunutí b',
        correct: '−b ≤ int ≤ +(2<sup>n</sup> − 1 − b)',
        exp: 'Od neznaménkového rozsahu 0 až 2<sup>n</sup> − 1 odečteme posunutí b, tedy <span class="expr">−b ≤ int ≤ +(2<sup>n</sup> − 1 − b)</span>.'
      }
    ];

    const v = U.choice(variants);
    const formulas = [
      '0 ≤ int ≤ 2<sup>n</sup> − 1',
      '−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup>)',
      '−b ≤ int ≤ +(2<sup>n</sup> − 1 − b)',
      '−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)',
      '−(2<sup>n−1</sup>) ≤ int ≤ +(2<sup>n−1</sup> − 1)'
    ];

    return U.makeMcq({
      id: 'ex_th_int_range_formula',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Vzorec rozsahu zobrazení na n bitech',
      promptHtml: `<p>Rozsah zobrazení pro <strong>${v.name}</strong> je dán:</p>`,
      options: formulas.map((f, i) => ({
        id: 'f' + i,
        html: `<span class="expr">${f}</span>`,
        isCorrect: f === v.correct
      })),
      hint: 'Zkontrolujte: má toto zobrazení jen jednu nulu (dvojkový doplněk), dvě nuly (přímý kód, jednotkový doplněk), nebo žádné záporné číslo (unsigned)?',
      explanation: v.exp
    });
  }

  // ==================== VÝPOČTY (Z NOVÝCH FOTEK, RANDOMIZOVANÉ) ====================

  // Úloha 22: Programovací jazyk C pozná logické a bitové operace. A = C5_H, B = 8B_H -> A & B = ?_H
  function ex_calc_c_bitwise_hex() {
    const a = U.randInt(0x15, 0xFE);
    const b = U.randInt(0x15, 0xFE);
    const op = U.choice(['&', '&', '|', '^']); // převážně & jako na fotce, ale i | a ^
    const res = op === '&' ? (a & b) : op === '|' ? (a | b) : (a ^ b);

    const aHex = U.toHex(a, 2);
    const bHex = U.toHex(b, 2);
    const rHex = U.toHex(res, 2);
    const opName = op === '&' ? 'bitový součin (AND)' : op === '|' ? 'bitový součet (OR)' : 'bitový XOR';

    return {
      id: 'ex_calc_c_bitwise_hex',
      topic: 'extra_exam',
      category: 'calc',
      type: 'input',
      title: 'Bitové operace v C na hexadecimálních číslech',
      promptHtml: `<p>Programovací jazyk C pozná logické a bitové operace.<br>
        Jsou zadaná dvě čísla <span class="expr">A = ${aHex}<sub>H</sub></span> a <span class="expr">B = ${bHex}<sub>H</sub></span>.</p>
        <p>Výsledná hodnota výrazu <span class="expr">A ${op === '&' ? '&amp;' : op} B</span> se rovná:</p>`,
      suffixHtml: '<sub>H</sub>',
      placeholder: '2 hexa (např. 81)',
      expectedDisplay: rHex,
      check: (v) => U.eqHex(v, res),
      hint: `Převeďte obě hexadecimální čísla do 8-bitového binárního tvaru a proveďte ${opName} po jednotlivých bitech.`,
      explanation: `• A = 0x${aHex} = <code>${U.toBinGrouped(a, 8)}</code><br>
        • B = 0x${bHex} = <code>${U.toBinGrouped(b, 8)}</code><br>
        • ${opName} bit po bitu: <code>${U.toBinGrouped(res, 8)}</code> = <strong>${rHex}<sub>H</sub></strong>.`
    };
  }

  // Úloha 21: Schéma polí IEEE 754-2008 -> hodnota posunutí (bias)
  function ex_calc_ieee_bias() {
    const specs = [
      { fmt: 'binary16', w: 5, bias: 15 },
      { fmt: 'binary32', w: 8, bias: 127 },
      { fmt: 'binary64', w: 11, bias: 1023 },
      { fmt: 'binary128', w: 15, bias: 16383 }
    ];
    const sp = U.choice(specs);

    return {
      id: 'ex_calc_ieee_bias',
      topic: 'extra_exam',
      category: 'calc',
      type: 'input',
      title: `Hodnota posunutí (bias) pro ${sp.fmt}`,
      promptHtml: `${U.renderIeeeFieldSvg(sp.fmt)}
        <p>Definice polí pro výměnný binární formát čísla v pohyblivé řádové čárce (<em>binary floating-point number</em>) <strong>${sp.fmt}</strong> podle IEEE 754-2008 je na obrázku.<br>
        Hodnota posunutí (<strong>bias</strong>) pro uvedený formát je:</p>`,
      suffixHtml: '(dekadické integer číslo)',
      placeholder: 'např. 15',
      expectedDisplay: String(sp.bias),
      check: (v) => U.eqInt(v, sp.bias),
      hint: 'Spočítejte z obrázku počet bitů w pole exponentu (prostřední pole) a použijte vzorec bias = 2^(w−1) − 1.',
      explanation: `Prostřední pole exponentu má šířku <strong>w = ${sp.w} bitů</strong>.<br>
        Hodnota posunutí je <span class="expr">bias = 2<sup>w−1</sup> − 1 = 2<sup>${sp.w - 1}</sup> − 1 = <strong>${sp.bias}</strong></span>.`
    };
  }

  // Úloha 4: Zapište výsledek výrazu 1 ⊕ 0 ⊕ 1 ... =
  function ex_calc_xor_chain() {
    const len = U.randInt(7, 12);
    const bits = [];
    let ones = 0;
    for (let i = 0; i < len; i++) {
      const b = U.randInt(0, 1);
      bits.push(b);
      ones += b;
    }
    const ans = ones % 2;

    return {
      id: 'ex_calc_xor_chain',
      topic: 'extra_exam',
      category: 'calc',
      type: 'input',
      title: 'Řetězec operací XOR (⊕)',
      promptHtml: `<p>Zapište výsledek výrazu (<code>0</code> nebo <code>1</code>):</p>
        <div class="expr-block">${bits.join(' ⊕ ')} =</div>`,
      placeholder: '0 nebo 1',
      expectedDisplay: String(ans),
      check: (v) => U.eqInt(v, ans),
      hint: 'Operace XOR je asociativní a komutativní: stačí spočítat počet jedniček ve výrazu (lichý počet = 1, sudý počet = 0).',
      explanation: `Ve výrazu je celkem <strong>${ones}</strong> jedniček (${ones % 2 === 1 ? 'lichý' : 'sudý'} počet).<br>
        Protože 1 ⊕ 1 = 0, výsledkem je parita počtu jedniček = <strong>${ans}</strong>.`
    };
  }

  // Úloha 6: Sestavte pro vybraný řádek minterm / maxterm přímo v pravdivostní tabulce
  function ex_calc_truth_table_term() {
    const isMin = Math.random() < 0.75; // většinou minterm jako na fotce, občas maxterm
    const rowIdx = U.randInt(0, 7);
    const bits = [
      (rowIdx >> 2) & 1, // c
      (rowIdx >> 1) & 1, // b
      rowIdx & 1         // a
    ];
    const vars = ['c', 'b', 'a'];
    const opCorrect = isMin ? 'AND' : 'OR';

    const selects = {};
    const litCorrect = [];
    vars.forEach((vname, i) => {
      const bit = bits[i];
      const usePrime = isMin ? (bit === 0) : (bit === 1);
      const corr = usePrime ? `${vname}'` : vname;
      litCorrect.push(corr);
      selects['l' + i] = {
        options: U.shuffle([vname, `${vname}'`]),
        correct: corr
      };
      if (i < vars.length - 1) {
        selects['op' + i] = {
          options: U.shuffle(['AND', 'OR']),
          correct: opCorrect
        };
      }
    });

    let rowsHtml = '';
    for (let r = 0; r < 8; r++) {
      const rStr = U.toBin(r, 3).split('').join(' ');
      if (r === rowIdx) {
        rowsHtml += `<tr class="tt-active-row"><td>${rStr}</td><td>{{l0}} {{op0}} {{l1}} {{op1}} {{l2}}</td></tr>`;
      } else {
        rowsHtml += `<tr><td>${rStr}</td><td></td></tr>`;
      }
    }

    const templateTable = `
      <p><strong>Pravdivostní tabulka</strong></p>
      <table class="tt-table">
        <thead><tr><th>c b a</th><th>Výraz pro vybraný řádek</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    return {
      id: 'ex_calc_truth_table_term',
      topic: 'extra_exam',
      category: 'calc',
      type: 'selects',
      title: `Sestavení ${isMin ? 'mintermu' : 'maxtermu'} v pravdivostní tabulce`,
      promptHtml: `<p>Sestavte pro vybraný řádek (<code>${U.toBin(rowIdx, 3)}</code>) <strong>${isMin ? 'minterm' : 'maxterm'}</strong>:</p>`,
      templateHtml: templateTable,
      selects: selects,
      hint: isMin
        ? 'Minterm spojuje proměnné přes AND. Kde má proměnná ve vybraném řádku hodnotu 0, tam ji negujeme (např. c\'), kde má 1, zůstává přímá.'
        : 'Maxterm spojuje proměnné přes OR. Kde má proměnná ve vybraném řádku hodnotu 1, tam ji negujeme, kde má 0, zůstává přímá.',
      explanation: `Pro řádek <code>c=${bits[0]}, b=${bits[1]}, a=${bits[2]}</code> (${U.toBin(rowIdx, 3)}):<br>
        ${isMin
          ? 'Aby byl součin (AND) roven 1, musíme nuly znegovat.'
          : 'Aby byl součet (OR) roven 0, musíme jedničky znegovat.'}<br>
        Výsledný ${isMin ? 'minterm' : 'maxterm'}: <strong>${litCorrect.join(` ${opCorrect} `)}</strong>.`
    };
  }

  // Úloha 9: Převeďte číslo (BD)_16 do dvojkové soustavy a dále do osmičkové soustavy (1 byte)
  function ex_calc_hex_byte_bin_oct() {
    const val = U.randInt(0x41, 0xFE); // alespoň 0x41 aby oktálně mělo 3 číslice (101..376) a binárně 8 bitů
    const hex = U.toHex(val, 2);
    const bin = U.toBin(val, 8);
    const oct = val.toString(8);

    return {
      id: 'ex_calc_hex_byte_bin_oct',
      topic: 'extra_exam',
      category: 'calc',
      type: 'fields',
      title: 'Převod HEX bytu do BIN a OCT soustavy',
      promptHtml: `<p>Převeďte číslo <span class="expr">(${hex})<sub>16</sub></span> do dvojkové soustavy a dále do osmičkové soustavy. <strong>Pro zápis do dvojkové soustavy použijte 1 byte (8 bitů).</strong></p>`,
      fields: [
        {
          key: 'bin',
          labelHtml: '2. soustava (8 bitů):',
          suffix: '<sub>2</sub>',
          placeholder: '8 bitů (např. 10111101)',
          expectedDisplay: bin,
          check: (v) => U.eqBin(v, bin, true)
        },
        {
          key: 'oct',
          labelHtml: '8. soustava:',
          suffix: '<sub>8</sub>',
          placeholder: 'oktálně (např. 275)',
          expectedDisplay: oct,
          check: (v) => {
            const c = v.trim().replace(/\s+/g, '');
            return /^[0-7]+$/.test(c) && parseInt(c, 8) === val;
          }
        }
      ],
      hint: `Každou hexadecimální číslici nahraďte 4 bity. Vzniklých 8 bitů pak rozdělte po trojicích zprava doleva (2 + 3 + 3 bity) pro převod do osmičkové soustavy.`,
      explanation: `1) (${hex})₁₆ → čtveřice bitů: <code>${bin.slice(0, 4)} ${bin.slice(4)}</code> = <strong>${bin}<sub>2</sub></strong>.<br>
        2) Rozdělení po 3 bitech zprava: <code>${bin.slice(0, 2)} ${bin.slice(2, 5)} ${bin.slice(5)}</code> = <strong>${oct}<sub>8</sub></strong>.`
    };
  }

  // Fotka: 9.8_D = ?_5 (převod desetinného čísla do základu 5 se zaokrouhlením na 2 místa k nule)
  function ex_calc_dec_to_base5_trunc() {
    const b = U.choice([5, 5, 3, 4]);
    const intVal = U.randInt(6, 29);
    const tenths = U.randInt(1, 9);
    const numStr = `${intVal}.${tenths}`;

    const intOut = intVal.toString(b);
    let rem = tenths;
    const d1 = Math.floor((rem * b) / 10);
    const rem1 = (rem * b) % 10;
    const d2 = Math.floor((rem1 * b) / 10);
    const fracTrim = `${d1}${d2}`.replace(/0+$/, '');
    const expected = fracTrim ? `${intOut}.${fracTrim}` : intOut;
    const expPadded = `${intOut}.${d1}${d2}`;

    return {
      id: 'ex_calc_dec_to_base5_trunc',
      topic: 'extra_exam',
      category: 'calc',
      type: 'input',
      title: `Převod desetinného čísla do základu ${b} (k nule)`,
      promptHtml: `<p>Zadané dekadické číslo převeďte do soustavy se základem <strong>${b}</strong>. Výsledek zaokrouhlete na <strong>dvě pozice ve zlomkové části směrem k nule</strong>.</p>
        <p><span class="expr">${numStr}<sub>D</sub> =</span> ?</p>`,
      suffixHtml: `<sub>${b}</sub>`,
      placeholder: 'např. 14.4',
      expectedDisplay: expected,
      check: (v) => {
        const clean = v.trim().replace(/\s+/g, '').replace(',', '.');
        return clean === expected || clean === expPadded;
      },
      hint: `Celou část ${intVal} dělte se zbytkem číslem ${b}. Zlomkovou část 0.${tenths} násobte ${b} dvakrát po sobě (celá část součinu dává číslici za tečkou; zbývající desetiny zahodíte).`,
      explanation: `1) Celá část: ${intVal}₁₀ = <strong>${intOut}</strong><sub>${b}</sub>.<br>
        2) Zlomková část: 0.${tenths} · ${b} = ${d1}.${rem1} (1. číslice = ${d1}); zbytek 0.${rem1} · ${b} = ${d2}.${(rem1 * b) % 10} (2. číslice = ${d2}).<br>
        Po odříznutí dalších míst (směrem k nule): <strong>${expected}<sub>${b}</sub></strong>${expected !== expPadded ? ` (nebo ${expPadded})` : ''}.`
    };
  }

  // Úloha 14 (nová): UTF-8 vlastnosti (multi-select, 4 správné odpovědi)
  function ex_th_utf8_properties() {
    return U.makeMulti({
      id: 'ex_th_utf8_properties',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Vlastnosti kódování UTF-8 (vyberte 4 správné)',
      promptHtml: '<p>Současná verze Unicode používá pro zápis Unicode pozice formát <strong>UTF-8</strong>, kde platí:<br><strong>Jsou 4 správné odpovědi.</strong></p>',
      options: [
        { id: 'c1', html: 'UTF-8 má proměnlivou délku, různý počet bytů tak, aby formát UTF-8 dokázal zakódovat celý prostor Unicode.', isCorrect: true },
        { id: 'c2', html: 'UTF-8 se vyznačuje samosynchronizující vlastností, jedná se o jednoznačné rozlišení vedoucího a následujícího bytu.', isCorrect: true },
        { id: 'c3', html: 'Počet vedoucích jedniček ve vedoucím bytu (leading byte) UTF-8 určuje celkový počet bytů v UTF-8 sekvenci.', isCorrect: true },
        { id: 'c4', html: 'UTF-8 se vyznačuje tím, že jednobytová sekvence odpovídá 7-bitovému ASCII kódu, kde nejvíce významový bit je nula.', isCorrect: true },
        { id: 'd1', html: 'UTF-8 se vyznačuje samosynchronizující vlastností, jedná se o vkládání synchronizujících bytů do UTF-8 sekvence.', isCorrect: false },
        { id: 'd2', html: 'Unicode pozice se může zapsat do formátu UTF-8 do libovolného počtu bytů.', isCorrect: false },
        { id: 'd3', html: 'UTF-8 se vyznačuje tím, že jednobytová sekvence odpovídá kódové stránce (code page) 437, která je určena pro angličtinu.', isCorrect: false },
        { id: 'd4', html: 'UTF-8 používá dva typy bytů, vedoucí a závěrečný byte (leading and trailing byte), kdy jednotlivé byty začínají pevnými prefixy.', isCorrect: false }
      ],
      hint: 'UTF-8 používá 1 až 4 byty (ne libovolný počet), první byte určuje délku počtem jedniček (pro 1 byte 0xxx xxxx = 7-bit ASCII) a další byty se jmenují continuation (10xx xxxx).',
      explanation: 'Správné 4 vlastnosti UTF-8:<br>• proměnlivá délka 1 až 4 byty pro celý Unicode prostor,<br>• samosynchronizace díky jednoznačným prefixům (leading vs. continuation byte <code>10xx xxxx</code>, nikoliv „trailing“ ani vkládání speciálních bytů),<br>• počet vedoucích jedniček v leading bytu určuje délku sekvence (110 = 2B, 1110 = 3B, 11110 = 4B),<br>• 1-bytová sekvence <code>0xxx xxxx</code> je plně kompatibilní se 7-bitovým ASCII.'
    });
  }

  // Úloha 16 (nová): Rozsah exponentu IEEE 754
  function ex_th_ieee_exp_range() {
    return U.makeMcq({
      id: 'ex_th_ieee_exp_range',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Rozsah exponentu v IEEE 754',
      promptHtml: '<p>V případě výměnné formy binárního Floating Point formátu podle IEEE 754 se používá exponent v rozsahu, který je dán:</p>',
      options: [
        { id: 'c', html: '<span class="expr">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup>)</span>', isCorrect: true },
        { id: 'd1', html: '<span class="expr">−b ≤ int ≤ +(2<sup>n−1</sup> − b)</span>', isCorrect: false },
        { id: 'd2', html: '<span class="expr">0 ≤ int ≤ 2<sup>n</sup> − 1</span>', isCorrect: false },
        { id: 'd3', html: '<span class="expr">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>', isCorrect: false },
        { id: 'd4', html: '<span class="expr">−(2<sup>n−1</sup>) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>', isCorrect: false }
      ],
      hint: 'Uložená hodnota v n-bitovém poli je 0..2^n − 1 a posunutí je b = 2^(n−1) − 1. Odečtěte b od 0 a od (2^n − 1).',
      explanation: 'Pro n-bitový exponent s posunutím b = 2<sup>n−1</sup> − 1 platí: minimum = 0 − (2<sup>n−1</sup> − 1) = <strong>−(2<sup>n−1</sup> − 1)</strong>, maximum = (2<sup>n</sup> − 1) − (2<sup>n−1</sup> − 1) = <strong>+2<sup>n−1</sup></strong>.'
    });
  }

  // Úloha 8 (nová): Polynom číselné soustavy, kde a_i ...
  function ex_th_sys_polynomial_ai() {
    const poly = '<div class="expr-block">a<sub>n−1</sub>b<sup>n−1</sup> + a<sub>n−2</sub>b<sup>n−2</sup> + … + a<sub>1</sub>b<sup>1</sup> + a<sub>0</sub>b<sup>0</sup> + a<sub>−1</sub>b<sup>−1</sup> + a<sub>−2</sub>b<sup>−2</sup> … a<sub>−m</sub>b<sup>−m</sup></div>';
    return U.makeMcq({
      id: 'ex_th_sys_polynomial_ai',
      topic: 'extra_exam',
      category: 'theory',
      title: 'Polynom číselné soustavy – rozsah a_i',
      promptHtml: `<p>Je dán polynom číselné soustavy:</p>${poly}<p>kde <em>a<sub>i</sub></em> a <em>b<sup>i</sup></em> jsou prvky polynomu, a potom <strong>a<sub>i</sub> ……</strong></p>`,
      options: [
        { id: 'c', html: 'je v rozsahu 0 až b − 1.', isCorrect: true },
        { id: 'd1', html: 'jiná možnost.', isCorrect: false },
        { id: 'd2', html: 'je v rozsahu 0 až b.', isCorrect: false },
        { id: 'd3', html: 'je v rozsahu −b až b − 1.', isCorrect: false },
        { id: 'd4', html: 'je v rozsahu n až m.', isCorrect: false }
      ],
      hint: 'Každý koeficient (číslice) v soustavě o základu b může nabývat b různých hodnot od nuly výše.',
      explanation: 'Číslice (koeficient) <em>a<sub>i</sub></em> v poziční soustavě o základu <em>b</em> je vždy v rozsahu celých čísel od <strong>0 až b − 1</strong> (např. v desítkové soustavě 0 až 9).'
    });
  }

  // Úloha 15 (nová): BCD 10. doplněk při rozsahu -99..+99, -999..+999 nebo -9999..+9999
  function ex_calc_bcd_10s_range() {
    const specs = [
      { n: 2, rangeLabel: '−99 až +99', min: 1, max: 99 },
      { n: 3, rangeLabel: '−999 až +999', min: 1, max: 999 },
      { n: 4, rangeLabel: '−9 999 až +9 999', min: 10, max: 999 }
    ];
    const sp = U.choice(specs);
    const val = U.randInt(sp.min, sp.max);
    const totalDigits = sp.n + 1;
    const mod10 = Math.pow(10, totalDigits);
    const comp = mod10 - val;
    const compStr = String(comp).padStart(totalDigits, '0');
    const bcdHex = String(val);

    return {
      id: 'ex_calc_bcd_10s_range',
      topic: 'extra_exam',
      category: 'calc',
      type: 'input',
      title: `Desítkový doplněk v BCD (rozsah ${sp.rangeLabel})`,
      promptHtml: `<p>Pro výpočet rozdílu čísel zobrazených v BCD kódu se používá 10. doplněk.<br>
        Desítkový doplněk je definován jako <span class="expr"><sup>10</sup>y = 10<sup>n+1</sup> − y</span> nebo <span class="expr"><sup>10</sup>y = 9_doplněk(y) + 1</span>.<br>
        Devítkový doplněk se dá počítat jako komplement jednotlivých číslic: 0 → 9, 1 → 8, 2 → 7, 3 → 6, …</p>
        <p>Převeďte číslo v BCD kódu do desítkového doplňku při požadovaném rozsahu zobrazení od <strong>${sp.rangeLabel}</strong>.<br>
        Číslo je <strong>0x${bcdHex}</strong>.</p>`,
      prefixHtml: '0x',
      placeholder: `${totalDigits} cifry (např. ${'9'.repeat(totalDigits - 1)}7)`,
      expectedDisplay: `0x${compStr}`,
      check: (v) => {
        const clean = v.trim().replace(/\s+/g, '').replace(/^0x/i, '').replace(/h$/i, '');
        return clean === compStr;
      },
      hint: `Rozsah ${sp.rangeLabel} má n = ${sp.n} číslic hodnoty + 1 znaménkovou číslici = celkem ${totalDigits} BCD cifry (${mod10}). Nezapomeňte doplnit vedoucí nuly před výpočtem 9-doplňku (např. ${bcdHex} → ${String(val).padStart(totalDigits, '0')})!`,
      explanation: `Pro rozsah ${sp.rangeLabel} je n = ${sp.n}, tedy používáme n + 1 = <strong>${totalDigits}</strong> BCD číslic (10<sup>${totalDigits}</sup> = ${mod10}).<br>
        Číslo 0x${bcdHex} zapsané na ${totalDigits} cifry je <code>${String(val).padStart(totalDigits, '0')}</code>.<br>
        Devítkový doplněk každé cifry: <code>${String(mod10 - 1 - val).padStart(totalDigits, '0')}</code>, přičteme 1 ⇒ <strong>0x${compStr}</strong> (pozor: vynechat vedoucí 9, např. jen ${compStr.slice(1)}, je častá chyba!).`
    };
  }

  ZDS.EXTRA_EXAM = [
    ex_th_ieee_formula_parts,
    ex_th_qmf_m_plus_f,
    ex_th_kmap_idempotence,
    ex_th_int_range_formula,
    ex_th_utf8_properties,
    ex_th_ieee_exp_range,
    ex_th_sys_polynomial_ai,
    ex_calc_c_bitwise_hex,
    ex_calc_ieee_bias,
    ex_calc_xor_chain,
    ex_calc_truth_table_term,
    ex_calc_hex_byte_bin_oct,
    ex_calc_dec_to_base5_trunc,
    ex_calc_bcd_10s_range
  ];
})(window);
