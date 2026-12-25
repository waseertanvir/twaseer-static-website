// Tanvir Singh, portfolio. Plain JavaScript, no framework.
(() => {
  // ---------- Scroll scenes ----------
  // Each .scene is taller than the screen. We write how far you've scrolled
  // through it (0 to 1) into the CSS variable --p, and CSS does the animation.
  const scenes = Array.from(document.querySelectorAll(".scene"));
  let frame = 0;

  const update = () => {
    frame = 0;
    const vh = window.innerHeight;
    for (const el of scenes) {
      const rect = el.getBoundingClientRect();
      const distance = rect.height - vh;
      const p = distance > 0 ? -rect.top / distance : 0;
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      // Scenes overlap, so one that hasn't started yet must let clicks
      // through to the links on the page underneath it.
      el.classList.toggle("waiting", distance > 0 && p <= 0);
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  // ---------- Typewriter "Hello" ----------
  const GREETINGS = [
    ["Hello", "en"],
    ["Hola", "es"],
    ["Bonjour", "fr"],
    ["ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "pa"],
    ["नमस्ते", "hi"],
    ["Ciao", "it"],
    ["こんにちは", "ja"],
    ["Hallo", "de"],
    ["안녕하세요", "ko"],
    ["Olá", "pt"],
    ["你好", "zh"],
    ["Привет", "ru"],
  ];
  const TYPE_MS = 120;
  const DELETE_MS = 60;
  const HOLD_MS = 3500;
  const GAP_MS = 300;

  // Split into visible characters so scripts like Gurmukhi and Devanagari
  // don't break apart mid letter while typing.
  const split = (s) =>
    "Segmenter" in Intl
      ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (g) => g.segment)
      : Array.from(s);
  const words = GREETINGS.map(([text, lang]) => ({ chars: split(text), lang }));

  const hello = document.querySelector(".hello");
  const helloText = document.querySelector(".hello-text");
  if (hello && helloText) {
    let index = 0;
    let count = 0;
    let deleting = false;

    const tick = () => {
      const word = words[index];
      let delay;
      if (!deleting && count < word.chars.length) {
        count++;
        delay = count === word.chars.length ? HOLD_MS : TYPE_MS;
        if (count === word.chars.length) deleting = true;
      } else if (deleting && count > 0) {
        count--;
        delay = count === 0 ? GAP_MS : DELETE_MS;
      } else {
        deleting = false;
        index = (index + 1) % words.length;
        delay = TYPE_MS;
      }
      const current = words[index];
      hello.lang = current.lang;
      helloText.textContent = current.chars.slice(0, count).join("");
      setTimeout(tick, delay);
    };
    setTimeout(tick, TYPE_MS);
  }

  // ---------- Portrait torch (dark mode) ----------
  // The portrait ignores the pointer so the social links stay clickable,
  // which is why this listens on the whole page and measures.
  const portrait = document.querySelector(".portrait");
  if (portrait && window.matchMedia("(hover: hover)").matches) {
    const aim = (e) => {
      const box = portrait.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      portrait.classList.toggle("lit", inside);
      if (!inside) return;
      portrait.style.setProperty("--x", `${x * 100}%`);
      portrait.style.setProperty("--y", `${y * 100}%`);
    };
    window.addEventListener("pointermove", aim, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => portrait.classList.remove("lit"));
  }

  // ---------- Theme toggle ----------
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const labelToggle = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", `Switch to ${next} mode`);
    toggle.title = `Switch to ${next} mode`;
  };
  if (toggle) {
    labelToggle();
    toggle.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch (e) {}
      labelToggle();
    });
  }

  // ---------- Discord: copy username ----------
  // Discord has no public profile link for a username, so the icon copies it.
  for (const btn of document.querySelectorAll(".discord-copy")) {
    const note = btn.parentElement.querySelector(".copied");
    let timer;
    btn.addEventListener("click", async () => {
      const name = btn.dataset.username;
      try {
        await navigator.clipboard.writeText(name);
        note.textContent = `${name} copied`;
        note.classList.add("show");
        clearTimeout(timer);
        timer = setTimeout(() => note.classList.remove("show"), 1800);
      } catch (e) {}
    });
  }
})();
