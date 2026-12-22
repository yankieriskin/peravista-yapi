/** Açılış animasyonu sürerken ağır iş başlatma: bitince (ya da hiç yoksa hemen) çözülür. */
export function acilisBitince(): Promise<void> {
  const h = document.documentElement;
  if (h.dataset.giris === undefined) return Promise.resolve();
  return new Promise((r) => {
    const g = new MutationObserver(() => {
      if (h.dataset.giris !== undefined) return;
      g.disconnect();
      setTimeout(r, 500);
    });
    g.observe(h, { attributeFilter: ["data-giris"] });
  });
}

/** Öğe ekrana yaklaşınca bir kez çözülür. */
export function yaklasinca(el: Element, pay: string, sinyal: AbortSignal): Promise<void> {
  return new Promise((r) => {
    const g = new IntersectionObserver(
      ([k]) => {
        if (!k?.isIntersecting) return;
        g.disconnect();
        r();
      },
      { rootMargin: pay },
    );
    g.observe(el);
    sinyal.addEventListener("abort", () => g.disconnect());
  });
}
