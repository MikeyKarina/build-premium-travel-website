import { useLayoutEffect } from 'react';

export function VisualEnhancements({ routeKey }: { routeKey: string }) {
  useLayoutEffect(() => {
    const prefersMotion = window.matchMedia('(min-width: 641px) and (prefers-reduced-motion: no-preference)');
    if (!prefersMotion.matches || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('reveal-ready');
    const observed = new WeakSet<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    const scan = () => {
      document.querySelectorAll<HTMLElement>('main section h2, main .premium-card').forEach((element) => {
        if (!element.classList.contains('reveal-target')) {
          element.classList.add('reveal-target');
          if (element.classList.contains('premium-card')) {
            const index = Array.from(element.parentElement?.children ?? []).indexOf(element);
            element.style.setProperty('--reveal-delay', `${Math.max(0, index % 3) * 75}ms`);
          }
        }
        if (!element.classList.contains('is-visible') && !observed.has(element)) {
          observer.observe(element);
          observed.add(element);
        }
      });
    };
    scan();
    const main = document.querySelector('main');
    const mutations = main ? new MutationObserver(scan) : null;
    if (main && mutations) mutations.observe(main, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations?.disconnect();
      document.documentElement.classList.remove('reveal-ready');
    };
  }, [routeKey]);

  useLayoutEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!finePointer.matches) return;
    let active: HTMLElement | null = null;
    let frame = 0;
    const reset = (card: HTMLElement | null) => {
      card?.style.setProperty('--tilt-x', '0deg');
      card?.style.setProperty('--tilt-y', '0deg');
    };
    const move = (event: PointerEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.premium-card') : null;
      if (card !== active) { reset(active); active = card; }
      if (!card) return;
      cancelAnimationFrame(frame);
      const rect = card.getBoundingClientRect();
      frame = requestAnimationFrame(() => {
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tilt-x', `${(-y * 3).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 3).toFixed(2)}deg`);
      });
    };
    const leave = (event: PointerEvent) => {
      if (active && (!event.relatedTarget || !(event.relatedTarget instanceof Node) || !active.contains(event.relatedTarget))) {
        reset(active);
        active = null;
      }
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      reset(active);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
    };
  }, []);

  return null;
}