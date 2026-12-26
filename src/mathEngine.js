// Procedural Math Engine: 6th Grade through 3rd Year High School (BNCC aligned)
(function (ns) {
const TOPICS = {
  // Fundamental 2 (6º ao 9º)
  expressoes: { label: 'Expressões Numéricas', grade: '6º Ano' },
  multiplos: { label: 'Múltiplos, Divisores e MMC', grade: '6º Ano' },
  fracoes: { label: 'Frações e Racionais', grade: '6º/7º Ano' },
  porcentagem: { label: 'Porcentagem e Descontos', grade: '6º/8º Ano' },
  geometria: { label: 'Perímetro, Área e Ângulos', grade: '6º/7º Ano' },
  inteiros: { label: 'Números Inteiros', grade: '7º Ano' },
  equacoes: { label: 'Equações do 1º Grau', grade: '7º Ano' },
  proporcao: { label: 'Razão e Proporção', grade: '7º Ano' },
  potencias: { label: 'Potências e Raízes', grade: '8º/9º Ano' },
  algebra: { label: 'Álgebra e Produtos Notáveis', grade: '8º Ano' },
  sistemas: { label: 'Sistemas Lineares 2×2', grade: '8º Ano' },
  pitagoras: { label: 'Teorema de Pitágoras', grade: '9º Ano' },
  quadratica: { label: 'Equação do 2º Grau', grade: '9º Ano / 1º EM' },
  funcao_afim: { label: 'Função Afim f(x)=ax+b', grade: '9º Ano / 1º EM' },
  // Ensino Médio (1º ao 3º)
  pa: { label: 'Progressão Aritmética (PA)', grade: '1º EM' },
  trigonometria: { label: 'Trigonometria Básica', grade: '1º EM' },
  pg: { label: 'Progressão Geométrica (PG)', grade: '2º EM' },
  combinatoria: { label: 'Análise Combinatória', grade: '2º/3º EM' },
  probabilidade: { label: 'Probabilidade', grade: '2º/3º EM' },
  logaritmo: { label: 'Logaritmos', grade: '2º EM' },
  matrizes: { label: 'Matrizes e Determinantes', grade: '2º EM' },
  geo_analitica: { label: 'Geometria Analítica', grade: '3º EM' },
  estatistica: { label: 'Estatística (Média/Mediana)', grade: '3º EM' },
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y !== 0) { const t = y; y = x % y; x = t; }
  return x || 1;
}
function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}
function formatSigned(n) {
  return n < 0 ? `(${n})` : `(+${n})`;
}

function shuffleWithCorrect(correctStr, distractorCandidates) {
  const unique = new Set([String(correctStr)]);
  const options = [String(correctStr)];
  for (const cand of distractorCandidates) {
    const s = String(cand);
    if (!unique.has(s)) {
      unique.add(s);
      options.push(s);
    }
    if (options.length === 4) break;
  }
  let guard = 0;
  while (options.length < 4 && guard < 40) {
    guard++;
    const num = Number(correctStr);
    const fallback = Number.isFinite(num)
      ? String(num + pick([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]))
      : `${randInt(1, 9)}/${randInt(2, 9)}`;
    if (!unique.has(fallback)) {
      unique.add(fallback);
      options.push(fallback);
    }
  }
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, correctIndex: options.indexOf(String(correctStr)) };
}

// --- 6º / 7º ANO ---

function genExpressoes(difficulty = 1) {
  if (difficulty === 1) {
    const a = randInt(3, 12), b = randInt(2, 8), c = randInt(2, 7);
    const ans = a + b * c;
    const { options, correctIndex } = shuffleWithCorrect(ans, [(a + b) * c, ans + 3, Math.max(1, ans - 3)]);
    return {
      topic: 'expressoes', topicLabel: TOPICS.expressoes.label, grade: '6º Ano',
      prompt: 'Resolva respeitando a ordem das operações (multiplicação antes da soma):',
      mathDisplay: `${a} + ${b} × ${c} = ?`,
      options, correctIndex,
      explanation: `Primeiro ${b} × ${c} = ${b * c}. Depois ${a} + ${b * c} = ${ans}.`,
    };
  }
  const a = randInt(2, 7), b = randInt(3, 9), c = randInt(2, 6), d = randInt(1, 8);
  const ans = (a + b) * c - d;
  const { options, correctIndex } = shuffleWithCorrect(ans, [a + b * c - d, (a + b) * c + d, ans + c, Math.max(1, ans - 4)]);
  return {
    topic: 'expressoes', topicLabel: TOPICS.expressoes.label, grade: '6º Ano',
    prompt: 'Calcule primeiro o que está dentro dos parênteses:',
    mathDisplay: `(${a} + ${b}) × ${c} - ${d} = ?`,
    options, correctIndex,
    explanation: `Parênteses: ${a} + ${b} = ${a + b}. Depois ${a + b} × ${c} = ${(a + b) * c}, e ${(a + b) * c} - ${d} = ${ans}.`,
  };
}

function genMultiplos(difficulty = 1) {
  if (difficulty === 1) {
    const base = pick([4, 6, 7, 8, 9, 12]), mult = randInt(3, 9), ans = base * mult;
    const { options, correctIndex } = shuffleWithCorrect(ans, [ans + 1, ans - 2, ans + 3]);
    return {
      topic: 'multiplos', topicLabel: TOPICS.multiplos.label, grade: '6º Ano',
      prompt: `Qual dos números abaixo é múltiplo exato de ${base}?`,
      mathDisplay: `Múltiplo de ${base}`,
      options, correctIndex,
      explanation: `${ans} ÷ ${base} = ${mult} (divisão exata).`,
    };
  }
  const a = pick([4, 6, 8, 9]);
  const b = pick([6, 10, 12, 15].filter((n) => n !== a));
  const ans = lcm(a, b);
  const { options, correctIndex } = shuffleWithCorrect(ans, [a * b, gcd(a, b), ans + a, Math.max(2, ans - 2)]);
  return {
    topic: 'multiplos', topicLabel: TOPICS.multiplos.label, grade: '6º Ano',
    prompt: `Duas tochas piscam a cada ${a}s e ${b}s. Em quantos segundos piscam juntas (MMC)?`,
    mathDisplay: `MMC(${a}, ${b}) = ?`,
    options, correctIndex,
    explanation: `O menor múltiplo comum entre ${a} e ${b} é ${ans}.`,
  };
}

function genFracoes(difficulty = 1) {
  if (difficulty === 1) {
    const den = pick([4, 5, 6, 8, 10]);
    const n1 = randInt(1, den - 2), n2 = randInt(1, den - n1);
    const sumNum = n1 + n2, g = gcd(sumNum, den);
    const simpNum = sumNum / g, simpDen = den / g;
    const ans = simpDen === 1 ? `${simpNum}` : `${simpNum}/${simpDen}`;
    const { options, correctIndex } = shuffleWithCorrect(ans, [
      `${sumNum}/${den * 2}`, `${sumNum + 1}/${den}`, `${Math.max(1, sumNum - 1)}/${den}`, `${simpNum}/${simpDen + 1}`,
    ]);
    return {
      topic: 'fracoes', topicLabel: TOPICS.fracoes.label, grade: '6º Ano',
      prompt: g > 1 ? 'Some as frações e simplifique o resultado:' : 'Some as frações abaixo:',
      mathDisplay: `${n1}/${den} + ${n2}/${den} = ?`,
      options, correctIndex,
      explanation: `${n1}/${den} + ${n2}/${den} = ${sumNum}/${den}${g > 1 ? ` = ${ans}` : ''}.`,
    };
  }
  const den = pick([3, 4, 5, 6]), num = randInt(2, den - 1), mult = randInt(3, 8), total = den * mult, ans = num * mult;
  const { options, correctIndex } = shuffleWithCorrect(ans, [mult, ans + mult, Math.max(1, ans - num), total - ans + 1]);
  return {
    topic: 'fracoes', topicLabel: TOPICS.fracoes.label, grade: '6º/7º Ano',
    prompt: `Um baú tem ${total} moedas. Quanto vale ${num}/${den} desse total?`,
    mathDisplay: `${num}/${den} de ${total} = ?`,
    options, correctIndex,
    explanation: `(${total} ÷ ${den}) × ${num} = ${mult} × ${num} = ${ans}.`,
  };
}

function genPorcentagem(difficulty = 1) {
  const pct = difficulty === 1 ? pick([10, 20, 25, 50]) : pick([15, 30, 40, 75]);
  const base = pick([40, 60, 80, 100, 120, 200]);
  const ans = (pct * base) / 100;
  const { options, correctIndex } = shuffleWithCorrect(ans, [ans + 5, Math.max(1, ans - 5), ans * 2, base - ans + 2]);
  return {
    topic: 'porcentagem', topicLabel: TOPICS.porcentagem.label, grade: '6º/8º Ano',
    prompt: `Calcule ${pct}% de ${base}:`,
    mathDisplay: `${pct}% de ${base} = ?`,
    options, correctIndex,
    explanation: `${pct}% de ${base} = (${pct} × ${base}) ÷ 100 = ${ans}.`,
  };
}

function genGeometria(difficulty = 1) {
  if (difficulty === 1) {
    const w = randInt(4, 12), h = randInt(3, 9), askArea = Math.random() < 0.5;
    const ans = askArea ? w * h : 2 * (w + h);
    const other = askArea ? 2 * (w + h) : w * h;
    const { options, correctIndex } = shuffleWithCorrect(ans, [other === ans ? ans + 4 : other, w + h, ans + 6]);
    return {
      topic: 'geometria', topicLabel: TOPICS.geometria.label, grade: '6º Ano',
      prompt: askArea ? `Retângulo de ${w} cm por ${h} cm. Qual a ÁREA (cm²)?` : `Escudo de ${w} cm por ${h} cm. Qual o PERÍMETRO (cm)?`,
      mathDisplay: askArea ? `Área = ${w} × ${h}` : `Perímetro = 2×(${w} + ${h})`,
      options, correctIndex,
      explanation: askArea ? `Área = ${w} × ${h} = ${ans} cm².` : `Perímetro = 2 × (${w} + ${h}) = ${ans} cm.`,
    };
  }
  const a1 = randInt(35, 75), a2 = randInt(35, 80), ans = 180 - a1 - a2;
  const { options, correctIndex } = shuffleWithCorrect(`${ans}°`, [`${ans + 15}°`, `${Math.max(10, ans - 10)}°`, `${a1 + a2}°`]);
  return {
    topic: 'geometria', topicLabel: TOPICS.geometria.label, grade: '7º Ano',
    prompt: `Em um triângulo com ângulos ${a1}° e ${a2}°, quanto mede o terceiro ângulo?`,
    mathDisplay: `${a1}° + ${a2}° + x = 180°`,
    options, correctIndex,
    explanation: `A soma dos ângulos do triângulo é 180°. Logo 180° - (${a1}° + ${a2}°) = ${ans}°.`,
  };
}

function genInteiros(difficulty = 1) {
  if (difficulty === 1) {
    const a = randInt(-12, -2), b = randInt(3, 15), isSub = Math.random() < 0.4;
    const ans = isSub ? a - b : a + b;
    const expr = isSub ? `${formatSigned(a)} - ${formatSigned(b)}` : `${formatSigned(a)} + ${formatSigned(b)}`;
    const { options, correctIndex } = shuffleWithCorrect(ans, [-ans, a + b + 2, ans - 2, Math.abs(a) + b]);
    return {
      topic: 'inteiros', topicLabel: TOPICS.inteiros.label, grade: '7º Ano',
      prompt: 'Calcule a operação com números inteiros:',
      mathDisplay: `${expr} = ?`,
      options, correctIndex,
      explanation: `${expr} = ${ans}.`,
    };
  }
  const a = randInt(-8, -2), b = pick([-5, -4, -3, -2, 3, 4, 5]), ans = a * b;
  const { options, correctIndex } = shuffleWithCorrect(ans, [-ans, a + b, ans + 4, ans - 4]);
  return {
    topic: 'inteiros', topicLabel: TOPICS.inteiros.label, grade: '7º Ano',
    prompt: 'Aplique a regra de sinais na multiplicação:',
    mathDisplay: `${formatSigned(a)} × ${formatSigned(b)} = ?`,
    options, correctIndex,
    explanation: `Sinais iguais → (+); sinais diferentes → (-). Resultado: ${ans}.`,
  };
}

function genEquacoes(difficulty = 1) {
  const x = randInt(2, 11), a = difficulty === 1 ? randInt(2, 5) : randInt(3, 8), b = randInt(2, 12);
  const plus = Math.random() < 0.6, rhs = plus ? a * x + b : a * x - b, sign = plus ? '+' : '-';
  const { options, correctIndex } = shuffleWithCorrect(x, [x + 1, Math.max(1, x - 1), x + 2, a + b]);
  return {
    topic: 'equacoes', topicLabel: TOPICS.equacoes.label, grade: '7º Ano',
    prompt: 'Encontre o valor de x na equação do 1º grau:',
    mathDisplay: `${a}x ${sign} ${b} = ${rhs}`,
    options, correctIndex,
    explanation: `${a}x = ${plus ? rhs - b : rhs + b} → x = ${x}.`,
  };
}

function genProporcao(difficulty = 1) {
  const perUnit = randInt(2, 6), qty1 = randInt(2, 5), qty2 = qty1 * (difficulty === 1 ? 2 : randInt(3, 4));
  const val1 = qty1 * perUnit, ans = qty2 * perUnit;
  const { options, correctIndex } = shuffleWithCorrect(ans, [ans + perUnit, Math.max(2, ans - perUnit), val1 + qty2]);
  return {
    topic: 'proporcao', topicLabel: TOPICS.proporcao.label, grade: '7º Ano',
    prompt: `Se ${qty1} frascos rendem ${val1} doses, quantas doses rendem ${qty2} frascos?`,
    mathDisplay: `${qty1} frascos → ${val1} doses | ${qty2} frascos → ?`,
    options, correctIndex,
    explanation: `${val1} ÷ ${qty1} = ${perUnit} por frasco. Para ${qty2} frascos: ${qty2} × ${perUnit} = ${ans}.`,
  };
}

// --- 8º / 9º ANO ---

function genPotencias(difficulty = 1) {
  if (difficulty === 1) {
    const a = randInt(2, 4), e1 = randInt(2, 3), b = pick([2, 3, 5]), e2 = 2;
    const ans = Math.pow(a, e1) + Math.pow(b, e2);
    const { options, correctIndex } = shuffleWithCorrect(ans, [a * e1 + b * e2, ans + 4, Math.max(2, ans - 3)]);
    return {
      topic: 'potencias', topicLabel: TOPICS.potencias.label, grade: '8º Ano',
      prompt: 'Calcule o valor da expressão com potências:',
      mathDisplay: `${a}^${e1} + ${b}^${e2} = ?`,
      options, correctIndex,
      explanation: `${a}^${e1} = ${Math.pow(a, e1)} e ${b}^${e2} = ${Math.pow(b, e2)}. Soma = ${ans}.`,
    };
  }
  const r1 = pick([4, 5, 6, 7, 8, 9, 10, 12]), r2 = pick([2, 3, 4, 5]);
  const ans = r1 + r2;
  const { options, correctIndex } = shuffleWithCorrect(ans, [r1 * r2, r1 - r2, ans + 2]);
  return {
    topic: 'potencias', topicLabel: TOPICS.potencias.label, grade: '8º/9º Ano',
    prompt: 'Calcule a soma das raízes quadradas exatas:',
    mathDisplay: `√${r1 * r1} + √${r2 * r2} = ?`,
    options, correctIndex,
    explanation: `√${r1 * r1} = ${r1} e √${r2 * r2} = ${r2}. Logo ${r1} + ${r2} = ${ans}.`,
  };
}

function genAlgebra(difficulty = 1) {
  if (difficulty === 1) {
    const x = randInt(2, 6), y = randInt(-4, -1), a = randInt(2, 4), b = randInt(2, 4);
    const ans = a * x + b * y;
    const { options, correctIndex } = shuffleWithCorrect(ans, [a * x - b * y, a + b + x + y, ans + 3]);
    return {
      topic: 'algebra', topicLabel: TOPICS.algebra.label, grade: '8º Ano',
      prompt: `Calcule o valor numérico da expressão para x = ${x} e y = ${y}:`,
      mathDisplay: `${a}x + ${b}y = ?`,
      options, correctIndex,
      explanation: `${a}·(${x}) + ${b}·(${y}) = ${a * x} + (${b * y}) = ${ans}.`,
    };
  }
  const k = randInt(2, 6);
  const ans = `x² + ${2 * k}x + ${k * k}`;
  const { options, correctIndex } = shuffleWithCorrect(ans, [
    `x² + ${k * k}`, `x² + ${k}x + ${k * k}`, `x² + ${2 * k}x + ${2 * k}`,
  ]);
  return {
    topic: 'algebra', topicLabel: TOPICS.algebra.label, grade: '8º Ano',
    prompt: 'Desenvolva o produto notável (quadrado da soma):',
    mathDisplay: `(x + ${k})² = ?`,
    options, correctIndex,
    explanation: `(a + b)² = a² + 2ab + b² → x² + 2·${k}x + ${k}² = ${ans}.`,
  };
}

function genSistemas() {
  const x = randInt(3, 10), y = randInt(1, x - 1);
  const sum = x + y, diff = x - y;
  const askX = Math.random() < 0.6;
  const ans = askX ? x : y;
  const { options, correctIndex } = shuffleWithCorrect(ans, [askX ? y : x, sum, ans + 2]);
  return {
    topic: 'sistemas', topicLabel: TOPICS.sistemas.label, grade: '8º Ano',
    prompt: `Resolva o sistema e descubra o valor de ${askX ? 'x' : 'y'}:`,
    mathDisplay: `x + y = ${sum}  e  x - y = ${diff}`,
    options, correctIndex,
    explanation: `Somando as duas equações: 2x = ${sum + diff} → x = ${x} e y = ${y}.`,
  };
}

function genPitagoras() {
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]];
  const [a, b, c] = pick(triples);
  const askHyp = Math.random() < 0.7;
  const ans = askHyp ? c : b;
  const { options, correctIndex } = shuffleWithCorrect(ans, [a + b, ans + 2, Math.max(2, ans - 2), c + 1]);
  return {
    topic: 'pitagoras', topicLabel: TOPICS.pitagoras.label, grade: '9º Ano',
    prompt: askHyp
      ? `Um triângulo retângulo tem catetos ${a} e ${b}. Quanto mede a hipotenusa?`
      : `A hipotenusa mede ${c} e um cateto mede ${a}. Quanto mede o outro cateto?`,
    mathDisplay: askHyp ? `${a}² + ${b}² = x²` : `${a}² + x² = ${c}²`,
    options, correctIndex,
    explanation: `Pelo Teorema de Pitágoras (${a}² + ${b}² = ${c}²): ${a * a} + ${b * b} = ${c * c} → resposta ${ans}.`,
  };
}

function genQuadratica(difficulty = 1) {
  const r1 = randInt(1, 5), r2 = randInt(r1 + 1, 8);
  const b = -(r1 + r2), c = r1 * r2;
  const bStr = b < 0 ? `- ${Math.abs(b)}x` : `+ ${b}x`;
  if (difficulty === 1) {
    const { options, correctIndex } = shuffleWithCorrect(r2, [r1, r1 + r2, c, r2 + 2]);
    return {
      topic: 'quadratica', topicLabel: TOPICS.quadratica.label, grade: '9º Ano / 1º EM',
      prompt: 'Qual é a MAIOR raiz positiva da equação do 2º grau abaixo?',
      mathDisplay: `x² ${bStr} + ${c} = 0`,
      options, correctIndex,
      explanation: `Por Soma e Produto: soma = ${r1 + r2} e produto = ${c}. As raízes são ${r1} e ${r2} (maior = ${r2}).`,
    };
  }
  const ans = r1 + r2;
  const { options, correctIndex } = shuffleWithCorrect(ans, [-ans, c, r2 - r1]);
  return {
    topic: 'quadratica', topicLabel: TOPICS.quadratica.label, grade: '1º EM',
    prompt: 'Qual é a SOMA das raízes (x₁ + x₂) da equação abaixo?',
    mathDisplay: `x² ${bStr} + ${c} = 0`,
    options, correctIndex,
    explanation: `A soma das raízes é -b/a = -(${b})/1 = ${ans}.`,
  };
}

function genFuncaoAfim(difficulty = 1) {
  const a = randInt(2, 5), b = randInt(-6, 8), x = randInt(2, 6);
  const bStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
  if (difficulty === 1) {
    const ans = a * x + b;
    const { options, correctIndex } = shuffleWithCorrect(ans, [a + b + x, ans + a, ans - 2]);
    return {
      topic: 'funcao_afim', topicLabel: TOPICS.funcao_afim.label, grade: '9º Ano / 1º EM',
      prompt: `Dada a função f(x) = ${a}x ${bStr}, calcule f(${x}):`,
      mathDisplay: `f(${x}) = ${a}·(${x}) ${bStr}`,
      options, correctIndex,
      explanation: `Substituindo x = ${x}: ${a}·${x} ${bStr} = ${a * x} ${bStr} = ${ans}.`,
    };
  }
  const root = randInt(2, 7), c = -a * root;
  const { options, correctIndex } = shuffleWithCorrect(root, [-root, a, Math.abs(c)]);
  return {
    topic: 'funcao_afim', topicLabel: TOPICS.funcao_afim.label, grade: '1º EM',
    prompt: 'Qual é o zero (raiz) da função f(x) abaixo, ou seja, x quando f(x) = 0?',
    mathDisplay: `f(x) = ${a}x - ${Math.abs(c)}`,
    options, correctIndex,
    explanation: `${a}x - ${Math.abs(c)} = 0 → ${a}x = ${Math.abs(c)} → x = ${root}.`,
  };
}

// --- ENSINO MÉDIO (1º ao 3º EM) ---

function genPA() {
  const a1 = randInt(2, 9), r = randInt(3, 7), n = randInt(5, 9);
  const ans = a1 + (n - 1) * r;
  const { options, correctIndex } = shuffleWithCorrect(ans, [a1 + n * r, ans - r, a1 * n]);
  return {
    topic: 'pa', topicLabel: TOPICS.pa.label, grade: '1º EM',
    prompt: `Em uma Progressão Aritmética com a₁ = ${a1} e razão r = ${r}, quanto vale o ${n}º termo (a_${n})?`,
    mathDisplay: `PA: (${a1}, ${a1 + r}, ${a1 + 2 * r}, ...) → a_${n} = ?`,
    options, correctIndex,
    explanation: `a_n = a₁ + (n - 1)·r = ${a1} + ${n - 1}·${r} = ${ans}.`,
  };
}

function genTrigonometria() {
  const scenarios = [
    { prompt: 'Um triângulo retângulo tem hipotenusa 20 e ângulo de 30°. Quanto mede o cateto oposto a 30°? (sen 30° = 1/2)', expr: 'sen 30° = x / 20', ans: 10, d: [20, 5, 15], exp: 'sen 30° = 1/2 → x = 20 × 1/2 = 10.' },
    { prompt: 'Um triângulo retângulo tem hipotenusa 16 e ângulo de 60°. Quanto mede o cateto adjacente a 60°? (cos 60° = 1/2)', expr: 'cos 60° = x / 16', ans: 8, d: [16, 4, 12], exp: 'cos 60° = 1/2 → x = 16 × 1/2 = 8.' },
    { prompt: 'Uma torre projeta sombra de 12 m quando o sol está a 45°. Qual a altura da torre? (tg 45° = 1)', expr: 'tg 45° = h / 12', ans: 12, d: [6, 24, 18], exp: 'tg 45° = 1 → h / 12 = 1 → h = 12 m.' },
  ];
  const sc = pick(scenarios);
  const { options, correctIndex } = shuffleWithCorrect(sc.ans, sc.d);
  return {
    topic: 'trigonometria', topicLabel: TOPICS.trigonometria.label, grade: '1º EM',
    prompt: sc.prompt, mathDisplay: sc.expr, options, correctIndex, explanation: sc.exp,
  };
}

function genPG() {
  const a1 = randInt(2, 4), q = pick([2, 3]), n = q === 2 ? randInt(4, 6) : randInt(3, 5);
  const ans = a1 * Math.pow(q, n - 1);
  const { options, correctIndex } = shuffleWithCorrect(ans, [a1 * Math.pow(q, n), ans / q, a1 + (n - 1) * q]);
  return {
    topic: 'pg', topicLabel: TOPICS.pg.label, grade: '2º EM',
    prompt: `Em uma Progressão Geométrica com a₁ = ${a1} e razão q = ${q}, quanto vale a_${n}?`,
    mathDisplay: `PG: (${a1}, ${a1 * q}, ${a1 * q * q}, ...) → a_${n} = ?`,
    options, correctIndex,
    explanation: `a_n = a₁ · q^(n-1) = ${a1} · ${q}^${n - 1} = ${ans}.`,
  };
}

function genCombinatoria(difficulty = 1) {
  if (difficulty === 1) {
    const a = randInt(3, 5), b = randInt(2, 4), ans = a * b;
    const { options, correctIndex } = shuffleWithCorrect(ans, [a + b, ans * 2, ans - 2]);
    return {
      topic: 'combinatoria', topicLabel: TOPICS.combinatoria.label, grade: '2º EM',
      prompt: `Um herói tem ${a} espadas e ${b} escudos. De quantas maneiras diferentes pode combinar 1 espada e 1 escudo?`,
      mathDisplay: `${a} × ${b} = ?`,
      options, correctIndex,
      explanation: `Pelo Princípio Fundamental da Contagem: ${a} × ${b} = ${ans} combinações.`,
    };
  }
  const n = pick([4, 5, 6]);
  const ans = (n * (n - 1)) / 2;
  const { options, correctIndex } = shuffleWithCorrect(ans, [n * (n - 1), n * 2, ans + 3]);
  return {
    topic: 'combinatoria', topicLabel: TOPICS.combinatoria.label, grade: '2º/3º EM',
    prompt: `Quantas duplas diferentes podem ser formadas com ${n} estudantes? (Combinação C(${n},2))`,
    mathDisplay: `C(${n}, 2) = ${n}·${n - 1} / 2`,
    options, correctIndex,
    explanation: `C(${n}, 2) = (${n} × ${n - 1}) ÷ 2 = ${ans} duplas.`,
  };
}

function genProbabilidade() {
  const red = randInt(2, 5), blue = randInt(3, 6), total = red + blue;
  const g = gcd(red, total);
  const ans = `${red / g}/${total / g}`;
  const { options, correctIndex } = shuffleWithCorrect(ans, [`${blue}/${total}`, `${red}/${blue}`, `1/${total}`]);
  return {
    topic: 'probabilidade', topicLabel: TOPICS.probabilidade.label, grade: '2º/3º EM',
    prompt: `Uma bolsa tem ${red} gemas rubi e ${blue} safiras. Qual a probabilidade de sortear 1 rubi?`,
    mathDisplay: `P(rubi) = ${red} / ${total}`,
    options, correctIndex,
    explanation: `Casos favoráveis = ${red}, total = ${total} → ${red}/${total}${g > 1 ? ` = ${ans}` : ''}.`,
  };
}

function genLogaritmo() {
  const b = pick([2, 3, 5, 10]), k = b === 10 ? randInt(2, 4) : randInt(2, 4);
  const val = Math.pow(b, k);
  const { options, correctIndex } = shuffleWithCorrect(k, [k + 1, Math.max(1, k - 1), b]);
  return {
    topic: 'logaritmo', topicLabel: TOPICS.logaritmo.label, grade: '2º EM',
    prompt: 'Calcule o valor do logaritmo abaixo:',
    mathDisplay: `log_${b}(${val}) = ?`,
    options, correctIndex,
    explanation: `Como ${b}^${k} = ${val}, então log_${b}(${val}) = ${k}.`,
  };
}

function genMatrizes() {
  const a = randInt(2, 6), b = randInt(1, 5), c = randInt(1, 4), d = randInt(2, 6);
  const ans = a * d - b * c;
  const { options, correctIndex } = shuffleWithCorrect(ans, [a * d + b * c, a * b - c * d, ans + 2]);
  return {
    topic: 'matrizes', topicLabel: TOPICS.matrizes.label, grade: '2º EM',
    prompt: 'Calcule o determinante da matriz 2×2:',
    mathDisplay: `det | ${a}  ${b} ; ${c}  ${d} | = ?`,
    options, correctIndex,
    explanation: `Diagonal principal - secundária: (${a}×${d}) - (${b}×${c}) = ${a * d} - ${b * c} = ${ans}.`,
  };
}

function genGeoAnalitica() {
  const [dx, dy, dist] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
  const x1 = randInt(1, 4), y1 = randInt(1, 4);
  const x2 = x1 + dx, y2 = y1 + dy;
  const { options, correctIndex } = shuffleWithCorrect(dist, [dx + dy, dist + 2, Math.max(2, dist - 2)]);
  return {
    topic: 'geo_analitica', topicLabel: TOPICS.geo_analitica.label, grade: '3º EM',
    prompt: `Calcule a distância entre os pontos A(${x1}, ${y1}) e B(${x2}, ${y2}):`,
    mathDisplay: `d(A, B) = √((${x2}-${x1})² + (${y2}-${y1})²)`,
    options, correctIndex,
    explanation: `Δx = ${dx}, Δy = ${dy} → √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist}.`,
  };
}

function genEstatistica() {
  const base = randInt(5, 9);
  const arr = [base - 2, base, base + 2, base + 4, base - 4];
  const ans = base;
  const { options, correctIndex } = shuffleWithCorrect(ans, [ans + 2, Math.max(1, ans - 2), ans + 4]);
  return {
    topic: 'estatistica', topicLabel: TOPICS.estatistica.label, grade: '3º EM',
    prompt: 'Calcule a MÉDIA ARITMÉTICA das notas abaixo:',
    mathDisplay: `Notas: ${arr.join(', ')}`,
    options, correctIndex,
    explanation: `Soma = ${arr.reduce((s, v) => s + v, 0)}. Dividindo por 5 notas, a média é ${ans}.`,
  };
}

const GENERATORS = {
  expressoes: genExpressoes,
  multiplos: genMultiplos,
  fracoes: genFracoes,
  porcentagem: genPorcentagem,
  geometria: genGeometria,
  inteiros: genInteiros,
  equacoes: genEquacoes,
  proporcao: genProporcao,
  potencias: genPotencias,
  algebra: genAlgebra,
  sistemas: genSistemas,
  pitagoras: genPitagoras,
  quadratica: genQuadratica,
  funcao_afim: genFuncaoAfim,
  pa: genPA,
  trigonometria: genTrigonometria,
  pg: genPG,
  combinatoria: genCombinatoria,
  probabilidade: genProbabilidade,
  logaritmo: genLogaritmo,
  matrizes: genMatrizes,
  geo_analitica: genGeoAnalitica,
  estatistica: genEstatistica,
};

const POOL_BY_MODE = {
  '6ano': ['expressoes', 'multiplos', 'fracoes', 'porcentagem', 'geometria'],
  '7ano': ['inteiros', 'equacoes', 'proporcao', 'fracoes', 'geometria'],
  '8ano': ['potencias', 'algebra', 'sistemas', 'porcentagem', 'geometria'],
  '9ano': ['quadratica', 'pitagoras', 'funcao_afim', 'potencias', 'equacoes'],
  '1em': ['funcao_afim', 'quadratica', 'pa', 'trigonometria', 'algebra'],
  '2em': ['pg', 'combinatoria', 'probabilidade', 'logaritmo', 'matrizes'],
  '3em': ['geo_analitica', 'estatistica', 'probabilidade', 'combinatoria', 'quadratica'],
  misto: ['expressoes', 'multiplos', 'fracoes', 'porcentagem', 'geometria', 'inteiros', 'equacoes', 'proporcao'],
  misto_ef2: ['expressoes', 'multiplos', 'fracoes', 'porcentagem', 'geometria', 'inteiros', 'equacoes', 'proporcao', 'potencias', 'algebra', 'sistemas', 'pitagoras'],
  misto_em: ['funcao_afim', 'quadratica', 'pa', 'trigonometria', 'pg', 'combinatoria', 'probabilidade', 'logaritmo', 'matrizes', 'geo_analitica', 'estatistica'],
};

function generateMathQuestion({ mode = 'misto', preferredTopics = null, focusTopic = 'all', difficulty = 1 } = {}) {
  if (focusTopic && focusTopic !== 'all' && GENERATORS[focusTopic]) {
    return GENERATORS[focusTopic](difficulty);
  }
  const modePool = POOL_BY_MODE[mode] || POOL_BY_MODE.misto;
  let topic;
  if (preferredTopics && preferredTopics.length > 0) {
    // When on higher grades (8º/9º/EM), prioritize grade-appropriate topics from modePool
    const intersection = preferredTopics.filter((t) => modePool.includes(t));
    if (intersection.length > 0) {
      topic = pick(intersection);
    } else if (['8ano', '9ano', '1em', '2em', '3em', 'misto_em'].includes(mode)) {
      topic = pick(modePool);
    } else {
      topic = pick(preferredTopics);
    }
  } else {
    topic = pick(modePool);
  }
  const gen = GENERATORS[topic] || genExpressoes;
  return gen(difficulty);
}

ns.TOPICS = TOPICS;
ns.POOL_BY_MODE = POOL_BY_MODE;
ns.generateMathQuestion = generateMathQuestion;
})(globalThis.Arithmos = globalThis.Arithmos || {});
