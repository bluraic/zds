(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;
  const ov = U.ov;

  function litHtml(name, negated) {
    return negated ? ov(name) : name;
  }

  function evalLiteral(val, negated) {
    return negated ? (1 - val) : val;
  }

  // ==================== BOOLEOVA ALGEBRA (VÝPOČTY) ====================
  function gen_bool_eval() {
    const a = U.randInt(0, 1);
    const b = U.randInt(0, 1);
    const c = U.randInt(0, 1);
    const d = U.randInt(0, 1);
    const na = 1 - a;
    const nb = 1 - b;
    const nc = 1 - c;
    const nd = 1 - d;
    const family = U.randInt(0, 8);

    let exprHtml = '';
    let varsHtml = '';
    let ans = 0;
    let exp = '';

    if (family === 0) {
      exprHtml = `a · ${ov('a')} + a · 1 + (a · 0 + a · a) · ${ov('a · a')}`;
      varsHtml = `a = ${a}`;
      const p1 = a & na;
      const p2 = a & 1;
      const p3 = ((a & 0) | (a & a)) & (1 - (a & a));
      ans = p1 | p2 | p3;
      exp = `Krok za krokem pro a = ${a}:<br>
        • a · ${ov('a')} = ${a} · ${na} = 0 (vždy 0)<br>
        • a · 1 = ${a} · 1 = ${a}<br>
        • (a · 0 + a · a) · ${ov('a · a')} = (0 + ${a}) · ${1 - a} = 0 (součin s negací je vždy 0)<br>
        Výsledek = 0 + ${a} + 0 = <strong>${ans}</strong>.`;
    } else if (family === 1) {
      exprHtml = `(a + ${ov('a')}) · (a + 0) + (a + 1) · (a + a)`;
      varsHtml = `a = ${a}`;
      ans = ((a | na) & (a | 0)) | ((a | 1) & (a | a));
      exp = `Krok za krokem pro a = ${a}:<br>
        • (a + ${ov('a')}) = 1, (a + 0) = ${a} ⇒ první člen = 1 · ${a} = ${a}<br>
        • (a + 1) = 1, (a + a) = ${a} ⇒ druhý člen = 1 · ${a} = ${a}<br>
        Výsledek = ${a} + ${a} = <strong>${ans}</strong>.`;
    } else if (family === 2) {
      const negA = U.randInt(0, 1) === 1;
      const negB = U.randInt(0, 1) === 1;
      const la = litHtml('a', negA);
      const lb = litHtml('b', negB);
      const va = evalLiteral(a, negA);
      const vb = evalLiteral(b, negB);
      exprHtml = `${la} + ${ov(la)} · ${lb}`;
      varsHtml = `a = ${a}, b = ${b}`;
      ans = va | ((1 - va) & vb);
      exp = `Hodnoty literálů: ${la} = ${va}, ${lb} = ${vb}.<br>
        Dosazení: ${va} + ${1 - va} · ${vb} = ${va} + ${(1 - va) & vb} = <strong>${ans}</strong> (ekvivalentní s ${la} + ${lb}).`;
    } else if (family === 3) {
      const negA = U.randInt(0, 1) === 1;
      const negB = U.randInt(0, 1) === 1;
      const la = litHtml('a', negA);
      const lb = litHtml('b', negB);
      const va = evalLiteral(a, negA);
      const vb = evalLiteral(b, negB);
      exprHtml = `${la} · (${ov(la)} + ${lb})`;
      varsHtml = `a = ${a}, b = ${b}`;
      ans = va & ((1 - va) | vb);
      exp = `Hodnoty literálů: ${la} = ${va}, ${lb} = ${vb}.<br>
        Dosazení: ${va} · (${1 - va} + ${vb}) = ${va} · ${(1 - va) | vb} = <strong>${ans}</strong>.`;
    } else if (family === 4) {
      const n1 = U.randInt(0, 1) === 1;
      const n2 = U.randInt(0, 1) === 1;
      const n3 = U.randInt(0, 1) === 1;
      const la1 = litHtml('a', n1), lb1 = litHtml('b', n2), lc1 = litHtml('c', n3);
      const t1 = evalLiteral(a, n1) & evalLiteral(b, n2) & evalLiteral(c, n3);
      const t2 = evalLiteral(a, n1) & evalLiteral(b, 1 - n2) & evalLiteral(c, n3);
      exprHtml = `${la1} · ${lb1} · ${lc1} + ${la1} · ${litHtml('b', !n2)} · ${lc1}`;
      varsHtml = `a = ${a}, b = ${b}, c = ${c}`;
      ans = t1 | t2;
      exp = `První součin = ${t1}, druhý součin = ${t2}.<br>
        Všimněte si, že výraz lze zjednodušit na ${la1} · ${lc1} · (${lb1} + ${litHtml('b', !n2)}) = ${la1} · ${lc1}.<br>
        Součet = ${t1} + ${t2} = <strong>${ans}</strong>.`;
    } else if (family === 5) {
      const nb1 = U.randInt(0, 1) === 1;
      const nc1 = U.randInt(0, 1) === 1;
      const nd1 = U.randInt(0, 1) === 1;
      const vb = evalLiteral(b, nb1), vc = evalLiteral(c, nc1), vd = evalLiteral(d, nd1);
      const s1 = na | vb | vc | vd;
      const s2 = a | vb | vc | vd;
      exprHtml = `(${ov('a')} + ${litHtml('b', nb1)} + ${litHtml('c', nc1)} + ${litHtml('d', nd1)}) · (a + ${litHtml('b', nb1)} + ${litHtml('c', nc1)} + ${litHtml('d', nd1)})`;
      varsHtml = `a = ${a}, b = ${b}, c = ${c}, d = ${d}`;
      ans = s1 & s2;
      exp = `1. závorka = ${na} + ${vb} + ${vc} + ${vd} = ${s1}<br>
        2. závorka = ${a} + ${vb} + ${vc} + ${vd} = ${s2}<br>
        Součin = ${s1} · ${s2} = <strong>${ans}</strong>.`;
    } else if (family === 6) {
      // /(/a * /b * /(c + /d))
      const nA = U.randInt(0, 1) === 1;
      const nB = U.randInt(0, 1) === 1;
      const nC = U.randInt(0, 1) === 1;
      const nD = U.randInt(0, 1) === 1;
      const va = evalLiteral(a, nA), vb = evalLiteral(b, nB), vc = evalLiteral(c, nC), vd = evalLiteral(d, nD);
      const innerOr = vc | vd;
      const notInnerOr = 1 - innerOr;
      const prod = va & vb & notInnerOr;
      ans = 1 - prod;
      const la = litHtml('a', nA), lb = litHtml('b', nB), lc = litHtml('c', nC), ld = litHtml('d', nD);
      exprHtml = ov(`${la} · ${lb} · ${ov(`${lc} + ${ld}`)}`);
      varsHtml = `a = ${a}, b = ${b}, c = ${c}, d = ${d}`;
      exp = `Vyhodnocujeme zevnitř:<br>
        • (${lc} + ${ld}) = ${vc} + ${vd} = ${innerOr} ⇒ negace = ${notInnerOr}<br>
        • pod hlavním pruhem: ${va} · ${vb} · ${notInnerOr} = ${prod}<br>
        • vnější negace: ${ov(String(prod))} = <strong>${ans}</strong>.`;
    } else if (family === 7) {
      // /(a + b + /(c * d))
      const nA = U.randInt(0, 1) === 1;
      const nC = U.randInt(0, 1) === 1;
      const va = evalLiteral(a, nA), vb = b, vc = evalLiteral(c, nC), vd = d;
      const innerAnd = vc & vd;
      const notInnerAnd = 1 - innerAnd;
      const sum = va | vb | notInnerAnd;
      ans = 1 - sum;
      const la = litHtml('a', nA), lc = litHtml('c', nC);
      exprHtml = ov(`${la} + b + ${ov(`${lc} · d`)}`);
      varsHtml = `a = ${a}, b = ${b}, c = ${c}, d = ${d}`;
      exp = `Vyhodnocujeme zevnitř:<br>
        • (${lc} · d) = ${vc} · ${vd} = ${innerAnd} ⇒ negace = ${notInnerAnd}<br>
        • pod hlavním pruhem: ${va} + ${vb} + ${notInnerAnd} = ${sum}<br>
        • vnější negace: ${ov(String(sum))} = <strong>${ans}</strong>.`;
    } else {
      // /(/((a + b) * c)) or /(/(a * b) + c)
      const nB = U.randInt(0, 1) === 1;
      const va = a, vb = evalLiteral(b, nB), vc = c;
      const p1 = 1 - (va & vb);
      ans = 1 - (p1 | vc);
      const lb = litHtml('b', nB);
      exprHtml = ov(`${ov(`a · ${lb}`)} + c`);
      varsHtml = `a = ${a}, b = ${b}, c = ${c}`;
      exp = `• (a · ${lb}) = ${va} · ${vb} = ${va & vb} ⇒ vnitřní negace = ${p1}<br>
        • pod vnějším pruhem: ${p1} + ${vc} = ${p1 | vc}<br>
        • vnější negace = <strong>${ans}</strong>.`;
    }

    return {
      id: 'calc_bool_eval',
      topic: 'boolean',
      category: 'calc',
      type: 'input',
      title: 'Vyhodnocení Booleovského výrazu',
      promptHtml: `<p>V odpovědi uveďte hodnotu Booleovského výrazu (<code>0</code> nebo <code>1</code>):</p>
        <div class="expr-block">${exprHtml}</div>
        <p>jestliže <strong>${varsHtml}</strong>.</p>`,
      placeholder: '0 nebo 1',
      expectedDisplay: String(ans),
      check: (v) => U.eqInt(v, ans) && (ans === 0 || ans === 1),
      hint: 'Postupujte zevnitř závorek a od nejkratších pruhů negace směrem k nejdelšímu (hornímu) pruhu. Součin (·) má přednost před součtem (+).',
      explanation: exp
    };
  }

  // ==================== K-MAPY, MINTERMY, MAXTERMY, HRADLA ====================
  function gen_kmap_term_eval() {
    const isMin = U.randInt(0, 1) === 1;
    const k = U.randInt(0, 15);
    let idx;
    if (Math.random() < 0.45) {
      idx = k;
    } else {
      idx = U.randInt(0, 15);
    }
    const x3 = (idx >> 3) & 1;
    const x2 = (idx >> 2) & 1;
    const x1 = (idx >> 1) & 1;
    const x0 = idx & 1;
    const ans = isMin ? (idx === k ? 1 : 0) : (idx === k ? 0 : 1);
    const binK = U.toBin(k, 4);
    const binIdx = U.toBin(idx, 4);

    return {
      id: 'calc_kmap_term_eval',
      topic: 'kmap',
      category: 'calc',
      type: 'input',
      title: `Hodnota ${isMin ? 'mintermu' : 'maxtermu'}`,
      promptHtml: `<p>Stanovte hodnotu ${isMin ? 'mintermu' : 'maxtermu'} <strong>${isMin ? 'm' : 'M'}<sub>${k}</sub></strong> Booleovské funkce <span class="expr">f(x<sub>3</sub>, x<sub>2</sub>, x<sub>1</sub>, x<sub>0</sub>)</span> pro hodnoty proměnných:<br>
        <strong>x<sub>3</sub> = ${x3}, x<sub>2</sub> = ${x2}, x<sub>1</sub> = ${x1}, x<sub>0</sub> = ${x0}</strong>.</p>`,
      placeholder: '0 nebo 1',
      expectedDisplay: String(ans),
      check: (v) => U.eqInt(v, ans),
      hint: `Převeďte zadané hodnoty (x₃x₂x₁x₀)₂ na dekadický index řádku a porovnejte s ${k}. ${isMin ? 'Minterm m_k je 1 právě pro index k.' : 'Maxterm M_k je 0 právě pro index k.'}`,
      explanation: `Kombinace (x₃, x₂, x₁, x₀) = (${binIdx})₂ odpovídá dekadickému indexu <strong>${idx}</strong> (hledaný index je ${k} = (${binK})₂).<br>
        ${isMin
          ? `Minterm m<sub>${k}</sub> je roven 1 pouze pro kombinaci ${k}, jinde je 0 ⇒ odpověď je <strong>${ans}</strong>.`
          : `Maxterm M<sub>${k}</sub> je roven 0 pouze pro kombinaci ${k}, jinde je 1 ⇒ odpověď je <strong>${ans}</strong>.`}`
    };
  }

  function gen_kmap_func_sum_prod() {
    const isSop = U.randInt(0, 1) === 1;
    const indices = U.sample([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], 4).sort((a, b) => a - b);
    let idx;
    if (Math.random() < 0.5) {
      idx = U.choice(indices);
    } else {
      const rest = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].filter((x) => !indices.includes(x));
      idx = U.choice(rest);
    }
    const x3 = (idx >> 3) & 1;
    const x2 = (idx >> 2) & 1;
    const x1 = (idx >> 1) & 1;
    const x0 = idx & 1;
    const inList = indices.includes(idx);
    const ans = isSop ? (inList ? 1 : 0) : (inList ? 0 : 1);

    const expr = isSop
      ? indices.map((i) => `m<sub>${i}</sub>`).join(' + ')
      : indices.map((i) => `M<sub>${i}</sub>`).join(' · ');

    return {
      id: 'calc_kmap_func_sum_prod',
      topic: 'kmap',
      category: 'calc',
      type: 'input',
      title: 'Vyhodnocení funkce z mintermů / maxtermů',
      promptHtml: `<p>Je zadaná Booleovská funkce <span class="expr">f(x<sub>3</sub>, x<sub>2</sub>, x<sub>1</sub>, x<sub>0</sub>) = ${expr}</span>.</p>
        <p>Stanovte hodnotu funkce pro hodnoty proměnných:<br>
        <strong>x<sub>3</sub> = ${x3}, x<sub>2</sub> = ${x2}, x<sub>1</sub> = ${x1}, x<sub>0</sub> = ${x0}</strong>.</p>`,
      placeholder: '0 nebo 1',
      expectedDisplay: String(ans),
      check: (v) => U.eqInt(v, ans),
      hint: isSop
        ? 'Součet mintermů udává řádky, kde má funkce hodnotu 1.'
        : 'Součin maxtermů udává řádky, kde má funkce hodnotu 0.',
      explanation: `Binární vstup (${x3}${x2}${x1}${x0})₂ má dekadickou hodnotu <strong>${idx}</strong>.<br>
        Index ${idx} ${inList ? 'patří' : 'nepatří'} do seznamu {${indices.join(', ')}}.<br>
        ${isSop
          ? `Pro součet mintermů platí: funkce je 1 právě pro indexy v seznamu ⇒ <strong>${ans}</strong>.`
          : `Pro součin maxtermů platí: funkce je 0 právě pro indexy v seznamu ⇒ <strong>${ans}</strong>.`}`
    };
  }

  function gen_kmap_min_form_eval() {
    const x = [U.randInt(0, 1), U.randInt(0, 1), U.randInt(0, 1), U.randInt(0, 1)]; // [x3, x2, x1, x0]
    const names = ['x<sub>3</sub>', 'x<sub>2</sub>', 'x<sub>1</sub>', 'x<sub>0</sub>'];
    const isSop = U.randInt(0, 1) === 1;

    // Vygeneruj dva náhodné termy ze 2-3 literálů
    function makeTerm() {
      const vars = U.sample([0, 1, 2, 3], U.randInt(2, 3)).sort((a, b) => a - b);
      return vars.map((vi) => ({ vi, neg: U.randInt(0, 1) === 1 }));
    }
    const t1 = makeTerm();
    const t2 = makeTerm();

    function evalTerm(t, orMode) {
      if (!orMode) {
        return t.every((l) => evalLiteral(x[l.vi], l.neg) === 1) ? 1 : 0;
      }
      return t.some((l) => evalLiteral(x[l.vi], l.neg) === 1) ? 1 : 0;
    }

    function fmtTerm(t, op) {
      return t.map((l) => litHtml(names[l.vi], l.neg)).join(op);
    }

    let exprHtml = '';
    let ans = 0;
    let exp = '';
    if (isSop) {
      const v1 = evalTerm(t1, false);
      const v2 = evalTerm(t2, false);
      ans = v1 | v2;
      exprHtml = `${fmtTerm(t1, ' · ')} + ${fmtTerm(t2, ' · ')}`;
      exp = `1. součin (${fmtTerm(t1, '·')}) = ${v1}<br>2. součin (${fmtTerm(t2, '·')}) = ${v2}<br>Výsledek = ${v1} + ${v2} = <strong>${ans}</strong>.`;
    } else {
      const v1 = evalTerm(t1, true);
      const v2 = evalTerm(t2, true);
      ans = v1 & v2;
      exprHtml = `(${fmtTerm(t1, ' + ')}) · (${fmtTerm(t2, ' + ')})`;
      exp = `1. součet (${fmtTerm(t1, '+')}) = ${v1}<br>2. součet (${fmtTerm(t2, '+')}) = ${v2}<br>Výsledek = ${v1} · ${v2} = <strong>${ans}</strong>.`;
    }

    return {
      id: 'calc_kmap_min_form_eval',
      topic: 'kmap',
      category: 'calc',
      type: 'input',
      title: `Vyhodnocení ${isSop ? 'součtového (SOP)' : 'součinového (POS)'} tvaru`,
      promptHtml: `<p>Booleovská funkce je zadaná v ${isSop ? 'minimálním součtovém' : 'minimálním součinovém'} tvaru:</p>
        <div class="expr-block">f(x<sub>3</sub>, x<sub>2</sub>, x<sub>1</sub>, x<sub>0</sub>) = ${exprHtml}</div>
        <p>Stanovte hodnotu funkce pro: <strong>x<sub>3</sub> = ${x[0]}, x<sub>2</sub> = ${x[1]}, x<sub>1</sub> = ${x[2]}, x<sub>0</sub> = ${x[3]}</strong>.</p>`,
      placeholder: '0 nebo 1',
      expectedDisplay: String(ans),
      check: (v) => U.eqInt(v, ans),
      hint: isSop
        ? 'U součtového tvaru (SOP) stačí, aby alespoň jeden součinový člen vyšel 1.'
        : 'U součinového tvaru (POS) musí každá součtová závorka vyjít 1; je-li jedna 0, výsledek je 0.',
      explanation: exp
    };
  }

  function gen_kmap_build_term() {
    const isMin = U.randInt(0, 1) === 1;
    const isFour = U.randInt(0, 1) === 1;
    const maxK = isFour ? 15 : 7;
    const k = U.randInt(0, maxK);
    const vars = isFour ? ['d', 'c', 'b', 'a'] : ['c', 'b', 'a'];
    const bits = U.toBin(k, vars.length).split('').map(Number);

    const opCorrect = isMin ? 'AND' : 'OR';
    const selects = {};
    const parts = [];
    const litCorrect = [];

    vars.forEach((vname, i) => {
      const bit = bits[i];
      // Pro minterm: bit 1 -> v, bit 0 -> v'
      // Pro maxterm: bit 0 -> v, bit 1 -> v'
      const usePrime = isMin ? (bit === 0) : (bit === 1);
      const corrLit = usePrime ? `${vname}'` : vname;
      litCorrect.push(corrLit);
      const lKey = 'l' + i;
      selects[lKey] = {
        options: U.shuffle([vname, `${vname}'`]),
        correct: corrLit
      };
      parts.push(`{{${lKey}}}`);
      if (i < vars.length - 1) {
        const opKey = 'op' + i;
        selects[opKey] = {
          options: U.shuffle(['AND', 'OR']),
          correct: opCorrect
        };
        parts.push(`{{${opKey}}}`);
      }
    });

    return {
      id: 'calc_kmap_build_term',
      topic: 'kmap',
      category: 'calc',
      type: 'selects',
      title: `Sestavení výrazu pro ${isMin ? 'minterm' : 'maxterm'}`,
      promptHtml: `<p>Je dána Boolean funkce <strong>f(${vars.join(', ')})</strong> o ${vars.length} proměnných (kde <code>${vars[0]}</code> je nejvýznamnější bit MSB a <code>${vars[vars.length - 1]}</code> je LSB).<br>
        Sestavte výraz pro <strong>${isMin ? 'minterm m' : 'maxterm M'}<sub>${k}</sub></strong>:</p>`,
      templateHtml: parts.join(' '),
      selects: selects,
      hint: isMin
        ? `Převeďte ${k} do binární soustavy na ${vars.length} bitů (${U.toBin(k, vars.length)}). Minterm spojuje proměnné přes AND; kde je bit 0, tam proměnnou negujeme.`
        : `Převeďte ${k} do binární soustavy na ${vars.length} bitů (${U.toBin(k, vars.length)}). Maxterm spojuje proměnné přes OR; kde je bit 1, tam proměnnou negujeme (aby součet dal 0).`,
      explanation: `Číslo ${k} binárně na ${vars.length} bitů je <strong>${U.toBin(k, vars.length)}</strong> (${vars.map((v, i) => `${v}=${bits[i]}`).join(', ')}).<br>
        ${isMin
          ? `U mintermu musí být všechny literály v součinu (AND) rovny 1 ⇒ pro 0 píšeme negaci, pro 1 přímou proměnnou.`
          : `U maxtermu musí být všechny literály v součtu (OR) rovny 0 ⇒ pro 1 píšeme negaci, pro 0 přímou proměnnou.`}<br>
        Výsledný výraz: <strong>${litCorrect.join(` ${opCorrect} `)}</strong>.`
    };
  }

  // Katalog 3-proměnných K-map s unikátními čistými 2-člennými minimálními formami
  // Indexace mintermů: a*4 + b*2 + c  (a=MSB, c=LSB)
  function evalBoolFn3(fn, a, b, c) {
    return fn(a, b, c) ? 1 : 0;
  }

  function truthSig(fn) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      s += evalBoolFn3(fn, (i >> 2) & 1, (i >> 1) & 1, i & 1);
    }
    return s;
  }

  const KMAP_CATALOG = [
    // SOP tvary (minimální součtová forma)
    {
      mode: 'sop',
      fn: (a, b, c) => c || (!a && !b),
      html: "c + a' · b'",
      desc: "Skupina 4 jedniček pro dolní řádek (c = 1) dává c; dvojice jedniček v prvním sloupci (a=0, b=0) nebo vlevo dává a'·b'."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => !c || (a && b),
      html: "c' + a · b",
      desc: "Horní řádek celý ze 4 jedniček dává c'; sloupec ab=11 (3. sloupec zleva) dává a·b."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => a || (!b && c),
      html: "a + b' · c",
      desc: "Prostřední dva sloupce (pod čarou a) dávají 4 jedničky = a; buňka (a=0,b=0,c=1) se spojí se sousedem (1,0,1) do b'·c."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => !a || (b && !c),
      html: "a' + b · c'",
      desc: "Vnější dva sloupce (a=0) dávají a'; dvojice v horním řádku pod čarou b (sloupce 11 a 01) dává b·c'."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => b || (!a && !c),
      html: "b + a' · c'",
      desc: "Pravé dva sloupce (pod čarou b) dávají b; horní buňka vlevo (0,0,0) se spojí přes okraj nebo se sousedem (0,1,0) do a'·c'."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => !b || (a && c),
      html: "b' + a · c",
      desc: "Levé dva sloupce (b=0) dávají b'; v dolním řádku pod čarou a (10 a 11) je dvojice dávající a·c."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => (!a && b) || (a && !c),
      html: "a' · b + a · c'",
      desc: "Pravý krajní sloupec (a=0, b=1) dává a'·b; horní řádek prostředních dvou sloupců (a=1, c=0) dává a·c'."
    },
    {
      mode: 'sop',
      fn: (a, b, c) => (a && !b) || (!a && c),
      html: "a · b' + a' · c",
      desc: "Druhý sloupec zleva (a=1, b=0) dává a·b'; dolní buňky ve vnějších sloupcích (a=0, c=1) tvoří přes okraj smyčku a'·c."
    },
    // POS tvary (minimální součinová forma)
    {
      mode: 'pos',
      fn: (a, b, c) => (!c) && (a || b),
      html: "c' · (a + b)",
      desc: "Nuly v dolním řádku (c=1) dávají faktor c'; nuly v prvním sloupci (a=0, b=0) dávají faktor (a + b)."
    },
    {
      mode: 'pos',
      fn: (a, b, c) => c && (!a || !b),
      html: "c · (a' + b')",
      desc: "Nuly v horním řádku (c=0) dávají faktor c; nuly ve 3. sloupci (a=1, b=1) dávají faktor (a' + b')."
    },
    {
      mode: 'pos',
      fn: (a, b, c) => (!a) && (b || !c),
      html: "a' · (b + c')",
      desc: "Nuly v prostředních dvou sloupcích (a=1) dávají faktor a'; dvojice nul vlevo nahoře/dole či v b=0,c=1 dává (b + c')."
    },
    {
      mode: 'pos',
      fn: (a, b, c) => b && (a || c),
      html: "b · (a + c)",
      desc: "Nuly v levých dvou sloupcích (b=0) dávají faktor b; nuly v horním řádku kde a=0 (0,0,0 a 0,1,0) dávají (a + c)."
    },
    {
      mode: 'pos',
      fn: (a, b, c) => (!b) && (!a || c),
      html: "b' · (a' + c)",
      desc: "Nuly v pravých dvou sloupcích (b=1) dávají faktor b'; nuly v horním řádku v prostředních sloupcích (a=1, c=0) dávají (a' + c)."
    },
    {
      mode: 'pos',
      fn: (a, b, c) => (a || !b) && (!a || c),
      html: "(a + b') · (a' + c)",
      desc: "Smyčka nul v posledním sloupci (a=0, b=1) dává faktor (a + b'); smyčka nul v horním řádku pod čarou a (a=1, c=0) dává (a' + c)."
    }
  ];

  const DISTRACTOR_EXPRS = [
    { fn: (a, b, c) => c || (a && b), html: "c + a · b" },
    { fn: (a, b, c) => !c || (!a && !b), html: "c' + a' · b'" },
    { fn: (a, b, c) => !c && (!a || !b), html: "c' · (a' + b')" },
    { fn: (a, b, c) => c && (a || b), html: "c · (a + b)" },
    { fn: (a, b, c) => a || (b && !c), html: "a + b · c'" },
    { fn: (a, b, c) => !a || (!b && c), html: "a' + b' · c" },
    { fn: (a, b, c) => b || (a && c), html: "b + a · c" },
    { fn: (a, b, c) => !b || (!a && !c), html: "b' + a' · c'" },
    { fn: (a, b, c) => (!a && !b) || (a && c), html: "a' · b' + a · c" },
    { fn: (a, b, c) => (a && b) || (!a && !c), html: "a · b + a' · c'" },
    { fn: (a, b, c) => a && (!b || c), html: "a · (b' + c)" },
    { fn: (a, b, c) => !a && (b || c), html: "a' · (b + c)" },
    { fn: (a, b, c) => b && (!a || !c), html: "b · (a' + c')" },
    { fn: (a, b, c) => !b && (a || !c), html: "b' · (a + c')" },
    { fn: (a, b, c) => (!a || b) && (a || !c), html: "(a' + b) · (a + c')" },
    { fn: (a, b, c) => (a || b) && (!a || !c), html: "(a + b) · (a' + c')" }
  ];

  function gen_kmap_minimize() {
    const item = U.choice(KMAP_CATALOG);
    const cells = [];
    for (let i = 0; i < 8; i++) {
      cells.push(evalBoolFn3(item.fn, (i >> 2) & 1, (i >> 1) & 1, i & 1));
    }
    const targetSig = truthSig(item.fn);

    // Vyber 3 distraktory ze stejného stylu (nebo s jinou pravdivostní tabulkou)
    const candidates = U.shuffle(DISTRACTOR_EXPRS.concat(KMAP_CATALOG.map((x) => ({ fn: x.fn, html: x.html }))));
    const seenSigs = new Set([targetSig]);
    const dists = [];
    for (const cand of candidates) {
      if (cand.html === item.html) continue;
      const sig = truthSig(cand.fn);
      if (seenSigs.has(sig)) continue;
      seenSigs.add(sig);
      dists.push(cand);
      if (dists.length === 3) break;
    }

    const isSop = item.mode === 'sop';
    const opts = [{ id: 'c', html: `<span class="expr">${item.html}</span>`, isCorrect: true }];
    dists.forEach((d, i) => opts.push({ id: 'd' + i, html: `<span class="expr">${d.html}</span>`, isCorrect: false }));

    return U.makeMcq({
      id: 'calc_kmap_minimize',
      topic: 'kmap',
      category: 'calc',
      title: `Minimalizace Karnaughovy mapy (${isSop ? 'SOP' : 'POS'})`,
      promptHtml: `<p>Pro uvedenou Karnaughovu mapu vyberte <strong>minimální ${isSop ? 'součtovou' : 'součinovou'} formu</strong> (pozor na pořadí sloupců VŠB: čára <code>a</code> nad prostředními 2 sloupci, <code>b</code> nad pravými 2 sloupci):</p>${U.renderKmap3Svg(cells)}`,
      options: opts,
      hint: isSop
        ? 'Kroužkujte smyčky jedniček (velikosti 1, 2, 4). Nezapomeňte, že levý a pravý okraj mapy sousedí! Z každé smyčky vezměte proměnné, které se v ní nemění.'
        : 'Kroužkujte smyčky nul (velikosti 1, 2, 4). Pro každou smyčku napište součtový faktor s opačnou polaritou (kde je proměnná v celé smyčce 1, píšete negaci).',
      explanation: `Správná minimální ${isSop ? 'součtová' : 'součinová'} forma je <span class="expr">${item.html}</span>.<br>${item.desc}`
    });
  }

  // ==================== REALIZACE LOGICKÝMI HRADLY ====================
  // VŠB zadání: f(a,b,c) = ∑m(...) + ∑d(...) nebo ∏M(...) · ∏D(...)
  // Všechny položky mají 2-úrovňovou realizaci pomocí 2 vstupních hradel do 1 výstupního hradla.
  function evalLitName(lbl, a, b, c) {
    const base = lbl[0];
    const neg = lbl.length > 1;
    const v = base === 'a' ? a : base === 'b' ? b : c;
    return neg ? 1 - v : v;
  }

  function evalGate(type, vals) {
    if (type === 'AND') return vals.every((v) => v === 1) ? 1 : 0;
    if (type === 'NAND') return vals.every((v) => v === 1) ? 0 : 1;
    if (type === 'OR') return vals.some((v) => v === 1) ? 1 : 0;
    if (type === 'NOR') return vals.some((v) => v === 1) ? 0 : 1;
    return 0;
  }

  function evalCircuit(spec, a, b, c) {
    const v1 = evalGate(spec.g1Type, spec.g1Inputs.map((l) => evalLitName(l, a, b, c)));
    const v2 = evalGate(spec.g2Type, spec.g2Inputs.map((l) => evalLitName(l, a, b, c)));
    return evalGate(spec.outType, [v1, v2]);
  }

  function circuitSig(spec) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      s += evalCircuit(spec, (i >> 2) & 1, (i >> 1) & 1, i & 1);
    }
    return s;
  }

  function gen_kmap_gates() {
    const isPos = U.randInt(0, 1) === 1;
    const vars = ['a', 'b', 'c'];

    // Vygeneruj dva produktové nebo součtové termy (každý ze 2 literálů)
    function randomTermLits() {
      const idxs = U.sample([0, 1, 2], 2).sort((x, y) => x - y);
      return idxs.map((i) => vars[i] + (U.randInt(0, 1) === 1 ? "'" : ''));
    }
    const t1 = randomTermLits();
    let t2 = randomTermLits();
    let tries = 0;
    while (t2.join(',') === t1.join(',') && tries < 10) {
      t2 = randomTermLits();
      tries++;
    }

    // Sestav realizaci:
    // Pro SOP: buď AND-OR nebo NAND-NAND (ekvivalentní!)
    // Pro POS: buď OR-AND nebo NOR-NOR (ekvivalentní!)
    const useUniversal = U.randInt(0, 1) === 1;
    let spec;
    if (!isPos) {
      spec = useUniversal
        ? { g1Type: 'NAND', g2Type: 'NAND', outType: 'NAND', g1Inputs: t1, g2Inputs: t2 }
        : { g1Type: 'AND', g2Type: 'AND', outType: 'OR', g1Inputs: t1, g2Inputs: t2 };
    } else {
      spec = useUniversal
        ? { g1Type: 'NOR', g2Type: 'NOR', outType: 'NOR', g1Inputs: t1, g2Inputs: t2 }
        : { g1Type: 'OR', g2Type: 'OR', outType: 'AND', g1Inputs: t1, g2Inputs: t2 };
    }

    const sig = circuitSig(spec);
    // Pokud by vyšla konstantní funkce (všechny 0 nebo 1), zkus jinou náhodnou sadu
    if (sig === '00000000' || sig === '11111111') {
      return gen_kmap_gates();
    }

    // Získej indexy mintermů / maxtermů a vyber 0–1 don't care (který by nezměnil naši minimální formu? Bezpečněji: uveď buď bez d(), nebo zkontroluj, že žádná z distraktorů nesedí ani s don't care!)
    const ones = [];
    const zeros = [];
    for (let i = 0; i < 8; i++) {
      if (sig[i] === '1') ones.push(i);
      else zeros.push(i);
    }

    // Vytvoř 3 distraktory se zřetelně odlišnými pravdivostními tabulkami
    const seen = new Set([sig]);
    const distSpecs = [];
    let guard = 0;
    while (distSpecs.length < 3 && guard < 60) {
      guard++;
      const dSpec = {
        g1Type: U.choice(['AND', 'NAND', 'OR', 'NOR']),
        g2Type: spec.g2Type,
        outType: U.choice(['AND', 'NAND', 'OR', 'NOR']),
        g1Inputs: randomTermLits(),
        g2Inputs: randomTermLits()
      };
      // Preferuj vizuálně podobné (stejné nebo příbuzné typy hradel, ale jiné vstupy/výstupní hradlo)
      if (guard < 35) {
        dSpec.g1Type = spec.g1Type;
        dSpec.g2Type = spec.g2Type;
        if (Math.random() < 0.5) dSpec.outType = spec.outType;
      }
      const dSig = circuitSig(dSpec);
      if (!seen.has(dSig)) {
        seen.add(dSig);
        distSpecs.push(dSpec);
      }
    }

    const funcLabel = !isPos
      ? `f(a, b, c) = ∑m(${ones.join(', ')})`
      : `f(a, b, c) = ∏M(${zeros.join(', ')})`;

    const exprText = !isPos
      ? `(${t1.join(' · ')}) + (${t2.join(' · ')})`
      : `(${t1.join(' + ')}) · (${t2.join(' + ')})`;

    const opts = [
      { id: 'c', html: U.renderGateCircuitSvg(spec), isCorrect: true }
    ];
    distSpecs.forEach((ds, i) => {
      opts.push({ id: 'd' + i, html: U.renderGateCircuitSvg(ds), isCorrect: false });
    });

    return U.makeMcq({
      id: 'calc_kmap_gates',
      topic: 'kmap',
      category: 'calc',
      title: 'Realizace Booleovské funkce logickými hradly',
      promptHtml: `<p>Z níže uvedených realizací vyberte tu, která odpovídá Booleovské funkci:</p>
        <div class="expr-block">${funcLabel}</div>`,
      options: opts,
      hint: `Sestavte si nejprve algebraický tvar funkce (${!isPos ? 'součet mintermů' : 'součin maxtermů'}) nebo vyzkoušejte 1–2 klíčové kombinace (a,b,c) přímo v zapojení hradel. Pamatujte: NAND-NAND odpovídá AND-OR, NOR-NOR odpovídá OR-AND.`,
      explanation: `Funkce <span class="expr">${funcLabel}</span> má minimální tvar <span class="expr">${exprText}</span>.<br>
        ${useUniversal
          ? `Díky dvojité negaci a De Morganovu zákonu lze ${!isPos ? 'AND-OR přímo přepsat na NAND-NAND' : 'OR-AND přímo přepsat na NOR-NOR'} se stejnými vstupními literály.`
          : `Zapojení přímo odpovídá dvoustupňové struktuře ${!isPos ? 'AND-OR' : 'OR-AND'}.`}`
    });
  }

  ZDS.CALC_LOGIC = [
    gen_bool_eval,
    gen_kmap_term_eval,
    gen_kmap_func_sum_prod,
    gen_kmap_min_form_eval,
    gen_kmap_build_term,
    gen_kmap_minimize,
    gen_kmap_gates
  ];
})(window);
