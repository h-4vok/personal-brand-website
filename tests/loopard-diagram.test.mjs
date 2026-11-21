import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

const script = readFileSync(new URL('../assets/js/loopard-diagram.js', import.meta.url), 'utf8');

function card([left, top, width, height]) {
  return {
    getBoundingClientRect: () => ({ left, top, width, height, right: left + width, bottom: top + height }),
  };
}

function setup(geometry, viewportWidth, hasResizeObserver = true) {
  let resize;
  const observed = [];
  class ResizeObserver {
    constructor(callback) { resize = callback; }
    observe(element) { observed.push(element); }
  }

  const routes = Array.from({ length: 4 }, () => new Map());
  const workspace = card(geometry.workspace);
  const feedback = card(geometry.feedback);
  const reviews = geometry.reviews.map(card);
  const destinations = geometry.destinations.map(card);
  const elements = {
    '.workflow-workspace .workflow-card': workspace,
    '.workflow-feedback': feedback,
    '.workflow-reviews .workflow-card': reviews,
    '.workflow-plan .workflow-card, .workflow-team .workflow-card': destinations,
    '.workflow-routes > path': routes.map((attributes) => ({ setAttribute: attributes.set.bind(attributes) })),
  };
  const map = {
    ...card(geometry.map),
    querySelector: (selector) => elements[selector],
    querySelectorAll: (selector) => elements[selector],
  };
  const observers = hasResizeObserver ? { ResizeObserver } : {};
  const window = {
    matchMedia: (query) => ({ matches: query === '(width >= 1150px)' && viewportWidth >= 1150 }),
    ...observers,
  };

  runInNewContext(script, {
    document: { querySelector: (selector) => selector === '.workflow-map' ? map : null },
    window,
    ...observers,
  });
  return { resize, observed, routes, watchedCards: [map, workspace, feedback, ...reviews, ...destinations] };
}

function vertices(path) {
  let x;
  let y;
  return [...path.matchAll(/([MHV])(-?[\d.]+)(?:\s+(-?[\d.]+))?/g)].map(([, command, first, second]) => {
    if (command === 'M' || command === 'H') x = Number(first);
    if (command === 'M' || command === 'V') y = Number(second ?? first);
    return { command, point: [x, y] };
  });
}

const desktop = {
  map: [20, 100, 1000, 600],
  workspace: [420, 300, 300, 100],
  feedback: [200, 630, 620, 20],
  reviews: [[200, 500, 300, 100], [520, 500, 300, 100]],
  destinations: [[220, 220, 160, 160], [400, 220, 240, 160]],
};

const stackedMobile = {
  map: [20, 100, 320, 800],
  workspace: [32, 450, 296, 100],
  feedback: [32, 867, 296, 20],
  reviews: [[32, 650, 296, 90], [32, 760, 296, 90]],
  destinations: [[32, 200, 296, 100], [32, 320, 296, 110]],
};

it.each([
  {
    name: 'desktop',
    geometry: desktop,
    width: 1280,
    entries: [[330, 400], [650, 400]],
    sources: [[330, 500], [650, 500]],
    returns: [[280, 281], [500, 281]],
  },
  {
    name: 'stacked mobile',
    geometry: stackedMobile,
    width: 360,
    entries: [[308, 595], [308, 705]],
    sources: [[12, 595], [12, 705]],
    returns: [[11, 150], [11, 275]],
  },
])('connects both reviews to the plan and specialists on $name', ({ geometry, width, entries, sources, returns }) => {
  const { resize, observed, routes, watchedCards } = setup(geometry, width);
  expect(observed).toEqual(watchedCards);
  resize();

  const [review, feedback, plan, team] = routes.map((attributes) => vertices(attributes.get('d')));
  expect(review.map(({ point }) => point)).toEqual(expect.arrayContaining(entries));
  expect(feedback.filter(({ command }) => command === 'M').map(({ point }) => point)).toEqual(expect.arrayContaining(sources));
  expect([plan.at(-1).point, team.at(-1).point]).toEqual(returns);
});

it('initializes safely without ResizeObserver', () => {
  const { routes } = setup(desktop, 1280, false);
  expect(routes.every((attributes) => !attributes.has('d'))).toBe(true);
});
