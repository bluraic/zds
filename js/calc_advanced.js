(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;

  // ==================== 6. PEVNÁ ŘÁDOVÁ ČÁRKA (Qm.f / UQm.f) ====================
  function gen_fixed_params() {
    const isSigned = U.randInt(0, 1) === 1;
    const m = U.randInt(2, 10);
    const f = U.randInt(1, 5);
    const fmt = `${isSigned ? 'Q' : 'UQ'}${m}.${f}`;

    let qType;
    if (isSigned) {
      qType = U.choice(['maxSigned', 'minSigned', 'minAbsSigned', 'resSigned']);
    } else {
      qType = U.choice(['bitWeight0', 'bitWeightF', 'msbUnsigned', 'lsbUnsigned', 'resUnsigned', 'maxUnsigned']);
    }

    let prompt = '';
    let ans = 0;
    let exp = '';

    if (qType === 'bitWeight0') {
      const pos = U.randInt(1, Math.min(4, m - 1));
      ans = Math.pow(2, pos);
      prompt = `Uveďte v odpovědi váhu bitu na pozici <strong>i = ${pos}</strong> ve formátu bez znaménka <strong>${fmt}</strong>.<br>LSB je na pozici <code>i = 0</code> (váha LSB odpovídá nejnižšímu bitu nebo indexaci od 0? Pozor: pokud LSB má i = 0, pak pozice i má váhu 2<sup>i−f</sup>; zkontrolujte indexaci!).`;
      // Abychom přesně respektovali 07.01 úlohu 1 vs 2:
      // Úloha 1: i=1, UQ3.5, LSB je na pozici i=0 -> váha 2^(1-5) = 2^(-4) = 0.0625!
      // Úloha 2: i=1, UQ7.1, LSB je na pozici i=-f -> váha 2^1 = 2!
      const lsbIsZero = U.randInt(0, 1) === 1;
      if (lsbIsZero) {
        const idx = U.randInt(1, 3);
        ans = Math.pow(2, idx - f);
        prompt = `Uveďte v odpovědi váhu bitu na pozici <strong>i = ${idx}</strong> ve formátu bez znaménka <strong>${fmt}</strong>.<br>LSB je na pozici <code>i = 0</code>.`;
        exp = `Je-li LSB na pozici i = 0 (váha 2<sup>−${f}</sup>), pak bit na pozici i = ${idx} má váhu 2<sup>${idx}−${f}</sup> = 2<sup>${idx - f}</sup> = <strong>${U.fmtNumCs(ans)}</strong>.`;
      } else {
        const idx = U.randInt(1, 4);
        ans = Math.pow(2, idx);
        prompt = `Uveďte v odpovědi váhu bitu na pozici <strong>i = ${idx}</strong> ve formátu bez znaménka <strong>${fmt}</strong>.<br>LSB je na pozici <code>i = −f</code>.`;
        exp = `Je-li LSB na pozici i = −f, pak bit na pozici i = ${idx} má přímo váhu 2<sup>${idx}</sup> = <strong>${ans}</strong>.`;
      }
    } else if (qType === 'bitWeightF' || qType === 'lsbUnsigned' || qType === 'resUnsigned' || qType === 'resSigned') {
      ans = Math.pow(2, -f);
      if (qType === 'lsbUnsigned' || qType === 'bitWeightF') {
        prompt = `Uveďte v odpovědi <strong>váhu LSB</strong> ve formátu ${isSigned ? '' : 'bez znaménka '}<strong>${fmt}</strong>.`;
        exp = `Váha nejméně významného bitu (LSB) je 2<sup>−f</sup> = 2<sup>−${f}</sup> = <strong>${U.fmtNumCs(ans)}</strong>.`;
      } else {
        prompt = `V daném formátu od sebe nelze jednoznačně rozlišit dvě hodnoty lišící se o méně než rozlišení. Uveďte v odpovědi hodnotu <strong>rozlišení</strong> pro formát ${isSigned ? '' : 'bez znaménka '}<strong>${fmt}</strong>.`;
        exp = `Rozlišení formátu je rovno váze LSB: 2<sup>−f</sup> = 2<sup>−${f}</sup> = <strong>${U.fmtNumCs(ans)}</strong>.`;
      }
    } else if (qType === 'msbUnsigned') {
      ans = Math.pow(2, m - 1);
      prompt = `Uveďte v odpovědi <strong>váhu MSB</strong> ve formátu bez znaménka <strong>${fmt}</strong>.`;
      exp = `Formát ${fmt} bez znaménka má ${m} celočíselných bitů s vahami 2<sup>0</sup> až 2<sup>${m - 1}</sup>. Váha MSB je tedy 2<sup>${m - 1}</sup> = <strong>${ans}</strong>.`;
    } else if (qType === 'maxUnsigned') {
      ans = Math.pow(2, m) - Math.pow(2, -f);
      prompt = `Uveďte v odpovědi <strong>nejvyšší hodnotu</strong> reprezentovatelného reálného čísla ve formátu bez znaménka <strong>${fmt}</strong>.`;
      exp = `Nejvyšší hodnota v UQ${m}.${f} je 2<sup>${m}</sup> − 2<sup>−${f}</sup> = ${Math.pow(2, m)} − ${U.fmtNumCs(Math.pow(2, -f))} = <strong>${U.fmtNumCs(ans)}</strong>.`;
    } else if (qType === 'maxSigned') {
      ans = Math.pow(2, m) - Math.pow(2, -f);
      prompt = `Uveďte v odpovědi <strong>nejvyšší hodnotu</strong> reprezentovatelného reálného čísla ve formátu <strong>${fmt}</strong> (se znaménkem).`;
      exp = `Ve znaménkovém Q${m}.${f} (celkem 1 + m + f bitů) je nejvyšší hodnota 2<sup>${m}</sup> − 2<sup>−${f}</sup> = ${Math.pow(2, m)} − ${U.fmtNumCs(Math.pow(2, -f))} = <strong>${U.fmtNumCs(ans)}</strong>.`;
    } else if (qType === 'minSigned') {
      ans = -Math.pow(2, m);
      prompt = `Uveďte v odpovědi <strong>nejnižší hodnotu</strong> reprezentovatelného reálného čísla ve formátu <strong>${fmt}</strong> (se znaménkem).`;
      exp = `Ve znaménkovém Q${m}.${f} má znaménkový bit váhu −2<sup>m</sup>. Nejnižší hodnota je −2<sup>${m}</sup> = <strong>${ans}</strong>.`;
    } else {
      ans = Math.pow(2, -f);
      prompt = `Uveďte v odpovědi <strong>nejnižší absolutní hodnotu</strong> reprezentovatelných nenulových reálných čísel ve formátu <strong>${fmt}</strong>.`;
      exp = `Nejmenší nenulová absolutní hodnota odpovídá kroku (rozlišení) 2<sup>−f</sup> = 2<sup>−${f}</sup> = <strong>${U.fmtNumCs(ans)}</strong>.`;
    }

    return {
      id: 'calc_fixed_params',
      topic: 'fixed',
      category: 'calc',
      type: 'input',
      title: `Parametry formátu ${fmt}`,
      promptHtml: `<p>${prompt}</p>`,
      placeholder: 'dekadicky (např. 0.25)',
      expectedDisplay: U.fmtNumCs(ans),
      check: (v) => U.eqFloat(v, ans, 1e-9),
      hint: `U formátu ${isSigned ? 'Qm.f (signed)' : 'UQm.f (unsigned)'} mají bity za tečkou váhy 2⁻¹ až 2⁻ᶠ, před tečkou 2⁰ až 2ᵐ⁻¹${isSigned ? ' a znaménkový bit má váhu −2ᵐ' : ''}.`,
      explanation: exp
    };
  }

  function gen_fixed_scale_mult() {
    const f = U.randInt(2, 5);
    const k = U.randInt(2, 18);
    const rawInt = k * Math.pow(2, f - 1); // zaručí čistý násobek 0.5
    const ans = rawInt * Math.pow(2, -f);
    return {
      id: 'calc_fixed_scale_mult',
      topic: 'fixed',
      category: 'calc',
      type: 'input',
      title: 'Výpočet hodnoty v měřítku',
      promptHtml: `<p>Kolik je <strong>${rawInt}</strong> v měřítku <span class="expr">2<sup>−${f}</sup></span>? Hodnota je:</p>`,
      suffixHtml: '<sub>D</sub>',
      placeholder: 'dekadicky',
      expectedDisplay: U.fmtNumCs(ans),
      check: (v) => U.eqFloat(v, ans, 1e-9),
      hint: `Vynásobte číslo ${rawInt} měřítkem 2^(−${f}), tj. vydělte jej ${Math.pow(2, f)}.`,
      explanation: `${rawInt} · 2<sup>−${f}</sup> = ${rawInt} / ${Math.pow(2, f)} = <strong>${U.fmtNumCs(ans)}</strong>.`
    };
  }

  function gen_fixed_byte_to_dec() {
    const f = U.choice([2, 3, 4]);
    const m = U.randInt(2, 7 - f); // tak aby m + f + 1 <= 8
    const fmt = `Q${m}.${f}`;
    // Zvolíme záporné (častěji v písemkách) nebo kladné číslo v rozsahu
    const isNeg = Math.random() < 0.7;
    const minSigned = -(1 << (m + f));
    const maxSigned = (1 << (m + f)) - 1;
    let rawSigned = isNeg ? U.randInt(minSigned, -2) : U.randInt(2, maxSigned);
    // Aby v hex reprezentaci byl byt v 8-bitovém 2. doplňku (a zároveň seděly MSB bity pro m+f+1 <= 8)
    const byteVal = rawSigned & 0xFF;
    const hex = U.toHex(byteVal, 2);
    const ans = rawSigned / Math.pow(2, f);

    return {
      id: 'calc_fixed_byte_to_dec',
      topic: 'fixed',
      category: 'calc',
      type: 'input',
      title: `Převod bytu v ${fmt} na reálné číslo`,
      promptHtml: `<p>Je daný byte a jeho hodnotu lze číst jako číslo s pevnou řádovou čárkou v <strong>Qm.f</strong> formátu (se znaménkem, doplňkový kód v rámci bytu).<br>
        Hodnotu bytu převeďte na reálné desítkové číslo.</p>
        <p>Hodnota bytu je <strong>0x${hex}</strong>, formát je <strong>${fmt}</strong>.</p>`,
      suffixHtml: '<sub>D</sub>',
      placeholder: 'např. -5.5',
      expectedDisplay: `${ans} (nebo ${U.fmtNumCs(ans)})`,
      check: (v) => U.eqFloat(v, ans, 1e-9),
      hint: `Převeďte byte 0x${hex} jako 8-bitové znaménkové číslo ve dvojkovém doplňku a výsledek vydělte 2^${f} = ${Math.pow(2, f)}.`,
      explanation: `0x${hex} = (${U.toBin(byteVal, 8)})₂. Jako 8-bitový dvojkový doplněk má celočíselnou hodnotu <strong>${rawSigned}</strong>.<br>
        Vydělíme měřítkem 2<sup>${f}</sup> = ${Math.pow(2, f)}: ${rawSigned} / ${Math.pow(2, f)} = <strong>${U.fmtNumCs(ans)}</strong>.`
    };
  }

  function gen_fixed_bin_convert() {
    const toBin = U.randInt(0, 1) === 1;
    const isSigned = U.randInt(0, 1) === 1;
    const f = U.choice([2, 3, 4, 5, 6]);
    const m = isSigned ? U.randInt(1, 5) : U.randInt(2, 5);
    const width = isSigned ? 1 + m + f : m + f;
    const fmt = `${isSigned ? 'Q' : 'UQ'}${m}.${f}`;

    let rawInt;
    if (isSigned) {
      rawInt = U.randInt(-(1 << (m + f)) + 1, -1);
    } else {
      rawInt = U.randInt(1, (1 << (m + f)) - 1);
    }
    const decVal = rawInt / Math.pow(2, f);
    const binStr = U.toBin(rawInt & ((1 << width) - 1), width);

    if (toBin) {
      return {
        id: 'calc_fixed_dec_to_bin',
        topic: 'fixed',
        category: 'calc',
        type: 'input',
        title: `Převod reálného čísla do binárního ${fmt}`,
        promptHtml: `<p>Převeďte číslo <strong>${U.fmtNumCs(decVal)}</strong> do zobrazení v pevné řádové čárce ve formátu <strong>${fmt}</strong> (${width} bitů).<br>
          Uveďte v odpovědi binární reprezentaci zobrazení (bez mezer a bez tečky).</p>`,
        placeholder: `${width} bitů`,
        expectedDisplay: binStr,
        check: (v) => U.eqBin(v, binStr, true),
        hint: `Vynásobte číslo ${U.fmtNumCs(decVal)} hodnotou 2^${f} = ${Math.pow(2, f)} a vzniklé celé číslo (${rawInt}) zapište na ${width} bitů${isSigned ? ' ve dvojkovém doplňku' : ''}.`,
        explanation: `${U.fmtNumCs(decVal)} · 2<sup>${f}</sup> = ${rawInt}. Zápis ${rawInt} na ${width} bitů${isSigned ? ' ve dvojkovém doplňku' : ''} je <strong>${binStr}</strong>.`
      };
    }

    return {
      id: 'calc_fixed_bin_to_dec',
      topic: 'fixed',
      category: 'calc',
      type: 'input',
      title: `Dekódování binárního ${fmt}`,
      promptHtml: `<p>Binární číslo <span class="expr">${binStr}</span> zobrazuje na ${width} bitech ve formátu <strong>${fmt}</strong> ${isSigned ? 'znaménkové' : 'neznaménkové'} číslo v pevné řádové čárce.<br>
        Uveďte v odpovědi hodnotu reprezentovaného reálného čísla.</p>`,
      placeholder: 'např. 3.375',
      expectedDisplay: U.fmtNumCs(decVal),
      check: (v) => U.eqFloat(v, decVal, 1e-9),
      hint: `Přečtěte ${binStr} jako ${width}-bitové ${isSigned ? 'znaménkové (2. doplněk)' : 'neznaménkové'} celé číslo a vydělte 2^${f} = ${Math.pow(2, f)}.`,
      explanation: `Celočíselná hodnota (${binStr})₂ je ${rawInt}. Vydělením 2<sup>${f}</sup> = ${Math.pow(2, f)} získáme <strong>${U.fmtNumCs(decVal)}</strong>.`
    };
  }

  function gen_fixed_arith_16bit() {
    // Projekt 2 / Zkouška Úloha 18: Q3.3 nebo Q10.4 (16-bit signed hex)
    const useQ33 = U.randInt(0, 1) === 1;
    const f = useQ33 ? 3 : 4;
    const fmt = useQ33 ? 'Q3.3' : 'Q10.4';
    const scale = Math.pow(2, f);

    // Vygeneruj dvě reálná čísla s 2 desetinnými místy tak, aby kvantizace i 2-desetinné zaokrouhlení byly jednoznačné
    function pickVal(minCents, maxCents) {
      for (let t = 0; t < 100; t++) {
        const c = U.randInt(minCents, maxCents);
        const x = c / 100;
        const scaled = x * scale;
        const frac = Math.abs(scaled - Math.floor(scaled));
        if (Math.abs(frac - 0.5) > 0.08) {
          return { x, c, q: Math.round(scaled) };
        }
      }
      return { x: 0.25, c: 25, q: Math.round(0.25 * scale) };
    }

    function fmtTwoDec(num) {
      // Přesné zaokrouhlení na 2 desetinná místa bez float šumu (pouze pro zlomky s dělením 8 nebo 16!)
      // Hodnoty q / 8 mají nejvýše 3 desetinná místa (násobky 0.125), q / 16 nejvýše 4 (násobky 0.0625).
      // Znásobíme na celočíselné desetitisíciny:
      const sign = num < 0 ? -1 : 1;
      const absTenK = Math.round(Math.abs(num) * 10000);
      const qVal = Math.floor(absTenK / 100);
      const rem = absTenK % 100;
      // Vyhýbáme se přesně 50, ale pro jistotu ties-away:
      const roundedAbs = rem >= 50 ? qVal + 1 : qVal;
      const whole = Math.floor(roundedAbs / 100);
      const dec = String(roundedAbs % 100).padStart(2, '0');
      return (sign < 0 && roundedAbs > 0 ? '-' : '') + whole + '.' + dec;
    }

    let a, b;
    for (let guard = 0; guard < 100; guard++) {
      a = useQ33 ? pickVal(-300, 300) : pickVal(-8500, 8500);
      b = useQ33 ? pickVal(-300, 300) : pickVal(-8500, 8500);
      const s = a.q + b.q;
      const d = a.q - b.q;
      const lim = useQ33 ? 63 : 16380;
      if (Math.abs(s) > lim || Math.abs(d) > lim || s === 0 || d === 0) continue;
      // Ujistíme se, že zbytek po *100 není přesně 0.5 (např. .625 -> 62.5) pokud chceme jednoznačné zaokrouhlení, nebo akceptujeme obě varianty ties-to-even i ties-away!
      break;
    }

    const qSum = a.q + b.q;
    const qDiff = a.q - b.q;
    const hexA = U.toHex(a.q & 0xFFFF, 4);
    const hexB = U.toHex(b.q & 0xFFFF, 4);
    const hexSum = U.toHex(qSum & 0xFFFF, 4);
    const hexDiff = U.toHex(qDiff & 0xFFFF, 4);

    const realSum = qSum / scale;
    const realDiff = qDiff / scale;
    const strSum = fmtTwoDec(realSum);
    const strDiff = fmtTwoDec(realDiff);

    const xStr = U.fmtNumCs(a.x.toFixed(2));
    const yStr = U.fmtNumCs(b.x.toFixed(2));

    return {
      id: 'calc_fixed_arith_16bit',
      topic: 'fixed',
      category: 'calc',
      type: 'fields',
      title: `Aritmetika ve formátu ${fmt} (16-bit HEX)`,
      promptHtml: `<p>Se zadaným formátem <strong>${fmt} (signed)</strong> proveďte následující operace pro čísla <strong>${xStr}</strong> a <strong>${yStr}</strong> (hexa tvar zapisujte vždy na 4 platné číslice, např. <code>007A</code>, v reálném tvaru zaokrouhlete na 2 desetinná místa):</p>`,
      fields: [
        { key: 'hA', labelHtml: `1. Číslo ${xStr} v hexa tvaru (${fmt}):`, placeholder: '4 hexa (např. 007A)', expectedDisplay: hexA, check: (v) => U.eqHex(v, a.q & 0xFFFF) },
        { key: 'hB', labelHtml: `2. Číslo ${yStr} v hexa tvaru (${fmt}):`, placeholder: '4 hexa', expectedDisplay: hexB, check: (v) => U.eqHex(v, b.q & 0xFFFF) },
        { key: 'hSum', labelHtml: `3. Součet čísel v hexa tvaru:`, placeholder: '4 hexa', expectedDisplay: hexSum, check: (v) => U.eqHex(v, qSum & 0xFFFF) },
        { key: 'hDiff', labelHtml: `4. Rozdíl (${xStr}) − (${yStr}) v hexa tvaru:`, placeholder: '4 hexa', expectedDisplay: hexDiff, check: (v) => U.eqHex(v, qDiff & 0xFFFF) },
        { key: 'rSum', labelHtml: `5. Výsledek součtu v reálném tvaru (2 des. místa):`, placeholder: 'např. 1.25', expectedDisplay: strSum, check: (v) => U.eqFloat(v, realSum, 0.011) },
        { key: 'rDiff', labelHtml: `6. Výsledek rozdílu v reálném tvaru (2 des. místa):`, placeholder: 'např. -0.50', expectedDisplay: strDiff, check: (v) => U.eqFloat(v, realDiff, 0.011) }
      ],
      hint: `Kvantizujte každé číslo jako round(x · 2^${f}) = round(x · ${scale}), výsledek převeďte do 16-bitového dvojkového doplňku v HEX. Reálné výsledky spočítejte jako (celočíselný výsledek) / ${scale}.`,
      explanation: `Měřítko formátu ${fmt} je 2<sup>${f}</sup> = ${scale}:<br>
        1) ${xStr} · ${scale} ≈ ${a.q} ⇒ 16-bit HEX: <strong>${hexA}</strong><br>
        2) ${yStr} · ${scale} ≈ ${b.q} ⇒ 16-bit HEX: <strong>${hexB}</strong><br>
        3) Součet: ${a.q} + (${b.q}) = ${qSum} ⇒ <strong>${hexSum}</strong><br>
        4) Rozdíl: ${a.q} − (${b.q}) = ${qDiff} ⇒ <strong>${hexDiff}</strong><br>
        5) Reálný součet: ${qSum} / ${scale} = ${realSum} ≈ <strong>${strSum}</strong><br>
        6) Reálný rozdíl: ${qDiff} / ${scale} = ${realDiff} ≈ <strong>${strDiff}</strong>.`
    };
  }

  // ==================== 7. ASCII & UNICODE ====================
  function gen_uni_ascii_encode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&*+-=?@{}';
    let txt = '';
    for (let i = 0; i < 4; i++) {
      txt += chars[U.randInt(0, chars.length - 1)];
    }
    const safeTxt = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const codes = txt.split('').map((ch) => ch.charCodeAt(0));
    const fields = codes.map((code, i) => ({
      key: 'c' + i,
      labelHtml: `Znak <code>${txt[i] === '&' ? '&amp;' : txt[i]}</code>:`,
      prefix: '0x',
      placeholder: '2 hexa',
      expectedDisplay: U.toHex(code, 2),
      check: (v) => U.eqHex(v, code)
    }));

    return {
      id: 'calc_uni_ascii_encode',
      topic: 'unicode',
      category: 'calc',
      type: 'fields',
      title: 'Kódování textu v ASCII',
      promptHtml: `${U.renderAsciiTable()}<p>Zakódujte následující text pomocí tabulky ASCII (hexadecimálně): <span class="expr">${safeTxt}</span></p>`,
      fields: fields,
      hint: 'V tabulce ASCII udává řádek první (horní) hexadecimální číslici a sloupec druhou (dolní) hexadecimální číslici.',
      explanation: `Kódy jednotlivých znaků: ${txt.split('').map((ch, i) => `'${ch}' → 0x${U.toHex(codes[i], 2)}`).join(', ')}.`
    };
  }

  function gen_uni_utf8() {
    const mode = U.randInt(0, 2);
    if (mode === 0) {
      // Kódová pozice U+XXXX -> 2-bytový UTF-8 (0x0080..0x07FF)
      const cp = U.randInt(0x0100, 0x07FF);
      const b1 = 0xC0 | (cp >> 6);
      const b2 = 0x80 | (cp & 0x3F);
      const cpHex = U.toHex(cp, 4);
      const b1Hex = U.toHex(b1, 2);
      const b2Hex = U.toHex(b2, 2);

      return {
        id: 'calc_uni_utf8_encode2',
        topic: 'unicode',
        category: 'calc',
        type: 'fields',
        title: 'Sestavení UTF-8 z kódové pozice',
        promptHtml: `${U.renderUtf8Table()}<p>Pro kódovou pozici <strong>U+${cpHex}</strong> sestavte UTF-8 formát:</p>`,
        fields: [
          { key: 'b1', labelHtml: 'Byte 1 (Leading):', prefix: '0x', placeholder: '2 hexa', expectedDisplay: b1Hex, check: (v) => U.eqHex(v, b1) },
          { key: 'b2', labelHtml: 'Byte 2 (Continuation):', prefix: '0x', placeholder: '2 hexa', expectedDisplay: b2Hex, check: (v) => U.eqHex(v, b2) }
        ],
        hint: `Rozepište 0x${cpHex} do 11 bitů (${U.toBin(cp, 11)}), horních 5 bitů vložte do šablony 110x xxxx a spodních 6 bitů do 10xx xxxx.`,
        explanation: `U+${cpHex} = (${U.toBin(cp, 11)})₂.<br>
          • Byte 1: <code>110 ${U.toBin(cp >> 6, 5)}</code> = <code>${U.toBin(b1, 8)}</code> = <strong>0x${b1Hex}</strong><br>
          • Byte 2: <code>10 ${U.toBin(cp & 0x3F, 6)}</code> = <code>${U.toBin(b2, 8)}</code> = <strong>0x${b2Hex}</strong>.`
      };
    }

    if (mode === 1) {
      // UTF-8 (2 nebo 3 byty) -> kódová pozice U+XXXX
      const is3 = U.randInt(0, 1) === 1;
      let cp, bytes;
      if (!is3) {
        cp = U.randInt(0x0100, 0x07FF);
        bytes = [0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)];
      } else {
        cp = U.randInt(0x1000, 0xCFFF);
        bytes = [0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)];
      }
      const cpHex = U.toHex(cp, 4);
      const byteStr = bytes.map((b) => '0x' + U.toHex(b, 2)).join(' ');

      return {
        id: 'calc_uni_utf8_decode',
        topic: 'unicode',
        category: 'calc',
        type: 'input',
        title: 'Dekódování UTF-8 na kódovou pozici Unicode',
        promptHtml: `${U.renderUtf8Table()}<p>Pro zápis ve formátu UTF-8 sestavte kódovou pozici v Unicode (na 4 hexa číslice):<br>
          <strong>UTF-8: ${byteStr}</strong></p>`,
        prefixHtml: 'U+',
        placeholder: '4 hexa (např. 0462)',
        expectedDisplay: cpHex,
        check: (v) => {
          const clean = v.trim().replace(/^U\+/i, '').replace(/^0x/i, '');
          return U.eqHex(clean, cp);
        },
        hint: `Převeďte byty na binární tvar, odstraňte prefixy (${is3 ? '1110, 10, 10' : '110, 10'}) a zbylé datové bity spojte do jednoho hexadecimálního čísla.`,
        explanation: `Binární byty: ${bytes.map((b) => U.toBin(b, 8)).join(' ')}.<br>
          Po odstranění řídicích prefixů získáme datové bity = <code>${U.toBin(cp, is3 ? 16 : 11)}</code> = <strong>U+${cpHex}</strong>.`
      };
    }

    // 4-bytová pozice U+1Fxxx -> konkrétní Byte k (08.01 úlohy 1-4)
    const cp = U.randInt(0x1F000, 0x1F9FF);
    const bytes = [
      0xF0 | (cp >> 18),
      0x80 | ((cp >> 12) & 0x3F),
      0x80 | ((cp >> 6) & 0x3F),
      0x80 | (cp & 0x3F)
    ];
    const which = U.randInt(0, 3); // 0..3 -> Byte 1..4
    const ansByte = bytes[which];
    const ansHex = '0x' + U.toHex(ansByte, 2);

    // Distraktory s jinými byty nebo prefixy
    const distSet = new Set([ansHex]);
    const dists = [];
    const candidates = [
      '0x' + U.toHex(bytes[(which + 1) % 4], 2),
      '0x' + U.toHex(ansByte ^ 0x10, 2),
      '0x' + U.toHex(ansByte ^ 0x04, 2),
      '0x' + U.toHex((ansByte & 0x3F) | 0xC0, 2),
      '0x' + U.toHex(ansByte ^ 0x01, 2)
    ];
    for (const c of candidates) {
      if (!distSet.has(c)) {
        distSet.add(c);
        dists.push(c);
        if (dists.length === 3) break;
      }
    }
    const opts = [{ id: 'c', html: `<span class="mono">${ansHex}</span>`, isCorrect: true }];
    dists.forEach((d, i) => opts.push({ id: 'd' + i, html: `<span class="mono">${d}</span>`, isCorrect: false }));

    return U.makeMcq({
      id: 'calc_uni_utf8_byte_k',
      topic: 'unicode',
      category: 'calc',
      type: 'mcq',
      title: `Byte ${which + 1} v UTF-8 pro 4-bytový znak`,
      promptHtml: `${U.renderUtf8Table()}<p>V odpovědi uveďte <strong>Byte ${which + 1}</strong> formátu UTF-8 pro kódovou pozici <strong>U+${U.toHex(cp, 5)}</strong>:</p>`,
      options: opts,
      hint: 'Rozepište U+1Fxxx do 21 bitů (po 6 bitech zprava: 3 + 6 + 6 + 6) a vložte do šablony 11110xxx 10xxxxxx 10xxxxxx 10xxxxxx.',
      explanation: `U+${U.toHex(cp, 5)} = ${U.toBin(cp, 21)}.<br>
        Všech 4 byty UTF-8 jsou: ${bytes.map((b, i) => `Byte ${i + 1}: 0x${U.toHex(b, 2)}`).join(', ')}.<br>
        Hledaný Byte ${which + 1} je tedy <strong>${ansHex}</strong>.`
    });
  }

  function gen_uni_utf16_surrogate() {
    const cp = U.randInt(0x10200, 0x10EFFF);
    const uPrime = cp - 0x10000;
    const w1 = 0xD800 | (uPrime >> 10);
    const w2 = 0xDC00 | (uPrime & 0x3FF);
    const cpHex = U.toHex(cp, 5);
    const w1Hex = U.toHex(w1, 4);
    const w2Hex = U.toHex(w2, 4);

    return {
      id: 'calc_uni_utf16_surrogate',
      topic: 'unicode',
      category: 'calc',
      type: 'fields',
      title: 'UTF-16 náhradní pár (RFC 2781)',
      promptHtml: `<p>Algoritmus (RFC 2781) pro sestavení formátu UTF-16 pro kódovou pozici U větší než 0xFFFF:</p>
        <ol>
          <li>Vypočti U' = U − 0x1 0000.</li>
          <li>Hodnota U' se rozdělí na horních 10 bitů (S1) a dolních 10 bitů (S2).</li>
          <li>W1 = 0xD800 | S1 (vedoucí slovo), W2 = 0xDC00 | S2 (následné slovo).</li>
        </ol>
        <p>Pro kódovou pozici <strong>U+${cpHex}</strong> sestavte UTF-16 formát:</p>`,
      fields: [
        { key: 'w1', labelHtml: 'Vedoucí slovo W1:', prefix: '0x', placeholder: '4 hexa (např. D800)', expectedDisplay: w1Hex, check: (v) => U.eqHex(v, w1) },
        { key: 'w2', labelHtml: 'Následné slovo W2:', prefix: '0x', placeholder: '4 hexa (např. DC00)', expectedDisplay: w2Hex, check: (v) => U.eqHex(v, w2) }
      ],
      hint: `Nejprve odečtěte 0x10000: U' = 0x${U.toHex(uPrime, 5)}. Rozepište U' do 20 bitů a rozdělte na 10 + 10 bitů.`,
      explanation: `1) U' = 0x${cpHex} − 0x10000 = 0x${U.toHex(uPrime, 5)} = (${U.toBin(uPrime, 20)})₂.<br>
        2) Horních 10 bitů = <code>${U.toBin(uPrime >> 10, 10)}</code> (0x${U.toHex(uPrime >> 10, 3)}) → W1 = 0xD800 + 0x${U.toHex(uPrime >> 10, 3)} = <strong>0x${w1Hex}</strong>.<br>
        3) Spodních 10 bitů = <code>${U.toBin(uPrime & 0x3FF, 10)}</code> (0x${U.toHex(uPrime & 0x3FF, 3)}) → W2 = 0xDC00 + 0x${U.toHex(uPrime & 0x3FF, 3)} = <strong>0x${w2Hex}</strong>.`
    };
  }

  function gen_uni_utf16_32_endian() {
    const mode = U.randInt(0, 3);
    if (mode === 0) {
      // UTF-16LE pro BMP pozici U+XXXX
      const cp = U.randInt(0x1200, 0x9FFF);
      const hi = (cp >> 8) & 0xFF;
      const lo = cp & 0xFF;
      if (hi === lo) return gen_uni_utf16_32_endian();
      const leHex = `0x${U.toHex(lo, 2)}${U.toHex(hi, 2)}`;
      const beHex = `0x${U.toHex(hi, 2)}${U.toHex(lo, 2)}`;
      return U.makeMcq({
        id: 'calc_uni_utf16le',
        topic: 'unicode',
        category: 'calc',
        title: 'UTF-16LE pro kódovou pozici v BMP',
        promptHtml: `<p>Uveďte v odpovědi <strong>UTF-16LE</strong> (little-endian) pro kódovou pozici <strong>U+${U.toHex(cp, 4)}</strong>:</p>`,
        options: [
          { id: 'c', html: `<span class="mono">${leHex}</span>`, isCorrect: true },
          { id: 'd1', html: `<span class="mono">${beHex}</span>`, isCorrect: false },
          { id: 'd2', html: `<span class="mono">0x${U.toHex(lo, 2)}${U.toHex(hi, 2)}0000</span>`, isCorrect: false },
          { id: 'd3', html: `<span class="mono">0xD8${U.toHex(hi, 2)}DC${U.toHex(lo, 2)}</span>`, isCorrect: false }
        ],
        hint: 'V BMP (0..0xFFFF) je kód přímo 16-bitové slovo, v Little-Endian se prohodí pořadí jeho dvou bytů.',
        explanation: `U+${U.toHex(cp, 4)} má vyšší byte 0x${U.toHex(hi, 2)} a nižší byte 0x${U.toHex(lo, 2)}. V UTF-16LE jde nižší byte první ⇒ <strong>${leHex}</strong>.`
      });
    }
    if (mode === 1) {
      // UTF-16LE surrogate pair -> U+
      const cp = U.randInt(0x10500, 0x1F8FF);
      const uPrime = cp - 0x10000;
      const w1 = 0xD800 | (uPrime >> 10);
      const w2 = 0xDC00 | (uPrime & 0x3FF);
      const leWord = (w) => U.toHex(w & 0xFF, 2) + U.toHex((w >> 8) & 0xFF, 2);
      const ans = 'U+' + U.toHex(cp, 5);
      const dist1 = 'U+' + U.toHex(cp ^ 0x0100, 5);
      const dist2 = 'U+' + U.toHex(uPrime, 5);
      const dist3 = 'U+' + U.toHex(cp ^ 0x0040, 5);
      return U.makeMcq({
        id: 'calc_uni_utf16le_decode',
        topic: 'unicode',
        category: 'calc',
        title: 'Dekódování UTF-16LE na Unicode',
        promptHtml: `<p>Doplňte v odpovědi kódovou pozici, která odpovídá ve formátu <strong>UTF-16LE</strong> kódu <span class="expr">0x${leWord(w1)} 0x${leWord(w2)}</span>:</p>`,
        options: [
          { id: 'c', html: `<span class="mono">${ans}</span>`, isCorrect: true },
          { id: 'd1', html: `<span class="mono">${dist1}</span>`, isCorrect: false },
          { id: 'd2', html: `<span class="mono">${dist2}</span>`, isCorrect: false },
          { id: 'd3', html: `<span class="mono">${dist3}</span>`, isCorrect: false }
        ],
        hint: 'Nejprve přehoďte byty v každém 16-bitovém slově (LE → BE) na W1 a W2, poté odečtěte 0xD800 a 0xDC00, spojte 10+10 bitů a přičtěte 0x10000.',
        explanation: `Přehozením bytů dostaneme W1 = 0x${U.toHex(w1, 4)}, W2 = 0x${U.toHex(w2, 4)}.<br>
          U' = ((W1 − 0xD800) &lt;&lt; 10) | (W2 − 0xDC00) = 0x${U.toHex(uPrime, 5)}. Přičteme 0x10000 ⇒ <strong>${ans}</strong>.`
      });
    }
    // UTF-32LE / UTF-32BE
    const isLE = U.randInt(0, 1) === 1;
    const cp = U.randInt(0x1200, 0x8FFF);
    const b1 = (cp >> 8) & 0xFF;
    const b0 = cp & 0xFF;
    const codeStr = isLE
      ? `0x${U.toHex(b0, 2)}${U.toHex(b1, 2)}0000`
      : `0x0000${U.toHex(b1, 2)}${U.toHex(b0, 2)}`;
    const ans = 'U+' + U.toHex(cp, 4);
    return U.makeMcq({
      id: 'calc_uni_utf32',
      topic: 'unicode',
      category: 'calc',
      type: 'mcq',
      title: `Kódová pozice z UTF-32${isLE ? 'LE' : 'BE'}`,
      promptHtml: `<p>Uveďte v odpovědi kódovou pozici, která ve formátu <strong>UTF-32${isLE ? 'LE' : 'BE'}</strong> odpovídá kódu <span class="expr">${codeStr}</span>:</p>`,
      options: [
        { id: 'c', html: `<span class="mono">${ans}</span>`, isCorrect: true },
        { id: 'd1', html: `<span class="mono">U+${U.toHex((b0 << 8) | b1, 4)}</span>`, isCorrect: false },
        { id: 'd2', html: `<span class="mono">U+${U.toHex(cp ^ 0x0100, 4)}</span>`, isCorrect: false },
        { id: 'd3', html: `<span class="mono">U+${U.toHex(cp, 4)}00</span>`, isCorrect: false }
      ],
      hint: isLE ? 'V UTF-32LE jsou 4 byty pozpátku (nejnižší byte vlevo).' : 'V UTF-32BE jsou 4 byty v přirozeném pořadí (nejvyšší byte vlevo).',
      explanation: `UTF-32 přímo kóduje hodnotu kódové pozice na 32 bitech (${isLE ? 'v Little-Endian pozpátku po bytech' : 'v Big-Endian zleva doprava'}), což dává <strong>${ans}</strong>.`
    });
  }

  // ==================== 8. IEEE 754 & ZAOKROUHLOVÁNÍ ====================
  function gen_flt_sci_to_dec() {
    const s = U.randInt(0, 1);
    const e = U.randInt(-2, 6);
    // Zvolíme 6..8 bitů za tečkou tak, aby hodnota byla přesná a pěkná
    const fracLen = e >= 3 ? U.randInt(4, 7) : U.randInt(2, 4);
    const fracInt = U.randInt(1, (1 << fracLen) - 1) | 1; // končí 1
    const fracStr = U.toBin(fracInt, fracLen);
    const groupedFrac = fracStr.length > 4 ? fracStr.slice(0, 4) + ' ' + fracStr.slice(4) : fracStr;
    const significand = 1 + fracInt / Math.pow(2, fracLen);
    const val = (s ? -1 : 1) * significand * Math.pow(2, e);

    return {
      id: 'calc_flt_sci_to_dec',
      topic: 'float',
      category: 'calc',
      type: 'input',
      title: 'Převod z vědeckého zápisu FP na dekadické číslo',
      promptHtml: `<p>Číslo v pohyblivé řádové čárce je zadané ve tvaru:<br>
        <span class="expr">(−1)<sup>s</sup> × b<sup>e</sup> × m = (−1)<sup>${s}</sup> × 2<sup>${e}</sup> × 1,${groupedFrac}</span></p>
        <p>Určete dekadickou hodnotu čísla.</p>`,
      placeholder: 'dekadicky',
      expectedDisplay: U.fmtNumCs(val),
      check: (v) => U.eqFloat(v, val, 1e-9),
      hint: `Posuňte binární řádovou čárku o ${e >= 0 ? e + ' míst doprava' : (-e) + ' míst doleva'} a sečtěte váhy bitů.`,
      explanation: `Znaménko = ${s ? '−' : '+'}, exponent e = ${e}.<br>
        1,${fracStr} × 2<sup>${e}</sup> = ${U.fmtNumCs(significand)} × ${Math.pow(2, e)} = <strong>${U.fmtNumCs(val)}</strong>.`
    };
  }

  function gen_flt_dec_to_sci() {
    const s = U.randInt(0, 1);
    const e = U.randInt(1, 5);
    const fracLen = U.randInt(2, 4);
    const fracInt = U.randInt(1, (1 << fracLen) - 1) | 1;
    const fracStr = U.toBin(fracInt, fracLen);
    const val = (s ? -1 : 1) * (1 + fracInt / Math.pow(2, fracLen)) * Math.pow(2, e);
    const mStr = '1,' + fracStr;

    return {
      id: 'calc_flt_dec_to_sci',
      topic: 'float',
      category: 'calc',
      type: 'fields',
      title: 'Normalizovaný vědecký zápis FP',
      promptHtml: `<p>Dekadické číslo <strong>${U.fmtNumCs(val)}</strong> má být převedeno na binární číslo v pohyblivé řádové čárce.<br>
        Určete hodnoty <code>s</code>, <code>e</code>, <code>m</code> pro normalizovaný vědecký zápis ve tvaru <span class="expr">(−1)<sup>s</sup> × 2<sup>e</sup> × m</span>:</p>`,
      fields: [
        { key: 's', labelHtml: 'Znaménko s (0 nebo 1):', placeholder: '0 nebo 1', expectedDisplay: String(s), check: (v) => U.eqInt(v, s) },
        { key: 'e', labelHtml: 'Exponent e (dekadicky):', placeholder: 'celé číslo', expectedDisplay: String(e), check: (v) => U.eqInt(v, e) },
        {
          key: 'm',
          labelHtml: 'Normalizovaná mantisa m (binárně, tvar 1,xxxx):',
          placeholder: 'např. 1,101',
          expectedDisplay: mStr,
          check: (v) => {
            const clean = v.trim().replace(/\s+/g, '').replace(',', '.');
            return clean === ('1.' + fracStr);
          }
        }
      ],
      hint: 'Převeďte absolutní hodnotu čísla do binární soustavy a posuňte řádovou čárku tak, aby před ní zbyla právě jedna jednička (1,...).',
      explanation: `|${U.fmtNumCs(val)}| binárně = <strong>${( (1 << fracLen) | fracInt ).toString(2).slice(0, e + 1)}${fracLen > e ? ',' + ( (1 << fracLen) | fracInt ).toString(2).slice(e + 1) : ''}</strong>.<br>
        Normalizací na <code>1,…</code> získáme: s = <strong>${s}</strong>, e = <strong>${e}</strong>, m = <strong>${mStr}</strong>.`
    };
  }

  function gen_flt_bin16_to_dec() {
    const s = U.randInt(0, 1);
    const e = U.randInt(-4, 5);
    const E = e + 15; // 11..20 -> normální číslo
    // 10 bitů pole T, z toho horní 3-4 bity mohou být nenulové
    const topBits = U.randInt(1, 15);
    const T = topBits << 6;
    const binE = U.toBin(E, 5);
    const binT = U.toBin(T, 10);
    const groupedT = binT.slice(0, 2) + ' ' + binT.slice(2, 6) + ' ' + binT.slice(6);

    const signif = 1 + T / 1024;
    const val = (s ? -1 : 1) * signif * Math.pow(2, e);
    const mBinStr = ('1.' + binT).replace(/0+$/, '');

    const askSci = U.randInt(0, 1) === 1;
    if (askSci) {
      return {
        id: 'calc_flt_bin16_to_sci',
        topic: 'float',
        category: 'calc',
        type: 'fields',
        title: 'Čtení formátu binary16 (vědecký zápis)',
        promptHtml: `${U.renderIeeeTable()}<p>Uvedený 16-bitový binární formát čísla v pohyblivé řádové čárce představuje číslo:<br>
          <span class="expr-block">${s} &nbsp; ${binE} &nbsp; ${groupedT}</span></p>
          <p>Doplňte hodnotu ve tvaru znaménko (+/-), significand (bin), exponent (dec):</p>`,
        fields: [
          {
            key: 'sign',
            labelHtml: 'Znaménko (+/-):',
            placeholder: '+ nebo -',
            expectedDisplay: s ? '-' : '+',
            check: (v) => v.trim() === (s ? '-' : '+')
          },
          {
            key: 'sig',
            labelHtml: 'Significand m (binárně):',
            suffix: '<sub>B</sub>',
            placeholder: 'např. 1.101',
            expectedDisplay: mBinStr,
            check: (v) => {
              const clean = v.trim().replace(/\s+/g, '').replace(',', '.').replace(/0+$/, '');
              return clean === mBinStr;
            }
          },
          {
            key: 'exp',
            labelHtml: 'Mocnina e u 2<sup>e</sup> (dekadicky):',
            suffix: '<sub>D</sub>',
            placeholder: 'např. -2',
            expectedDisplay: String(e),
            check: (v) => U.eqInt(v, e)
          }
        ],
        hint: `S = ${s}; exponent E = (${binE})₂ = ${E}, odečtěte bias 15; k poli T přidejte skrytý bit 1 před tečku.`,
        explanation: `S = ${s} (${s ? '−' : '+'}), E = ${E} ⇒ e = ${E} − 15 = <strong>${e}</strong>.<br>
          Significand se skrytou jedničkou: <strong>${mBinStr}</strong>.`
      };
    }

    return {
      id: 'calc_flt_bin16_to_dec',
      topic: 'float',
      category: 'calc',
      type: 'input',
      title: 'Převod binary16 na dekadickou hodnotu',
      promptHtml: `${U.renderIeeeTable()}<p>Stanovte dekadickou hodnotu čísla zadaného ve formátu <strong>binary16</strong>:</p>
        <div class="expr-block">${s} &nbsp; ${binE} &nbsp; ${groupedT}</div>`,
      placeholder: 'dekadicky',
      expectedDisplay: U.fmtNumCs(val),
      check: (v) => U.eqFloat(v, val, 1e-9),
      hint: `Bias pro binary16 je 15. Spočítejte e = E − 15, přidejte skrytou jedničku před T (1,${binT}) a vynásobte (−1)^s · 2^e.`,
      explanation: `• S = ${s} ⇒ znaménko ${s ? '−' : '+'}<br>
        • E = (${binE})₂ = ${E} ⇒ e = ${E} − 15 = ${e}<br>
        • m = ${mBinStr} = ${U.fmtNumCs(signif)}<br>
        • Hodnota = ${s ? '−' : ''}${U.fmtNumCs(signif)} · 2<sup>${e}</sup> = <strong>${U.fmtNumCs(val)}</strong>.`
    };
  }

  function gen_flt_to_bin16_hex() {
    const s = U.randInt(0, 1);
    const e = U.randInt(-5, 4);
    const E = e + 15;
    const top6 = U.randInt(1, 31) * 2; // pěkné 5-bitové zlomky v T
    const T = top6 << 4;
    const val = (s ? -1 : 1) * (1 + T / 1024) * Math.pow(2, e);
    const word16 = (s << 15) | (E << 10) | T;
    const ansHex = U.toHex(word16, 4);

    // Připravíme jako input nebo MCQ (v písemkách bývá obojí, uděláme přesný input s 0x prefixem!)
    return {
      id: 'calc_flt_to_bin16_hex',
      topic: 'float',
      category: 'calc',
      type: 'input',
      title: 'Převod dekadického čísla do binary16 (HEX)',
      promptHtml: `${U.renderIeeeTable()}<p>Převeďte dekadické číslo <strong>${U.fmtNumCs(val)}</strong> do formátu <strong>binary16</strong>.<br>
        Odpověď uveďte hexadecimálně (4 hexa číslice).</p>`,
      prefixHtml: '0x',
      placeholder: '4 hexa (např. 3840)',
      expectedDisplay: `0x${ansHex}`,
      check: (v) => U.eqHex(v, word16),
      hint: `1) Převeďte |${U.fmtNumCs(val)}| do binárního normalizovaného tvaru 1,… × 2^e. 2) Spočítejte E = e + 15. 3) Složte 16 bitů: [S (1b)][E (5b)][T (10b)] a převeďte do HEX.`,
      explanation: `• Znaménko S = ${s}<br>
        • Normalizovaný zápis: 1,${U.toBin(T, 10).replace(/0+$/, '') || '0'} × 2<sup>${e}</sup><br>
        • Posunutý exponent: E = ${e} + 15 = ${E} = (${U.toBin(E, 5)})₂<br>
        • Pole T (10 bitů): ${U.toBin(T, 10)}<br>
        • Celých 16 bitů: <code>${s} ${U.toBin(E, 5)} ${U.toBin(T, 10)}</code> = <code>${U.toBinGrouped(word16, 16)}</code> = <strong>0x${ansHex}</strong>.`
    };
  }

  function gen_flt_bin32_64() {
    const is64 = U.randInt(0, 1) === 1;
    if (!is64) {
      // binary32 tvaru ±2^e -> uveďte e
      const s = U.randInt(0, 1);
      const e = U.randInt(-35, 35);
      const E = e + 127;
      const binE = U.toBin(E, 8);
      return {
        id: 'calc_flt_bin32_exp',
        topic: 'float',
        category: 'calc',
        type: 'input',
        title: 'Exponent v binary32',
        promptHtml: `${U.renderIeeeTable()}<p>Následující zápis reprezentuje číslo zadané ve formátu <strong>binary32</strong>:<br>
          <span class="expr-block">${s} &nbsp; ${binE} &nbsp; 000 0000 0000 0000 0000 0000</span><br>
          Dekadickou hodnotu tohoto čísla lze vyjádřit ve tvaru <span class="expr">${s ? '−' : ''}2<sup>e</sup></span>.<br>
          V odpovědi uveďte hodnotu exponentu <strong>e</strong>.</p>`,
        placeholder: 'celé číslo (např. -5)',
        expectedDisplay: String(e),
        check: (v) => U.eqInt(v, e),
        hint: 'Pole exponentu v binary32 má šířku 8 bitů a posunutí (bias) je 127. Platí e = E − 127.',
        explanation: `E = (${binE})₂ = ${E}. Odečteme bias 127: e = ${E} − 127 = <strong>${e}</strong>.`
      };
    }

    // binary64 HEX -> dekadické číslo (09.01 úloha 9: např. C050 0000 0000 0000 -> -64)
    const s = U.randInt(0, 1);
    const e = U.randInt(1, 8);
    const E = e + 1023;
    const tTop4 = U.choice([0, 2, 4, 8, 10, 12]); // horní 4 bity mantisy (hezké čtvrtiny/osminy)
    const first16 = (s << 15) | (E << 4) | tTop4;
    const hexTop = U.toHex(first16, 4);
    const val = (s ? -1 : 1) * (1 + tTop4 / 16) * Math.pow(2, e);

    return {
      id: 'calc_flt_bin64_hex',
      topic: 'float',
      category: 'calc',
      type: 'input',
      title: 'Dekódování binary64 z HEX zápisu',
      promptHtml: `${U.renderIeeeTable()}<p>Hexadecimální zápis <span class="expr">(${hexTop} 0000 0000 0000)<sub>H</sub></span> reprezentuje číslo zadané ve formátu <strong>binary64</strong>.<br>
        V odpovědi uveďte dekadickou hodnotu tohoto čísla.</p>`,
      placeholder: 'dekadicky',
      expectedDisplay: U.fmtNumCs(val),
      check: (v) => U.eqFloat(v, val, 1e-9),
      hint: `Rozložte první 4 hexadecimální číslice (${hexTop}) do 16 bitů: 1 bit znaménka S, 11 bitů exponentu E (bias 1023) a první 4 bity pole T.`,
      explanation: `0x${hexTop} = <code>${U.toBin(first16, 16)}</code>:<br>
        • S = ${s} (${s ? '−' : '+'})<br>
        • E = ${E} ⇒ e = ${E} − 1023 = ${e}<br>
        • T začíná bity <code>${U.toBin(tTop4, 4)}</code> ⇒ m = 1 + ${tTop4}/16 = ${U.fmtNumCs(1 + tTop4 / 16)}<br>
        • Hodnota = ${s ? '−' : ''}${U.fmtNumCs(1 + tTop4 / 16)} · 2<sup>${e}</sup> = <strong>${U.fmtNumCs(val)}</strong>.`
    };
  }

  function gen_flt_rounding_5modes() {
    // Přesná celočíselná aritmetika v setinách (remíza .xx50 na 2. desetinném místě!)
    const isNeg = U.randInt(0, 1) === 1;
    const whole = U.randInt(1, 25);
    const d1 = U.randInt(0, 9);
    const d2 = U.randInt(0, 9); // sudé i liché pro zajímavost ties-to-even!
    const cents = whole * 100 + d1 * 10 + d2;
    const disp = `${isNeg ? '-' : ''}${whole}.${d1}${d2}50`;

    function fmtCents(c) {
      const sign = c < 0 ? '-' : '';
      const ac = Math.abs(c);
      const w = Math.floor(ac / 100);
      const f = String(ac % 100).padStart(2, '0');
      return `${sign}${w}.${f}`;
    }

    // Dvě nejbližší hodnoty (v absolutních setinách): cents a cents+1
    const absDown = cents;
    const absUp = cents + 1;

    // 1. k nejbližší, k sudé
    const evenAbs = (absDown % 2 === 0) ? absDown : absUp;
    const rEven = fmtCents(isNeg ? -evenAbs : evenAbs);

    // 2. k nejbližší, od nuly
    const rAway = fmtCents(isNeg ? -absUp : absUp);

    // 3. směrem k nule
    const rZero = fmtCents(isNeg ? -absDown : absDown);

    // 4. směrem k plus nekonečnu
    const rPlusInf = fmtCents(isNeg ? -absDown : absUp);

    // 5. směrem k minus nekonečnu
    const rMinusInf = fmtCents(isNeg ? -absUp : absDown);

    return {
      id: 'calc_flt_rounding_5modes',
      topic: 'float',
      category: 'calc',
      type: 'fields',
      title: 'Zaokrouhlování IEEE 754 (všech 5 režimů)',
      promptHtml: `<p>Je dané číslo <strong>${disp}</strong>.<br>
        Uvedené číslo zaokrouhlete na <strong>dvě desetinná místa</strong> podle všech 5 pravidel IEEE 754 (použijte desetinnou tečku nebo čárku):</p>`,
      fields: [
        { key: 'even', labelHtml: 'směrem k nejbližší, k sudé:', placeholder: 'např. 2.78', expectedDisplay: rEven, check: (v) => U.eqDecExact(v, rEven) },
        { key: 'away', labelHtml: 'směrem k nejbližší, od nuly:', placeholder: 'např. 2.79', expectedDisplay: rAway, check: (v) => U.eqDecExact(v, rAway) },
        { key: 'zero', labelHtml: 'směrem k nule:', placeholder: 'např. 2.78', expectedDisplay: rZero, check: (v) => U.eqDecExact(v, rZero) },
        { key: 'pinf', labelHtml: 'směrem k plus nekonečnu (+∞):', placeholder: 'např. 2.79', expectedDisplay: rPlusInf, check: (v) => U.eqDecExact(v, rPlusInf) },
        { key: 'minf', labelHtml: 'směrem k minus nekonečnu (−∞):', placeholder: 'např. 2.78', expectedDisplay: rMinusInf, check: (v) => U.eqDecExact(v, rMinusInf) }
      ],
      hint: `Číslo leží přesně uprostřed mezi ${fmtCents(isNeg ? -absDown : absDown)} a ${fmtCents(isNeg ? -absUp : absUp)}. Pozor na znaménko u směru k +∞ a −∞!`,
      explanation: `Číslo ${disp} leží přesně uprostřed mezi ${rZero} (blíže k 0) a ${rAway} (dále od 0):<br>
        • k nejbližší, k sudé: <strong>${rEven}</strong> (poslední číslice musí být sudá)<br>
        • k nejbližší, od nuly: <strong>${rAway}</strong><br>
        • směrem k nule: <strong>${rZero}</strong> (odříznutí)<br>
        • k +∞: <strong>${rPlusInf}</strong> (${isNeg ? 'větší/méně záporná hodnota' : 'nahoru'})<br>
        • k −∞: <strong>${rMinusInf}</strong> (${isNeg ? 'dolů do zápornějších' : 'dolů'}).`
    };
  }

  function gen_flt_round_to_bin16() {
    // Zkouška Úloha 21: binární výsledek se 14 zlomkovými bity -> zaokrouhlení ties-to-even do binary16 -> S, E_H, T_H
    const s = U.randInt(0, 1);
    const e = U.randInt(-5, 5);
    const E = e + 15;
    // 10 bitů do T + 4 extra bity (guard, round, sticky)
    const tBase = U.randInt(100, 950);
    const extra = U.choice([0b1000, 0b1010, 0b0110, 0b1100, 0b0010]); // pokrývá i remízu 1000!
    const lsb = tBase & 1;
    const guard = (extra >> 3) & 1;
    const rest = extra & 0b111;
    let roundUp = false;
    if (guard === 1) {
      if (rest > 0 || lsb === 1) roundUp = true;
    }
    let tFinal = tBase + (roundUp ? 1 : 0);
    let eFinal = E;
    if (tFinal >= 1024) {
      tFinal = 0;
      eFinal += 1;
    }

    const frac14 = U.toBin(tBase, 10) + U.toBin(extra, 4);
    const fracGrouped = frac14.slice(0, 4) + ' ' + frac14.slice(4, 8) + ' ' + frac14.slice(8, 12) + ' ' + frac14.slice(12);
    const eHex = U.toHex(eFinal, 2);
    const tHex = U.toHex(tFinal, 3);

    return {
      id: 'calc_flt_round_to_bin16',
      topic: 'float',
      category: 'calc',
      type: 'fields',
      title: 'Zaokrouhlení binárního čísla do binary16 (ties-to-even)',
      promptHtml: `${U.renderIeeeTable()}<p>Jako výsledek aritmetické operace vyšlo číslo:<br>
        <span class="expr-block">${s ? '−' : '+'}1.${fracGrouped} · 2<sup>${e}</sup></span></p>
        <p>Tento výsledek umístěte do formátu <strong>binary16</strong>, zaokrouhlení je <strong>k nejbližší, táhni k sudé</strong>.<br>
        Pole E a T vypisujte hexadecimálně včetně vedoucích nul (E na 2 číslice, T na 3 číslice):</p>`,
      fields: [
        { key: 'S', labelHtml: 'Pole S (0 nebo 1):', placeholder: '0 nebo 1', expectedDisplay: String(s), check: (v) => U.eqInt(v, s) },
        { key: 'E', labelHtml: 'Pole E (2 hexa číslice):', suffix: '<sub>H</sub>', placeholder: '2 hexa (např. 0D)', expectedDisplay: eHex, check: (v) => U.eqHex(v, eFinal) },
        { key: 'T', labelHtml: 'Pole T (3 hexa číslice):', suffix: '<sub>H</sub>', placeholder: '3 hexa (např. 2A0)', expectedDisplay: tHex, check: (v) => U.eqHex(v, tFinal) }
      ],
      hint: `Prvních 10 bitů za tečkou tvoří pole T; 11. bit je guard bit a bity 12–14 určují, zda jde o remízu (1000) nebo překročení poloviny. E = ${e} + 15 = ${E}.`,
      explanation: `• S = <strong>${s}</strong>, počáteční E = ${e} + 15 = ${E} (0x${U.toHex(E, 2)})<br>
        • Prvních 10 bitů T = <code>${U.toBin(tBase, 10)}</code> (LSB = ${lsb}), zbývající 4 bity = <code>${U.toBin(extra, 4)}</code><br>
        • ${roundUp ? 'Zaokrouhlujeme nahoru (+1 k poli T)' : 'Zaokrouhlujeme dolů (odříznutí extra bitů)'}<br>
        • Výsledek: E = <strong>${eHex}</strong>, T = <strong>${tHex}</strong> (<code>${U.toBin(tFinal, 10)}</code>).`
    };
  }

  // ==================== 9. FSM & BITOVÉ OPERACE V C ====================
  function gen_fsm_read() {
    const statePools = [
      ['slunce', 'jablko', 'sad', 'jahoda'],
      ['start', 'ceka', 'bezi', 'hotovo'],
      ['klid', 'prijem', 'chyba', 'odesli'],
      ['noc', 'rano', 'poledne', 'vecer']
    ];
    const ioPools = [
      ['voda/rosa', 'teplo/leto', 'duha/dest', 'vitr/dest', 'podzim/horke', 'blesk/leto', 'rano/mlha', 'vecer/horke', 'jaro/dest', 'svestka/mlha', 'boure/leto'],
      ['a/0', 'b/1', 'c/0', 'd/1', 'e/1', 'f/0', 'g/1', 'h/0']
    ];

    const poolIdx = U.randInt(0, statePools.length - 1);
    const nodes = U.shuffle(statePools[poolIdx]);
    const labels = U.sample(poolIdx === 0 ? ioPools[0] : ioPools[1], 7);

    // 7 hran pro přehledný graf (včetně jedné smyčky nebo obousměrné hrany)
    const edges = [
      { from: 3, to: 0, label: labels[0], curve: -24 },
      { from: 0, to: 3, label: labels[1], curve: -24 },
      { from: 0, to: 1, label: labels[2], curve: -20 },
      { from: 1, to: 2, label: labels[3], curve: -20 },
      { from: 2, to: 0, label: labels[4], curve: 18 },
      { from: 2, to: 3, label: labels[5], curve: -20 },
      { from: 3, to: 2, label: labels[6], curve: -20 }
    ];

    const hi = U.randInt(0, edges.length - 1);
    const chosen = edges[hi];
    const [inVal, outVal] = chosen.label.split('/');
    const fromState = nodes[chosen.from];
    const toState = nodes[chosen.to];

    const allInputs = U.shuffle(Array.from(new Set(edges.map((e) => e.label.split('/')[0]))));
    const allOutputs = U.shuffle(Array.from(new Set(edges.map((e) => e.label.split('/')[1]))));
    const allStates = U.shuffle(nodes);

    return {
      id: 'calc_fsm_read',
      topic: 'fsm_c',
      category: 'calc',
      type: 'selects',
      title: 'Čtení přechodu v Mealyho konečném automatu (FSM)',
      promptHtml: `${U.renderFsmSvg(nodes, edges, hi)}<p>Pro <strong>červeně vyznačenou hranu</strong> na obrázku sestavte následující větu:</p>`,
      templateHtml: 'FSM se nachází v {{t1}} stavu {{st1}} a při {{t2}} vstupu {{inp}} generuje {{t3}} výstup {{out}} a přechází do {{t4}} stavu {{st2}}.',
      selects: {
        t1: { options: U.shuffle(['současném', 'předcházejícím', 'následujícím']), correct: 'současném' },
        st1: { options: U.shuffle(allStates), correct: fromState },
        t2: { options: U.shuffle(['současném', 'předcházejícím', 'následujícím']), correct: 'současném' },
        inp: { options: U.shuffle(allInputs), correct: inVal },
        t3: { options: U.shuffle(['současný', 'předcházející', 'následující']), correct: 'současný' },
        out: { options: U.shuffle(allOutputs), correct: outVal },
        t4: { options: U.shuffle(['následujícího', 'současného', 'předcházejícího']), correct: 'následujícího' },
        st2: { options: U.shuffle(allStates), correct: toState }
      },
      hint: 'U Mealyho automatu popisuje šipka přechod ze současného stavu (odkud šipka vychází) do následujícího stavu (kam šipka směřuje) při současném vstupu a současném výstupu (vstup/výstup).',
      explanation: `Červená šipka vede ze současného stavu <strong>${fromState}</strong> do následujícího stavu <strong>${toState}</strong> s popiskem <strong>${inVal}/${outVal}</strong> (současný vstup = ${inVal}, současný výstup = ${outVal}).`
    };
  }

  function gen_c_bitmask() {
    // Zkouška Úloha 24: bitový registr a testování bitu k-tého řádu
    const bitsArr = Array.from({ length: 8 }, () => U.randInt(0, 1)).join('');
    const order = U.randInt(0, 7); // řád 0..7 odpovídá váze 2^order
    const mask = 1 << order;
    const maskHex = U.toHex(mask, 2);

    return {
      id: 'calc_c_bitmask',
      topic: 'fsm_c',
      category: 'calc',
      type: 'fields',
      title: 'Bitové maskování v jazyce C',
      promptHtml: `${U.renderBitRegisterSvg(bitsArr)}
        <p>Je daný registr podle obrázku. Registr lze číst jako integer číslo, kde LSB odpovídá váze 2<sup>0</sup>.<br>
        V programu je požadavek na větvení podle <strong>bitu ${order}. řádu</strong> (váha 2<sup>${order}</sup>).<br>
        Doplňte příkaz podmíněného větvení v C jazyku: <code>if (reg [op] 0x[mask]) a=0; else a=1;</code></p>`,
      fields: [
        {
          key: 'op',
          labelHtml: 'Bitový operátor:',
          placeholder: '&, |, ^, ...',
          expectedDisplay: '&',
          check: (v) => v.trim() === '&'
        },
        {
          key: 'mask',
          labelHtml: 'Hexadecimální maska (2 číslice):',
          prefix: '0x',
          placeholder: '2 hexa (např. 08)',
          expectedDisplay: maskHex,
          check: (v) => U.eqHex(v, mask)
        }
      ],
      hint: `Pro testování jednoho bitu používáme bitový AND (&). Maska má jedničku na bitu s váhou 2^${order} = ${mask}.`,
      explanation: `Bit ${order}. řádu má váhu 2<sup>${order}</sup> = ${mask} = <strong>0x${maskHex}</strong>. Testování provádíme bitovým součinem: <code>if (reg &amp; 0x${maskHex})</code>.`
    };
  }

  function gen_c_bitshift() {
    const isMul = U.randInt(0, 1) === 1;
    const shift = U.randInt(1, 4);
    const factor = Math.pow(2, shift);
    let initVal;
    if (isMul) {
      initVal = U.randInt(1, 15);
    } else {
      initVal = U.randInt(1, 15) * factor;
    }
    const initHex = U.toHex(initVal, 2);
    const resVal = isMul ? (initVal << shift) : (initVal >> shift);
    const resHex = U.toHex(resVal, 1);

    return {
      id: 'calc_c_bitshift',
      topic: 'fsm_c',
      category: 'calc',
      type: 'fields',
      title: 'Bitové posuny v jazyce C',
      promptHtml: `<p>Uvedený příkaz doplňte tak, aby číslo bylo <strong>${isMul ? `vynásobeno ${factor}` : `vyděleno ${factor}`}</strong>:</p>
        <div class="expr-block">int a;<br>a = 0x${initHex} [op] [posun];<br>printf("\\nVysledna hodnota a: %X", a);</div>
        <p>Doplňte operátor posunu (<code>&lt;&lt;</code> nebo <code>&gt;&gt;</code>), počet bitů posunu a výsledný výpis programu (hexadecimálně dle <code>%X</code>).</p>`,
      fields: [
        { key: 'op', labelHtml: 'Operátor posunu (<< nebo >>):', placeholder: '<< nebo >>', expectedDisplay: isMul ? '<<' : '>>', check: (v) => v.trim() === (isMul ? '<<' : '>>') },
        { key: 'sh', labelHtml: 'Počet bitů posunu:', placeholder: 'číslo', expectedDisplay: String(shift), check: (v) => U.eqInt(v, shift) },
        { key: 'out', labelHtml: 'Vypsaná hodnota (%X):', placeholder: 'hexa', expectedDisplay: resHex, check: (v) => U.eqHex(v, resVal) }
      ],
      hint: `${factor} = 2^${shift}. Posun vlevo (<<) násobí mocninou 2, posun vpravo (>>) dělí mocninou 2. Pozor: %X vypisuje výsledek v HEX!`,
      explanation: `Protože ${factor} = 2<sup>${shift}</sup>, použijeme operátor <code>${isMul ? '<<' : '>>'} ${shift}</code>.<br>
        0x${initHex} = ${initVal}₁₀; ${isMul ? `${initVal} · ${factor}` : `${initVal} / ${factor}`} = ${resVal}₁₀ = <strong>${resHex}</strong> (hexadecimálně bez prefixu 0x).`
    };
  }

  ZDS.CALC_ADVANCED = [
    gen_fixed_params,
    gen_fixed_scale_mult,
    gen_fixed_byte_to_dec,
    gen_fixed_bin_convert,
    gen_fixed_arith_16bit,
    gen_uni_ascii_encode,
    gen_uni_utf8,
    gen_uni_utf16_surrogate,
    gen_uni_utf16_32_endian,
    gen_flt_sci_to_dec,
    gen_flt_dec_to_sci,
    gen_flt_bin16_to_dec,
    gen_flt_to_bin16_hex,
    gen_flt_bin32_64,
    gen_flt_rounding_5modes,
    gen_flt_round_to_bin16,
    gen_fsm_read,
    gen_c_bitmask,
    gen_c_bitshift
  ];
})(window);
