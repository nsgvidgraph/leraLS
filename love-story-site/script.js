/* ============================================================
   Скрипт сайта. Идём сверху вниз, по порядку глав.
   Всё написано простым JavaScript, без библиотек.
   ============================================================ */

// ---------- Настройки (меняй здесь) ----------
const SECRET_DATE = ["26062026", "260626"]; // правильные ответы (только цифры)

// ---------- Маленькие помощники ----------
const $ = (id) => document.getElementById(id);          // короткая запись document.getElementById
const rand = (min, max) => Math.random() * (max - min) + min;

// Всплывающая подсказка внизу экрана
let toastTimer;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

// Сердечки, которые разлетаются от точки (x, y)
function hearts(x, y) {
  for (let i = 0; i < 22; i++) {
    const h = document.createElement("span");
    h.className = "heart-fly";
    h.textContent = ["🤍", "💗", "💕", "🐶"][Math.floor(rand(0, 4))];
    h.style.left = x + rand(-20, 20) + "px";
    h.style.top = y + "px";
    h.style.setProperty("--dx", rand(-120, 120) + "px");
    h.style.animationDelay = rand(0, 0.4) + "s";
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 2400);
  }
}

// ============================================================
// 0. КАЛИТКА
// ============================================================
const gate = $("gate");
const gateInput = $("gateInput");
const gateMsg = $("gateMsg");
let wrongTries = 0;

// Пока Лера печатает, сами расставляем точки: 26.06.2026
gateInput.addEventListener("input", () => {
  const d = gateInput.value.replace(/\D/g, "").slice(0, 8);
  let out = d;
  if (d.length > 4) out = d.slice(0, 2) + "." + d.slice(2, 4) + "." + d.slice(4);
  else if (d.length > 2) out = d.slice(0, 2) + "." + d.slice(2);
  gateInput.value = out;
});

$("gateForm").addEventListener("submit", (e) => {
  e.preventDefault(); // чтобы страница не перезагружалась
  const digits = gateInput.value.replace(/\D/g, "");
  if (SECRET_DATE.includes(digits)) {
    openStory();
  } else {
    wrongTries++;
    gateMsg.textContent = wrongTries < 2
      ? "Почти! Подумай ещё 😏"
      : "Подсказка: это лето 2026, и я потом долго был самым счастливым";
    gate.classList.remove("shake");
    void gate.offsetWidth;               // «перезапуск» анимации
    gate.classList.add("shake");
  }
});

function openStory() {
  gate.classList.add("hide");
  $("story").hidden = false;
  document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  snow.target = 0;            // на экране истории снег выключаем (он вернётся в финале)
  startReveal();
  makeStars();
  startProgress();
  startChatWatcher();
  startPolaroids();
  startFinaleWatcher();
  startTogether();
  setTimeout(() => (gate.style.display = "none"), 900);
}

// ============================================================
// Появление блоков при прокрутке
// ============================================================
function startReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

// ============================================================
// ГЛАВА 1. Звёзды и собака
// ============================================================
function makeStars() {
  const box = $("stars");
  for (let i = 0; i < 60; i++) {
    const s = document.createElement("span");
    s.className = "star";
    s.style.left = rand(0, 100) + "%";
    s.style.top = rand(8, 100) + "%";
    s.style.animationDelay = rand(0, 3) + "s";
    box.appendChild(s);
  }
}

$("dogSticker").addEventListener("click", () => {
  const dog = $("dogSticker");
  dog.classList.remove("wiggle");
  void dog.offsetWidth;
  dog.classList.add("wiggle");
  toast("Гав! 🐶");
});

// ============================================================
// Кружки (видео): нажал — играет, нажал ещё раз — пауза
// ============================================================
document.querySelectorAll("[data-video]").forEach((circle) => {
  const video = circle.querySelector("video");
  circle.addEventListener("click", () => {
    if (video.paused) {
      // остановим все остальные кружки
      document.querySelectorAll("[data-video] video").forEach((v) => v !== video && v.pause());
      video.play();
    } else {
      video.pause();
    }
  });
  video.addEventListener("play", () => circle.classList.add("playing"));
  video.addEventListener("pause", () => circle.classList.remove("playing"));
  video.addEventListener("ended", () => circle.classList.remove("playing"));
});

// ============================================================
// ГЛАВА 2. «Сказать что-нибудь»
// ============================================================
let sayStep = 0;
$("sayBtn").addEventListener("click", () => {
  const bubble = $("sayBubble");
  sayStep++;
  if (sayStep === 1) bubble.textContent = "Игнат: …";
  else if (sayStep === 2) bubble.textContent = "Игнат: … …";
  else if (sayStep === 3) {
    bubble.textContent = "Игнат: 👀";
    $("sayBtn").textContent = "Смотри, смотри";
  } else {
    toast("Он всё ещё смотрит 😄");
  }
});

// ============================================================
// ГЛАВА 3. Цуефа
// ============================================================
const rpsNames = { rock: "камень", scissors: "ножницы", paper: "бумага" };

// Какой ход проигрывает ходу Леры (чтобы она всегда побеждала)
function losingMove(her) {
  if (her === "rock") return "scissors";   // камень бьёт ножницы
  if (her === "scissors") return "paper";  // ножницы бьют бумагу
  return "rock";                           // бумага бьёт камень
}

document.querySelectorAll(".rps-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const her = btn.dataset.pick;
    const his = losingMove(her);
    $("rpsResult").textContent = `Ты: ${rpsNames[her]}. Я: ${rpsNames[his]}. Ты победила, как всегда 😌`;
    document.querySelectorAll(".rps-btn").forEach((b) => (b.disabled = true));
    const after = $("afterRps");
    if (after.hidden) {
      after.hidden = false;
      setTimeout(() => after.scrollIntoView({ behavior: "smooth", block: "start" }), 700);
    }
  });
});

// ---------- Предложение: кнопка «Да» убегает ----------
const arena = $("arena");
const yesBtn = $("yesBtn");
const noBtn = $("noBtn");
const yesLabels = ["Да", "Да?", "Да!!", "Лови!", "Мимо 😏", "Не-а", "Почти", "Хитрый"];
let dodges = 0;
let yesLocked = true; // пока true, «Да» убегает

function dodge() {
  if (!yesLocked) return;
  // сначала меняем надпись (от неё зависит ширина кнопки), потом считаем новое место
  dodges++;
  yesBtn.textContent = yesLabels[dodges % yesLabels.length];
  const a = arena.getBoundingClientRect();
  const b = yesBtn.getBoundingClientRect();
  const oldX = b.left - a.left, oldY = b.top - a.top;
  let x, y, tries = 0;
  // выбираем новое место, достаточно далеко от старого
  do {
    x = rand(0, a.width - b.width);
    y = rand(0, a.height - b.height);
    tries++;
  } while (Math.hypot(x - oldX, y - oldY) < 90 && tries < 20);
  yesBtn.style.left = x + "px";
  yesBtn.style.top = y + "px";
  yesBtn.style.right = "auto";
}

["pointerenter", "pointerdown", "touchstart"].forEach((ev) =>
  yesBtn.addEventListener(ev, (e) => {
    if (!yesLocked) return;
    e.preventDefault();
    dodge();
  }, { passive: false })
);

yesBtn.addEventListener("click", (e) => {
  if (yesLocked) { e.preventDefault(); dodge(); return; }
  // Настоящее «Да» (после 26 июня)
  const r = yesBtn.getBoundingClientRect();
  hearts(r.left + r.width / 2, r.top);
  $("proposalTitle").textContent = "Ты сказала «да» 🤍";
  $("proposalNote").textContent = "26.06.2026. С этого дня мы — мы.";
  arena.hidden = true;
});

noBtn.addEventListener("click", () => {
  $("proposalNote").textContent = "Ладно, подождём до 26 июня 😌";
  arena.hidden = true;
  noBtn.hidden = true;
  $("waitBtn").hidden = false;
});

$("waitBtn").addEventListener("click", () => {
  // Наступило 26 июня: теперь «Да» стоит смирно
  yesLocked = false;
  arena.hidden = false;
  $("waitBtn").hidden = true;
  noBtn.hidden = true;
  $("proposalTitle").textContent = "26 июня. А теперь, Лера?";
  $("proposalNote").textContent = "";
  yesBtn.textContent = "Да";
  yesBtn.removeAttribute("style");
  yesBtn.classList.add("calm");
});

// ============================================================
// Карусели с фото: кружочки показывают, какое фото сейчас
// ============================================================
function initCarousel(trackId, dotsId) {
  const track = $(trackId);
  const dotsBox = $(dotsId);
  const slides = track.querySelectorAll(".slide");
  slides.forEach(() => {
    const d = document.createElement("span");
    d.className = "dot";
    dotsBox.appendChild(d);
  });
  const dots = dotsBox.querySelectorAll(".dot");

  function update() {
    // какой слайд ближе всего к центру
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    slides.forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === best));
  }
  track.addEventListener("scroll", update, { passive: true });
  update();
}
initCarousel("car1", "dots1");
initCarousel("car2", "dots2");

// Шутка про спортивки
let trackClicks = 0;
$("trackBtn").addEventListener("click", () => {
  trackClicks++;
  const b = $("trackBtn");
  b.classList.remove("shake");
  void b.offsetWidth;
  b.classList.add("shake");
  $("trackNote").textContent = trackClicks < 3
    ? "Протест. И подштанники тоже не надену 🙅‍♂️"
    : "Нет. Только широкие джинсы 👖";
});

// ============================================================
// ГЛАВА 6. Квиз
// ============================================================
// ok: true — правильный ответ. Бывает несколько правильных (последний вопрос).
const QUIZ = [
  { q: "Что я написал тебе в самую первую ночь?",
    options: [
      { t: "Привет, как дела?" },
      { t: "приу, норм собака", ok: true, reply: "Да! Лучшее начало знакомства в истории 🐶" },
      { t: "Ты не спишь?" },
      { t: "Что делаешь?" },
    ] },
  { q: "Наше любимое место летом?",
    options: [
      { t: "Пляж" },
      { t: "Поле", ok: true, reply: "Ещё на моменте заказа еды уже было решено, где именно мы её съедим" },
      { t: "Торговый центр" },
      { t: "Дача" },
    ] },
  { q: "Наше главное общее хобби?",
    options: [
      { t: "Кушать", ok: true, reply: "Я хочу вкусно, и точка — понимаете?" },
      { t: "Йога на рассвете" },
      { t: "Собирать марки" },
      { t: "Бегать по утрам" },
    ] },
  { q: "Кто слился с нашей первой прогулки?",
    options: [
      { t: "Кристина" },
      { t: "Лиза", ok: true, reply: "Конечно, Лиза, да и, если честно, спасибо ей" },
      { t: "Никто, ты всё придумал" },
      { t: "Таксист" },
    ] },
  { q: "Что ты сделала с моим гардеробом?",
    options: [
      { t: "Подарила смокинг" },
      { t: "Научила носить широкие джинсы и футболки", ok: true, reply: "Мы не носим ебаные штаны в обтяжку — у нас только конкретные шаровары для денег" },
      { t: "Сожгла всё, теперь я хожу в пледе" },
      { t: "Ничего, мне и так норм" },
    ] },
  { q: "Сколько времени мы проводим вместе?",
    options: [
      { t: "24/7", ok: true, reply: "24/7. Звучит как договор 🤝" },
      { t: "24/7, но всё равно недостаточно", ok: true, reply: "Вот это правильный ответ. Мне тоже мало 🤍" },
    ] },
];

let quizIndex = 0;
const quizBox = $("quiz");

function renderQuestion() {
  const item = QUIZ[quizIndex];
  quizBox.innerHTML = `
    <p class="quiz-progress">Вопрос ${quizIndex + 1} из ${QUIZ.length}</p>
    <p class="quiz-q"></p>
    <div class="quiz-options"></div>
    <p class="quiz-reply" id="quizReply"></p>
    <button class="btn quiz-next" id="quizNext" hidden></button>`;
  quizBox.querySelector(".quiz-q").textContent = item.q;
  const list = quizBox.querySelector(".quiz-options");

  item.options.forEach((opt) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.textContent = opt.t;
    b.addEventListener("click", () => answer(b, opt));
    list.appendChild(b);
  });
}

function answer(button, opt) {
  const reply = $("quizReply");
  if (!opt.ok) {
    // неправильно: подсвечиваем и даём попробовать ещё
    button.classList.remove("wrong");
    void button.offsetWidth;
    button.classList.add("wrong");
    reply.textContent = "Хм, не совсем 🤔 Попробуй ещё";
    return;
  }
  // правильно: блокируем кнопки и показываем реакцию
  quizBox.querySelectorAll(".quiz-opt").forEach((b) => (b.disabled = true));
  button.classList.remove("wrong");
  button.classList.add("right");
  reply.textContent = opt.reply;

  const next = $("quizNext");
  next.hidden = false;
  next.textContent = quizIndex === QUIZ.length - 1 ? "Готово ✨" : "Дальше →";
  next.addEventListener("click", () => {
    quizIndex++;
    if (quizIndex < QUIZ.length) renderQuestion();
    else renderQuizEnd();
  });
}

function renderQuizEnd() {
  quizBox.innerHTML = `
    <div class="quiz-end">
      <p class="card-title big">6 из 6 ✨</p>
      <p class="text small">Ты знаешь меня лучше, чем я сам, — и это факт</p>
      <img src="img/dog-puppies.jpg" alt="Щенки">
    </div>`;
}
renderQuestion();

// ============================================================
// Секрет: спрятанная собака
// ============================================================
let secretFound = false;
$("secretDog").addEventListener("click", () => {
  secretFound = true;
  $("secretDog").classList.add("found");
  $("modal").hidden = false;
  $("ps").hidden = true;
  const r = $("secretDog").getBoundingClientRect();
  hearts(r.left, r.top);
});
function closeModal() {
  $("modal").hidden = true;
  document.querySelectorAll("#modal video").forEach((v) => v.pause());
}
$("modalClose").addEventListener("click", closeModal);
$("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });

// ============================================================
// Финал: купон
// ============================================================
$("couponBtn").addEventListener("click", (e) => {
  $("coupon").classList.add("done");
  $("couponBtn").textContent = "Активировано ✓";
  $("couponBtn").disabled = true;
  $("couponNote").textContent = "Игнат уже готовится 🕯️";
  hearts(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
  if (!secretFound) $("ps").hidden = false;
});


// ============================================================
// ===== ВЕРСИЯ 3: новые эффекты =====
// ============================================================

// ---------- Полоса прогресса сверху ----------
function startProgress() {
  const bar = document.querySelector("#progress span");
  $("progress").classList.add("on");
  let ticking = false;
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

// ---------- Чат как в Telegram: сообщения по очереди ----------
function startChatWatcher() {
  let started = false;
  const io = new IntersectionObserver((entries) => {
    if (started || !entries[0].isIntersecting) return;
    started = true;
    io.disconnect();
    runChat();
  }, { threshold: 0.45 });
  io.observe($("chat"));
}

function runChat() {
  const status = $("tgStatus");
  const later = (ms, fn) => setTimeout(fn, ms);
  later(500,  () => $("tgRow1").classList.add("show"));      // стикер
  later(1900, () => $("tgRow2").classList.add("show"));      // «приу, норм собака»
  later(3500, () => {                                        // «печатает…»
    $("tgTyping").classList.add("show");
    status.textContent = "печатает…";
    status.classList.add("typing");
  });
  later(5700, () => {                                        // «Спасибо»
    $("tgTyping").classList.remove("show");
    $("tgThanks").classList.add("show");
    status.textContent = "в сети";
    status.classList.remove("typing");
  });
}

// ---------- Счётчик «мы вместе уже...» ----------
const TOGETHER_SINCE = new Date(2026, 5, 26, 0, 0, 0); // 26 июня 2026 (месяцы с нуля: 5 = июнь)

function plural(n, forms) {                  // 1 день, 2 дня, 5 дней
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms[1];
  return forms[2];
}

function togetherParts() {
  const sec = Math.max(0, Math.floor((Date.now() - TOGETHER_SINCE) / 1000));
  return {
    d: Math.floor(sec / 86400),
    h: Math.floor((sec % 86400) / 3600),
    m: Math.floor((sec % 3600) / 60),
    s: sec % 60,
  };
}

function startTogether() {
  function render() {
    const t = togetherParts();
    $("tgDays").textContent = t.d;
    $("tgDaysWord").textContent = plural(t.d, ["день", "дня", "дней"]);
    $("tgRest").textContent =
      `${t.h} ${plural(t.h, ["час", "часа", "часов"])} · ` +
      `${t.m} ${plural(t.m, ["минута", "минуты", "минут"])} · ` +
      `${t.s} ${plural(t.s, ["секунда", "секунды", "секунд"])}`;
    $("tgFinal").textContent = `${t.d} ${plural(t.d, ["день", "дня", "дней"])}`;
  }
  render();
  setInterval(render, 1000);
}

// ---------- Фото-полароиды: «проявляются», когда попадают в экран ----------
function startPolaroids() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("developed");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.55 });
  document.querySelectorAll(".slide").forEach((el) => io.observe(el));
}

// ---------- Конверт ----------
let envelopeOpened = false;
$("envelope").addEventListener("click", () => {
  if (envelopeOpened) return;
  envelopeOpened = true;
  const env = $("envelope");
  env.classList.add("open");
  $("envHint").style.opacity = 0;
  const r = env.getBoundingClientRect();
  setTimeout(() => hearts(r.left + r.width / 2, r.top + r.height / 2), 500);

  // через 1.7 секунды: конверт «уезжает», письмо разворачивается
  setTimeout(() => {
    $("envWrap").classList.add("gone");
    $("letter").classList.add("show");
  }, 1700);

  // когда письмо развернулось, показываем купон и концовку
  setTimeout(() => $("afterLetter").classList.add("show"), 5200);

  // плавно подъезжаем к письму
  setTimeout(() => $("letter").scrollIntoView({ behavior: "smooth", block: "start" }), 2000);
});

// ---------- Снег и сердечки на холсте ----------
const snow = { target: 0.95, level: 0 };        // target: 0 = нет снега, 1 = полный

(function initSnow() {
  const cv = $("snow");
  const ctx = cv.getContext("2d");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cv.style.display = "none"; return; }

  let W, H, flakes = [];
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, W / 4.5));
    while (flakes.length < count) flakes.push(newFlake(true));
    flakes.length = count;
  }
  function newFlake(anywhere) {
    return {
      x: rand(0, W || 400), y: anywhere ? rand(0, H || 800) : -10,
      r: rand(1.2, 3.6), v: rand(22, 60), drift: rand(8, 26), phase: rand(0, 6.28),
      heart: Math.random() < 0.06,
    };
  }
  resize();
  window.addEventListener("resize", resize);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // плавно подходим к нужному уровню (появление и исчезновение снега)
    snow.level += (snow.target - snow.level) * Math.min(1, dt * 1.6);
    ctx.clearRect(0, 0, W, H);
    if (snow.level > 0.02) {
      ctx.globalAlpha = snow.level;
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += Math.sin(now / 1500 + f.phase) * f.drift * dt;
        if (f.y > H + 10) Object.assign(f, newFlake(false), { x: rand(0, W) });
        if (f.heart) {
          ctx.fillStyle = "rgba(255,170,190,.95)";
          ctx.font = `${f.r * 5}px sans-serif`;
          ctx.fillText("♥", f.x, f.y);
        } else {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          g.addColorStop(0, "rgba(255,255,255,.95)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.8, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// В финале снег возвращается
function startFinaleWatcher() {
  const io = new IntersectionObserver((entries) => {
    snow.target = entries[0].isIntersecting ? 0.9 : 0;
  }, { threshold: 0.12 });
  io.observe($("ch7"));
}
