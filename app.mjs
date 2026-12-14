/**
 * Page wiring: read the sets, ask the library, print the regions and draw the circles.
 * Every calculation lives in lib.js; nothing here evaluates any typed expression.
 */
const { parseSet, setText, union, venn2, venn3, apply, isSubset, equal, disjoint, powerSetCount } = globalThis.SetsLib;

const MESSAGES = {
  INVALID_INPUT: 'Type the members of the sets you want to compare.',
  UNKNOWN_MODE: 'That calculation is not part of this tool.',
  UNKNOWN_OPERATION: 'Pick one of the four operations.'
};

const text = id => document.getElementById(id).value;
const setOf = id => parseSet(text(id));

function show(id, rows) {
  const box = document.getElementById(id);
  box.replaceChildren();
  for (const [label, value] of rows) {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    box.append(term, detail);
  }
  box.hidden = false;
}

function fail(id, message) {
  const box = document.getElementById(id);
  box.replaceChildren();
  const term = document.createElement('dt');
  term.textContent = 'Problem';
  const detail = document.createElement('dd');
  detail.className = 'error';
  detail.textContent = message;
  box.append(term, detail);
  box.hidden = false;
}

function run(id, work) {
  try {
    work();
  } catch (error) {
    fail(id, MESSAGES[error.message] || 'That calculation could not be done.');
  }
}

function drawTwo(regions) {
  const canvas = document.getElementById('plot2');
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 840, 360);
  g.strokeStyle = '#4da3ff';
  g.lineWidth = 2;
  g.fillStyle = 'rgba(77,163,255,0.13)';
  g.beginPath(); g.arc(340, 180, 120, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#fbbf24';
  g.fillStyle = 'rgba(251,191,36,0.13)';
  g.beginPath(); g.arc(500, 180, 120, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#e8eaf0';
  g.font = 'bold 20px system-ui';
  g.fillText(String(regions.aOnly.length), 285, 188);
  g.fillText(String(regions.both.length), 412, 188);
  g.fillText(String(regions.bOnly.length), 540, 188);
  g.font = '14px system-ui';
  g.fillStyle = '#9aa6bd';
  g.fillText('A', 240, 70);
  g.fillText('B', 590, 70);
  if (regions.hasUniversal) g.fillText(`outside both: ${regions.neither.length}`, 60, 320);
}

function drawThree(regions) {
  const canvas = document.getElementById('plot3');
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 840, 400);
  const circles = [
    { x: 360, y: 150, colour: '#4da3ff' },
    { x: 480, y: 150, colour: '#fbbf24' },
    { x: 420, y: 250, colour: '#a78bfa' }
  ];
  for (const circle of circles) {
    g.strokeStyle = circle.colour;
    g.lineWidth = 2;
    g.beginPath(); g.arc(circle.x, circle.y, 110, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = '#e8eaf0';
  g.font = 'bold 18px system-ui';
  g.fillText(String(regions.aOnly.length), 320, 120);
  g.fillText(String(regions.bOnly.length), 520, 120);
  g.fillText(String(regions.cOnly.length), 420, 330);
  g.fillText(String(regions.ab.length), 420, 120);
  g.fillText(String(regions.ac.length), 345, 235);
  g.fillText(String(regions.bc.length), 495, 235);
  g.fillText(String(regions.abc.length), 420, 190);
  g.font = '14px system-ui';
  g.fillStyle = '#9aa6bd';
  g.fillText('A', 260, 60);
  g.fillText('B', 580, 60);
  g.fillText('C', 420, 380);
  if (regions.hasUniversal) g.fillText(`outside all three: ${regions.neither.length}`, 60, 60);
}

document.getElementById('btnVenn2').addEventListener('click', () => {
  run('outVenn2', () => {
    const a = setOf('sA');
    const b = setOf('sB');
    const universal = setOf('sU');
    if (!a.length && !b.length) throw new RangeError('INVALID_INPUT');
    const regions = venn2(a, b, universal);
    drawTwo(regions);
    const rows = [
      ['A only', `${setText(regions.aOnly)} (${regions.aOnly.length})`],
      ['In both', `${setText(regions.both)} (${regions.both.length})`],
      ['B only', `${setText(regions.bOnly)} (${regions.bOnly.length})`]
    ];
    if (regions.hasUniversal) {
      rows.push(['In neither', `${setText(regions.neither)} (${regions.neither.length})`]);
      rows.push(['Do the four regions add up?', `${regions.total} of ${regions.universalSize}${regions.total === regions.universalSize ? ' — yes' : ' — no, check the universal set'}`]);
    }
    rows.push(['Union A ∪ B', setText(union(a, b))]);
    show('outVenn2', rows);
  });
});

document.getElementById('btnVenn3').addEventListener('click', () => {
  run('outVenn3', () => {
    const a = setOf('sA3');
    const b = setOf('sB3');
    const c = setOf('sC3');
    const universal = setOf('sU3');
    if (!a.length && !b.length && !c.length) throw new RangeError('INVALID_INPUT');
    const regions = venn3(a, b, c, universal);
    drawThree(regions);
    const rows = [
      ['A only', `${setText(regions.aOnly)} (${regions.aOnly.length})`],
      ['B only', `${setText(regions.bOnly)} (${regions.bOnly.length})`],
      ['C only', `${setText(regions.cOnly)} (${regions.cOnly.length})`],
      ['A and B only', `${setText(regions.ab)} (${regions.ab.length})`],
      ['A and C only', `${setText(regions.ac)} (${regions.ac.length})`],
      ['B and C only', `${setText(regions.bc)} (${regions.bc.length})`],
      ['All three', `${setText(regions.abc)} (${regions.abc.length})`]
    ];
    if (regions.hasUniversal) {
      rows.push(['In none of them', `${setText(regions.neither)} (${regions.neither.length})`]);
      rows.push(['Do the eight regions add up?', `${regions.total} of ${regions.universalSize}${regions.total === regions.universalSize ? ' — yes' : ' — no, check the universal set'}`]);
    }
    show('outVenn3', rows);
  });
});

document.getElementById('btnOp').addEventListener('click', () => {
  run('outOp', () => {
    const operation = document.getElementById('opsel').value;
    const result = apply(setOf('sA'), setOf('sB'), operation);
    const names = { union: 'A ∪ B', inter: 'A ∩ B', diff: 'A − B', sym: 'A △ B' };
    show('outOp', [
      [names[operation] || operation, setText(result)],
      ['How many members', String(result.length)]
    ]);
  });
});

document.getElementById('btnRel').addEventListener('click', () => {
  run('outRel', () => {
    const a = setOf('sA');
    const b = setOf('sB');
    show('outRel', [
      ['A inside B', isSubset(a, b) ? 'yes' : 'no'],
      ['B inside A', isSubset(b, a) ? 'yes' : 'no'],
      ['A and B are equal', equal(a, b) ? 'yes' : 'no'],
      ['A and B share no member', disjoint(a, b) ? 'yes' : 'no'],
      ['Members in A ∪ B', String(union(a, b).length)],
      ['Members in A ∩ B', String(a.filter(member => b.includes(member)).length)],
      ['A has', `${a.length} members, so 2^${a.length} = ${powerSetCount(a.length)} subsets`]
    ]);
  });
});
