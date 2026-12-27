// Quick checks of the generator: node test.js
'use strict';
var M = require('./levels.js');

var failures = 0;
function fail(msg) { failures++; console.log('  FAIL ' + msg); }

var MAX_ANSWER = 1000;
var RUNS = 200;

M.LEVELS.forEach(function (level, i) {
  [5, 10].forEach(function (count) {
    for (var run = 0; run < RUNS; run++) {
      var set = M.generate(i, count);
      if (set.length !== count) { fail('level ' + i + ': got ' + set.length + ' of ' + count); return; }
      var texts = {};
      set.forEach(function (p) {
        if (texts[p.text]) fail('level ' + i + ': repeated ' + p.text);
        texts[p.text] = true;
        if (M.calc(p.a, p.op, p.b) !== p.c) fail('level ' + i + ': wrong fact ' + p.text);
        if (p.answer !== p[p.hide]) fail('level ' + i + ': answer mismatch ' + p.text);
        [p.a, p.b, p.c].forEach(function (n) {
          if (!Number.isInteger(n) || n < 0 || n > MAX_ANSWER) fail('level ' + i + ': out of range ' + p.text);
        });
        if (p.op === '÷' && p.b === 0) fail('level ' + i + ': division by zero ' + p.text);
        if ((p.text.match(/\?/g) || []).length !== 1) fail('level ' + i + ': needs exactly one ? ' + p.text);
      });
    }
  });
  console.log('level ' + i + ' checked: ' + level.title + ' — e.g. ' + M.example(level));
});

// Grade boundaries.
[[10, 10, 5], [9, 10, 5], [8, 10, 4], [7, 10, 4], [6, 10, 3], [5, 10, 3], [4, 10, 2], [0, 10, 2],
 [5, 5, 5], [4, 5, 4], [3, 5, 3], [2, 5, 2]].forEach(function (t) {
  var g = M.grade(t[0], t[1]);
  if (g !== t[2]) fail('grade(' + t[0] + ', ' + t[1] + ') = ' + g + ', expected ' + t[2]);
});

if (failures) { console.log(failures + ' failure(s)'); process.exit(1); }
console.log('all checks passed: ' + M.LEVELS.length + ' levels × 5/10 problems × ' + RUNS + ' runs');
