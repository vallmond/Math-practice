// UI: level list → set of problems → check → result.
(function () {
  'use strict';

  // All UI text in one place.
  var T = {
    title: 'Тренажёр по математике',
    chooseCount: 'Сколько примеров:',
    chooseLevel: 'Выбери уровень',
    level: 'Уровень',
    check: 'Проверить',
    newSet: 'Новые примеры',
    changeLevel: 'Сменить уровень',
    score: function (ok, total) { return 'Правильно ' + ok + ' из ' + total; },
    gradeLabel: 'Оценка',
    gradeText: { 5: 'Отлично!', 4: 'Хорошо!', 3: 'Неплохо, но надо потренироваться.', 2: 'Попробуй ещё раз.' },
    mistakes: 'Ошибки:',
    noMistakes: 'Ошибок нет!',
    yourAnswer: 'твой ответ',
    noAnswer: 'нет ответа',
    correct: 'правильно',
    emptyLeft: function (n) { return 'Не заполнено ответов: ' + n + '. Нажми «Проверить» ещё раз, чтобы проверить так.'; }
  };

  var M = window.MathLevels;
  var app = document.getElementById('app');
  var state = { count: 10, level: null, problems: [], warnedEmpty: false };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'onclick') node.addEventListener('click', attrs[k]);
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function render(nodes) {
    app.textContent = '';
    nodes.forEach(function (n) { app.appendChild(n); });
    window.scrollTo(0, 0);
  }

  function showLevels() {
    var countButtons = [5, 10].map(function (n) {
      return el('button', {
        class: 'seg' + (state.count === n ? ' active' : ''), type: 'button', text: String(n),
        onclick: function () { state.count = n; showLevels(); }
      });
    });
    var list = M.LEVELS.map(function (level, i) {
      return el('button', { class: 'level', type: 'button', onclick: function () { startSet(i); } }, [
        el('span', { class: 'level-num', text: String(i) }),
        el('span', { class: 'level-body' }, [
          el('span', { class: 'level-title', text: level.title }),
          el('span', { class: 'level-example', text: M.example(level) })
        ])
      ]);
    });
    render([
      el('h1', { text: T.title }),
      el('div', { class: 'count' }, [el('span', { text: T.chooseCount })].concat(countButtons)),
      el('h2', { text: T.chooseLevel }),
      el('div', { class: 'levels' }, list)
    ]);
  }

  function startSet(levelIndex) {
    state.level = levelIndex;
    state.problems = M.generate(levelIndex, state.count);
    state.warnedEmpty = false;
    showSet();
  }

  // One problem row: the hidden number is replaced by an input.
  function problemRow(p, i) {
    var input = el('input', {
      type: 'text', inputmode: 'numeric', pattern: '[0-9]*', autocomplete: 'off',
      maxlength: '4', class: 'answer', 'aria-label': p.text, 'data-i': String(i)
    });
    input.addEventListener('input', function () { input.value = input.value.replace(/\D/g, ''); });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var next = app.querySelector('input[data-i="' + (i + 1) + '"]');
      if (next) next.focus(); else check();
    });
    p.input = input;
    function part(name) {
      return name === p.hide ? input : el('span', { class: 'num', text: String(p[name]) });
    }
    return el('li', { class: 'problem' }, [
      el('span', { class: 'idx', text: (i + 1) + '.' }),
      el('span', { class: 'expr' }, [
        part('a'), el('span', { class: 'op', text: p.op }), part('b'),
        el('span', { class: 'op', text: '=' }), part('c')
      ]),
      el('span', { class: 'mark' })
    ]);
  }

  function showSet() {
    var level = M.LEVELS[state.level];
    render([
      el('h1', { text: T.level + ' ' + state.level + ': ' + level.title }),
      el('ol', { class: 'problems' }, state.problems.map(problemRow)),
      el('p', { class: 'notice', id: 'notice' }),
      el('div', { class: 'actions', id: 'actions' }, [
        el('button', { class: 'primary', type: 'button', text: T.check, onclick: check })
      ]),
      el('div', { id: 'result' })
    ]);
    var first = app.querySelector('input');
    if (first) first.focus();
  }

  function check() {
    var empty = state.problems.filter(function (p) { return p.input.value === ''; }).length;
    if (empty && !state.warnedEmpty) {
      state.warnedEmpty = true;
      document.getElementById('notice').textContent = T.emptyLeft(empty);
      return;
    }
    document.getElementById('notice').textContent = '';

    var mistakes = [];
    state.problems.forEach(function (p) {
      var given = p.input.value;
      var ok = given !== '' && Number(given) === p.answer;
      p.input.disabled = true;
      var row = p.input.closest('.problem');
      row.classList.add(ok ? 'ok' : 'wrong');
      row.querySelector('.mark').textContent = ok ? '✓' : '✗ ' + p.answer;
      if (!ok) mistakes.push({ p: p, given: given });
    });

    var total = state.problems.length;
    var right = total - mistakes.length;
    var g = M.grade(right, total);
    var mistakeList = mistakes.length
      ? el('ul', { class: 'mistakes' }, mistakes.map(function (m) {
        return el('li', {}, [
          el('span', { class: 'm-text', text: m.p.text.replace('?', '□') }),
          el('span', { text: ' — ' + (m.given === '' ? T.noAnswer : T.yourAnswer + ': ' + m.given) + ', ' + T.correct + ': ' }),
          el('b', { text: String(m.p.answer) })
        ]);
      }))
      : el('p', { text: T.noMistakes });

    var result = document.getElementById('result');
    result.textContent = '';
    result.appendChild(el('div', { class: 'result grade-' + g }, [
      el('p', { class: 'score', text: T.score(right, total) }),
      el('p', { class: 'grade' }, [
        el('span', { text: T.gradeLabel + ': ' }), el('b', { text: String(g) }),
        el('span', { text: ' — ' + T.gradeText[g] })
      ]),
      mistakes.length ? el('p', { class: 'mistakes-title', text: T.mistakes }) : null,
      mistakeList
    ]));

    var actions = document.getElementById('actions');
    actions.textContent = '';
    actions.appendChild(el('button', { class: 'primary', type: 'button', text: T.newSet, onclick: function () { startSet(state.level); } }));
    actions.appendChild(el('button', { class: 'secondary', type: 'button', text: T.changeLevel, onclick: showLevels }));
    result.after(actions);
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.title = T.title;
  showLevels();
})();
