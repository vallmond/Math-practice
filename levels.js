// Levels and the problem generator. Works in the browser (window.MathLevels) and in node (require).
(function (root) {
  'use strict';

  function range(from, to) {
    var r = [];
    for (var i = from; i <= to; i++) r.push(i);
    return r;
  }

  // A fact is { a, op, b, c } with a op b = c.
  function calc(a, op, b) {
    if (op === '+') return a + b;
    if (op === '−') return a - b;
    if (op === '×') return a * b;
    if (op === '÷') return a / b;
    throw new Error('unknown op ' + op);
  }

  function fact(a, op, b) {
    return { a: a, op: op, b: b, c: calc(a, op, b) };
  }

  // a + b = c, both terms >= minTerm, result between minSum and maxSum.
  function add(minSum, maxSum, minTerm) {
    minTerm = minTerm == null ? 1 : minTerm;
    var out = [];
    for (var a = minTerm; a <= maxSum; a++) {
      for (var b = minTerm; a + b <= maxSum; b++) {
        if (a + b >= minSum) out.push(fact(a, '+', b));
      }
    }
    return out;
  }

  // a − b = c, a between minA and maxA, b between minB and a (result may be 0).
  function sub(minA, maxA, minB) {
    minB = minB == null ? 1 : minB;
    var out = [];
    for (var a = minA; a <= maxA; a++) {
      for (var b = minB; b <= a; b++) out.push(fact(a, '−', b));
    }
    return out;
  }

  // a × b for every a in as and b in bs, in both orders.
  function mul(as, bs) {
    var out = [];
    as.forEach(function (a) {
      bs.forEach(function (b) {
        out.push(fact(a, '×', b));
        if (a !== b) out.push(fact(b, '×', a));
      });
    });
    return out;
  }

  // (d × q) ÷ d = q for every divisor d in ds and quotient q in qs.
  function div(ds, qs) {
    var out = [];
    ds.forEach(function (d) {
      qs.forEach(function (q) { out.push(fact(d * q, '÷', d)); });
    });
    return out;
  }

  // Which number is hidden: 'c' → a + b = ?, 'b' → a + ? = c, 'a' → ? + b = c.
  var ALL = ['c', 'b', 'a'];
  var RESULT = ['c'];
  var MISSING = ['b', 'a'];

  // The level table. Each level has one or more parts: a list of facts and the allowed forms.
  // In a mixed level every problem first picks a part at random, so big parts don't crowd out small ones.
  var LEVELS = [
    { title: 'Сложение до 10', parts: [{ facts: add(2, 10), forms: RESULT }] },
    { title: 'Вычитание до 10', parts: [{ facts: sub(2, 10), forms: RESULT }] },
    { title: 'Состав числа 10', parts: [
      { facts: add(10, 10), forms: MISSING },
      { facts: sub(10, 10), forms: ['c', 'b'] }
    ] },
    { title: 'Сложение до 20', parts: [{ facts: add(11, 20), forms: RESULT }] },
    { title: 'Вычитание до 20', parts: [{ facts: sub(11, 20), forms: RESULT }] },
    { title: 'Сложение и вычитание до 20, с пропусками', parts: [
      { facts: add(2, 20), forms: ALL },
      { facts: sub(2, 20), forms: ALL }
    ] },
    { title: 'Сложение и вычитание до 100', parts: [
      { facts: add(20, 100, 10), forms: RESULT },
      { facts: sub(20, 100, 10), forms: RESULT }
    ] },
    { title: 'Умножение на 2, 3, 4, 5', parts: [{ facts: mul(range(2, 5), range(1, 10)), forms: RESULT }] },
    { title: 'Умножение на 6, 7, 8, 9', parts: [{ facts: mul(range(6, 9), range(1, 10)), forms: RESULT }] },
    { title: 'Вся таблица умножения', parts: [{ facts: mul(range(2, 10), range(2, 10)), forms: RESULT }] },
    { title: 'Таблица умножения: найди множитель', parts: [{ facts: mul(range(2, 10), range(2, 10)), forms: MISSING }] },
    { title: 'Деление по таблице', parts: [{ facts: div(range(2, 10), range(1, 10)), forms: RESULT }] },
    { title: 'Умножение на 11–15', parts: [{ facts: mul(range(11, 15), range(2, 10)), forms: RESULT }] },
    { title: 'Деление на 11–15', parts: [{ facts: div(range(11, 15), range(2, 10)), forms: RESULT }] },
    { title: 'Умножение и деление, с пропусками', parts: [
      { facts: mul(range(2, 10), range(2, 10)), forms: ALL },
      { facts: div(range(2, 10), range(2, 10)), forms: ALL }
    ] },
    { title: 'Всё вперемешку', parts: [
      { facts: add(20, 100, 10), forms: ALL },
      { facts: sub(20, 100, 10), forms: ALL },
      { facts: mul(range(2, 15), range(2, 10)), forms: ALL },
      { facts: div(range(2, 15), range(2, 10)), forms: RESULT }
    ] }
  ];

  function makeProblem(f, hide) {
    var shown = { a: String(f.a), b: String(f.b), c: String(f.c) };
    shown[hide] = '?';
    return {
      a: f.a, op: f.op, b: f.b, c: f.c,
      hide: hide,
      answer: f[hide],
      text: shown.a + ' ' + f.op + ' ' + shown.b + ' = ' + shown.c
    };
  }

  function example(level) {
    var p = level.parts[0];
    var f = p.facts[Math.floor(p.facts.length * 0.6)];
    return makeProblem(f, p.forms[p.forms.length > 1 ? 1 : 0]).text;
  }

  // Returns `count` problems for the level, no two with the same text. rand() is Math.random by default.
  function generate(levelIndex, count, rand) {
    rand = rand || Math.random;
    var level = LEVELS[levelIndex];
    var pools = level.parts.map(function (p) {
      var list = [];
      p.facts.forEach(function (f) {
        p.forms.forEach(function (h) { list.push(makeProblem(f, h)); });
      });
      return list;
    });
    var seen = {};
    var result = [];
    while (result.length < count) {
      pools = pools.filter(function (pool) { return pool.length > 0; });
      if (pools.length === 0) break;
      var pool = pools[Math.floor(rand() * pools.length)];
      var p = pool.splice(Math.floor(rand() * pool.length), 1)[0];
      if (seen[p.text]) continue;
      seen[p.text] = true;
      result.push(p);
    }
    return result;
  }

  // Russian 5-point school grade from the share of correct answers.
  function grade(correct, total) {
    var share = total ? correct / total : 0;
    if (share >= 0.9) return 5;
    if (share >= 0.7) return 4;
    if (share >= 0.5) return 3;
    return 2;
  }

  var api = { LEVELS: LEVELS, generate: generate, grade: grade, example: example, calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MathLevels = api;
})(this);
