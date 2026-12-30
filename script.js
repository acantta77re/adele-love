/* ==========================================================================
   Адель — романтическая открытка
   Логика: конверт, комплименты, автопоказ, сердечки, «поделиться»
   ========================================================================== */
(function () {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const COMPLIMENTS = [
    {
      tag: "о твоей улыбке",
      text: "Твоя улыбка делает обычные дни особенными. Она — как солнечный луч: стоит ей появиться, и всё вокруг становится теплее."
    },
    {
      tag: "о твоих глазах",
      text: "В твоих глазах столько света и глубины, что в них хочется оставаться. В них можно найти и вдохновение, и покой."
    },
    {
      tag: "о твоём смехе",
      text: "Твой смех — мой любимый звук на свете. Я готов слушать его бесконечно и каждый раз влюбляться заново."
    },
    {
      tag: "о твоей доброте",
      text: "У тебя удивительно доброе сердце. Ты замечаешь людей, слышишь их и умеешь согревать одним своим присутствием."
    },
    {
      tag: "о твоей красоте",
      text: "Ты красива той особенной красотой, которую замечаешь не сразу, — а потом уже не можешь отвести взгляд."
    },
    {
      tag: "о твоей силе",
      text: "В тебе так естественно сочетаются нежность и сила. Ты умеешь быть мягкой — и при этом остаёшься невероятно стойкой."
    },
    {
      tag: "о твоём характере",
      text: "Мне нравится, как ты смотришь на мир: с любопытством, искренностью и капелькой волшебства. С тобой всё становится интереснее."
    },
    {
      tag: "о твоём присутствии",
      text: "С тобой даже самые простые вещи — чай, разговор, тишина — превращаются в моменты, которые хочется беречь."
    },
    {
      tag: "о твоей искренности",
      text: "Ты — настоящая. Без масок и лишних слов. И именно это делает тебя одной из самых прекрасных людей, которых я знаю."
    },
    {
      tag: "о твоём вдохновении",
      text: "Ты вдохновляешь становиться лучше. Рядом с тобой хочется мечтать смелее, делать больше и радоваться мелочам."
    },
    {
      tag: "о твоём имени",
      text: "Адель — это не просто красивое имя. Это моё любимое слово, тёплое чувство и улыбка, которая появляется сама собой."
    },
    {
      tag: "о самом главном",
      text: "Если бы меня попросили описать счастье, я бы не стал искать сложных слов. Я бы просто произнёс твоё имя."
    }
  ];

  const WHISPERS = ["ты — чудо", "самая нежная", "моё вдохновение", "сердце поёт", "люблю тебя"];
  const AUTO_MS = 9000;

  const HEART_PATH = "M12 21.1 10.6 19.8C5.5 15.2 2.2 12.2 2.2 8.5 2.2 5.4 4.6 3 7.7 3c1.7 0 3.4.8 4.3 2.1C12.9 3.8 14.6 3 16.3 3c3.1 0 5.5 2.4 5.5 5.5 0 3.7-3.3 6.7-8.4 11.3L12 21.1Z";
  const HEART_COLORS = ["#ffd6ce", "#f7a8ae", "#e87b8d", "#f2c38f", "#dc6179", "#fff1e8"];

  const $ = (selector, root) => (root || document).querySelector(selector);

  const intro = $("#intro");
  const envelope = $("#envelope");
  const openBtn = $("#openBtn");
  const page = $("#page");
  const quoteContent = $("#quoteContent");
  const quoteTag = $("#quoteTag");
  const quoteText = $("#quoteText");
  const currentNum = $("#currentNum");
  const totalNum = $("#totalNum");
  const progressFill = $("#progressFill");
  const autoToggle = $("#autoToggle");
  const nextBtn = $("#nextBtn");
  const shareBtn = $("#shareBtn");
  const heartBtn = $("#heartBtn");
  const heartWhisper = $("#heartWhisper");
  const toast = $("#toast");
  const srAnnouncer = $("#srAnnouncer");
  const fxLayer = $("#fxLayer");
  const introStars = $("#introStars");
  const petalsLayer = $("#petals");

  const total = COMPLIMENTS.length;

  /* Пока открытка закрыта конвертом, она недоступна для фокуса и скринридеров.
     Снимаем эти атрибуты в revealCard(); без JavaScript их просто нет,
     поэтому текст открытки остаётся доступным. */
  if (page) {
    page.setAttribute("inert", "");
    page.setAttribute("aria-hidden", "true");
  }

  let isOpen = false;
  let opening = false;

  let current = 0;
  let targetIndex = 0;
  let pendingTarget = null;
  let pendingAnnounce = false;
  let busy = false;

  let autoOn = !reduceMotion.matches;
  let progressAnim = null;

  let toastTimer = null;
  let whisperTimer = null;
  let whisperIndex = 0;
  let lastHeartTime = 0;

  /* ------------------------------------------------------------------------
     Декоративные элементы: звёзды в превью и лепестки на фоне
     ------------------------------------------------------------------------ */
  function buildIntroStars() {
    if (!introStars) return;
    const fragment = document.createDocumentFragment();
    const count = window.innerWidth < 600 ? 22 : 36;

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("i");
      star.className = "intro__star";
      const size = 0.8 + Math.random() * 2.2;
      star.style.setProperty("--x", (Math.random() * 100).toFixed(2) + "%");
      star.style.setProperty("--y", (Math.random() * 100).toFixed(2) + "%");
      star.style.setProperty("--s", size.toFixed(2) + "px");
      star.style.setProperty("--d", (2.6 + Math.random() * 3.6).toFixed(2) + "s");
      star.style.setProperty("--delay", (-Math.random() * 6).toFixed(2) + "s");
      fragment.appendChild(star);
    }

    introStars.appendChild(fragment);
  }

  function buildPetals() {
    if (!petalsLayer) return;
    const fragment = document.createDocumentFragment();
    const count = window.innerWidth < 600 ? 9 : 15;

    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      const width = 8 + Math.random() * 12;
      petal.style.setProperty("--x", (-4 + Math.random() * 104).toFixed(1) + "vw");
      petal.style.setProperty("--w", width.toFixed(1) + "px");
      petal.style.setProperty("--dur", (13 + Math.random() * 11).toFixed(1) + "s");
      petal.style.setProperty("--delay", (-Math.random() * 24).toFixed(1) + "s");
      petal.style.setProperty("--sway", (Math.random() * 180 - 90).toFixed(0) + "px");
      petal.style.setProperty("--rot", (240 + Math.random() * 540).toFixed(0) + "deg");
      petal.style.setProperty("--o", (0.28 + Math.random() * 0.34).toFixed(2));
      fragment.appendChild(petal);
    }

    petalsLayer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Тост и озвучка для скринридеров
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  function announce(message) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = "";
    window.setTimeout(function () {
      srAnnouncer.textContent = message;
    }, 30);
  }

  /* ------------------------------------------------------------------------
     Комплименты
     ------------------------------------------------------------------------ */
  function renderCompliment(index, shouldAnnounce) {
    current = index;
    const item = COMPLIMENTS[index];

    quoteTag.textContent = item.tag;
    quoteText.textContent = item.text;
    currentNum.textContent = String(index + 1).padStart(2, "0");
    totalNum.textContent = String(total).padStart(2, "0");

    if (shouldAnnounce) {
      announce("Комплимент " + (index + 1) + " из " + total + ". " + item.text);
    }
  }

  function animateTo(target, shouldAnnounce) {
    if (reduceMotion.matches) {
      renderCompliment(target, shouldAnnounce);
      return Promise.resolve();
    }

    if (!quoteContent || typeof quoteContent.animate !== "function") {
      renderCompliment(target, shouldAnnounce);
      return Promise.resolve();
    }

    const outAnimation = quoteContent.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0px)" },
        { opacity: 0, transform: "translate3d(0, -12px, 0)", filter: "blur(4px)" }
      ],
      {
        duration: 200,
        easing: "cubic-bezier(0.4, 0, 0.7, 1)",
        fill: "forwards"
      }
    );

    return outAnimation.finished
      .catch(function () {})
      .then(function () {
        outAnimation.cancel();
        renderCompliment(target, shouldAnnounce);

        quoteContent.animate(
          [
            { opacity: 0, transform: "translate3d(0, 18px, 0)", filter: "blur(6px)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0px)" }
          ],
          {
            duration: 520,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)"
          }
        );
      });
  }

  function stopProgress() {
    if (!progressAnim) return;
    progressAnim.onfinish = null;
    progressAnim.cancel();
    progressAnim = null;
    if (progressFill) progressFill.style.transform = "scaleX(0)";
  }

  function startProgress() {
    stopProgress();

    if (!isOpen || !autoOn || !progressFill || typeof progressFill.animate !== "function") {
      return;
    }

    progressAnim = progressFill.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: AUTO_MS, easing: "linear", fill: "forwards" }
    );

    progressAnim.onfinish = function () {
      const finished = progressAnim;
      progressAnim = null;
      if (finished) {
        try {
          finished.cancel();
        } catch (error) {
          /* старый браузер — не страшно */
        }
      }
      if (isOpen && autoOn && !busy && pendingTarget === null) {
        step(1, { manual: false });
      }
    };

    if (document.hidden) {
      progressAnim.pause();
    }
  }

  function drainQueue() {
    if (busy) return;
    busy = true;
    stopProgress();

    function next() {
      if (pendingTarget === null) {
        busy = false;
        startProgress();
        return;
      }

      const target = pendingTarget;
      const shouldAnnounce = pendingAnnounce;
      pendingTarget = null;
      pendingAnnounce = false;

      animateTo(target, shouldAnnounce).then(next);
    }

    next();
  }

  function step(delta, options) {
    const opts = options || {};
    if (!isOpen) return;

    /* targetIndex — последний запрошенный комплимент, даже если он ещё
       не отрисован. Поэтому быстрые нажатия подряд не теряются. */
    const base = targetIndex;
    const target = (base + delta + total) % total;
    if (target === base) return;

    if (opts.manual && delta > 0 && base === total - 1) {
      showToast("И это только начало — комплименты не заканчиваются ♥");
    }

    targetIndex = target;
    pendingTarget = target;
    if (opts.manual) pendingAnnounce = true;

    if (!busy) drainQueue();
  }

  function updateAutoUi() {
    if (!autoToggle) return;
    autoToggle.dataset.state = autoOn ? "playing" : "paused";
    autoToggle.setAttribute(
      "aria-label",
      autoOn
        ? "Приостановить автоматическую смену комплиментов"
        : "Включить автоматическую смену комплиментов"
    );
    autoToggle.title = autoOn ? "Приостановить автопоказ" : "Включить автопоказ";
  }

  function setAutoState(nextState) {
    autoOn = nextState;
    updateAutoUi();

    if (!isOpen) return;

    if (busy) return;

    if (autoOn) {
      const canResume =
        progressAnim &&
        progressAnim.playState === "paused" &&
        Number(progressAnim.currentTime || 0) < AUTO_MS - 30;

      if (canResume) {
        if (!document.hidden) progressAnim.play();
      } else {
        startProgress();
      }
    } else if (progressAnim) {
      progressAnim.pause();
    } else if (progressFill) {
      progressFill.style.transform = "scaleX(0)";
    }
  }

  /* ------------------------------------------------------------------------
     Открытие конверта
     ------------------------------------------------------------------------ */
  function revealCard() {
    if (isOpen) return;
    opening = false;
    isOpen = true;

    window.scrollTo(0, 0);

    body.classList.remove("is-locked");
    html.classList.add("is-open");

    page.removeAttribute("inert");
    page.removeAttribute("aria-hidden");

    intro.classList.add("is-leaving");
    intro.setAttribute("aria-hidden", "true");
    intro.inert = true;

    const reduce = reduceMotion.matches;

    window.setTimeout(function () {
      intro.hidden = true;
    }, reduce ? 260 : 900);

    window.setTimeout(function () {
      if (nextBtn) nextBtn.focus({ preventScroll: true });
    }, reduce ? 300 : 980);

    window.setTimeout(function () {
      if (isOpen && autoOn && !busy && !progressAnim) startProgress();
    }, reduce ? 380 : 1160);
  }

  function openCard() {
    if (isOpen || opening) return;
    opening = true;

    if (reduceMotion.matches) {
      revealCard();
      return;
    }

    intro.classList.add("is-opening");
    window.setTimeout(revealCard, 980);
  }

  /* ------------------------------------------------------------------------
     Сердечки и шёпот
     ------------------------------------------------------------------------ */
  function burstHearts(origin) {
    if (!fxLayer || typeof fxLayer.append !== "function") return;
    if (typeof Element.prototype.animate !== "function") return;

    const rect = origin.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const count = window.innerWidth < 600 ? 16 : 24;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
      const distance = 90 + Math.random() * 220;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const size = 10 + Math.random() * 18;
      const rotate = Math.round(Math.random() * 140 - 70);
      const duration = 950 + Math.random() * 550;
      const color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];

      const heart = document.createElement("span");
      heart.className = "fx-heart";
      heart.style.width = size.toFixed(1) + "px";
      heart.style.height = size.toFixed(1) + "px";
      heart.style.left = centerX + "px";
      heart.style.top = centerY + "px";
      heart.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="' +
        color +
        '" d="' +
        HEART_PATH +
        '"/></svg>';

      fragment.appendChild(heart);

      const animation = heart.animate(
        [
          {
            transform: "translate(-50%, -50%) translate(0px, 0px) scale(0.35) rotate(0deg)",
            opacity: 0
          },
          {
            transform:
              "translate(calc(-50% + " +
              (dx * 0.55).toFixed(1) +
              "px), calc(-50% + " +
              (dy * 0.55 - 16).toFixed(1) +
              "px)) scale(1) rotate(" +
              (rotate * 0.5).toFixed(0) +
              "deg)",
            opacity: 1,
            offset: 0.45
          },
          {
            transform:
              "translate(calc(-50% + " +
              dx.toFixed(1) +
              "px), calc(-50% + " +
              (dy + 150).toFixed(1) +
              "px)) scale(0.45) rotate(" +
              rotate +
              "deg)",
            opacity: 0
          }
        ],
        {
          duration: duration,
          easing: "cubic-bezier(0.18, 0.62, 0.32, 1)"
        }
      );

      const removeHeart = function () {
        if (heart.parentNode) heart.parentNode.removeChild(heart);
      };
      animation.onfinish = removeHeart;
      animation.oncancel = removeHeart;
    }

    fxLayer.appendChild(fragment);
  }

  function handleHeart() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - lastHeartTime < 160) return;
    lastHeartTime = now;

    if (!heartWhisper) return;

    const phrase = WHISPERS[whisperIndex % WHISPERS.length];
    whisperIndex += 1;

    heartWhisper.classList.remove("is-visible");
    void heartWhisper.offsetWidth;
    heartWhisper.textContent = phrase;
    heartWhisper.classList.add("is-visible");

    window.clearTimeout(whisperTimer);
    whisperTimer = window.setTimeout(function () {
      heartWhisper.classList.remove("is-visible");
    }, 1950);

    if (!reduceMotion.matches) {
      burstHearts(heartBtn);
    }
  }

  /* ------------------------------------------------------------------------
     Поделиться
     ------------------------------------------------------------------------ */
  function shareCard() {
    /* Делимся всегда «полной» ссылкой — с конвертом, а не с #card. */
    const url = window.location.href.split("#")[0];
    const shareData = {
      title: "Адель — тебе письмо",
      text: "Тебе письмо. Слова, которые я хочу сказать только тебе.",
      url: url
    };

    if (window.location.protocol === "file:") {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
      showToast("Это локальный файл — опубликуй сайт, чтобы делиться ссылкой");
      return;
    }

    if (navigator.share) {
      navigator.share(shareData).catch(function (error) {
        if (!error || error.name !== "AbortError") {
          copyLink(url);
        }
      });
      return;
    }

    copyLink(url);
  }

  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(function () {
          showToast("Ссылка на открытку скопирована");
        })
        .catch(function () {
          showToast("Скопируй ссылку из адресной строки");
        });
    } else {
      showToast("Скопируй ссылку из адресной строки");
    }
  }

  /* ------------------------------------------------------------------------
     События
     ------------------------------------------------------------------------ */
  if (envelope) envelope.addEventListener("click", openCard);
  if (openBtn) openBtn.addEventListener("click", openCard);

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      step(1, { manual: true });
    });
  }

  if (autoToggle) {
    autoToggle.addEventListener("click", function () {
      setAutoState(!autoOn);
    });
  }

  if (shareBtn) shareBtn.addEventListener("click", shareCard);
  if (heartBtn) heartBtn.addEventListener("click", handleHeart);

  document.addEventListener("keydown", function (event) {
    if (!isOpen) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;
    const tagName = target && target.tagName ? target.tagName : "";
    if (tagName === "INPUT" || tagName === "TEXTAREA" || (target && target.isContentEditable)) {
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1, { manual: true });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1, { manual: true });
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (!progressAnim || busy) return;

    if (document.hidden) {
      if (progressAnim.playState === "running") progressAnim.pause();
    } else if (autoOn && progressAnim.playState === "paused") {
      progressAnim.play();
    }
  });

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", function (event) {
      if (event.matches) {
        setAutoState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */
  buildIntroStars();
  buildPetals();
  renderCompliment(0, false);
  updateAutoUi();

  /* Прямая ссылка на саму открытку (например, …/index.html#card) открывает
     её сразу, без конверта. Обычная ссылка всегда показывает конверт. */
  if (window.location.hash === "#card") {
    revealCard();
  }
})();
