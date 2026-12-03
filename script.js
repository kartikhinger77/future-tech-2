// Small interactions keep the page friendly and easy to explore.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timeline = document.querySelector(".timeline");
  if (timeline) {
    const stops = [...timeline.querySelectorAll(".timeline-year")];
    const items = [...timeline.querySelectorAll(".timeline-item")];
    stops.forEach((stop, selectedIndex) => {
      stop.addEventListener("click", () => {
        const progress = stops.length > 1 ? (selectedIndex / (stops.length - 1)) * 75 : 0;
        timeline.style.setProperty("--timeline-progress", `${progress}%`);
        stops.forEach((button, index) => button.setAttribute("aria-pressed", String(index === selectedIndex)));
        items.forEach((item, index) => item.classList.toggle("is-active", index === selectedIndex));
      });
    });
  }
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".nav-links");
  const moodButtons = [...document.querySelectorAll(".mood-button")];
  const temperatureControl = document.querySelector("#light-temperature");
  const temperatureValue = document.querySelector("#temperature-value");
  const lightLevelControl = document.querySelector("#light-level");
  const lightLevelValue = document.querySelector("#light-level-value");
  const themeButton = document.querySelector("#theme-toggle");
  const themeIcon = document.querySelector("#theme-toggle-icon");
  const themeLabel = document.querySelector("#theme-toggle-label");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let manualMood = false;

  const setTheme = theme => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.body.dataset.theme = isDark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeColorMeta.setAttribute("content", isDark ? "#070B24" : "#f3f5f1");
  };
  try {
    setTheme(localStorage.getItem("future-tech-theme") === "dark" ? "dark" : "light");
  } catch {
    setTheme("light");
  }
  themeButton.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    if (!reducedMotion && typeof document.startViewTransition === "function") {
      try {
        const transition = document.startViewTransition(() => setTheme(theme));
        transition.finished.catch(() => {});
      } catch {
        setTheme(theme);
      }
    } else setTheme(theme);
    try { localStorage.setItem("future-tech-theme", theme); } catch { /* Theme still switches for this visit. */ }
  });

  const selectMood = scene => {
    manualMood = scene !== "auto";
    moodButtons.forEach(button => {
      const selected = button.dataset.mood === scene;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (manualMood) document.body.dataset.mood = scene;
    else {
      document.body.dataset.mood = "explore";
      highlightSection();
    }
  };
  moodButtons.forEach(button => button.addEventListener("click", () => selectMood(button.dataset.mood)));

  const updateLighting = () => {
    const kelvin = Number(temperatureControl.value);
    const warm = [255, 175, 109];
    const neutral = [255, 231, 187];
    const cool = [85, 217, 255];
    const progress = kelvin <= 3300 ? (kelvin - 2700) / 600 : (kelvin - 3300) / 700;
    const [start, end] = kelvin <= 3300 ? [warm, neutral] : [neutral, cool];
    const color = start.map((channel, index) => Math.round(channel + (end[index] - channel) * progress));
    document.documentElement.style.setProperty("--temperature-color", `rgb(${color.join(" ")})`);
    document.documentElement.style.setProperty("--glow-level", String(Number(lightLevelControl.value) * .0075));
    temperatureValue.value = `${kelvin}K`;
    temperatureValue.textContent = `${kelvin}K`;
    lightLevelValue.value = `${lightLevelControl.value}%`;
    lightLevelValue.textContent = `${lightLevelControl.value}%`;
  };
  temperatureControl.addEventListener("input", updateLighting);
  lightLevelControl.addEventListener("input", updateLighting);
  updateLighting();

  // The Idea Lab assembles a safe starter project from the learner's choices.
  const ideaForm = document.querySelector("#idea-builder");
  if (ideaForm) {
    const ideas = {
      learning: {
        ai: ["Note-to-Quiz Buddy", "An AI turns class notes a student chooses into a short practice quiz and explains tricky words. A teacher can check every suggestion."],
        robot: ["Library Book Rover", "A small wheeled robot follows a marked route to carry returned books to a library desk."],
        sensor: ["Focus Light", "A light sensor brightens a desk lamp when a printed page is hard to see."],
        satellite: ["Sky Science Board", "Students compare public satellite images to spot cloud patterns and study how land changes."]
      },
      energy: {
        ai: ["Power Pattern Coach", "AI compares a classroom’s total electricity readings and flags times when energy use jumps. Staff decide what to change."],
        robot: ["After-Class Energy Rover", "A supervised robot follows a safe hallway route and reports empty rooms where lights are still on."],
        sensor: ["Room-Saver Switch", "A simple room sensor notices when a space is empty and reminds staff to turn off lights."],
        satellite: ["Cool-Block Map", "Public heat maps help a class find the hottest parts of its neighbourhood and suggest where shade trees could help."]
      },
      nature: {
        ai: ["Birdsong Counter", "AI sorts public bird-call recordings so nature helpers can notice which calls are becoming more or less common."],
        robot: ["Garden Water Helper", "A small garden rover checks dry soil and waters planters along a route approved by an adult."],
        sensor: ["Plant Check Station", "Soil-moisture and temperature sensors alert a gardener when young plants may need care."],
        satellite: ["Forest Change Map", "Students compare public satellite images from different dates to spot large changes in forests and habitats."]
      },
      travel: {
        ai: ["Safer Crossing Scout", "AI checks public traffic information to flag busy crossing times. A trusted adult chooses the route."],
        robot: ["Path Patrol Bot", "A small robot rolls along a closed practice path and reports cracks or objects for a person to inspect."],
        sensor: ["Crossing Helper", "A road sensor detects approaching cars and can give people more time to cross without filming anyone."],
        satellite: ["Storm-Smart Planner", "Public satellite weather images help a school spot storms and plan outdoor activities safely."]
      }
    };
    const technologyNames = { ai: "AI", robot: "ROBOTICS", sensor: "SMART SENSORS", satellite: "SATELLITE DATA" };
    const safetyChecks = {
      ai: "A person checks the suggestions. Never enter names, private messages, or passwords.",
      robot: "Add a large stop button and test only with an adult in a clear, safe area.",
      sensor: "Measure the place, not people. Choose simple sensors and avoid cameras or microphones.",
      satellite: "Use public images, check their date, and ask an adult to review the plan."
    };
    const challengeSteps = {
      learning: ["Write down one lesson topic classmates find confusing.", "Ask a classmate if the idea makes the topic easier to understand."],
      energy: ["Choose a light, device, or room where energy might be wasted.", "Estimate whether the change saves power without making a room uncomfortable."],
      nature: ["Pick one plant or habitat you can observe without disturbing it.", "Check that your plan helps local wildlife without disturbing it."],
      travel: ["Sketch a confusing crossing or hallway with a trusted adult.", "Ask an adult to review the plan before anyone tries it."]
    };
    const prototypeSteps = {
      ai: "Try a pattern using three made-up examples, then check every suggestion.",
      robot: "Draw its route and add a large stop button to your sketch.",
      sensor: "Choose one measurement and test two objects or places—never track people.",
      satellite: "Compare two dated public images and note one clear change."
    };
    const result = document.querySelector("#idea-result");
    const challenge = document.querySelector("#idea-challenge");
    const technology = document.querySelector("#idea-technology");
    const problemInput = document.querySelector("#idea-problem");
    const problemCount = document.querySelector("#idea-problem-count");
    const problemFocus = document.querySelector("#idea-problem-focus");
    const problemPreview = document.querySelector("#idea-problem-preview");
    const stepOne = document.querySelector("#idea-step-one");
    const stepTwo = document.querySelector("#idea-step-two");
    const stepThree = document.querySelector("#idea-step-three");
    const copyButton = document.querySelector("#idea-copy");
    const copyStatus = document.querySelector("#idea-copy-status");
    const copyFallback = document.querySelector("#idea-copy-fallback");
    let builds = 0;
    let animationTimer;
    let currentPlan = "";
    problemInput.addEventListener("input", () => {
      problemCount.textContent = `${problemInput.value.length} / ${problemInput.maxLength}`;
    });
    copyButton.addEventListener("click", async () => {
      if (!currentPlan) return;
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(currentPlan);
        copyFallback.hidden = true;
        copyStatus.textContent = "Copied! Paste it into your project notes.";
      } catch {
        copyFallback.value = currentPlan;
        copyFallback.hidden = false;
        copyFallback.focus();
        copyFallback.select();
        copyStatus.textContent = "Plan selected. Press Ctrl+C to copy it, then paste it into your notes.";
      }
    });
    ideaForm.addEventListener("submit", event => {
      event.preventDefault();
      const type = technology.value;
      const [title, description] = ideas[challenge.value][type];
      const problem = problemInput.value.trim().replace(/\s+/g, " ").slice(0, 120);
      const safety = safetyChecks[type];
      const firstStep = problem ? `Set a starting point for this problem: ${problem}` : challengeSteps[challenge.value][0];
      builds += 1;
      document.querySelector("#idea-result-title").textContent = title;
      document.querySelector("#idea-result-description").textContent = description;
      document.querySelector("#idea-result-safety").textContent = safety;
      document.querySelector("#idea-result-tech").textContent = `${technologyNames[type]} · IDEA BUILT`;
      problemFocus.hidden = !problem;
      problemPreview.textContent = problem;
      stepOne.textContent = firstStep;
      stepTwo.textContent = prototypeSteps[type];
      stepThree.textContent = challengeSteps[challenge.value][1];
      document.querySelector("#idea-number").textContent = `IDEA ${String(builds).padStart(2, "0")}`;
      currentPlan = [
        "FUTURE.TECH — PROJECT PLAN",
        `Invention: ${title}`,
        `Problem: ${problem || challenge.options[challenge.selectedIndex].textContent}`,
        `Technology: ${technologyNames[type]}`,
        `How it works: ${description}`,
        "Prototype steps:",
        `1. ${firstStep}`,
        `2. ${prototypeSteps[type]}`,
        `3. ${challengeSteps[challenge.value][1]}`,
        `Safety check: ${safety}`
      ].join("\n");
      copyButton.disabled = false;
      copyFallback.hidden = true;
      copyStatus.textContent = "Plan ready—take it to class or try it with your family.";
      result.classList.remove("is-generating");
      void result.offsetWidth;
      result.classList.add("is-generating");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => result.classList.remove("is-generating"), 600);
    });
  }

  // Match an interest with a technology role and a small, safe activity.
  const pathFinder = document.querySelector("#path-finder");
  if (pathFinder) {
    const paths = {
      space: { field: "SPACE EXPLORATION", role: "Planetary scientist", description: "Studies planets and moons using clues from spacecraft, cameras, and data.", mission: "Compare two public images of Mars and write down one change you notice.", skills: ["Notice patterns", "Ask questions", "Explore data"] },
      build: { field: "ROBOTICS & ENGINEERING", role: "Robotics engineer", description: "Designs and tests robots that can help people with difficult or repetitive jobs.", mission: "Sketch a robot that could carry library books. Add a safe route and a big stop button.", skills: ["Build ideas", "Test safely", "Solve problems"] },
      nature: { field: "TECH FOR NATURE", role: "Conservation technologist", description: "Uses tools like maps and simple sensors to help people care for habitats and wildlife.", mission: "Choose a plant to observe for a week. Record sunlight and rain without disturbing it.", skills: ["Observe nature", "Use evidence", "Care for habitats"] },
      design: { field: "HUMAN-CENTERED DESIGN", role: "Accessibility designer", description: "Makes apps, devices, and places easier for different people to use.", mission: "Redesign one school sign so it is easier to read from far away and by more people.", skills: ["Listen carefully", "Sketch options", "Include people"] }
    };
    const choices = [...pathFinder.querySelectorAll(".path-choice")];
    const result = pathFinder.querySelector("#path-result");
    let animationTimer;
    choices.forEach(button => button.addEventListener("click", () => {
      const path = paths[button.dataset.path];
      if (!path) return;
      choices.forEach(choice => {
        const selected = choice === button;
        choice.classList.toggle("is-active", selected);
        choice.setAttribute("aria-pressed", String(selected));
      });
      pathFinder.querySelector("#path-field").textContent = path.field;
      pathFinder.querySelector("#path-role").textContent = path.role;
      pathFinder.querySelector("#path-description").textContent = path.description;
      pathFinder.querySelector("#path-mission").textContent = path.mission;
      pathFinder.querySelector("#path-skills").replaceChildren(...path.skills.map(skill => {
        const tag = document.createElement("span");
        tag.textContent = skill;
        return tag;
      }));
      result.classList.remove("is-switching");
      void result.offsetWidth;
      result.classList.add("is-switching");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => result.classList.remove("is-switching"), 450);
    }));
  }

  // A session-only mission board makes the reading immediately useful.
  const missionDeck = document.querySelector("#missions");
  if (missionDeck) {
    const missionButtons = [...missionDeck.querySelectorAll(".mission-toggle")];
    const progress = missionDeck.querySelector("#mission-progress");
    const progressBar = missionDeck.querySelector("#mission-progress-bar");
    const progressLabel = missionDeck.querySelector("#mission-progress-label");
    missionButtons.forEach(button => button.addEventListener("click", () => {
      const completed = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(completed));
      button.closest(".mission-card").classList.toggle("is-complete", completed);
      button.querySelector("span").textContent = completed ? "Mission tried" : "Mark as tried";
      const done = missionButtons.filter(item => item.getAttribute("aria-pressed") === "true").length;
      const total = missionButtons.length;
      progress.setAttribute("aria-valuenow", String(done));
      progressBar.style.width = `${(done / total) * 100}%`;
      progressLabel.textContent = done === total ? "ALL MISSIONS COMPLETE" : `${done} OF ${total} COMPLETE`;
    }));
  }

  // Five short questions turn the page's facts into a quick replayable challenge.
  const quizPlay = document.querySelector("#quiz-play");
  if (quizPlay) {
    const questions = [
      { question: "Which computer was unveiled in 1946?", answers: ["ENIAC", "Apollo 11", "The first iPhone", "A home laptop"], correct: 0, explanation: "ENIAC was a room-sized electronic computer introduced in 1946." },
      { question: "What were the first two letters sent over ARPANET in 1969?", answers: ["LO", "AI", "OK", "UP"], correct: 0, explanation: "The system stopped before the full word LOGIN arrived, so the first message was LO." },
      { question: "What is one thing an AI system can do?", answers: ["Find patterns in information", "Feel exactly like a person", "Know every fact automatically", "Make every choice for us"], correct: 0, explanation: "AI tools can find patterns and offer suggestions. People still need to check the results." },
      { question: "What is a qubit?", answers: ["A quantum bit that can combine 0 and 1 until measured", "A tiny robot that explores Mars", "A faster internet cable", "A type of solar panel"], correct: 0, explanation: "A qubit follows quantum rules. When measured, it gives one result: 0 or 1." },
      { question: "NASA's Perseverance rover carried 23 of which tool?", answers: ["Cameras", "Wheels", "Robotic arms", "Antennas"], correct: 0, explanation: "The Mars 2020 spacecraft carried 23 cameras across the rover and its landing system." }
    ];
    const quizCard = document.querySelector("#tech-quiz-card");
    const questionTitle = document.querySelector("#quiz-question");
    const answers = document.querySelector("#quiz-options");
    const feedback = document.querySelector("#quiz-feedback");
    const nextButton = document.querySelector("#quiz-next");
    const progressLabel = document.querySelector("#quiz-progress-label");
    const progressBar = document.querySelector("#quiz-progress-bar");
    const progress = document.querySelector("#quiz-progress");
    const scoreLabel = document.querySelector("#quiz-score");
    const finish = document.querySelector("#quiz-finish");
    let questionIndex = 0;
    let score = 0;
    let answered = false;
    let animationTimer;

    const showQuestion = focusTitle => {
      const item = questions[questionIndex];
      questionTitle.textContent = item.question;
      progressLabel.textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
      progress.setAttribute("aria-valuenow", String(questionIndex + 1));
      progressBar.style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
      feedback.textContent = "Pick an answer to see why it matters.";
      feedback.className = "quiz-feedback";
      nextButton.hidden = true;
      nextButton.textContent = questionIndex === questions.length - 1 ? "See your score →" : "Next question →";
      answered = false;
      answers.replaceChildren();
      item.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-answer";
        button.dataset.choice = String(index);
        button.dataset.letter = String.fromCharCode(65 + index);
        button.textContent = answer;
        answers.append(button);
      });
      quizCard.classList.remove("is-changing");
      void quizCard.offsetWidth;
      quizCard.classList.add("is-changing");
      window.clearTimeout(animationTimer);
      animationTimer = window.setTimeout(() => quizCard.classList.remove("is-changing"), 450);
      if (focusTitle) questionTitle.focus({ preventScroll: true });
    };

    answers.addEventListener("click", event => {
      const chosen = event.target.closest("button[data-choice]");
      if (!chosen || answered) return;
      answered = true;
      const item = questions[questionIndex];
      const isCorrect = Number(chosen.dataset.choice) === item.correct;
      if (isCorrect) score += 1;
      answers.querySelectorAll("button").forEach((button, index) => {
        button.disabled = true;
        if (index === item.correct) button.classList.add("is-correct");
        else if (button === chosen) button.classList.add("is-wrong");
      });
      scoreLabel.textContent = `${score} ${score === 1 ? "POINT" : "POINTS"}`;
      feedback.textContent = `${isCorrect ? "That's right! " : `The answer is ${item.answers[item.correct]}. `}${item.explanation}`;
      feedback.classList.add(isCorrect ? "is-right" : "is-wrong");
      nextButton.hidden = false;
    });

    nextButton.addEventListener("click", () => {
      if (!answered) return;
      if (questionIndex < questions.length - 1) {
        questionIndex += 1;
        showQuestion(true);
        return;
      }
      quizPlay.hidden = true;
      finish.hidden = false;
      progressLabel.textContent = "CHALLENGE COMPLETE";
      progress.setAttribute("aria-valuenow", String(questions.length));
      progressBar.style.width = "100%";
      document.querySelector("#quiz-finish-score").textContent = `${score} / ${questions.length}`;
      document.querySelector("#quiz-finish-title").textContent = score >= 4 ? "Tech explorer!" : score >= 2 ? "Curious thinker!" : "Keep exploring!";
      document.querySelector("#quiz-finish-copy").textContent = `You got ${score} out of ${questions.length}. Every question is a chance to discover something new.`;
      document.querySelector("#quiz-finish-title").focus({ preventScroll: true });
    });

    document.querySelector("#quiz-restart").addEventListener("click", () => {
      questionIndex = 0;
      score = 0;
      scoreLabel.textContent = "0 POINTS";
      finish.hidden = true;
      quizPlay.hidden = false;
      showQuestion(true);
    });
    showQuestion(false);
  }

  // The progress line follows the page without slowing down scrolling.
  const progressLine = document.querySelector(".scroll-progress span");
  let progressQueued = false;
  const updateProgress = () => {
    if (progressQueued) return;
    progressQueued = true;
    requestAnimationFrame(() => {
      const pageHeight = document.documentElement.scrollHeight - innerHeight;
      progressLine.style.transform = `scaleX(${pageHeight > 0 ? scrollY / pageHeight : 0})`;
      progressQueued = false;
    });
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Native view transitions make chapter changes feel like one continuous scene.
  let transitionBusy = false;
  const moveTo = (target, hash) => {
    const root = document.documentElement;
    const oldScrollMode = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    try {
      window.location.hash = hash;
      target.scrollIntoView({ block: "start" });
    } finally {
      root.style.scrollBehavior = oldScrollMode;
    }
  };
  const animateArrival = (target, backward) => {
    const heading = target.matches(".site-header") ? document.querySelector("#home h1") : target.querySelector("h1, h2");
    if (!heading || typeof heading.animate !== "function" || reducedMotion) return;
    const offset = backward ? -24 : 24;
    const turn = backward ? 2 : -2;
    heading.animate([
      { opacity: .45, filter: "blur(9px)", transform: `perspective(1100px) translate3d(${offset}px, 0, -42px) rotateY(${turn}deg) scale(.985)` },
      { opacity: 1, filter: "blur(0)", transform: "perspective(1100px) translate3d(0, 0, 0) rotateY(0) scale(1)" }
    ], { duration: 560, easing: "cubic-bezier(.2, .8, .2, 1)" });
  };
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || reducedMotion || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (transitionBusy) { event.preventDefault(); return; }
    event.preventDefault();
    transitionBusy = true;
    const root = document.documentElement;
    const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
    const backward = target.getBoundingClientRect().top < headerBottom;
    root.classList.toggle("is-backward", backward);
    const finish = () => {
      root.classList.remove("is-backward");
      transitionBusy = false;
    };
    const update = () => moveTo(target, link.hash);
    if (typeof document.startViewTransition === "function") {
      try {
        const transition = document.startViewTransition(update);
        transition.finished.then(finish, finish);
      } catch {
        update();
        animateArrival(target, backward);
        window.setTimeout(finish, 580);
      }
    } else {
      update();
      animateArrival(target, backward);
      window.setTimeout(finish, 580);
    }
  });

  // Browser history still gets a directional arrival when the URL changes.
  window.addEventListener("hashchange", event => {
    if (reducedMotion || transitionBusy) return;
    const stops = [document.querySelector("#top"), ...document.querySelectorAll("main > section[id]")];
    const stopIndex = url => {
      const id = new URL(url).hash.slice(1) || "top";
      return stops.indexOf(document.getElementById(id));
    };
    const from = stopIndex(event.oldURL);
    const to = stopIndex(event.newURL);
    if (to >= 0) animateArrival(stops[to], from >= 0 && to < from);
  });

  // A short reveal plays when someone returns to this browser tab.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || reducedMotion || transitionBusy) return;
    const root = document.documentElement;
    root.classList.remove("tab-return");
    void root.offsetWidth;
    root.classList.add("tab-return");
    window.setTimeout(() => root.classList.remove("tab-return"), 650);
  });

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", isOpen);
  });
  menu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  // Highlight the section nearest the top of the screen.
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const watchedSections = [...document.querySelectorAll("main > section[id]")];
  const sectionMoods = { home: "explore", ai: "create", robots: "robot", cities: "dream", timeline: "create", impact: "dream", "tech-quiz": "create", missions: "create", "idea-lab": "create", "path-finder": "explore", future: "explore" };
  function highlightSection() {
    const current = watchedSections.filter(section => section.getBoundingClientRect().top < innerHeight * 0.4).at(-1);
    navLinks.forEach(link => link.classList.toggle("active", current && link.hash === `#${current.id}`));
    if (current && !manualMood) document.body.dataset.mood = sectionMoods[current.id] || "explore";
  }
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(highlightSection, { threshold: [0, 0.2, 0.6] });
    watchedSections.forEach(section => sectionObserver.observe(section));
  }

  // Reveal content only when the browser can also reveal it again.
  if (!reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-on");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
  }

  // Mouse tilt is off on touch screens and when motion is reduced.
  if (!reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        const tiltX = Math.max(-8, Math.min(8, -y * 16));
        const tiltY = Math.max(-8, Math.min(8, x * 16));
        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  // The 3D module is optional, so the SVG is always ready as a backup.
  const core = document.querySelector("#future-core");
  const canvas = document.querySelector("#future-canvas");
  const hero = document.querySelector(".hero-visual");
  const pointer = { x: 0, y: 0 };
  if (hero && core && !reducedMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", event => {
      const bounds = hero.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      core.style.setProperty("--planet-shift-x", `${pointer.x * 12}px`);
      core.style.setProperty("--planet-shift-y", `${pointer.y * 10}px`);
      core.style.setProperty("--stars-shift-x", `${pointer.x * -9}px`);
      core.style.setProperty("--stars-shift-y", `${pointer.y * -7}px`);
    });
    hero.addEventListener("pointerleave", () => {
      pointer.x = 0;
      pointer.y = 0;
      core.style.setProperty("--planet-shift-x", "0px");
      core.style.setProperty("--planet-shift-y", "0px");
      core.style.setProperty("--stars-shift-x", "0px");
      core.style.setProperty("--stars-shift-y", "0px");
    });
  }
  loadFutureCore(core, canvas, hero, reducedMotion, pointer);
})();

async function loadFutureCore(core, canvas, hero, reducedMotion, pointer) {
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const scene = new THREE.Scene();
    // A square camera keeps the scene balanced on phones and laptops.
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.z = 5.1;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // The bright heart sits inside a thin, many-sided crystal.
    const coreGroup = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.12, 1), new THREE.MeshBasicMaterial({ color: 0x9cefff, wireframe: true, transparent: true, opacity: 0.78 }));
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 24), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 }));
    const ringOne = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8 }));
    const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.009, 8, 120), new THREE.MeshBasicMaterial({ color: 0xb47cff, transparent: true, opacity: 0.72 }));
    ringOne.rotation.set(0.8, 0.4, -0.45);
    ringTwo.rotation.set(1.4, -0.3, 0.55);
    coreGroup.add(shell, heart, ringOne, ringTwo);
    scene.add(coreGroup);

    // Tiny points make a soft star field around the center.
    const points = new Float32Array(180 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (Math.random() - 0.5) * 4.5;
      points[i + 1] = (Math.random() - 0.5) * 4.5;
      points[i + 2] = (Math.random() - 0.5) * 2;
    }
    const particleShape = new THREE.BufferGeometry();
    particleShape.setAttribute("position", new THREE.BufferAttribute(points, 3));
    const particles = new THREE.Group();
    particles.add(new THREE.Points(particleShape, new THREE.PointsMaterial({ color: 0xb7f7ff, size: 0.022, transparent: true, opacity: 0.8 })));
    scene.add(particles);

    let visible = false;
    let frameQueued = false;
    let spin = 0;
    const resize = () => {
      const size = core.clientWidth;
      renderer.setSize(size, size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const draw = () => {
      if (!visible || reducedMotion || frameQueued) return;
      frameQueued = true;
      requestAnimationFrame(() => {
        frameQueued = false;
        if (!visible) return;
        // The ringed planet follows the pointer while the star field drifts the other way.
        spin += 0.0018;
        coreGroup.rotation.y = spin + pointer.x * 0.28;
        coreGroup.rotation.x += (pointer.y * 0.18 - coreGroup.rotation.x) * 0.055;
        coreGroup.position.x += (pointer.x * 0.14 - coreGroup.position.x) * 0.045;
        coreGroup.position.y += (-pointer.y * 0.11 - coreGroup.position.y) * 0.045;
        particles.position.x += (-pointer.x * 0.2 - particles.position.x) * 0.035;
        particles.position.y += (pointer.y * 0.17 - particles.position.y) * 0.035;
        ringOne.rotation.z += 0.0015;
        ringTwo.rotation.y += 0.001;
        particles.rotation.y -= 0.0005;
        renderer.render(scene, camera);
        draw();
      });
    };
    // Reduced motion shows one still frame with no mouse response.
    if (!reducedMotion) {
      if ("ResizeObserver" in window) new ResizeObserver(resize).observe(core);
      else window.addEventListener("resize", resize);
    }
    resize();
    core.classList.add("is-live");
    // The observer stops the animation loop while the hero is off screen.
    if ("IntersectionObserver" in window && !reducedMotion) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) draw();
      }, { threshold: 0.05 }).observe(core);
    } else if (!reducedMotion) {
      visible = true;
      draw();
    }
  } catch {
    // If WebGL or the CDN is unavailable, leave the static SVG in place.
  }
}
