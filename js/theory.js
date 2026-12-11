(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;
  const ov = U.ov;

  function makeBoolMcq(id, title, promptHtml, options, hint, explanation) {
    return U.makeMcq({
      id: id,
      topic: 'boolean',
      category: 'theory',
      title: title,
      promptHtml: promptHtml,
      options: options,
      hint: hint,
      explanation: explanation
    });
  }

  const THEORY_BANK = [
    // ==================== 1. BOOLEOVA ALGEBRA ====================
    function th_bool_axioms() {
      const dual = U.randInt(0, 1) === 1;
      if (!dual) {
        return U.makeMulti({
          id: 'th_bool_axioms_or',
          topic: 'boolean',
          category: 'theory',
          title: 'Axiomy Booleovy algebry',
          promptHtml: '<p>Boolean algebra je v našem předmětu definována 5 axiomy (nebo 5 duálními axiomy).<br><strong>Označte všech 5 základních axiomů</strong> (součtová sada + definice proměnné/negace), které tvoří úplný soubor definující Boolean algebru:</p>',
          options: [
            { id: 'ax1', html: '<span class="expr">1 + 1 = 1</span>', isCorrect: true },
            { id: 'ax2', html: '<span class="expr">0 + 1 = 1 + 0 = 1</span>', isCorrect: true },
            { id: 'ax3', html: '<span class="expr">0 + 0 = 0</span>', isCorrect: true },
            { id: 'ax4', html: '<span class="expr">x = 1, if x ≠ 0</span>', isCorrect: true },
            { id: 'ax5', html: '<span class="expr">if x = 1, then x\' = 0</span>', isCorrect: true },
            { id: 'd1', html: '<span class="expr">a · 1 = a</span>', isCorrect: false },
            { id: 'd2', html: '<span class="expr">a + 1 = 1</span>', isCorrect: false },
            { id: 'd3', html: '<span class="expr">a · a = a</span>', isCorrect: false },
            { id: 'd4', html: '<span class="expr">a + a = a</span>', isCorrect: false },
            { id: 'd5', html: '<span class="expr">0 · 0 = 0</span>', isCorrect: false }
          ],
          hint: 'Základních 5 axiomů neobsahuje obecné proměnné a v součtových/součinových rovnostech — definují jen konstanty (0, 1) s jedním operátorem (+), dvoustavovost (x = 1, if x ≠ 0) a negaci.',
          explanation: 'Úplnou základní sadu tvoří 3 konstanty pro součet (0+0=0, 0+1=1+0=1, 1+1=1), dvoustavovost (x=1, if x≠0) a definice negace (if x=1, then x\'=0). Pozor: 0·0=0 patří až do duální sady axiomů, a výrazy s proměnnou a (a·1=a, a+1=1, a·a=a, a+a=a) jsou až odvozené teorémy.'
        });
      }
      return U.makeMulti({
        id: 'th_bool_axioms_and',
        topic: 'boolean',
        category: 'theory',
        title: 'Duální axiomy Booleovy algebry',
        promptHtml: '<p>Boolean algebra je v našem předmětu definována 5 axiomy nebo 5 duálními axiomy.<br><strong>Označte 5 duálních axiomů</strong> (součinová sada + definice proměnné/negace), které tvoří úplný soubor definující Boolean algebru:</p>',
        options: [
          { id: 'ax1', html: '<span class="expr">0 · 0 = 0</span>', isCorrect: true },
          { id: 'ax2', html: '<span class="expr">1 · 0 = 0 · 1 = 0</span>', isCorrect: true },
          { id: 'ax3', html: '<span class="expr">1 · 1 = 1</span>', isCorrect: true },
          { id: 'ax4', html: '<span class="expr">x = 0, if x ≠ 1</span>', isCorrect: true },
          { id: 'ax5', html: '<span class="expr">if x = 0, then x\' = 1</span>', isCorrect: true },
          { id: 'd1', html: '<span class="expr">a + 0 = a</span>', isCorrect: false },
          { id: 'd2', html: '<span class="expr">a · 0 = 0</span>', isCorrect: false },
          { id: 'd3', html: '<span class="expr">a · a = a</span>', isCorrect: false },
          { id: 'd4', html: '<span class="expr">a + a = a</span>', isCorrect: false },
          { id: 'd5', html: '<span class="expr">1 + 1 = 1</span>', isCorrect: false }
        ],
        hint: 'Duální sada vznikne záměnou operací (+ ↔ ·) a konstant (0 ↔ 1) v 5 základních axiomech.',
        explanation: 'Duální sadu tvoří: 0·0=0, 1·0=0·1=0, 1·1=1, x=0 if x≠1 a if x=0 then x\'=1. Vztahy s proměnnou a jsou již teorémy a 1+1=1 patří do primární součtové sady.'
      });
    },

    function th_demorgan_verbal() {
      const variants = [
        {
          stmt: 'Podle De Morgana se negace součinu rovná součtu negací.',
          ans: true,
          exp: 'Platí 1. De Morganův zákon: <span class="expr">' + ov('a · b') + ' = ' + ov('a') + ' + ' + ov('b') + '</span>. Negace součinu je tedy skutečně rovna součtu negací.'
        },
        {
          stmt: 'Podle De Morgana se součin negací rovná negaci součtu.',
          ans: true,
          exp: 'Platí 2. De Morganův zákon: <span class="expr">' + ov('a + b') + ' = ' + ov('a') + ' · ' + ov('b') + '</span>. Součin negací se tedy rovná negaci součtu.'
        },
        {
          stmt: 'Podle De Morgana se součin negací rovná negaci součinu.',
          ans: false,
          exp: 'Nepravda! <span class="expr">' + ov('a') + ' · ' + ov('b') + ' = ' + ov('a + b') + '</span> (negace součtu), nikoliv negace součinu. Např. pro a=0, b=1 je <span class="expr">1·0=0</span>, kdežto <span class="expr">' + ov('0·1') + '=1</span>.'
        },
        {
          stmt: 'Podle De Morgana se součet negací rovná negaci součtu.',
          ans: false,
          exp: 'Nepravda! <span class="expr">' + ov('a') + ' + ' + ov('b') + ' = ' + ov('a · b') + '</span> (negace součinu), nikoliv negace součtu. Např. pro a=0, b=1 je <span class="expr">1+0=1</span>, kdežto <span class="expr">' + ov('0+1') + '=0</span>.'
        }
      ];
      const v = U.choice(variants);
      return makeBoolMcq(
        'th_demorgan_verbal',
        'De Morganovy zákony slovně',
        `<p>${v.stmt}</p>`,
        [
          { id: 'y', html: 'Ano', isCorrect: v.ans },
          { id: 'n', html: 'Ne', isCorrect: !v.ans }
        ],
        'Napište si oba De Morganovy zákony symbolicky: negace se přesouvá na jednotlivé členy a zároveň se mění operace · ↔ +.',
        v.exp
      );
    },

    function th_demorgan_symbolic() {
      const variants = [
        {
          lhs: `${ov('a')} · ${ov('b')}`,
          correct: ov('a + b'),
          d1: ov('a · b'),
          d2: `${ov('a')} + ${ov('b')}`,
          d3: `${ov('a')} ⊕ ${ov('b')}`,
          exp: 'Podle De Morganova zákona: <span class="expr">' + ov('a') + ' · ' + ov('b') + ' = ' + ov('a + b') + '</span>.'
        },
        {
          lhs: `${ov('a')} + ${ov('b')}`,
          correct: ov('a · b'),
          d1: ov('a + b'),
          d2: `${ov('a')} · ${ov('b')}`,
          d3: 'a · b',
          exp: 'Podle De Morganova zákona: <span class="expr">' + ov('a') + ' + ' + ov('b') + ' = ' + ov('a · b') + '</span>.'
        },
        {
          lhs: ov('a · b'),
          correct: `${ov('a')} + ${ov('b')}`,
          d1: `${ov('a')} · ${ov('b')}`,
          d2: ov('a + b'),
          d3: 'a + b',
          exp: 'Negace součinu se rovná součtu negací: <span class="expr">' + ov('a · b') + ' = ' + ov('a') + ' + ' + ov('b') + '</span>.'
        },
        {
          lhs: ov('a + b'),
          correct: `${ov('a')} · ${ov('b')}`,
          d1: `${ov('a')} + ${ov('b')}`,
          d2: ov('a · b'),
          d3: 'a · b',
          exp: 'Negace součtu se rovná součinu negací: <span class="expr">' + ov('a + b') + ' = ' + ov('a') + ' · ' + ov('b') + '</span>.'
        }
      ];
      const v = U.choice(variants);
      return makeBoolMcq(
        'th_demorgan_symbolic',
        'De Morganovy zákony symbolicky',
        `<p>Boolean výraz <span class="expr">${v.lhs}</span> se rovná:</p>`,
        [
          { id: 'c', html: `<span class="expr">${v.correct}</span>`, isCorrect: true },
          { id: 'd1', html: `<span class="expr">${v.d1}</span>`, isCorrect: false },
          { id: 'd2', html: `<span class="expr">${v.d2}</span>`, isCorrect: false },
          { id: 'd3', html: `<span class="expr">${v.d3}</span>`, isCorrect: false }
        ],
        'Při aplikaci De Morganova zákona se celková negace rozpadne na negace operandů a operátor se překlopí (+ ↔ ·).',
        v.exp
      );
    },

    function th_bool_transform_valid() {
      const cases = [
        {
          expr: `(a + d) · ${ov('b')} · (${ov('c')} + b) = ${ov(ov('a + d') + ' + ' + ov('b') + ' + ' + ov(ov('c') + ' + b'))}`,
          ans: false,
          exp: 'Úprava je <strong>chybná</strong>! Při převodu součinu tří členů <span class="expr">X · ' + ov('b') + ' · Z</span> přes dvojitou negaci a De Morgana musí být prostřední člen pod pruhem negován na <span class="expr">' + ov(ov('b')) + ' = b</span>, nikoliv ponechán jako <span class="expr">' + ov('b') + '</span>.'
        },
        {
          expr: `(a + d) · ${ov('b')} · (${ov('c')} + b) = ${ov(ov('a + d') + ' + b + ' + ov(ov('c') + ' + b'))}`,
          ans: true,
          exp: 'Úprava je <strong>správná</strong>! Aplikací dvojité negace a De Morgana na <span class="expr">X · ' + ov('b') + ' · Z</span> dostaneme <span class="expr">' + ov(ov('X') + ' + ' + ov(ov('b')) + ' + ' + ov('Z')) + ' = ' + ov(ov('a+d') + ' + b + ' + ov(ov('c')+'+b')) + '</span>.'
        },
        {
          expr: `a·b + ${ov('c')}·b + ${ov('d')} = ${ov(ov('a·b') + ' · ' + ov(ov('c')+'·b') + ' · ' + ov('d'))}`,
          ans: false,
          exp: 'Úprava je <strong>chybná</strong>! Poslední sčítanec <span class="expr">' + ov('d') + '</span> měl být pod velkou negací znegován na <span class="expr">d</span> (dvojitá negace <span class="expr">' + ov(ov('d')) + '</span>), nikoliv ponechán jako <span class="expr">' + ov('d') + '</span>.'
        },
        {
          expr: `a·b + ${ov('c')}·b + ${ov('d')} = ${ov(ov('a·b') + ' · ' + ov(ov('c')+'·b') + ' · d')}`,
          ans: true,
          exp: 'Úprava je <strong>správná</strong>! Každý sčítanec součtu <span class="expr">X + Y + ' + ov('d') + '</span> je pod vnější negací znegován a operace + se změní na ·.'
        },
        {
          expr: `(a + ${ov('b')}) · (c + d) = ${ov(ov('a + ' + ov('b')) + ' + ' + ov('c + d'))}`,
          ans: true,
          exp: 'Úprava je <strong>správná</strong>! <span class="expr">X · Y = ' + ov(ov('X·Y')) + ' = ' + ov(ov('X') + ' + ' + ov('Y')) + '</span>.'
        },
        {
          expr: `${ov('a')} · b + c = ${ov(ov(ov('a') + ' · b') + ' + ' + ov('c'))}`,
          ans: false,
          exp: 'Úprava je <strong>chybná</strong>! Původní operace je součet (+), po De Morganovi tedy pod vnější negací musí být součin (·), nikoliv součet (+).'
        }
      ];
      const c = U.choice(cases);
      return makeBoolMcq(
        'th_bool_transform_valid',
        'Platnost algebraické úpravy',
        `<p>Uvedená úprava odpovídá zákonům Boolean algebry:</p><div class="expr-block">${c.expr}</div>`,
        [
          { id: 'y', html: 'Ano', isCorrect: c.ans },
          { id: 'n', html: 'Ne', isCorrect: !c.ans }
        ],
        'Zkontrolujte pečlivě každý člen: při aplikaci dvojité negace X = ' + ov(ov('X')) + ' a De Morganova zákona se musí znegovat KAŽDÝ operand a změnit + ↔ ·.',
        c.exp
      );
    },

    function th_bool_simplify() {
      const items = [
        {
          expr: `(a + b) + ${ov('(' + ov('a') + ' + b) + (' + ov('a') + ' + ' + ov('b') + ')')}`,
          correct: 'a + b',
          distractors: ['0', '1', `${ov('a')} + b`, 'jiná možnost'],
          exp: `Závorka <span class="expr">(${ov('a')} + b) + (${ov('a')} + ${ov('b')}) = ${ov('a')} + 1 = 1</span>. Negace 1 je 0, nebo si rozepište De Morgana: <span class="expr">${ov('(' + ov('a') + '+b)')}·${ov('(' + ov('a') + '+' + ov('b') + ')')} = (a·${ov('b')})·(a·b) = 0</span>. Výsledkem je tedy <span class="expr">(a + b) + 0 = a + b</span>.`
        },
        {
          expr: `(a + b) + (${ov('a')} + b) · (${ov('a')} + ${ov('b')})`,
          correct: '1',
          distractors: ['a + b', '0', '2 · a', 'jiná možnost'],
          exp: `Vytkneme-li nebo roznásobíme druhou část: <span class="expr">(${ov('a')} + b)·(${ov('a')} + ${ov('b')}) = ${ov('a')} + b·${ov('b')} = ${ov('a')}</span>. Pak <span class="expr">(a + b) + ${ov('a')} = (a + ${ov('a')}) + b = 1 + b = 1</span>.`
        },
        {
          expr: `a + a · b`,
          correct: 'a',
          distractors: ['a + b', 'a · b', 'b', '1'],
          exp: 'Zákon absorpce (pohlcení): <span class="expr">a + a·b = a·(1 + b) = a·1 = a</span>.'
        },
        {
          expr: `a + ${ov('a')} · b`,
          correct: 'a + b',
          distractors: ['a', 'b', 'a · b', '1'],
          exp: 'Zákon eliminace negace (distribuce + nad ·): <span class="expr">a + ' + ov('a') + '·b = (a + ' + ov('a') + ')·(a + b) = 1·(a + b) = a + b</span>.'
        },
        {
          expr: `(a + b) · (a + ${ov('b')})`,
          correct: 'a',
          distractors: ['a + b', 'b', '1', '0'],
          exp: 'Slučovací teorém (adjancency): <span class="expr">(a + b)·(a + ' + ov('b') + ') = a + b·' + ov('b') + ' = a + 0 = a</span>.'
        }
      ];
      const it = U.choice(items);
      const opts = [{ id: 'c', html: `<span class="expr">${it.correct}</span>`, isCorrect: true }];
      it.distractors.forEach((d, i) => opts.push({ id: 'd' + i, html: `<span class="expr">${d}</span>`, isCorrect: false }));
      return makeBoolMcq(
        'th_bool_simplify',
        'Zjednodušení Booleovského výrazu',
        `<p>Podle pravidel Boolean algebry je výsledek níže uvedeného výrazu:</p><div class="expr-block">${it.expr} =</div>`,
        opts,
        'Zkuste použít distributivní zákon, zákon absorpce (a + a·b = a) nebo De Morganův zákon.',
        it.exp
      );
    },

    function th_bool_domain_complete() {
      const isComplete = U.randInt(0, 1) === 1;
      if (isComplete) {
        return {
          id: 'th_bool_domain_complete',
          topic: 'boolean',
          category: 'theory',
          type: 'selects',
          title: 'Definice úplné Booleovské funkce',
          promptHtml: '<p>Doplňte správné množiny do definice úplné Booleovské funkce:</p>',
          templateHtml: 'Úplná Boolean funkce je zobrazení z množiny {{dom}} do {{cod}}.',
          selects: {
            dom: {
              options: U.shuffle(['{0, 1} na n-tou', '{0, 1}', '{0, 1, X}', '{0, 1, X} na n-tou']),
              correct: '{0, 1} na n-tou'
            },
            cod: {
              options: U.shuffle(['{0, 1}', '{0, 1, X}', '{0, 1} na n-tou', '{0, 1, X} na n-tou']),
              correct: '{0, 1}'
            }
          },
          hint: 'Vstupem je n-tice n binárních proměnných, výstupem úplné funkce je vždy jediná binární hodnota 0 nebo 1.',
          explanation: 'Úplná Boolean funkce n proměnných přiřazuje každé kombinaci vstupů z {0, 1}ⁿ jednoznačně hodnotu z {0, 1}: tedy f: {0, 1}ⁿ → {0, 1}.'
        };
      }
      const askTf = U.randInt(0, 1) === 1;
      if (askTf) {
        return makeBoolMcq(
          'th_bool_incomplete_tf',
          'Neúplná Booleovská funkce',
          '<p>Neúplná Boolean funkce je definována zobrazením <span class="expr">{0, 1} → {0, 1, X}<sup>n</sup></span>, kde <em>n</em> je počet vstupních proměnných.</p>',
          [
            { id: 't', html: 'Pravda.', isCorrect: false },
            { id: 'f', html: 'Nepravda.', isCorrect: true }
          ],
          'Pozorně si všimněte, na které straně šipky je exponent n!',
          'Nepravda! Exponent n musí být u definičního oboru (vstupů), nikoliv u oboru hodnot. Správně je <span class="expr">{0, 1}<sup>n</sup> → {0, 1, X}</span>.'
        );
      }
      return {
        id: 'th_bool_incomplete_sel',
        topic: 'boolean',
        category: 'theory',
        type: 'selects',
        title: 'Definice neúplné Booleovské funkce',
        promptHtml: '<p>Doplňte správné pojmy do definice neúplné Booleovské funkce <span class="expr">f: {0, 1}<sup>n</sup> → {0, 1, X}</span>:</p>',
        templateHtml: 'Neúplná Boolean funkce je zobrazení {{dom}} do {{cod}}.',
        selects: {
          dom: {
            options: U.shuffle(['definičního oboru {0, 1}ⁿ', 'oboru hodnot {0, 1, X}', 'reálných čísel']),
            correct: 'definičního oboru {0, 1}ⁿ'
          },
          cod: {
            options: U.shuffle(['oboru hodnot {0, 1, X}', 'definičního oboru {0, 1}ⁿ', 'oboru hodnot {0, 1}']),
            correct: 'oboru hodnot {0, 1, X}'
          }
        },
        hint: 'Zobrazení jde vždy z definičního oboru (vstupy) do oboru hodnot (výstupy včetně neurčitého stavu X).',
        explanation: 'Neúplná Boolean funkce zobrazuje definiční obor {0, 1}ⁿ do oboru hodnot {0, 1, X}, kde X značí neurčitý stav (don\'t care).'
      };
    },

    // ==================== 2. MINTERMY, MAXTERMY, K-MAPY ====================
    function th_kmap_minterm_def() {
      const tfMode = U.randInt(0, 2) === 0;
      if (tfMode) {
        return U.makeMcq({
          id: 'th_kmap_minterm_tf',
          topic: 'kmap',
          category: 'theory',
          title: 'Definice mintermu (Ano/Ne)',
          promptHtml: '<p>V teorii Boolean algebry se používá pojem minterm.<br>Minterm je roven jedné pouze pro jednu kombinaci hodnot všech proměnných Boolean funkce a ve zbývajících kombinacích hodnot je roven 0.</p>',
          options: [
            { id: 'y', html: 'Ano', isCorrect: true },
            { id: 'n', html: 'Ne', isCorrect: false }
          ],
          hint: 'Minterm odpovídá jednomu konkrétnímu řádku pravdivostní tabulky, kde má výstup hodnotu 1.',
          explanation: 'Ano — minterm je součin (konjunkce) všech n proměnných funkce (každá v přímém nebo negovaném tvaru), takže je roven 1 pro právě jednu kombinaci všech proměnných a 0 pro všechny ostatní.'
        });
      }
      return U.makeMcq({
        id: 'th_kmap_minterm_mcq',
        topic: 'kmap',
        category: 'theory',
        title: 'Definice mintermu',
        promptHtml: '<p>V teorii Boolean algebry se používá pojem <strong>minterm</strong>. Jeho definice je:</p>',
        options: [
          { id: 'c', html: 'Minterm je součin všech proměnných Boolean funkce tak, že pro jednu určitou kombinaci hodnot proměnných je minterm roven 1 a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: true },
          { id: 'd1', html: 'Minterm je součet všech proměnných Boolean funkce tak, že pro jednu a více kombinací hodnot proměnných je minterm roven 1 a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: false },
          { id: 'd2', html: 'Minterm je součin všech proměnných Boolean funkce tak, že pro jednu a více kombinací hodnot proměnných je minterm roven 0 a ve zbývajících kombinacích hodnot je roven 1.', isCorrect: false },
          { id: 'd3', html: 'Minterm je roven jedné pouze pro jednu kombinaci hodnot minimálního počtu proměnných Boolean funkce a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: false },
          { id: 'd4', html: 'Minterm je součin všech proměnných Boolean funkce tak, že pro jednu a více kombinací hodnot proměnných je minterm roven 1 a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: false }
        ],
        hint: 'Minterm je SOUČIN VŠECH proměnných a je roven 1 pro PRÁVĚ JEDNU kombinaci.',
        explanation: 'Minterm je součin (AND) všech proměnných Boolean funkce, který nabývá hodnoty 1 právě pro jednu jedinou kombinaci vstupních proměnných a pro ostatních 2ⁿ−1 kombinací je roven 0.'
      });
    },

    function th_kmap_maxterm_def() {
      return U.makeMcq({
        id: 'th_kmap_maxterm_mcq',
        topic: 'kmap',
        category: 'theory',
        title: 'Definice maxtermu',
        promptHtml: '<p>V teorii Boolean algebry se používá pojem <strong>maxterm</strong>. Jeho definice je:</p>',
        options: [
          { id: 'c', html: 'Maxterm je součet všech proměnných Boolean funkce tak, že pro jednu určitou kombinaci hodnot proměnných je maxterm roven 0 a ve zbývajících kombinacích hodnot je roven 1.', isCorrect: true },
          { id: 'd1', html: 'Maxterm je součet všech proměnných Boolean funkce tak, že pro jednu a více kombinací hodnot proměnných je maxterm roven 0 a ve zbývajících kombinacích hodnot je roven 1.', isCorrect: false },
          { id: 'd2', html: 'Maxterm je roven jedné pouze pro jednu kombinaci hodnot minimálního počtu proměnných Boolean funkce a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: false },
          { id: 'd3', html: 'Maxterm je součet všech proměnných Boolean funkce tak, že pro jednu a více kombinací hodnot proměnných je maxterm roven 1 a ve zbývajících kombinacích hodnot je roven 0.', isCorrect: false },
          { id: 'd4', html: 'Maxterm je součin všech proměnných Boolean funkce tak, že pro jednu určitou kombinaci hodnot proměnných je maxterm roven 0 a ve zbývajících kombinacích hodnot je roven 1.', isCorrect: false }
        ],
        hint: 'Maxterm je SOUČET VŠECH proměnných a je roven 0 pro PRÁVĚ JEDNU kombinaci.',
        explanation: 'Maxterm je součet (OR) všech proměnných Boolean funkce, který je roven 0 pro jedinou kombinaci vstupních hodnot a ve všech zbývajících kombinacích je roven 1.'
      });
    },

    function th_kmap_properties() {
      const variants = [
        {
          stmt: 'Karnaugh mapa používá Boolean theorem <span class="expr">(a + b) · (a + b\') = a</span>, který umožňuje spojit dvě sousední buňky nebo smyčky do jedné smyčky.',
          ans: true,
          exp: 'Ano! Sousední buňky v Karnaughově mapě se liší právě v jedné proměnné, která z výrazu vypadne díky zákonu slučování (a+b)(a+b\')=a nebo a·b + a·b\' = a.'
        },
        {
          stmt: 'Každá proměnná v Karnaugh mapě dělí všechny buňky mapy na dvě poloviny, kde v jedné polovině proměnná má hodnotu 1 a v druhé hodnotu 0.',
          ans: true,
          exp: 'Ano! Přesně tak je K-mapa konstruována — každá z n proměnných pokrývá právě polovinu buněk (kde má hodnotu 1), ve druhé polovině má hodnotu 0.'
        },
        {
          stmt: 'Karnaugh mapa pro <em>n</em> proměnných má 16 buněk.',
          ans: false,
          exp: 'Ne! Mapa o 16 buňkách platí jen pro n = 4 proměnné. Obecně má Karnaughova mapa pro n proměnných <span class="expr">2<sup>n</sup></span> buněk.'
        },
        {
          stmt: 'Karnaugh mapa pro <em>n</em> proměnných má <span class="expr">2<sup>n</sup></span> buněk.',
          ans: true,
          exp: 'Ano! Počet buněk odpovídá počtu řádků pravdivostní tabulky, tj. <span class="expr">2<sup>n</sup></span>.'
        }
      ];
      const v = U.choice(variants);
      return U.makeMcq({
        id: 'th_kmap_properties',
        topic: 'kmap',
        category: 'theory',
        title: 'Vlastnosti Karnaughovy mapy',
        promptHtml: `<p>${v.stmt}</p>`,
        options: [
          { id: 'y', html: 'Ano', isCorrect: v.ans },
          { id: 'n', html: 'Ne', isCorrect: !v.ans }
        ],
        hint: 'Vzpomeňte si, jak souvisí počet buněk K-mapy s počtem kombinací n proměnných a jak se v ní sdružují sousední buňky.',
        explanation: v.exp
      });
    },

    // ==================== 3. ČÍSELNÉ SOUSTAVY, ENDIANITA ====================
    function th_sys_polynomial() {
      const poly = '<div class="expr-block">a<sub>n−1</sub>b<sup>n−1</sup> + a<sub>n−2</sub>b<sup>n−2</sup> + … + a<sub>1</sub>b<sup>1</sup> + a<sub>0</sub>b<sup>0</sup> + a<sub>−1</sub>b<sup>−1</sup> + a<sub>−2</sub>b<sup>−2</sup> + … + a<sub>−m</sub>b<sup>−m</sup></div>';
      const variants = [
        {
          ask: 'a<sub>i</sub> ……',
          correct: 'je v rozsahu 0 až b − 1.',
          distractors: ['je v rozsahu 0 až b.', 'je v rozsahu −b až b − 1.', 'je v rozsahu n až m.', 'jiná možnost.'],
          exp: 'V poziční soustavě o základu b nabývají číslice (koeficienty) a<sub>i</sub> celočíselných hodnot od 0 do b − 1.'
        },
        {
          ask: 'a<sub>i</sub> ……',
          correct: 'je koeficient číselné soustavy.',
          distractors: ['je váha koeficientu v číselné soustavě.', 'je index koeficientu v číselné soustavě.', 'je řád koeficientu v číselné soustavě.', 'jiná možnost.'],
          exp: 'Prvek a<sub>i</sub> je koeficient (číslice) číselné soustavy, b<sup>i</sup> je váha a i je index/řád.'
        },
        {
          ask: 'b<sup>n−1</sup> ……',
          correct: 'je nejvíce významová váha čísla.',
          distractors: ['je nejméně významová váha čísla.', 'je libovolná váha čísla v číselné soustavě.', 'je znaménko čísla.', 'jiná možnost.'],
          exp: 'Mocnina b<sup>n−1</sup> s nejvyšším exponentem představuje nejvíce významovou váhu čísla (MSD).'
        },
        {
          ask: 'b<sup>−m</sup> ……',
          correct: 'jiná možnost.',
          distractors: ['nemá rozsah a jeho hodnota je a.', 'je v rozsahu přirozených čísel.', 'nemá rozsah a jeho hodnota je b.', 'je v rozsahu kladných čísel větších než 1.'],
          exp: 'b<sup>−m</sup> je nejméně významová váha čísla; protože žádná z nabízených možností to neuvádí, je správná volba „jiná možnost“.'
        }
      ];
      const v = U.choice(variants);
      const opts = [{ id: 'c', html: v.correct, isCorrect: true }];
      v.distractors.forEach((d, i) => opts.push({ id: 'd' + i, html: d, isCorrect: false }));
      return U.makeMcq({
        id: 'th_sys_polynomial',
        topic: 'systems',
        category: 'theory',
        title: 'Polynom číselné soustavy',
        promptHtml: `<p>Je dán polynom číselné soustavy:</p>${poly}<p>kde <em>a<sub>i</sub></em> a <em>b<sup>i</sup></em> jsou prvky polynomu, a potom <strong>${v.ask}</strong></p>`,
        options: opts,
        hint: 'Rozlišujte: a_i = koeficient (0 až b−1), b = základ soustavy, i = řád/index, b^i = váha pozice.',
        explanation: v.exp
      });
    },

    function th_sys_coefficients() {
      const bases = [2, 3, 4, 5, 6, 7, 8, 9, 10, 16];
      const b = U.choice(bases);
      const maxSym = b === 16 ? 'F' : String(b - 1);
      return {
        id: 'th_sys_coefficients',
        topic: 'systems',
        category: 'theory',
        type: 'fields',
        title: 'Koeficienty číselné soustavy',
        promptHtml: `<p>Číselná soustava se základem <strong>${b}</strong> používá koeficienty od nejnižšího po nejvyšší.<br>Doplňte rozsah koeficientů:</p>`,
        fields: [
          {
            key: 'min',
            labelHtml: 'Nejnižší koeficient:',
            placeholder: 'číslo',
            expectedDisplay: '0',
            check: (v) => U.eqInt(v, 0)
          },
          {
            key: 'max',
            labelHtml: 'Nejvyšší koeficient:',
            placeholder: 'číslo / znak',
            expectedDisplay: maxSym,
            check: (v) => {
              const clean = v.trim().toUpperCase();
              if (b === 16) return clean === 'F' || clean === '15';
              return U.eqInt(v, b - 1);
            }
          }
        ],
        hint: 'Soustava o základu b má celkem b různých číslic, počínaje nulou.',
        explanation: `Číselná soustava se základu ${b} používá koeficienty od 0 až do ${maxSym}${b === 16 ? ' (dekadicky 15)' : ''}.`
      };
    },

    function th_sys_endianness() {
      const isLittle = U.randInt(0, 1) === 1;
      return U.makeMcq({
        id: 'th_sys_endianness',
        topic: 'systems',
        category: 'theory',
        title: 'Princip ukládání do paměti (Endianita)',
        promptHtml: `<p>Co platí pro uložení vícebytového čísla do paměti podle principu <strong>${isLittle ? 'little-endian' : 'big-endian'}</strong>?</p>`,
        options: [
          {
            id: 'c',
            html: isLittle
              ? 'Na nejnižší adrese je uložen nejméně významný byte (LSB).'
              : 'Na nejnižší adrese je uložen nejvíce významný byte (MSB).',
            isCorrect: true
          },
          {
            id: 'd1',
            html: isLittle
              ? 'Na nejnižší adrese je uložen nejvíce významný byte (MSB).'
              : 'Na nejnižší adrese je uložen nejméně významný byte (LSB).',
            isCorrect: false
          },
          {
            id: 'd2',
            html: 'Všechny bity v každém bytu jsou uloženy v obráceném pořadí.',
            isCorrect: false
          },
          {
            id: 'd3',
            html: 'Číslo se vždy ukládá od nejvyšší adresy směrem dolů se znaménkem na konci.',
            isCorrect: false
          }
        ],
        hint: 'Little = „malý konec první“ (LSB jde na nižší adresu). Big = „velký konec první“ (MSB jde na nižší adresu).',
        explanation: isLittle
          ? 'Princip little-endian ukládá nejméně významný byte (LSB, „malý konec“) na nejnižší paměťovou adresu a nejvýznamnější byte na nejvyšší.'
          : 'Princip big-endian ukládá nejvýznamnější byte (MSB, „velký konec“) na nejnižší paměťovou adresu — pořadí v paměti odpovídá běžnému zápisu zleva doprava.'
      });
    },

    // ==================== 4. CELÁ ČÍSLA, DOPLŇKY A BCD ====================
    function th_int_neg_formula() {
      const tf = U.randInt(0, 4) === 0;
      if (tf) {
        return U.makeMcq({
          id: 'th_int_neg_tf',
          topic: 'integers',
          category: 'theory',
          title: 'Výpočet dvojkového doplňku',
          promptHtml: '<p>Je dán výraz: <span class="expr">bitwise-not(A) + 1</span>.<br>Uvedený výraz v teorii zobrazování čísel v počítači popisuje výpočet dvojkového doplňku čísla <em>A</em>, který odpovídá číslu <em>−A</em>.</p>',
          options: [
            { id: 'y', html: 'Ano.', isCorrect: true },
            { id: 'n', html: 'Ne.', isCorrect: false }
          ],
          hint: 'Invertování všech bitů a přičtení jedničky je standardní postup tvorby dvojkového doplňku.',
          explanation: 'Ano. Bitová negace (~A) vytvoří jednotkový doplněk a přičtení 1 dá dvojkový doplněk (2ⁿ − A), který reprezentuje −A.'
        });
      }
      const variants = [
        { expr: '2<sup>n</sup> − A', correct: 've dvojkovém doplňku (2\'s complement).' },
        { expr: 'bitwise-not(A) + 1', correct: 've dvojkovém doplňku (2\'s complement).' },
        { expr: 'bitwise-not(A)', correct: 'v jednotkovém doplňku (ones complement).' },
        { expr: 'b + A', correct: 'v kódu posunutí (offset binary, excess-K).' }
      ];
      const allLabels = [
        've dvojkovém doplňku (2\'s complement).',
        'v jednotkovém doplňku (ones complement).',
        'v přímém kódu (sign and magnitude).',
        'v kódu posunutí (offset binary, excess-K).',
        'jiná možnost.'
      ];
      const v = U.choice(variants);
      return U.makeMcq({
        id: 'th_int_neg_formula',
        topic: 'integers',
        category: 'theory',
        title: 'Zobrazení záporného čísla',
        promptHtml: `<p>Je dán výraz <span class="expr">${v.expr}</span>.<br>Uvedený výraz se použije k výpočtu ${v.expr === 'b + A' ? 'zobrazení' : 'záporného čísla k'} číslu <em>A</em>, když se bude jednat o zobrazení:</p>`,
        options: allLabels.map((lbl, i) => ({
          id: 'o' + i,
          html: lbl,
          isCorrect: lbl === v.correct
        })),
        hint: 'Porovnejte: 2ⁿ − A = ~A + 1 (dvojkový doplněk), ~A (jednotkový doplněk), b + A (posunutí o b).',
        explanation: `Výraz ${v.expr} odpovídá zobrazení ${v.correct}`
      });
    },

    function th_int_ranges() {
      const bits = U.choice([4, 8, 16]);
      const powN = Math.pow(2, bits);
      const half = Math.pow(2, bits - 1);
      const mode = U.choice(['unsigned', 'twos', 'sm', 'offset']);
      let titleDesc = '';
      let minVal = 0;
      let maxVal = 0;
      let exp = '';

      if (mode === 'unsigned') {
        titleDesc = 'unsigned integer (číslo bez znaménka)';
        minVal = 0;
        maxVal = powN - 1;
        exp = `Pro ${bits} bitů bez znaménka je rozsah 0 až 2<sup>${bits}</sup> − 1 = ${maxVal}.`;
      } else if (mode === 'twos') {
        titleDesc = U.choice(['signed integer', 'dvojkový doplněk']);
        minVal = -half;
        maxVal = half - 1;
        exp = `Pro ${bits} bitů ve dvojkovém doplňku je rozsah −2<sup>${bits - 1}</sup> až +(2<sup>${bits - 1}</sup> − 1), tedy ${minVal} až +${maxVal}.`;
      } else if (mode === 'sm') {
        titleDesc = U.choice(['znaménko a amplituda (přímý kód)', 'jednotkový doplněk']);
        minVal = -(half - 1);
        maxVal = half - 1;
        exp = `Přímý kód i jednotkový doplněk mají dvě nuly (+0 a −0), proto je rozsah symetrický: −(2<sup>${bits - 1}</sup> − 1) až +(2<sup>${bits - 1}</sup> − 1), tedy ${minVal} až +${maxVal}.`;
      } else {
        const b = half - 1;
        titleDesc = `kód s posunutím s hodnotou b = ${b.toLocaleString('cs-CZ')}`;
        minVal = -b;
        maxVal = (powN - 1) - b;
        exp = `S posunutím b = ${b} platí Z<sub>min</sub> = 0 − b = ${minVal} a Z<sub>max</sub> = (2<sup>${bits}</sup> − 1) − b = ${powN - 1} − ${b} = +${maxVal}.`;
      }

      return {
        id: 'th_int_ranges',
        topic: 'integers',
        category: 'theory',
        type: 'fields',
        title: 'Rozsah zobrazení na n bitech',
        promptHtml: `<p>Pro zobrazení čísla je použito <strong>${bits} bitů</strong>.<br>Jaký je rozsah zobrazení pro <strong>${titleDesc}</strong>?</p>`,
        fields: [
          {
            key: 'min',
            labelHtml: 'Rozsah zobrazení od:',
            placeholder: 'min (např. -128)',
            expectedDisplay: String(minVal),
            check: (v) => U.eqInt(v, minVal)
          },
          {
            key: 'max',
            labelHtml: 'do:',
            placeholder: 'max (např. +127)',
            expectedDisplay: (maxVal > 0 ? '+' : '') + maxVal,
            check: (v) => U.eqInt(v, maxVal)
          }
        ],
        hint: `Na ${bits} bitech je celkem 2^${bits} = ${powN} kombinací. V dvojkovém doplňku je rozsah −2^${bits - 1} až 2^${bits - 1}−1, v přímém kódu jsou dvě nuly.`,
        explanation: exp
      };
    },

    // ==================== 5. ARITMETIKA & NZVC ====================
    function th_arith_nzvc() {
      const flags = [
        {
          flag: 'C',
          correct: 'přetečení pro čísla bez znaménka (přenos z MSB).',
          d1: 'přetečení pro čísla ve dvojkovém doplňku.',
          d2: 'přetečení pro čísla zobrazená se znaménkem a amplitudou (sign and magnitude).',
          d3: 'přetečení pro čísla zobrazená s posunutím.',
          exp: 'Příznak <strong>C (Carry)</strong> indikuje přetečení při operacích s čísly <strong>bez znaménka</strong>.'
        },
        {
          flag: 'V',
          correct: 'přetečení pro čísla ve dvojkovém doplňku.',
          d1: 'přetečení pro čísla bez znaménka.',
          d2: 'záporný výsledek operace.',
          d3: 'nulový výsledek operace.',
          exp: 'Příznak <strong>V (oVerflow)</strong> indikuje přetečení při aritmetice ve <strong>dvojkovém doplňku</strong> (např. součet dvou kladných dá záporné číslo).'
        },
        {
          flag: 'N',
          correct: 'záporný výsledek (nejvýznamnější bit výsledku MSB = 1).',
          d1: 'nulový výsledek operace.',
          d2: 'přetečení pro čísla bez znaménka.',
          d3: 'přetečení pro čísla ve dvojkovém doplňku.',
          exp: 'Příznak <strong>N (Negative)</strong> kopíruje nejvýznamnější bit výsledku (MSB). Pokud je 1, číslo ve dvojkovém doplňku je záporné.'
        },
        {
          flag: 'Z',
          correct: 'nulový výsledek operace (všechny bity výsledku jsou 0).',
          d1: 'znaménko výsledku je kladné.',
          d2: 'přetečení pro čísla bez znaménka.',
          d3: 'neplatný výsledek v BCD kódu.',
          exp: 'Příznak <strong>Z (Zero)</strong> je nastaven na 1 právě tehdy, jsou-li všechny bity výsledku nulové.'
        }
      ];
      const f = U.choice(flags);
      return U.makeMcq({
        id: 'th_arith_nzvc',
        topic: 'arith',
        category: 'theory',
        title: 'Význam příznaků NZVC',
        promptHtml: `<p>Každá operace součtu a rozdílu v procesoru je charakterizována příznaky NZVC.<br>Příznak <strong>${f.flag}</strong> značí:</p>`,
        options: [
          { id: 'c', html: f.correct, isCorrect: true },
          { id: 'd1', html: f.d1, isCorrect: false },
          { id: 'd2', html: f.d2, isCorrect: false },
          { id: 'd3', html: f.d3, isCorrect: false }
        ],
        hint: 'N = Negative, Z = Zero, V = oVerflow (signed / 2\'s complement), C = Carry (unsigned).',
        explanation: f.exp
      });
    },

    function th_arith_offset_formula() {
      const isAdd = U.randInt(0, 1) === 1;
      if (isAdd) {
        return U.makeMcq({
          id: 'th_arith_offset_add',
          topic: 'arith',
          category: 'theory',
          title: 'Vzorec součtu v kódu s posunutím',
          promptHtml: '<p>Jaký vzorec platí pro výpočet <strong>součtu</strong> <sup>b</sup>S dvou čísel zobrazených v kódu s posunutím <em>b</em> (<sup>b</sup>A = A + b, <sup>b</sup>B = B + b)?</p>',
          options: [
            { id: 'c', html: '<span class="expr"><sup>b</sup>S = <sup>b</sup>A + <sup>b</sup>B + (~b) + 1</span>', isCorrect: true },
            { id: 'd1', html: '<span class="expr"><sup>b</sup>S = <sup>b</sup>A + <sup>b</sup>B + b + 1</span>', isCorrect: false },
            { id: 'd2', html: '<span class="expr"><sup>b</sup>S = <sup>b</sup>A + (~<sup>b</sup>B) + b + 1</span>', isCorrect: false },
            { id: 'd3', html: '<span class="expr"><sup>b</sup>S = <sup>b</sup>A + <sup>b</sup>B</span>', isCorrect: false }
          ],
          hint: 'Součet <sup>b</sup>A + <sup>b</sup>B = A + B + 2b. Musíme tedy jedno posunutí b odečíst: −b = (~b) + 1.',
          explanation: 'Protože (A + b) + (B + b) = (A + B + b) + b, musíme odečíst jedno b. Odečtení b v binární sčítačce provedeme přičtením dvojkového doplňku (−b) = (~b) + 1.'
        });
      }
      return U.makeMcq({
        id: 'th_arith_offset_sub',
        topic: 'arith',
        category: 'theory',
        title: 'Vzorec rozdílu v kódu s posunutím',
        promptHtml: '<p>Jaký vzorec platí pro výpočet <strong>rozdílu</strong> <sup>b</sup>R = A − B + b dvou čísel zobrazených v kódu s posunutím <em>b</em>?</p>',
        options: [
          { id: 'c', html: '<span class="expr"><sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B) + b + 1</span>', isCorrect: true },
          { id: 'd1', html: '<span class="expr"><sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B) + (~b) + 1</span>', isCorrect: false },
          { id: 'd2', html: '<span class="expr"><sup>b</sup>R = <sup>b</sup>A + <sup>b</sup>B + b + 1</span>', isCorrect: false },
          { id: 'd3', html: '<span class="expr"><sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B)</span>', isCorrect: false }
        ],
        hint: 'Odečtení <sup>b</sup>B provedeme jako + (~<sup>b</sup>B) + 1, což dá A − B; proto musíme zpět přičíst posunutí + b.',
        explanation: 'Platí <sup>b</sup>A − <sup>b</sup>B = (A + b) − (B + b) = A − B. Abychom výsledek opět dostali v kódu s posunutím (A − B + b), musíme přičíst b. Proto <sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B) + 1 + b.'
      });
    },

    // ==================== 6. PEVNÁ ŘÁDOVÁ ČÁRKA (Qm.f) ====================
    function th_fixed_qmf_meaning() {
      const variants = [
        { stmt: '<em>f</em> značí počet bitů zlomkové části', ans: true, exp: 'Pravda! V zápisu Qm.f udává <strong>f</strong> (fractional) počet bitů za radix tečkou.' },
        { stmt: '<em>m</em> značí počet bitů celočíselné části', ans: true, exp: 'Pravda! V zápisu Qm.f udává <strong>m</strong> počet bitů celočíselné části (bez znaménkového bitu).' },
        { stmt: '<em>m</em> značí počet bitů za radix tečkou', ans: false, exp: 'Nepravda! Za radix tečkou je <strong>f</strong> bitů; <em>m</em> značí celočíselnou část.' },
        { stmt: '<em>f</em> značí počet bitů integer části', ans: false, exp: 'Nepravda! Integer (celočíselnou) část značí <em>m</em>; <em>f</em> značí zlomkovou část.' },
        { stmt: '<em>m + f + 1</em> značí počet bitů pro zobrazení čísla v pevné řádové čárce', ans: true, exp: 'Pravda! Ve znaménkovém formátu Qm.f je celkový počet bitů roven 1 (znaménko) + m (celočíselná část) + f (zlomková část).' }
      ];
      const v = U.choice(variants);
      return U.makeMcq({
        id: 'th_fixed_qmf_meaning',
        topic: 'fixed',
        category: 'theory',
        title: 'Význam parametrů formátu Qm.f',
        promptHtml: `<p>Pro zobrazení binárních čísel v pevné řádové čárce se používá formát <strong>Qm.f</strong>, kde:</p><ul><li>${v.stmt}</li></ul>`,
        options: [
          { id: 't', html: 'Pravda.', isCorrect: v.ans },
          { id: 'f', html: 'Nepravda.', isCorrect: !v.ans }
        ],
        hint: 'Ve formátu Qm.f (signed): 1 znaménkový bit + m celočíselných bitů + f zlomkových bitů.',
        explanation: v.exp
      });
    },

    function th_fixed_scale() {
      const m = U.randInt(2, 7);
      let f = U.randInt(2, 7);
      if (f === m) f = (f % 6) + 2;
      const tot = m + f;
      return U.makeMcq({
        id: 'th_fixed_scale',
        topic: 'fixed',
        category: 'theory',
        title: 'Hodnota měřítka formátu Qm.f',
        promptHtml: `<p>Pro zobrazení čísel v binární pevné řádové čárce se používá formát <strong>Q${m}.${f}</strong>.<br>Potom hodnota měřítka je:</p>`,
        options: [
          { id: 'c', html: `<span class="expr">1/(2<sup>${f}</sup>)</span>`, isCorrect: true },
          { id: 'd1', html: `<span class="expr">2<sup>${f}</sup></span>`, isCorrect: false },
          { id: 'd2', html: `<span class="expr">1/(2<sup>${m}</sup>)</span>`, isCorrect: false },
          { id: 'd3', html: `<span class="expr">2<sup>${m}</sup></span>`, isCorrect: false },
          { id: 'd4', html: `<span class="expr">1/(2<sup>${tot}</sup>)</span>`, isCorrect: false },
          { id: 'd5', html: `<span class="expr">2<sup>${tot}</sup></span>`, isCorrect: false }
        ],
        hint: 'Měřítko odpovídá váze nejméně významného bitu (LSB), tedy 2^(−f).',
        explanation: `Měřítko formátu Qm.f je dáno váhou posledního bitu zlomkové části: 2<sup>−f</sup> = 1/(2<sup>${f}</sup>).`
      });
    },

    function th_fixed_formulas() {
      const sumA = `<span class="math-sum"><span class="math-sum-bounds"><span class="math-sum-sup">m−1</span><span class="math-sum-sym">∑</span><span class="math-sum-sub">−f</span></span> a<sub>i</sub>2<sup>i</sup></span>`;
      const sumB = `<span class="math-sum"><span class="math-sum-bounds"><span class="math-sum-sup">n−1</span><span class="math-sum-sym">∑</span><span class="math-sum-sub">0</span></span> b<sub>i</sub>2<sup>i</sup></span>`;
      const sumB2 = `<span class="math-sum"><span class="math-sum-bounds"><span class="math-sum-sup">n−2</span><span class="math-sum-sym">∑</span><span class="math-sum-sub">0</span></span> b<sub>i</sub>2<sup>i</sup></span>`;
      const variants = [
        {
          formula: sumA,
          correct: 'k převodu na desítkové reálné číslo Re, kdy a<sub>i</sub> jsou koeficienty binárního reálného čísla a formát Qm.f je bez znaménka.',
          exp: 'Indexy od −f do m−1 odpovídají koeficientům binárního reálného čísla a<sub>i</sub> a chybějící záporný člen −a<sub>m</sub>2<sup>m</sup> znamená formát bez znaménka.'
        },
        {
          formula: `−a<sub>m</sub>2<sup>m</sup> + ${sumA}`,
          correct: 'k převodu na desítkové reálné číslo Re, kdy a<sub>i</sub> jsou koeficienty binárního reálného čísla a formát Qm.f je se znaménkem.',
          exp: 'Koeficienty a<sub>i</sub> mají indexy i ∈ ⟨−f, m−1⟩ (binární reálné číslo) a vedoucí člen −a<sub>m</sub>2<sup>m</sup> určuje znaménkový formát (dvojkový doplněk).'
        },
        {
          formula: `(${sumB}) / 2<sup>f</sup>`,
          correct: 'k převodu na desítkové reálné číslo Re, kdy b<sub>i</sub> jsou koeficienty binárního integer čísla a formát Qm.f je bez znaménka.',
          exp: 'Suma s indexy 0 až n−1 vyjadřuje celé binární číslo (integer s koeficienty b<sub>i</sub>) vydělené měřítkem 2<sup>f</sup>; chybí záporný MSB člen, jde tedy o formát bez znaménka.'
        },
        {
          formula: `(−b<sub>n−1</sub>2<sup>n−1</sup> + ${sumB2}) / 2<sup>f</sup>`,
          correct: 'k převodu na desítkové reálné číslo Re, kdy b<sub>i</sub> jsou koeficienty binárního integer čísla a formát Qm.f je se znaménkem.',
          exp: 'Závorka představuje n-bitový integer ve dvojkovém doplňku (−b<sub>n−1</sub>2<sup>n−1</sup> + …) vydělený 2<sup>f</sup>, tedy formát Qm.f se znaménkem.'
        }
      ];
      const allOpts = variants.map((x) => x.correct);
      const v = U.choice(variants);
      return U.makeMcq({
        id: 'th_fixed_formulas',
        topic: 'fixed',
        category: 'theory',
        title: 'Formule převodu Qm.f na reálné číslo',
        promptHtml: `<p>V teorii pevné řádové čárky a formátu Qm.f je dána následující formule:</p><div class="expr-block">${v.formula}</div><p>Uvedená formule se dá použít:</p>`,
        options: allOpts.map((txt, i) => ({
          id: 'o' + i,
          html: txt,
          isCorrect: txt === v.correct
        })),
        hint: 'Sledujte dvě věci: 1) Je-li na začátku záporný člen (−a_m·2^m nebo −b_{n-1}·2^{n-1}), je formát SE ZNAMÉNKEM. 2) Indexy −f..m−1 jsou pro reálné koeficienty a_i, dělení 2^f s indexy 0..n−1 je pro integer b_i.',
        explanation: v.exp
      });
    },

    // ==================== 7. ASCII & UNICODE ====================
    function th_uni_ascii() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_uni_ascii_tf',
          topic: 'unicode',
          category: 'theory',
          title: 'Šířka originálního ASCII kódu',
          promptHtml: '<p>ASCII kód byl definován v roce 1963 a poslední modifikace je z roku 1986. Tento originální ASCII kód je 8 bitový.</p>',
          options: [
            { id: 't', html: 'Pravda.', isCorrect: false },
            { id: 'f', html: 'Nepravda.', isCorrect: true }
          ],
          hint: 'Vzpomeňte si, kolik kódových pozic má originální tabulka ASCII (0x00 až 0x7F).',
          explanation: 'Nepravda! Originální ASCII kód je <strong>7-bitový</strong> (kódy 0 až 127, tj. 0x00 až 0x7F, celkem 128 pozic).'
        });
      }
      const isHex = mode === 1;
      return {
        id: 'th_uni_ascii_count',
        topic: 'unicode',
        category: 'theory',
        type: 'input',
        title: 'Počet kódových pozic ASCII',
        promptHtml: `<p>ASCII kód byl definován v roce 1963 a poslední modifikace je z roku 1986.<br>Originální ASCII kód má kolik ${isHex ? '<strong>(hexa)</strong>' : '<strong>(dekadicky)</strong>'} kódových pozic?</p>`,
        prefixHtml: isHex ? '0x' : '',
        suffixHtml: 'kódových pozic',
        placeholder: isHex ? 'hexa (např. 40)' : 'číslo (např. 64)',
        expectedDisplay: isHex ? '0x80 (128 dekadicky)' : '128 (0x80 hexadecimálně)',
        check: (v) => isHex ? U.eqHex(v, 0x80) : U.eqInt(v, 128),
        hint: 'Originální ASCII je 7-bitový kód, obsahuje tedy 2⁷ kódových pozic (0x00 až 0x7F).',
        explanation: 'Originální 7-bitový ASCII kód obsahuje 2⁷ = 128 kódových pozic, což je v šestnáctkové soustavě 0x80.'
      };
    },

    function th_uni_space() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_uni_space_bits',
          topic: 'unicode',
          category: 'theory',
          title: 'Adresní prostor Unicode',
          promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
          options: [
            { id: 'c', html: 'Současná verze Unicode používá 21 bitový prostor pro kódování všech znaků.', isCorrect: true },
            { id: 'd1', html: 'Současná verze Unicode používá 16 bitový prostor pro kódování všech znaků.', isCorrect: false },
            { id: 'd2', html: 'Současná verze Unicode používá 32 bitový prostor pro kódování všech znaků.', isCorrect: false },
            { id: 'd3', html: 'Současná verze Unicode využívá rozsah 0 až 0xFFFF FFFF pro všechny kódové pozice.', isCorrect: false },
            { id: 'd4', html: 'Současná verze Unicode dokáže zakódovat 2⁸ = 256 kódových pozic, znaků.', isCorrect: false }
          ],
          hint: 'Maximální kódová pozice Unicode je U+10FFFF — kolik bitů stačí k jejímu zapsání?',
          explanation: 'Unicode používá 21-bitový kódový prostor s rozsahem U+0000 až U+10FFFF (celkem 17 × 65 536 = 1 114 112 pozic).'
        });
      }
      if (mode === 1) {
        return U.makeMcq({
          id: 'th_uni_space_range',
          topic: 'unicode',
          category: 'theory',
          title: 'Rozsah kódových pozic Unicode',
          promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
          options: [
            { id: 'c', html: 'Současná verze Unicode využívá rozsah 0 až 0x10 FFFF pro všechny kódové pozice.', isCorrect: true },
            { id: 'd1', html: 'Současná verze Unicode využívá rozsah 0 až 0xFFFF pro všechny kódové pozice.', isCorrect: false },
            { id: 'd2', html: 'Současná verze Unicode využívá rozsah 0 až 0xFFFF FFFF pro všechny kódové pozice.', isCorrect: false },
            { id: 'd3', html: 'Současná verze Unicode používá 32 bitový prostor pro kódování všech znaků.', isCorrect: false },
            { id: 'd4', html: 'Současná verze Unicode dokáže zakódovat 2⁸ = 256 kódových pozic, znaků.', isCorrect: false }
          ],
          hint: 'Unicode má 17 rovin (0 až 16, tj. 0x0 až 0x10) po 65 536 pozicích (0x0000 až 0xFFFF).',
          explanation: 'Rozsah všech kódových pozic Unicode je od 0 do 0x10 FFFF (17 rovin po 65 536 pozicích).'
        });
      }
      return U.makeMcq({
        id: 'th_uni_space_count',
        topic: 'unicode',
        category: 'theory',
        title: 'Celkový počet kódových pozic Unicode',
        promptHtml: '<p>Současná verze Unicode má:</p>',
        options: [
          { id: 'c', html: '1 114 112 dekadicky kódových pozic.', isCorrect: true },
          { id: 'd1', html: '2 097 152 dekadicky kódových pozic.', isCorrect: false },
          { id: 'd2', html: '65 536 dekadicky kódových pozic.', isCorrect: false },
          { id: 'd3', html: '4 294 967 296 dekadicky kódových pozic.', isCorrect: false }
        ],
        hint: 'Spočítejte 17 × 65 536 (nebo 0x110000 dekadicky).',
        explanation: '17 rovin × 65 536 pozic na rovinu = 1 114 112 kódových pozic (od 0x000000 do 0x10FFFF).'
      });
    },

    function th_uni_planes() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_uni_planes_count',
          topic: 'unicode',
          category: 'theory',
          title: 'Počet rovin Unicode',
          promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
          options: [
            { id: 'c', html: 'Současná verze Unicode má 17 rovin (planes).', isCorrect: true },
            { id: 'd1', html: 'Současná verze Unicode má 21 rovin (planes).', isCorrect: false },
            { id: 'd2', html: 'Současná verze Unicode má 32 rovin (planes).', isCorrect: false },
            { id: 'd3', html: 'Současná verze Unicode používá roviny o velikosti 1 114 112 kódových pozic.', isCorrect: false },
            { id: 'd4', html: 'Současná verze Unicode má roviny o rozsahu 0x0 až 0x7F kódových pozic.', isCorrect: false }
          ],
          hint: 'Rovina BMP (rovina 0) + 16 doplňkových rovin (roviny 1 až 16, tj. 0x01 až 0x10).',
          explanation: 'Unicode má celkem 17 rovin (rovina 0 = BMP + roviny 1 až 16, tedy 0x00 až 0x10).'
        });
      }
      if (mode === 1) {
        return U.makeMcq({
          id: 'th_uni_planes_size',
          topic: 'unicode',
          category: 'theory',
          title: 'Velikost roviny Unicode',
          promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
          options: [
            { id: 'c', html: 'Současná verze Unicode používá roviny o velikosti 65 536 kódových pozic.', isCorrect: true },
            { id: 'd1', html: 'Současná verze Unicode používá roviny o velikosti 1 114 112 kódových pozic.', isCorrect: false },
            { id: 'd2', html: 'Současná verze Unicode používá roviny o velikosti odpovídajícím 32 bitům.', isCorrect: false },
            { id: 'd3', html: 'Současná verze Unicode má roviny o rozsahu 0x0 až 0x7F kódových pozic.', isCorrect: false },
            { id: 'd4', html: 'Současná verze Unicode má 21 rovin (planes).', isCorrect: false }
          ],
          hint: 'Každá rovina má 16-bitovou adresaci spodních dvou bytů (0x0000 až 0xFFFF).',
          explanation: 'Každá rovina v Unicode má velikost 2¹⁶ = 65 536 kódových pozic (rozsah 0x0 až 0xFFFF v rámci dané roviny).'
        });
      }
      return U.makeMcq({
        id: 'th_uni_planes_range',
        topic: 'unicode',
        category: 'theory',
        title: 'Rozsah a bitová šířka roviny Unicode',
        promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
        options: [
          { id: 'c', html: 'Současná verze Unicode má roviny o rozsahu 0x0 až 0xFFFF kódových pozic.', isCorrect: true },
          { id: 'd1', html: 'Současná verze Unicode má roviny o rozsahu 0x0 až 0x10 FFFF kódových pozic.', isCorrect: false },
          { id: 'd2', html: 'Současná verze Unicode používá roviny o velikosti odpovídajícím 21 bitům.', isCorrect: false },
          { id: 'd3', html: 'Současná verze Unicode používá roviny o velikosti 256 kódových pozic.', isCorrect: false },
          { id: 'd4', html: 'Současná verze Unicode má 32 rovin (planes).', isCorrect: false }
        ],
        hint: 'Rovina BMP (rovina 0) pokrývá právě 16 bitů.',
        explanation: 'Jedna rovina Unicode má 16 bitů = 65 536 pozic, tedy rozsah 0x0 až 0xFFFF.'
      });
    },

    function th_uni_surrogate() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_uni_surrogate_mcq',
          topic: 'unicode',
          category: 'theory',
          title: 'Náhradní pár (Surrogate pair)',
          promptHtml: '<p>Unicode je mezinárodní standard pro kódování znaků a platí:</p>',
          options: [
            { id: 'c', html: 'Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-16 pro zápis kódové pozice v rozsahu 0x1 0000 až 0x10 FFFF.', isCorrect: true },
            { id: 'd1', html: 'Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-8.', isCorrect: false },
            { id: 'd2', html: 'Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-16 pro zápis kódové pozice z rozsahu 0 až 0xFFFF.', isCorrect: false },
            { id: 'd3', html: 'Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-32.', isCorrect: false },
            { id: 'd4', html: 'Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-16 pro zápis kódové pozice z roviny BMP.', isCorrect: false }
          ],
          hint: 'Základní rovina BMP (0..0xFFFF) se do jednoho 16-bit slova v UTF-16 vejde. Náhradní pár je potřeba až nad 0xFFFF.',
          explanation: 'Náhradní pár (dvě 16-bitová slova W1 z 0xD800–0xDBFF a W2 z 0xDC00–0xDFFF) se používá výhradně v <strong>UTF-16</strong> pro doplňkové roviny <strong>0x1 0000 až 0x10 FFFF</strong>.'
        });
      }
      if (mode === 1) {
        return U.makeMcq({
          id: 'th_uni_surrogate_tf',
          topic: 'unicode',
          category: 'theory',
          title: 'Náhradní pár v UTF-16 (Pravda/Nepravda)',
          promptHtml: '<p>Současná verze Unicode používá náhradní pár (surrogate pair) v UTF-16 pro zápis kódové pozice z rozsahu 0 až FFFF<sub>H</sub>.</p>',
          options: [
            { id: 't', html: 'Pravda.', isCorrect: false },
            { id: 'f', html: 'Nepravda.', isCorrect: true }
          ],
          hint: 'Pozice 0 až 0xFFFF tvoří rovinu BMP — vejdou se do jediného 16-bitového slova.',
          explanation: 'Nepravda! Rozsah 0 až 0xFFFF se kóduje přímo jedním 16-bitovým slovem. Náhradní pár se používá pro pozice větší než 0xFFFF (0x1 0000 až 0x10 FFFF).'
        });
      }
      return U.makeMcq({
        id: 'th_uni_utf8_all',
        topic: 'unicode',
        category: 'theory',
        title: 'Pokrytí formátu UTF-8',
        promptHtml: '<p>Současná verze Unicode používá UTF-8 jako formát pro zápis libovolné kódové pozice.</p>',
        options: [
          { id: 't', html: 'Pravda.', isCorrect: true },
          { id: 'f', html: 'Nepravda.', isCorrect: false }
        ],
        hint: 'UTF-8 pomocí 1 až 4 bytů zakóduje až 21 bitů (až po U+1FFFFF, což pokrývá celý Unicode až do U+10FFFF).',
        explanation: 'Pravda! UTF-8 dokáže pomocí 1 až 4 bytů zakódovat všech 21 bitů, tedy každou kódovou pozici v Unicode (0 až U+10FFFF).'
      });
    },

    // ==================== 8. POHYBLIVÁ ŘÁDOVÁ ČÁRKA (IEEE 754) ====================
    function th_flt_bin_formula() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_flt_bin_formula_mcq',
          topic: 'float',
          category: 'theory',
          title: 'Binární formule IEEE 754',
          promptHtml: '<p>Definice pro výměnný binární formát čísel v pohyblivé řádové čárce (binary interchange floating-point number) podle IEEE 754-2008 používá pro výpočet hodnoty čísla formuli:</p>',
          options: [
            { id: 'c', html: '<span class="expr">(−1)<sup>s</sup> · m · b<sup>e</sup></span>, kde <em>s</em> je znaménko, <em>m</em> je binární číslo v tvaru <em>d<sub>0</sub> . d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 2, <em>e</em> je exponent', isCorrect: true },
            { id: 'd1', html: '<span class="expr">(−1)<sup>s</sup> · m · b<sup>e</sup></span>, kde <em>s</em> je znaménko, <em>m</em> je binární číslo v tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 2, <em>e</em> je exponent', isCorrect: false },
            { id: 'd2', html: '<span class="expr">(−1)<sup>s</sup> · c · b<sup>e</sup></span>, kde <em>s</em> je znaménko, <em>c</em> je binární číslo v tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 2, <em>e</em> je exponent', isCorrect: false },
            { id: 'd3', html: '<span class="expr">(−1)<sup>s</sup> · m · b<sup>E</sup></span>, kde <em>s</em> je znaménko, <em>m</em> je binární číslo v tvaru <em>d<sub>0</sub> . d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 2, <em>E</em> je exponent', isCorrect: false }
          ],
          hint: 'U binárního FP čísla se používá vědecký zápis significandu m s radix tečkou za první číslicí d₀.d₁… a neposunutý exponent e.',
          explanation: 'IEEE 754 definuje pro binární formát hodnotu <span class="expr">(−1)<sup>s</sup> · m · 2<sup>e</sup></span>, kde <span class="expr">m = d<sub>0</sub>.d<sub>1</sub>…d<sub>p−1</sub></span> má radix tečku za první číslicí a <em>e</em> je skutečný (neposunutý) exponent.'
        });
      }
      const isTrue = mode === 1;
      return U.makeMcq({
        id: 'th_flt_bin_formula_tf',
        topic: 'float',
        category: 'theory',
        title: 'Binární formule IEEE 754 (Pravda/Nepravda)',
        promptHtml: isTrue
          ? '<p>Standard IEEE 754-2008 uvádí pro výpočet hodnoty FP čísla formuli <span class="expr">v = (−1)<sup>s</sup> · m · b<sup>e</sup></span>.<br>Uvedená formule používá significand <em>m</em> ve tvaru vědecké vyjádření čísla, tj. s radix tečkou okamžitě za první číslicí.</p>'
          : '<p>Standard IEEE 754-2008 uvádí formuli <span class="expr">(−1)<sup>s</sup> · m · b<sup>e</sup></span>, kde <em>e</em> je posunutý exponent.</p>',
        options: [
          { id: 't', html: 'Pravda.', isCorrect: isTrue },
          { id: 'f', html: 'Nepravda.', isCorrect: !isTrue }
        ],
        hint: 'Rozlišujte e (skutečný exponent) a E (posunutý/biased exponent uložený v poli exponentu).',
        explanation: isTrue
          ? 'Pravda! V tomto zápisu je m = d₀.d₁…d_{p−1} (radix tečka hned za první číslicí).'
          : 'Nepravda! Ve formuli je <strong>e</strong> skutečný (neposunutý) exponent; posunutý exponent uložený v bitovém poli se značí velkým <strong>E</strong> (platí E = e + bias).'
      });
    },

    function th_flt_dec_formula() {
      const mode = U.randInt(0, 2);
      if (mode === 0) {
        return U.makeMcq({
          id: 'th_flt_dec_formula_mcq',
          topic: 'float',
          category: 'theory',
          title: 'Dekadická formule IEEE 754',
          promptHtml: '<p>Definice pro výměnný dekadický formát čísel v pohyblivé řádové čárce (decimal interchange floating-point number) podle IEEE 754-2008 používá pro výpočet hodnoty čísla zápis:</p>',
          options: [
            { id: 'c', html: '<span class="expr">(−1)<sup>s</sup> · c · b<sup>q</sup></span>, kde <em>s</em> je znaménko, <em>c</em> je koeficient ve tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 10, <em>q</em> je exponent', isCorrect: true },
            { id: 'd1', html: '<span class="expr">(−1)<sup>s</sup> · c · b<sup>e</sup></span>, kde <em>s</em> je znaménko, <em>c</em> je koeficient ve tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 10, <em>e</em> je exponent', isCorrect: false },
            { id: 'd2', html: '<span class="expr">(−1)<sup>s</sup> · c · b<sup>E</sup></span>, kde <em>s</em> je znaménko, <em>c</em> je koeficient ve tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 10, <em>E</em> je exponent', isCorrect: false },
            { id: 'd3', html: '<span class="expr">(−1)<sup>s</sup> · c · b<sup>e</sup></span>, kde <em>s</em> je znaménko, <em>c</em> je koeficient ve tvaru <em>d<sub>0</sub>d<sub>1</sub>…d<sub>p−1</sub></em>, <em>b</em> je rovno 2, <em>e</em> je exponent', isCorrect: false }
          ],
          hint: 'U dekadického FP formátu se v IEEE 754-2008 značí celočíselný significand jako c a exponent jako q (b = 10).',
          explanation: 'Dekadický formát IEEE 754-2008 používá zápis (−1)<sup>s</sup> · c · 10<sup>q</sup>, kde c je p-ciferné celé číslo (integer bez tečky) a q je exponent.'
        });
      }
      const askTrue = mode === 1;
      return U.makeMcq({
        id: 'th_flt_dec_tf',
        topic: 'float',
        category: 'theory',
        title: 'Significand v dekadickém formátu IEEE 754',
        promptHtml: askTrue
          ? '<p>Standard IEEE 754-2008 uvádí pro výpočet hodnoty FP čísla formuli <span class="expr">v = (−1)<sup>s</sup> · c · b<sup>q</sup></span>.<br>Uvedená formule používá significand <em>c</em> jako integer číslo s příslušnou hodnotou exponentu.</p>'
          : '<p>Standard IEEE 754-2008 uvádí pro výpočet hodnoty FP čísla formuli <span class="expr">v = (−1)<sup>s</sup> · c · b<sup>q</sup></span>.<br>Uvedená formule používá significand <em>c</em> ve tvaru vědecké vyjádření čísla, tj. s radix tečkou okamžitě za první číslicí.</p>',
        options: [
          { id: 't', html: 'Pravda.', isCorrect: askTrue },
          { id: 'f', html: 'Nepravda.', isCorrect: !askTrue }
        ],
        hint: 'Ve formuli s c a q (dekadický formát) je c celé číslo (integer), zatímco vědecký zápis s tečkou se značí m (binární formát s e).',
        explanation: askTrue
          ? 'Pravda! V zápisu (−1)<sup>s</sup>·c·b<sup>q</sup> je c celočíselný significand (integer).'
          : 'Nepravda! Radix tečku za první číslicí má significand m ve formuli (−1)<sup>s</sup>·m·b<sup>e</sup>. Significand c je celé číslo (integer).'
      });
    },

    function th_flt_decimal_fields_dpd() {
      const isDpd = U.randInt(0, 1) === 1;
      if (isDpd) {
        return U.makeMcq({
          id: 'th_flt_dpd',
          topic: 'float',
          category: 'theory',
          title: 'Densely Packed Decimal (DPD)',
          promptHtml: '<p>Definice pro výměnný dekadický formát čísel v pohyblivé řádové čárce (decimal interchange floating-point number) podle IEEE 754-2008 používá pojem nahuštěný formát, nahuštěné decimální kódování (<em>densely packed format, densely packed decimal encoding</em>). Pojem je:</p>',
          options: [
            { id: 'c', html: 'kód, jak zakódovat tři decimální číslice do 10 bitů.', isCorrect: true },
            { id: 'd1', html: 'kód pro kódování posunutého exponentu dekadického čísla v pohyblivé řádové čárce.', isCorrect: false },
            { id: 'd2', html: 'kód, jak kódovat zhuštěný BCD kód a zpět.', isCorrect: false },
            { id: 'd3', html: 'kód, který kóduje binární čísla do BCD kódu.', isCorrect: false }
          ],
          hint: '3 dekadické číslice mají 1000 stavů (000–999), což se těsně vejde do 2¹⁰ = 1024 kombinací.',
          explanation: 'Densely Packed Decimal (DPD) je kódování, které zhušťuje každé 3 desítkové číslice (000–999) do 10 bitů (místo 12 bitů v klasickém BCD).'
        });
      }
      return U.makeMcq({
        id: 'th_flt_decimal_fields',
        topic: 'float',
        category: 'theory',
        title: 'Pole dekadického výměnného formátu',
        promptHtml: '<p>Definice pro výměnný dekadický formát čísel v pohyblivé řádové čárce (decimal interchange floating-point number) podle IEEE 754-2008 se skládá z polí:</p>',
        options: [
          { id: 'c', html: 'pole znaménka, kombinačního pole G, koncového pole T (trailing).', isCorrect: true },
          { id: 'd1', html: 'pole znaménka, kombinačního pole K a pole mantisy M.', isCorrect: false },
          { id: 'd2', html: 'pole znaménka, integer pole I a pole zlomkové části ff.', isCorrect: false },
          { id: 'd3', html: 'pole znaménka, pole exponentu E a pole significandu S.', isCorrect: false }
        ],
        hint: 'Znaménko (Sign) + Combination field G + Trailing significand field T.',
        explanation: 'Dekadický výměnný formát IEEE 754-2008 tvoří 3 pole: znaménko (1 bit), kombinační pole G (kóduje nejvyšší cifru significandu a exponent) a koncové pole T (trailing significand).'
      });
    },

    function th_flt_hidden_bit() {
      return U.makeMcq({
        id: 'th_flt_hidden_bit',
        topic: 'float',
        category: 'theory',
        title: 'Skrytý bit (Hidden bit) v IEEE 754',
        promptHtml: '<p>Definice slova pro výměnný binární formát čísel v pohyblivé řádové čárce (binary interchange floating-point number) podle IEEE 754-2008 používá pojem <strong>skrytý bit</strong>.<br>Skrytý bit (hidden bit) je:</p>',
        options: [
          { id: 'c', html: 'MSB bit <em>d<sub>0</sub></em> significandu ve vědeckém vyjádření s hodnotou 0 nebo 1, který není zobrazen ve floating-point formátu.', isCorrect: true },
          { id: 'd1', html: 'MSB bit <em>d<sub>0</sub></em> significandu ve vědeckém vyjádření s hodnotou 0, který není zobrazen ve floating-point formátu.', isCorrect: false },
          { id: 'd2', html: 'MSB bit <em>d<sub>0</sub></em> significandu ve vědeckém vyjádření s hodnotou 1, který není zobrazen ve floating-point formátu.', isCorrect: false },
          { id: 'd3', html: 'LSB bit <em>d<sub>0</sub></em> significandu ve vědeckém vyjádření s hodnotou 0 nebo 1, který není zobrazen ve floating-point formátu.', isCorrect: false }
        ],
        hint: 'Pozor na subnormální čísla (E = 0)! U normálních čísel je d₀ = 1, ale u subnormálních je d₀ = 0.',
        explanation: 'Skrytý bit je nejvýznamnější bit (MSB) <em>d<sub>0</sub></em> significandu před radix tečkou. U normálních čísel má hodnotu 1 a u subnormálních čísel (kdy E = 0) má hodnotu 0 — tedy obecně má hodnotu <strong>0 nebo 1</strong> a ve formátu se neukládá.'
      });
    },

    function th_flt_exp_range() {
      return U.makeMcq({
        id: 'th_flt_exp_range',
        topic: 'float',
        category: 'theory',
        title: 'Rozsah posunutého exponentu IEEE 754',
        promptHtml: '<p>V případě výměnné formy binárního Floating Point formátu podle IEEE 754 se používá exponent (pro uložení do <em>n</em>-bitového pole s posunutím <em>b</em>), který odpovídá rozsahu celého čísla <em>int</em>:</p>',
        options: [
          { id: 'c', html: '<span class="expr">−b ≤ int ≤ +(2<sup>n−1</sup> − b)</span>', isCorrect: true },
          { id: 'd1', html: '<span class="expr">0 ≤ int ≤ 2<sup>n</sup> − 1</span>', isCorrect: false },
          { id: 'd2', html: '<span class="expr">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup>)</span>', isCorrect: false },
          { id: 'd3', html: '<span class="expr">−(2<sup>n−1</sup> − 1) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>', isCorrect: false },
          { id: 'd4', html: '<span class="expr">−(2<sup>n−1</sup>) ≤ int ≤ +(2<sup>n−1</sup> − 1)</span>', isCorrect: false }
        ],
        hint: 'Nezapomeňte, že v binárním formátu IEEE 754 je posunutí b = 2^(n−1) − 1 a hodnoty E = 0..2^n−1 po odečtení b dávají −b až +(2^n − 1 − b), přičemž v zápisu předmětu jde o vyjádření pomocí −b a (2^{n−1}−b)? Ověřte rozdíl mezi b = 2^{n−1}−1 a obecným zápisem s b.',
        explanation: 'V testovém zadání ZDS je rozsah zapsán pomocí parametru posunutí <em>b</em> jako <span class="expr">−b ≤ int ≤ +(2<sup>n−1</sup> − b)</span> (pro obecnou interpretaci rozsahu vzhledem k posunutí b v předmětu ZDS).'
      });
    },

    // ==================== 9. FSM & BITOVÉ OPERACE V C ====================
    function th_fsm_mealy_moore() {
      const askMealy = U.randInt(0, 1) === 1;
      if (askMealy) {
        return U.makeMcq({
          id: 'th_fsm_mealy',
          topic: 'fsm_c',
          category: 'theory',
          title: 'Mealyho konečný automat',
          promptHtml: '<p>Na čem závisí výstup konečného automatu typu <strong>Mealy</strong>?</p>',
          options: [
            { id: 'c', html: 'Na současném stavu a současném vstupu (výstupy jsou vyznačeny na hranách přechodů).', isCorrect: true },
            { id: 'd1', html: 'Pouze na současném stavu (výstupy jsou vyznačeny uvnitř uzlů stavů).', isCorrect: false },
            { id: 'd2', html: 'Pouze na předcházejícím vstupu bez ohledu na stav.', isCorrect: false },
            { id: 'd3', html: 'Pouze na následujícím stavu po hodinovém impulzu.', isCorrect: false }
          ],
          hint: 'Všimněte si, kde jsou v diagramech Mealyho automatu psány popisky vstup/výstup.',
          explanation: 'Mealyho automat generuje výstup na základě současného stavu i aktuálního vstupu, proto jsou v grafu popisky ve tvaru <em>vstup/výstup</em> umístěny přímo na přechodových hranách.'
        });
      }
      return U.makeMcq({
        id: 'th_fsm_moore',
        topic: 'fsm_c',
        category: 'theory',
        title: 'Moorův konečný automat',
        promptHtml: '<p>Na čem závisí výstup konečného automatu typu <strong>Moore</strong>?</p>',
        options: [
          { id: 'c', html: 'Pouze na současném stavu automatu.', isCorrect: true },
          { id: 'd1', html: 'Na současném stavu a současném vstupu.', isCorrect: false },
          { id: 'd2', html: 'Pouze na aktuálním vstupu.', isCorrect: false },
          { id: 'd3', html: 'Na rozdílu dvou předchozích vstupů.', isCorrect: false }
        ],
        hint: 'U Moorova automatu je výstup přiřazen přímo k uzlu (stavu), nikoli ke hraně.',
        explanation: 'Moorův automat má výstup určen jednoznačně pouze svým současným stavem.'
      });
    },

    function th_c_bitwise_ops() {
      const items = [
        {
          task: 'otestování, zda je konkrétní bit podle masky <code>M</code> nastaven na 1',
          correct: '<span class="expr">reg &amp; M</span>',
          d1: '<span class="expr">reg | M</span>',
          d2: '<span class="expr">reg ^ M</span>',
          d3: '<span class="expr">reg &amp;&amp; M</span>',
          exp: 'Bitový součin (<code>&amp;</code>) s maskou ponechá 1 pouze na pozicích, kde má maska 1. Logické <code>&amp;&amp;</code> vrací jen 0 nebo 1 pro celou nenulovost čísla.'
        },
        {
          task: 'nastavení konkrétního bitu podle masky <code>M</code> na hodnotu 1 (ostatní bity nezměněny)',
          correct: '<span class="expr">reg |= M</span>',
          d1: '<span class="expr">reg &amp;= M</span>',
          d2: '<span class="expr">reg ^= M</span>',
          d3: '<span class="expr">reg &amp;= ~M</span>',
          exp: 'Bitový součet (OR, <code>|=</code>) nastaví bity z masky na 1 a ostatní bity zachová.'
        },
        {
          task: 'vynulování konkrétního bitu podle masky <code>M</code> (ostatní bity nezměněny)',
          correct: '<span class="expr">reg &amp;= ~M</span>',
          d1: '<span class="expr">reg &amp;= M</span>',
          d2: '<span class="expr">reg |= ~M</span>',
          d3: '<span class="expr">reg ^= M</span>',
          exp: 'Negovaná maska <code>~M</code> má 0 na cílovém bitu a 1 všude jinde; bitový součin <code>&amp;=</code> tak cílový bit vynuluje a ostatní zachová.'
        }
      ];
      const it = U.choice(items);
      return U.makeMcq({
        id: 'th_c_bitwise_ops',
        topic: 'fsm_c',
        category: 'theory',
        title: 'Bitové operace v jazyce C',
        promptHtml: `<p>Který výraz v jazyce C slouží pro <strong>${it.task}</strong>?</p>`,
        options: [
          { id: 'c', html: it.correct, isCorrect: true },
          { id: 'd1', html: it.d1, isCorrect: false },
          { id: 'd2', html: it.d2, isCorrect: false },
          { id: 'd3', html: it.d3, isCorrect: false }
        ],
        hint: 'Bitové operátory v C jsou & (AND), | (OR), ^ (XOR) a ~ (bitová negace).',
        explanation: it.exp
      });
    }
  ];

  ZDS.THEORY_BANK = THEORY_BANK;
})(window);
