import { useEffect, useRef } from 'react';
import { clamp, measureFlight, palette, type Point } from './animation';
import './star.css';

const offsets = Array.from({ length: 10 }, (_, i) => i);

function burst(layer: HTMLElement, point: Point, large: boolean) {
  const count = large ? 36 : 10;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('i');
    spark.className = 'flight-spark';
    spark.style.color = [palette.lime, palette.cyan, palette.gold, palette.purple][i % 4];
    const angle = 2 * Math.PI * i / count;
    const distance = (large ? 240 : 65) * (.5 + .5 * Math.random());
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const size = large ? 1 + i % 3 : .85;
    spark.style.left = point.x + 'px';
    spark.style.top = point.y + 'px';
    layer.appendChild(spark);
    const animation = spark.animate([
      { transform: 'scale(0)', opacity: 0 },
      { transform: `translate(${x * .3}px,${y * .3}px) scale(${size})`, opacity: 1, offset: .22 },
      { transform: `translate(${x}px,${y}px) scale(0) rotate(140deg)`, opacity: 0 },
    ], { duration: large ? 850 : 550, easing: 'ease-out' });
    animation.onfinish = () => spark.remove();
  }
}

function startFlight(layer: HTMLDivElement) {
  const { gsap, ScrollTrigger, MotionPathPlugin } = window;
  if (!gsap || !ScrollTrigger || !MotionPathPlugin) return;
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
  const origin = document.querySelector<HTMLElement>('.star-origin')!;
  const destination = document.querySelector<HTMLAnchorElement>('.star-destination')!;
  const finale = document.querySelector<HTMLElement>('#finale')!;
  const star = layer.querySelector<HTMLElement>('.flight-star')!;
  const particles = layer.querySelector<HTMLElement>('.flight-particles')!;
  const trail = Array.from(layer.querySelectorAll<HTMLElement>('.flight-tail i'));
  const fine = matchMedia('(pointer: fine)');
  let measure = measureFlight(origin, destination);
  let progress = window.scrollY;
  let target = progress;
  let point = measure(progress);
  const tail = trail.map(() => ({ x: point.x, y: point.y }));
  const pointer = { x: -1000, y: -1000 };
  const attraction = { x: 0, y: 0 };
  const display = { x: point.x, y: point.y, size: point.size };
  let lastFrame = -1;
  let resizeFrame = 0;
  let navigateTimer = 0;
  let reactingTo: HTMLElement | null = null;
  let reactionColor = '';
  const reaction = { strength: 0 };
  let tween: ReturnType<typeof gsap.to> | undefined;
  const trigger = ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate() { target = window.scrollY; },
  });

  function remeasure() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      trigger.refresh();
      measure = measureFlight(origin, destination);
      progress = target = window.scrollY;
      const { x, y } = measure(progress);
      tail.forEach(pos => Object.assign(pos, { x, y }));
    });
  }
  const observer = new ResizeObserver(remeasure);
  document.querySelectorAll('main > section').forEach(section => observer.observe(section));
  observer.observe(origin);
  const changes = new MutationObserver(remeasure);
  changes.observe(document.querySelector('main')!, {
    attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'aria-expanded'],
  });
  window.addEventListener('resize', remeasure);

  function trackPointer(event: PointerEvent) {
    if (!fine.matches || event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }
  function resetPointer() {
    pointer.x = -1000;
    pointer.y = -1000;
  }

  function reactTo(control: HTMLElement, color: string) {
    reactingTo = control;
    reactionColor = color;
    tween?.kill();
    reaction.strength = 0;
    tween = gsap.to(reaction, {
      strength: 1, duration: .72, ease: 'sine.inOut', repeat: 1, yoyo: true, repeatDelay: .32,
      onComplete: () => { reactingTo = null; },
    });
  }

  function onClick(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLElement>('button, a');
    if (!control) return;
    if (control === destination) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      event.preventDefault();
      if (navigateTimer) return;
      const rect = destination.getBoundingClientRect();
      burst(particles, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, true);
      star.animate([
        { scale: 1, opacity: 1 }, { scale: 1.18, opacity: 1, offset: .18 },
        { scale: .04, opacity: 0, offset: .48 }, { scale: .04, opacity: 0, offset: .74 },
        { scale: 1, opacity: 1 },
      ], { duration: 720 });
      navigateTimer = window.setTimeout(() => {
        navigateTimer = 0;
        if (window.location.hash === destination.hash) {
          document.getElementById('selector')?.scrollIntoView();
        } else {
          window.location.hash = destination.hash;
        }
      }, 360);
    } else if (control.matches('#route [aria-pressed], #professions .role-filters button, #selector [aria-pressed], #faq [aria-expanded], #professions [aria-expanded]')) {
      const selected = control.closest('.role-filters')?.querySelector<HTMLElement>('[aria-pressed="true"]');
      const quiz = control.closest('#selector');
      const rect = control.getBoundingClientRect();
      burst(particles, { x: rect.right - 20, y: rect.top + 10 }, false);
      reactTo(control.matches('.filter-arrow') && selected ? selected : control, quiz ? palette.gold : palette.purple);
    }
  }

  function onHighlight(event: Event) {
    if (!(event.target instanceof Element)) return;
    const card = event.target.closest<HTMLElement>('[data-star-color], #stories [role="button"], #profession-roles [role="button"], #opportunities a');
    if (!card || (event instanceof PointerEvent && (!fine.matches ||
      (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))))) return;
    if (event instanceof PointerEvent && (Math.abs(target - progress) > 2 || event.pointerType !== 'mouse')) return;
    const scheme = card.dataset.starColor as keyof typeof palette;
    reactTo(card, palette[scheme] || palette.gold);
  }

  function paint(time: number, delta: number) {
    if (document.hidden) return;
    const moving = Math.abs(target - progress) > .05;

    const elapsed = Math.min(90, Math.max(delta, (time - lastFrame) * 1000));
    lastFrame = time;
    const lag = target - progress;
    const jump = Math.abs(lag) > window.innerHeight * 1.6;
    progress = jump || !moving ? target : progress + lag * (1 - Math.exp(-elapsed / 135));
    const previous = point;
    point = measure(progress);
    const { arrival } = point;
    // Once docked, the hit area and the star must follow document scrolling together.
    const remaining = target - progress;
    point.y -= 42 * Math.tanh(remaining / 100) * (1 - arrival) + remaining * arrival;
    const strength = reactingTo?.isConnected ? reaction.strength * (1 - arrival) : 0;
    if (reactingTo && strength) {
      const rect = reactingTo.getBoundingClientRect();
      const bounds = reactingTo.closest('.role-strip')?.getBoundingClientRect();
      if (rect.top > 92 && rect.top < innerHeight && (!bounds || (rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1))) {
        const x = rect.right - Math.min(26, rect.width * .28);
        point.x += (x - point.x) * strength;
        point.y += (rect.top - 4 - point.y) * strength - 32 * Math.sin(Math.PI * strength);
      }
      point.size += (54 - point.size) * strength;
      point.color = gsap.utils.interpolate(point.color, reactionColor)(strength);
    }

    const dx = pointer.x - point.x;
    const dy = pointer.y - point.y;
    const distance = Math.hypot(dx, dy);
    const pull = clamp(1 - distance / (140 + arrival * 110)) * (.16 + .14 * arrival);
    const ease = 1 - Math.exp(-elapsed / 95);
    attraction.x += (dx * pull - attraction.x) * ease;
    attraction.y += (dy * pull - attraction.y) * ease;
    const pulse = 1 + (.08 - .04 * arrival) * Math.sin(time * 2.4) + (arrival === 1 ? pull * .33 : 0);
    const drift = Math.min(1, point.size / 55) * (1 - arrival) * (1 - strength);
    // Blend consecutive hovers and layout changes without snapping to a new card.
    const followPoint = jump ? 1 : 1 - Math.exp(-elapsed / 104) * (1 - arrival ** 5);
    display.x += (point.x - display.x) * followPoint;
    display.y += (point.y - display.y) * followPoint;
    display.size += (point.size - display.size) * followPoint;
    const x = display.x + attraction.x + drift * (5 * Math.sin(time * 1.4) + 3 * Math.cos(time * 2.1));
    const y = display.y + attraction.y + Math.sin(time * 1.73) * (3 + arrival * 4);
    const spin = time * 6 + progress * .034 + 8 * Math.sin(time * .68);
    const scale = display.size / 200 * pulse;

    star.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${spin}deg)`;
    star.style.color = point.color;
    star.style.opacity = String(1 - .16 * clamp(progress / 420) * (1 - arrival));
    if (arrival !== previous.arrival || !finale.style.getPropertyValue('--arrival')) {
      finale.style.setProperty('--arrival', String(arrival));
      finale.style.setProperty('--drift', (1 - arrival) * 55 + 'px');
    }

    if (arrival === 1 && previous.arrival === 1) return;
    let head = { x, y };
    const reset = jump || previous.arrival === 1 ||
      Math.hypot(point.x - previous.x, point.y - previous.y) > innerWidth * .4;
    trail.forEach((dot, i) => {
      const pos = tail[i];
      const follow = reset ? 1 : 1 - Math.exp(-elapsed / 28);
      pos.x += (head.x - pos.x) * follow;
      pos.y += (head.y - pos.y) * follow;
      const visible = clamp(Math.hypot(x - pos.x, y - pos.y) / 42);
      const fade = (1 - i / trail.length) * visible * (1 - arrival);
      dot.style.transform = `translate3d(${pos.x}px,${pos.y}px,0) scale(${fade})`;
      dot.style.color = point.color;
      dot.style.opacity = String(fade * .85);
      head = pos;
    });
  }

  paint(0, 16);
  document.documentElement.classList.add('star-live');
  gsap.ticker.add(paint);
  document.addEventListener('click', onClick);
  document.addEventListener('pointerover', onHighlight);
  document.addEventListener('focusin', onHighlight);
  document.addEventListener('pointermove', trackPointer, { passive: true });
  document.addEventListener('pointerleave', resetPointer);
  return () => {
    document.documentElement.classList.remove('star-live');
    gsap.ticker.remove(paint);
    observer.disconnect();
    changes.disconnect();
    trigger.kill();
    tween?.kill();
    window.clearTimeout(navigateTimer);
    cancelAnimationFrame(resizeFrame);
    window.removeEventListener('resize', remeasure);
    document.removeEventListener('click', onClick);
    document.removeEventListener('pointerover', onHighlight);
    document.removeEventListener('focusin', onHighlight);
    document.removeEventListener('pointermove', trackPointer);
    document.removeEventListener('pointerleave', resetPointer);
    particles.replaceChildren();
    finale.style.removeProperty('--arrival');
    finale.style.removeProperty('--drift');
  };
}

export function GuidingStar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let stop: ReturnType<typeof startFlight>;
    function sync() {
      stop?.();
      if (!motion.matches && ref.current) stop = startFlight(ref.current);
    }
    if (document.readyState === 'loading' || !window.MotionPathPlugin) document.addEventListener('DOMContentLoaded', sync);
    else sync();
    motion.addEventListener('change', sync);
    return () => {
      document.removeEventListener('DOMContentLoaded', sync);
      motion.removeEventListener('change', sync);
      stop?.();
    };
  }, []);

  return (
    <div className="star-flight" aria-hidden="true" ref={ref}>
      <div className="flight-tail">{offsets.map(i => <i key={i} />)}</div>
      <div className="flight-star">
        <svg viewBox="0 0 100 100">
          <path fill="currentColor" d="M50 0 Q54 40 79 21 Q60 46 100 50 Q60 54 79 79 Q54 60 50 100 Q46 60 21 79 Q40 54 0 50 Q40 46 21 21 Q46 40 50 0Z" />
        </svg>
      </div>
      <div className="flight-particles" />
    </div>
  );
}
