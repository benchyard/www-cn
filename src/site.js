// 首页交互脚本：负责滚动动效、导览切换与示例会话分步回放。
(() => {
  const parts = [...document.querySelectorAll("[data-fx]")];
  if (!parts.length || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  let asked = false;
  const read = () => {
    asked = false;
    const h = innerHeight;
    for (const el of parts) {
      const p = (h - el.getBoundingClientRect().top) / (h * 0.6);
      el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    }
  };
  const ask = () => asked || ((asked = true), requestAnimationFrame(read));
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  read();
})();
(() => {
  document.documentElement.dataset.site = "1";
  if (!document.documentElement.classList.contains("fx")) return;
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("in");
          seen.unobserve(e.target);
        }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  for (const el of document.querySelectorAll("[data-in]")) seen.observe(el);
  const tour = document.querySelector(".tour");
  if (!tour) return;
  let current;
  const show = (i) => {
    current = i;
    for (const el of tour.children) {
      const on = (el.dataset.tour ?? el.dataset.shot) === i;
      const img = on && el.querySelector("img");
      if (img && !img.complete) {
        img.loading = "eager";
        img.addEventListener("load", () => show(current), { once: true });
        el.classList.remove("on");
      } else el.classList.toggle("on", on);
    }
  };
  const texts = [...tour.querySelectorAll("[data-tour]")];
  const nearest = () => {
    const mid = innerHeight / 2;
    let best = texts[0];
    let gap = Infinity;
    for (const el of texts) {
      const r = el.getBoundingClientRect();
      const d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < gap) [best, gap] = [el, d];
    }
    show(best.dataset.tour);
  };
  let rest;
  let asked = false;
  const arrive = () => {
    clearTimeout(rest);
    nearest();
    tour.classList.remove("moving");
  };
  addEventListener("click", (e) => {
    if (!e.target.closest?.('a[href*="#"]')) return;
    tour.classList.add("moving");
    clearTimeout(rest);
    rest = setTimeout(arrive, 300);
  });
  for (const input of ["wheel", "touchstart", "keydown"])
    addEventListener(
      input,
      () => tour.classList.contains("moving") && arrive(),
      { passive: true },
    );
  addEventListener(
    "scroll",
    () => {
      if (tour.classList.contains("moving")) {
        clearTimeout(rest);
        rest = setTimeout(arrive, 140);
      } else if (!asked) {
        asked = true;
        requestAnimationFrame(() => {
          asked = false;
          nearest();
        });
      }
    },
    { passive: true },
  );
  tour.classList.add("moving");
  const settled = () => (rest = setTimeout(arrive, 80));
  if (document.readyState === "complete") settled();
  else addEventListener("load", settled, { once: true });
})();
(() => {
  const root = document.querySelector("[data-replay]");
  if (!root) return;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const LAST = 8;
  const timed = $$("[data-at]");
  const scroller = $("[data-scroll]");
  const pill = $("[data-pill]");
  const composer = $("[data-composer]");
  const start = $("[data-start]");
  const play = $("[data-play]");
  const skip = $("[data-skip]");
  const again = $("[data-again]");
  const status = $("[data-status]");
  const card = $("[data-shell]");
  const note = $("[data-shell-note]");
  const output = $("[data-output]");
  const phone = $("[data-phone]");
  const count = $("[data-count]");
  const empty = $("[data-empty]");
  const fullOutput = output.textContent;
  const texts = new Map(
    $$("[data-stream]").map((el) => [el, el.firstElementChild.textContent]),
  );
  const prompt = $(".rp-user").textContent;

  let run = 0;
  let paused = false;
  let state = "idle";
  let resume = [];
  const stopped = Symbol("stopped");
  const wait = (ms, mine) =>
    new Promise((ok, no) => {
      const tick = () => {
        if (mine !== run) return no(stopped);
        if (paused) return resume.push(tick);
        ok();
      };
      still.matches ? tick() : setTimeout(tick, ms);
    });

  function say(text) {
    status.textContent = text;
  }
  function pillIs(kind, text) {
    pill.dataset.kind = kind;
    pill.textContent = text;
  }
  function bottom() {
    scroller.scrollTop = scroller.scrollHeight;
  }
  function show(step) {
    for (const el of timed) el.hidden = +el.dataset.at > step;
    const changes = Math.max(0, Math.min(3, step - 2));
    count.textContent = changes ? `· ${changes}` : "";
    empty.hidden = changes > 0;
    for (const el of $$("[data-diff]"))
      el.hidden = el.hidden || el.dataset.diff !== picked;
    bottom();
  }
  let picked = "0";
  function pick(i) {
    picked = String(i);
    for (const b of $$("[data-change]"))
      b.setAttribute("aria-pressed", String(b.dataset.change === picked));
    for (const el of $$("[data-diff]"))
      el.hidden = el.dataset.diff !== picked || +el.dataset.at > shown;
  }
  let shown = LAST;
  function step(n) {
    shown = n;
    show(n);
  }
  async function stream(el, mine) {
    const p = el.firstElementChild;
    const chars = [...texts.get(el)];
    p.textContent = "";
    for (let i = 0; i < chars.length; i += 2) {
      p.textContent += chars.slice(i, i + 2).join("");
      bottom();
      if (!still.matches) await wait(28, mine);
    }
  }
  function shellIs(kind, text) {
    card.dataset.state = kind;
    note.textContent = text;
  }
  function asking(on) {
    root.classList.toggle("rp-waiting", on);
    for (const el of $$("[data-approval]")) el.hidden = !on;
    phone.hidden = !on;
  }
  function tabsOpen(on) {
    for (const t of $$('[role="tab"]'))
      if (!["chat", "changes"].includes(t.dataset.tab)) t.disabled = !on;
    if (!on) dock("changes");
  }

  function reset() {
    run++;
    paused = false;
    resume = [];
    state = "idle";
    root.classList.remove("rp-done", "rp-playing");
    asking(false);
    again.hidden = true;
    for (const [el, text] of texts) el.firstElementChild.textContent = text;
    output.textContent = "";
    shellIs("waiting", "等待批准");
    pillIs("idle", "空闲");
    composer.textContent = prompt;
    composer.classList.add("rp-typed");
    start.hidden = false;
    play.disabled = false;
    skip.disabled = false;
    play.textContent = "播放";
    tabsOpen(false);
    pick(0);
    step(0);
    view("chat");
    say("示例任务已就绪，点击「播放」开始体验。");
  }

  async function begin() {
    if (state !== "idle") reset();
    const mine = run;
    state = "playing";
    root.classList.add("rp-playing");
    start.hidden = true;
    play.textContent = "暂停";
    composer.classList.remove("rp-typed");
    composer.textContent = composer.dataset.busy;
    pillIs("running", "运行中");
    say("智能体正在处理任务。");
    try {
      step(1);
      await wait(700, mine);
      step(2);
      await stream($$("[data-stream]")[0], mine);
      await wait(500, mine);
      for (const n of [3, 4, 5]) {
        step(n);
        if (n === 3) pick(0);
        await wait(750, mine);
      }
      step(6);
      await stream($$("[data-stream]")[1], mine);
      await wait(300, mine);
      ask();
    } catch (e) {
      if (e !== stopped) throw e;
    }
  }
  function ask() {
    state = "waiting";
    step(6);
    again.hidden = true;
    shellIs("waiting", "等待批准");
    pillIs("approval", "需要批准");
    asking(true);
    play.textContent = "播放";
    play.disabled = true;
    bottom();
    say("等待您的决策：可在此处或右侧手机视图中批准或拒绝运行 npm test。");
    if (root.contains(document.activeElement))
      $('[data-approve="desktop"]').focus({ preventScroll: true });
  }
  async function approve(where) {
    if (state !== "waiting") return;
    const mine = ++run;
    const device = where === "phone" ? "iPhone" : "MacBook";
    state = "playing";
    asking(false);
    play.disabled = false;
    play.textContent = "暂停";
    pillIs("running", "运行中");
    shellIs("running", `已在 ${device} 上批准`);
    say(`已在 ${device} 上批准，正在运行 npm test。`);
    try {
      const lines = fullOutput.split("\n");
      for (let i = 0; i < lines.length; i += 4) {
        output.textContent = lines.slice(0, i + 4).join("\n");
        output.scrollTop = output.scrollHeight;
        bottom();
        await wait(70, mine);
      }
      await wait(500, mine);
      finish(device);
    } catch (e) {
      if (e !== stopped) throw e;
    }
  }
  function deny(where) {
    if (state !== "waiting") return;
    const device = where === "phone" ? "iPhone" : "MacBook";
    state = "denied";
    asking(false);
    shellIs("denied", `已在 ${device} 上拒绝`);
    pillIs("idle", "空闲");
    play.disabled = true;
    again.hidden = false;
    say("您已拒绝运行 npm test，因此该命令未执行。");
    if (root.contains(document.activeElement)) again.focus();
  }
  function finish(device = "iPhone") {
    run++;
    paused = false;
    state = "done";
    root.classList.remove("rp-playing");
    root.classList.add("rp-done");
    asking(false);
    again.hidden = true;
    start.hidden = true;
    for (const [el, text] of texts) el.firstElementChild.textContent = text;
    output.textContent = fullOutput;
    shellIs("done", `已在 ${device} 上批准`);
    pillIs("idle", "空闲");
    composer.classList.remove("rp-typed");
    composer.textContent = composer.dataset.idle;
    play.disabled = false;
    play.textContent = "重新播放";
    skip.disabled = true;
    tabsOpen(true);
    step(LAST);
    output.scrollTop = output.scrollHeight;
    say("任务已完成，可点击「更改」「文件」「终端」「端口」查看详情。");
  }

  function dock(name) {
    root.dataset.dock = name;
    for (const t of $$('[role="tab"]'))
      t.setAttribute(
        "aria-selected",
        String(
          t.dataset.tab ===
            (root.dataset.view === "chat" && narrow() ? "chat" : name),
        ),
      );
  }
  const narrow = () => getComputedStyle($("#rp-tab-chat")).display !== "none";
  function view(name) {
    root.dataset.view = name === "chat" ? "chat" : "dock";
    dock(name === "chat" ? root.dataset.dock : name);
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.tab) view(b.dataset.tab);
    else if (b.dataset.change) pick(b.dataset.change);
    else if (b.dataset.file) {
      for (const x of $$("[data-file]"))
        x.setAttribute("aria-pressed", String(x === b));
      for (const x of $$("[data-fileview]"))
        x.hidden = x.dataset.fileview !== b.dataset.file;
    } else if (b.dataset.approve) approve(b.dataset.approve);
    else if (b.dataset.deny) deny(b.dataset.deny);
    else if (b === again) ask();
    else if (b === start) begin();
    else if (b === skip) finish();
    else if (b === play) {
      if (state === "playing") {
        paused = !paused;
        play.textContent = paused ? "播放" : "暂停";
        say(paused ? "已暂停。" : "智能体正在处理任务。");
        if (!paused) resume.splice(0).forEach((f) => f());
      } else begin();
    } else if ("open" in b.dataset) {
      const browser = $("[data-browser]");
      if (!$("iframe", browser)) {
        const frame = document.createElement("iframe");
        frame.title = "运行在 4173 端口的问题看板";
        frame.setAttribute("sandbox", "allow-scripts");
        frame.src = root.dataset.board;
        browser.append(frame);
      }
      browser.hidden = false;
      $("[data-close]").focus({ preventScroll: true });
    } else if ("close" in b.dataset) {
      $("[data-browser]").hidden = true;
      $("[data-open]").focus({ preventScroll: true });
    }
  });
  $(".rp-tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = $$('[role="tab"]').filter(
      (t) => !t.disabled && t.offsetParent,
    );
    const i = tabs.indexOf(document.activeElement);
    const next =
      tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });

  root.classList.add("rp-on");
  reset();
})();
(() => {
  const est = document.querySelector("[data-pool-estimator]");
  if (!est) return;
  const get = (k) => est.querySelector(`[data-pool-input="${k}"]`);
  const set = (k, v) => {
    const el = est.querySelector(`[data-pool-out="${k}"]`);
    if (el) el.textContent = v;
  };
  const jIn = get("joint"),
    aIn = get("acahti"),
    bIn = get("benchyard"),
    tIn = get("topup");
  const rBar = est.querySelector('[data-pool-bar="returned"]'),
    tBar = est.querySelector('[data-pool-bar="topup"]');
  const fmt = (n) => n.toLocaleString("zh-CN");
  const update = () => {
    const j = jIn.valueAsNumber || 0,
      a = aIn.valueAsNumber || 0,
      b = bIn.valueAsNumber || 0,
      top = tIn.valueAsNumber || 0;
    const totalPeople = j + a + b;
    const isFree = totalPeople <= 3;
    const seatFee = isFree ? 0 : j * 49 + a * 35 + b * 35;
    const returned = isFree ? 0 : j * 35 + a * 20 + b * 25;
    const savings = isFree ? 0 : j * 21;
    const net = seatFee - returned;
    const totalPay = seatFee + top;
    const totalPool = returned + top;
    set("joint-count", `${j} 人`);
    set("acahti-count", `${a} 人`);
    set("benchyard-count", `${b} 人`);
    set("topup-count", `${top} 点`);
    set("people-total", `${totalPeople} 位自然人`);
    set(
      "mode-notice",
      isFree ? est.dataset.freeNotice : est.dataset.paidNotice,
    );
    set("total-monthly", `¥${fmt(totalPay)}`);
    set("seat-fee", `¥${fmt(seatFee)}`);
    set("returned-credits", `${fmt(returned)} 点`);
    set("topup-credits", `${fmt(top)} 点`);
    set("savings", `¥${fmt(savings)}`);
    set("net-seat-fee", `¥${fmt(net)}`);
    set("pool-balance", `${fmt(totalPool)} 点`);
    set(
      "annual-note",
      isFree
        ? "团队不超过 3 位自然人免席位月租；满 4 人后选择全栈联合席位可享年付 ¥499 / 人 / 年。"
        : j > 0
          ? `全栈联合席位（${j} 人）年付约 ¥${fmt(j * 499)} / 年（¥499 / 人 / 年，较月付再省 ¥${fmt(j * 89)} / 年）`
          : "提示：将研发角色切换为全栈联合席位（¥49 / 人 / 月，年付 ¥499 / 人 / 年）可比双产品单买立省 30%。",
    );
    rBar.style.flexGrow = returned;
    tBar.style.flexGrow = top;
    rBar.parentElement.classList.toggle("is-empty", totalPool === 0);
  };
  for (const input of [jIn, aIn, bIn, tIn]) {
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  }
  addEventListener("pageshow", update);
  update();
})();
