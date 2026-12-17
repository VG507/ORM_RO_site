// Pinned browser builds in public/vendor (GSAP 3.13.0).
export type Point = { x: number; y: number };

type RawPath = number[][];
type Tween = { kill(): void };

declare global {
  interface Window {
    MotionPathPlugin: {
      getRawPath(path: string): RawPath;
      cacheRawPathMeasurements(path: RawPath): void;
      getPositionOnPath(path: RawPath, progress: number): Point;
    };
    ScrollTrigger: {
      create(options: { start: number; end: string; onUpdate(): void }): {
        refresh(): void;
        kill(): void;
      };
    };
    gsap: {
      registerPlugin(...plugins: unknown[]): void;
      utils: { interpolate(from: string, to: string): (progress: number) => string };
      to(target: object, options: Record<string, unknown>): Tween;
      ticker: { add(callback: (time: number, delta: number) => void): void; remove(callback: (time: number, delta: number) => void): void };
    };
  }
}

export const palette = {
  lime: '#c4e538', cyan: '#41d4f1', purple: '#ad5aff', gold: '#edfa65', navy: '#6883ff',
};

export const clamp = (n: number) => Math.max(0, Math.min(1, n));

type Stop = Point & { scroll: number; color: string; size: number };

// Plot in document coordinates so horizontal sweeps stay in the gutters.
function segment(start: Stop, end: Stop) {
  const { MotionPathPlugin, gsap } = window;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const path = MotionPathPlugin.getRawPath(
    `M${start.x},${start.y} C${start.x + dx * .12},${start.y + dy * .45} ` +
    `${end.x - dx * .12},${end.y - dy * .45} ${end.x},${end.y}`
  );
  MotionPathPlugin.cacheRawPathMeasurements(path);
  const colorAt = gsap.utils.interpolate(start.color, end.color);
  return {
    end: end.scroll,
    at(scroll: number) {
      const t = clamp((scroll - start.scroll) / (end.scroll - start.scroll));
      const smooth = t * t * (3 - 2 * t);
      const { x, y } = MotionPathPlugin.getPositionOnPath(path, smooth);
      return {
        x, y: y - scroll,
        size: start.size + (end.size - start.size) * smooth,
        color: colorAt(smooth),
      };
    },
  };
}

function box(element: Element) {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, right: rect.right, width: rect.width,
    top: rect.top + scrollY, bottom: rect.bottom + scrollY };
}

function rows(selector: string) {
  const groups: ReturnType<typeof box>[][] = [];
  for (const element of document.querySelectorAll(selector)) {
    const rect = box(element);
    if (!rect.width) continue;
    const row = groups.at(-1);
    if (!row || Math.abs(row[0].top - rect.top) > 16) groups.push([rect]);
    else row.push(rect);
  }
  return groups;
}

export function measureFlight(origin: HTMLElement, destination: HTMLElement) {
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const compact = width < 768;
  const margin = width < 640 ? 11 : width < 1024 ? 17 : Math.max(26, (width - 1440) / 2 + 28);
  const small = Math.min(42, margin * 1.65);
  const accent = compact ? 38 : 65;
  const left = margin;
  const right = width - margin;
  const middle = width / 2;
  const innerLeft = width * .36;
  const innerRight = width * .66;
  const stops: Stop[] = [];
  // A higher viewport fraction starts the pass earlier, leaving time to turn.
  function add(x: number, y: number, size: number, color: string, fraction = .5) {
    const scroll = y - fraction * height;
    if (stops.length && scroll <= stops[stops.length - 1].scroll + 2) return;
    stops.push({ scroll, x, y, size, color });
  }
  const start = box(origin);
  const originY = (start.top + start.bottom) / 2;
  add(Math.min(start.left + start.width / 2, width - start.width * .55),
    originY, start.width, palette.lime, originY / height);
  const rect = (selector: string) => box(document.querySelector(selector)!);
  const photo = rect('.hero-stack');
  const photoEdge = width < 1024 ? right : photo.left - 26;
  add(photoEdge, originY + 42, small, palette.gold, (originY + 42) / height - .16);
  add(photoEdge, photo.bottom + 30, small, palette.cyan, .48);

  const banner = rect('#manifesto');
  add(innerRight, banner.top + 55, small, palette.cyan, .61);
  const bannerSide = Math.min(right, rect('#manifesto .max-w-5xl').right + 42);
  add(bannerSide, banner.top + 110, small, palette.lime, .34);
  add(bannerSide, banner.bottom - 65, small, palette.cyan, .62);
  add(middle, banner.bottom - 38, accent, palette.purple, .4);
  const about = rect('#about h2');
  const image = rect('#about img');
  const divider = width >= 1024 ? image.left - 33 : right;
  add(divider, about.top - 56, small, palette.purple, .46);
  add(divider, about.bottom, small * 1.18, palette.navy);
  const pillars = rect('#about h3');
  add(divider, pillars.top - 28, small, palette.purple, .59);
  add(pillars.left + 18, pillars.top - 28, accent * .76, palette.cyan, .36);
  add(left, pillars.top, small, palette.cyan, .31);
  if (width < 1024) {
    add(left, image.top - 16, small, palette.cyan, .64);
    add(right, image.top - 16, small, palette.purple, .36);
  }

  // Approach each heading on the side where its next interaction begins.
  function intro(id: string, side: number, color: string) {
    const section = rect('#' + id);
    const heading = rect('#' + id + ' h2');
    const copy = rect('#' + id + ' h2 + p');
    const clearance = Math.max(heading.right, copy.right) + 40;
    const guide = clearance < right ? clearance : side;
    add(side === right ? innerLeft : innerRight, section.top - 28, small, color, .59);
    add(middle, section.top + 27, accent, color, .42);
    add(guide, heading.top - 18, small, color, .31);
    add(guide, copy.bottom + 12, small, color, .65);
  }

  // Descend through the actual column gaps, then change lanes below each row.
  function weave(selector: string, lanes: number[], color: string, exit: number, focus?: number) {
    const grid = rows(selector);
    grid.forEach((row, i) => {
      const top = row[0].top;
      const bottom = Math.max(...row.map(card => card.bottom));
      const next = grid[i + 1];
      const above = i ? stops[stops.length - 1].y : top - (compact ? 17 : 30);
      const below = next ? (bottom + next[0].top) / 2 : bottom + (compact ? 14 : 25);
      const lane = lanes[i % lanes.length];
      const index = Math.min(row.length - 1, Math.max(1, lane));
      const outside = row.length === 1;
      const x = outside ? ((i + lanes[0]) % 2 ? left : right)
        : (row[index - 1].right + row[index].left) / 2;
      if (!i && focus !== undefined) add(focus, above, accent, color, .66);
      if (outside && i) add(middle, above, 24, color, .5);
      add(x, above, i ? small * .84 : accent * .8, color, outside ? .32 : .37);
      if (!outside && bottom - top > 230) {
        add(x, top + (bottom - top) * (.38 + .18 * (i % 2)),
          21, i % 2 ? palette.purple : palette.cyan);
      }
      add(x, below, next ? 24 : accent * .74, color, outside ? .68 : .58);
      if (!next) add(exit, below, small, color, .32);
    });
  }

  intro('route', left, palette.purple);
  const selected = rect('#route [aria-pressed=true]');
  const rolesLink = rect('#route a');
  const columns = rows('[data-route-details] > div');
  const pair = columns.at(-1);
  const gutter = pair?.length === 2 ? (pair[0].right + pair[1].left) / 2 : left;
  const linkSide = Math.max(left, rolesLink.left - 25);
  weave('#route [aria-pressed]', [2, 1, 0], palette.purple, linkSide, selected.left + selected.width / 2);
  add(linkSide, rolesLink.bottom, small, palette.lime, .52);
  const details = rect('#route h4');
  add(linkSide, details.top - 32, small, palette.lime, .55);
  add(gutter, details.top - 32, 32, palette.cyan, .37);
  add(gutter, rect('#route').bottom - (compact ? 82 : 134), 27, palette.cyan, .58);

  intro('directions', left, palette.navy);
  weave('[data-star-color]', [1, 2, 1], palette.purple, innerRight);
  intro('professions', right, palette.purple);
  const filter = rect('.role-strip [aria-pressed=true]');
  const filters = rect('.role-strip');
  add(innerRight, filters.top - 19, small, palette.purple, .66);
  add(Math.min(filters.right, Math.max(filters.left, filter.left + filter.width / 2)),
    filters.top - 19, accent * .72, palette.purple, .45);
  add(innerLeft, filters.top - 19, small, palette.navy, .34);
  weave('#profession-roles [role=button]', [2, 1, 2, 3], palette.navy, innerRight);
  const expand = document.querySelector('#professions [aria-expanded]');
  if (expand) {
    const toggle = box(expand);
    add(toggle.right + 14, toggle.bottom + 8, accent * .7, palette.purple, .29);
  }

  intro('stories', left, palette.gold);
  weave('#stories [role=button]', [1, 0], palette.gold, innerLeft, width * .72);
  intro('selector', right, palette.cyan);
  const question = rect('#selector h3');
  add(Math.min(right, question.right + 26), question.top, small, palette.purple, .6);
  for (const [i, option] of Array.from(document.querySelectorAll('#selector [aria-pressed]')).entries()) {
    const item = box(option);
    add(Math.min(right, item.right + (compact ? 4 : 22)), (item.top + item.bottom) / 2,
      option.matches('[aria-pressed=true]') ? 48 : (i % 2 ? 22 : 34), i % 2 ? palette.navy : palette.purple);
  }
  const action = box(Array.from(document.querySelectorAll('#selector button')).at(-1)!);
  add(Math.min(right, action.right + 12), action.bottom + 14, small, palette.purple, .4);

  intro('opportunities', left, palette.purple);
  weave('#opportunities .grid > div', [2, 1, 0], palette.purple, innerRight, innerLeft);
  intro('faq', right, palette.navy);
  for (const button of document.querySelectorAll('#faq [aria-expanded]')) {
    const item = box(button);
    const open = button.matches('[aria-expanded=true]');
    add(Math.min(right, item.right + (open ? 12 : 32)), (item.top + item.bottom) / 2,
      open ? accent * .82 : small * .78, open ? palette.purple : palette.cyan);
  }

  const finish = box(destination);
  const center = finish.left + finish.width / 2;
  const landing = (finish.top + finish.bottom) / 2;
  add(innerRight, finish.top, small, palette.cyan, .68);
  const approach = stops[stops.length - 1].scroll;
  add(center, landing, finish.width, palette.lime, .35);
  const landingScroll = stops[stops.length - 1].scroll;
  // Give wide sweeps enough scroll distance even when the cards are short.
  for (let i = stops.length - 2; i > 0; i--) {
    const a = stops[i];
    const b = stops[i + 1];
    const travel = Math.hypot(b.x - a.x, b.y - a.y);
    const minimum = Math.min(height * .39, 38 + travel * .225);
    a.scroll = Math.max(a.scroll * .65, Math.min(a.scroll, b.scroll - minimum));
  }
  const curves = stops.slice(1).map((stop, i) => segment(stops[i], stop));
  return (scroll: number) => {
    const curve = curves.find(item => item.end >= scroll);
    const point = curve ? curve.at(scroll) : {
      x: center, y: landing - scroll, size: finish.width, color: palette.lime,
    };
    return { ...point, arrival: clamp((scroll - approach) / (landingScroll - approach)) };
  };
}
