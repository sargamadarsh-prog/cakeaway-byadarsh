// Re-creates the original page's interactive behaviour on the ported markup.
type Item = { n: string; p: number; q: number };
const PHONE = "917318206501";

export function initSite(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>("#" + id);
  const offs: Array<() => void> = [];
  const on = (t: EventTarget, e: string, f: EventListener, o?: AddEventListenerOptions) => {
    t.addEventListener(e, f, o);
    offs.push(() => t.removeEventListener(e, f));
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  // Loader + hero word reveal
  const t1 = window.setTimeout(() => {
    $("loader")?.classList.add("go");
    body.classList.add("go");
    $("hero")?.classList.add("go");
    $("h1")?.classList.add("go");
  }, reduce ? 0 : 1600);
  offs.push(() => window.clearTimeout(t1));

  // Header, progress bar, parallax
  const hd = $("hd"), bar = $("bar"), hp = $("hp");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    hd?.classList.toggle("sc", y > 20);
    hd?.classList.toggle("hide", y > lastY && y > 400 && !$("links")?.classList.contains("on"));
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (hp && !reduce) hp.style.transform = `translateY(${Math.min(y * 0.12, 80)}px)`;
  };
  on(window, "scroll", onScroll, { passive: true });
  onScroll();

  // Custom cursor (fine pointers only)
  const cur = $("cur");
  if (cur && window.matchMedia("(pointer: fine)").matches && !reduce) {
    on(window, "mousemove", (e) => {
      const m = e as MouseEvent;
      cur.style.transform = `translate(${m.clientX}px, ${m.clientY}px)`;
      cur.classList.toggle("big", !!(m.target as HTMLElement).closest?.("a,button,img[data-lb],.pc"));
    });
  } else if (cur) cur.style.display = "none";

  // Reveal on scroll
  const io = new IntersectionObserver(
    (es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );
  root.querySelectorAll(".rv").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));
  offs.push(() => io.disconnect());

  // Counters
  const cio = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target as HTMLElement; cio.unobserve(el);
    const to = Number(el.dataset["count"] ?? 0), pre = el.dataset["pre"] ?? "", suf = el.dataset["s"] ?? "";
    const st = performance.now();
    const step = (t: number) => {
      const k = Math.min((t - st) / 1400, 1);
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  root.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));
  offs.push(() => cio.disconnect());

  // Mobile menu
  const links = $("links");
  on($("mt")!, "click", () => links?.classList.toggle("on"));
  links?.querySelectorAll("a").forEach((a) => on(a, "click", () => links.classList.remove("on")));

  // Toast
  const toast = $("toast");
  let tt = 0;
  const say = (m: string) => {
    if (!toast) return;
    toast.textContent = m; toast.classList.add("on");
    window.clearTimeout(tt); tt = window.setTimeout(() => toast.classList.remove("on"), 2200);
  };

  // Cart
  let cart: Item[] = [];
  try { cart = JSON.parse(localStorage.getItem("caw-cart") ?? "[]") as Item[]; } catch { cart = []; }
  const dr = $("dr"), ov = $("ov"), items = $("items"), cnt = $("cnt"), tot = $("tot"), gift = $("gift"), cb = $("openCart");
  const total = () => cart.reduce((s, i) => s + i.p * i.q, 0);
  const render = () => {
    localStorage.setItem("caw-cart", JSON.stringify(cart));
    if (cnt) cnt.textContent = String(cart.reduce((s, i) => s + i.q, 0));
    if (tot) tot.textContent = String(total());
    if (gift) gift.hidden = total() < 500;
    if (!items) return;
    if (!cart.length) { items.innerHTML = '<p class="empty">Your cart is empty. Add some sweet treats!</p>'; return; }
    items.innerHTML = cart.map((i, k) =>
      `<div class="it"><b>${i.n}</b><span>₹${i.p * i.q}</span><div class="q"><button data-k="${k}" data-d="-1" aria-label="Decrease">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="Increase">+</button></div></div>`).join("");
  };
  const open = (v: boolean) => {
    dr?.classList.toggle("on", v); ov?.classList.toggle("on", v); body.classList.toggle("lock", v);
  };
  on(root, "click", (e) => {
    const t = e.target as HTMLElement;
    const add = t.closest<HTMLElement>(".add");
    if (add) {
      const n = add.dataset["n"] ?? "", p = Number(add.dataset["p"] ?? 0);
      const ex = cart.find((i) => i.n === n);
      if (ex) ex.q++; else cart.push({ n, p, q: 1 });
      render(); say(`${n} added to cart`);
      cb?.classList.remove("bump"); void cb?.offsetWidth; cb?.classList.add("bump");
      return;
    }
    const q = t.closest<HTMLElement>("[data-k]");
    if (q) {
      const it = cart[Number(q.dataset["k"])];
      if (it) { it.q += Number(q.dataset["d"]); if (it.q <= 0) cart = cart.filter((x) => x !== it); }
      render();
    }
  });
  on(cb!, "click", () => open(true));
  on($("cl")!, "click", () => open(false));
  on(ov!, "click", () => open(false));
  on($("clr")!, "click", () => { cart = []; render(); });
  on($("wa")!, "click", () => {
    if (!cart.length) { say("Your cart is empty"); return; }
    const txt = "Hi Cake-a-way! I'd like to order:\n" + cart.map((i) => `• ${i.n} × ${i.q} = ₹${i.p * i.q}`).join("\n") + `\nSubtotal: ₹${total()}`;
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
  });
  render();

  // Menu search
  const msr = $<HTMLInputElement>("msr");
  if (msr) on(msr, "input", () => {
    const v = msr.value.trim().toLowerCase();
    root.querySelectorAll<HTMLElement>("#mbody .mc").forEach((mc) => {
      let any = false;
      mc.querySelectorAll<HTMLElement>("li[data-s]").forEach((li) => {
        const ok = !v || (li.dataset["s"] ?? "").includes(v); li.hidden = !ok; if (ok) any = true;
      });
      if (!mc.querySelector("li[data-s]")) any = !v || (mc.textContent ?? "").toLowerCase().includes(v);
      mc.hidden = !any;
    });
  });

  // Custom cake form -> WhatsApp
  on($("cakeSend")!, "click", () => {
    const g = (id: string) => ($<HTMLInputElement>(id)?.value ?? "").trim();
    const txt = `Hi Cake-a-way! Custom cake request:\nTheme: ${g("f1") || "-"}\nFlavour: ${g("f2")}\nWeight: ${g("f3")}\nNeeded on: ${g("f4") || "-"}\nName on cake: ${g("f5") || "-"}`;
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
  });

  // Lightbox
  const pics = Array.from(root.querySelectorAll<HTMLImageElement>("img[data-lb]"));
  const lb = $("lb"), lbi = $<HTMLImageElement>("lbi");
  let li = 0;
  const show = (k: number) => {
    li = (k + pics.length) % pics.length; const p = pics[li];
    if (p && lbi) { lbi.src = p.src; lbi.alt = p.alt; }
  };
  const lbOpen = (v: boolean) => { lb?.classList.toggle("on", v); body.classList.toggle("lock", v); };
  pics.forEach((p, k) => on(p, "click", () => { show(k); lbOpen(true); }));
  on($("lbx")!, "click", () => lbOpen(false));
  on($("lbp")!, "click", () => show(li - 1));
  on($("lbn")!, "click", () => show(li + 1));
  on(lb!, "click", (e) => { if (e.target === lb) lbOpen(false); });
  on(document, "keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === "Escape") { lbOpen(false); open(false); }
    if (lb?.classList.contains("on")) { if (k === "ArrowLeft") show(li - 1); if (k === "ArrowRight") show(li + 1); }
  });

  // Storefront slideshow (pauses when tab hidden; off for reduced motion)
  const slides = Array.from(root.querySelectorAll<HTMLElement>("#slides img"));
  slides.forEach((s, k) => s.classList.toggle("on", k === 0));
  if (!reduce && slides.length > 1) {
    let si = 0;
    const iv = window.setInterval(() => {
      if (document.hidden) return;
      slides[si]?.classList.remove("on"); si = (si + 1) % slides.length; slides[si]?.classList.add("on");
    }, 3800);
    offs.push(() => window.clearInterval(iv));
  }

  return () => { offs.forEach((f) => f()); body.classList.remove("lock", "go"); };
}
