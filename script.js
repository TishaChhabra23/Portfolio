"use strict";

// ==========================================
// 1. SCROLL REVEAL ANIMATION OBSERVER
// ==========================================
(function () {
  if (!window.__inViewIO) {
    window.__inViewIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate");
            window.__inViewIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
  }

  window.initInViewAnimations = function (selector = ".animate-on-scroll") {
    document.querySelectorAll(selector).forEach((el) => {
      window.__inViewIO.observe(el);
    });
  };
})();

// ==========================================
// 2. DYNAMIC DATA LOADERS (JSON FETCHING)
// ==========================================

async function loadResume() {
  try {
    const res = await fetch("./resume.json?t=" + Date.now());
    if (!res.ok) throw new Error("Failed to load resume.json");
    const data = await res.json();
    window.globalResume = data;

    renderTechStack(data.tech_stack || {});
    renderSkillBars(data.skills || []);
    renderPublicationSpotlight(data.publications || []);
    renderTimeline(document.getElementById("experience-timeline"), data.experience || [], "emerald");
    renderTimeline(document.getElementById("education-timeline"), data.education || [], "blue");
  } catch (err) {
    console.error("Error loading resume.json:", err);
  }
}

function renderTechStack(techStack) {
  const container = document.getElementById("tech-stack-container");
  if (!container) return;

  container.innerHTML = Object.entries(techStack)
    .map(
      ([category, items]) => `
      <div class="p-4 rounded-xl bg-white/[0.02] border border-white/5">
        <h4 class="text-xs uppercase tracking-wider text-zinc-400 mb-3 font-medium">${category}</h4>
        <div class="flex flex-wrap gap-2">
          ${items
            .map(
              (item) =>
                `<span class="px-2.5 py-1 rounded-full text-xs bg-white/[0.04] border border-white/10 text-zinc-200">${item}</span>`
            )
            .join("")}
        </div>
      </div>
    `
    )
    .join("");
}

function renderSkillBars(skills) {
  const list = document.getElementById("skills-bars-list");
  if (!list) return;

  list.innerHTML = skills
    .map(
      (skill) => `
      <li>
        <div class="flex items-center justify-between text-sm mb-1.5">
          <span class="text-zinc-200 font-medium">${skill.name}</span>
          <span class="text-zinc-400 text-xs">${skill.value}%</span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-blue-400" style="width: ${skill.value}%"></div>
        </div>
      </li>
    `
    )
    .join("");
}

function renderPublicationSpotlight(publications) {
  const container = document.getElementById("publication-spotlight");
  if (!container || !publications.length) return;

  const pub = publications[0];
  container.innerHTML = `
    <div class="flex flex-col gap-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <span class="text-xs uppercase tracking-widest text-emerald-400 font-medium">${pub.title}</span>
        <span class="text-xs text-zinc-400 px-3 py-1 rounded-full bg-white/5 border border-white/10">${pub.duration}</span>
      </div>

      <div>
        <h3 class="text-xl md:text-2xl font-medium font-geist text-white leading-snug mb-2">
          ${pub.paperTitle}
        </h3>
        <p class="text-sm text-zinc-400">${pub.conference} &bull; ${pub.paperId}</p>
        <p class="text-sm text-zinc-300 mt-1">${pub.authors} <span class="text-zinc-500">(${pub.affiliation})</span></p>
      </div>

      <div class="flex flex-wrap gap-2">
        ${(pub.badges || [])
          .map(
            (b) =>
              `<span class="px-3 py-1 rounded-full text-xs bg-emerald-400/10 border border-emerald-400/25 text-emerald-300">${b}</span>`
          )
          .join("")}
      </div>

      <ul class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-zinc-300">
        ${(pub.highlights || [])
          .map(
            (h) => `
          <li class="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <iconify-icon icon="solar:check-circle-linear" class="w-4 h-4 text-emerald-400 mt-0.5 shrink-0"></iconify-icon>
            <span>${h}</span>
          </li>
        `
          )
          .join("")}
      </ul>

      <div class="flex flex-wrap gap-3 pt-2">
        ${(pub.links || [])
          .map(
            (link) => `
          <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs md:text-sm text-zinc-200 hover:bg-white/10 hover:border-white/25 transition-all inline-flex items-center gap-2">
            <ion-icon name="${link.icon || "open-outline"}"></ion-icon>
            <span>${link.label}</span>
          </a>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderTimeline(listEl, items, accentColor) {
  if (!listEl) return;
  const dotClass = accentColor === "emerald" ? "bg-emerald-400 shadow-[0_0_10px_#34d399]" : "bg-blue-400 shadow-[0_0_10px_#60a5fa]";

  listEl.innerHTML = items
    .map((item) => {
      let nestedProjectsHTML = "";
      if (item.projects && Array.isArray(item.projects)) {
        nestedProjectsHTML = `
          <ul class="mt-3 space-y-2.5 pl-3 border-l border-white/10">
            ${item.projects
              .map(
                (p) => `
              <li>
                <p class="text-sm font-medium text-zinc-200">${p.name}</p>
                <p class="text-xs text-zinc-400 leading-relaxed">${p.description}</p>
              </li>
            `
              )
              .join("")}
          </ul>
        `;
      }

      return `
        <li class="pl-6 relative">
          <span class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${dotClass}"></span>
          <span class="text-xs text-zinc-500 font-medium">${item.duration}</span>
          <h4 class="text-base font-medium font-geist text-white mt-0.5">${item.title}</h4>
          ${item.subheading ? `<p class="text-xs text-emerald-400 mt-0.5">${item.subheading}</p>` : ""}
          ${item.description ? `<p class="text-sm text-zinc-400 leading-relaxed mt-1.5">${item.description}</p>` : ""}
          ${nestedProjectsHTML}
        </li>
      `;
    })
    .join("");
}

const PROJECTS_INITIAL_LIMIT = 3;
const CERTS_INITIAL_LIMIT = 4;

async function loadProjects() {
  try {
    const res = await fetch("./projects.json?t=" + Date.now());
    if (!res.ok) throw new Error("Failed to load projects.json");
    const projects = await res.json();
    window.globalProjects = projects;

    let projectsExpanded = false;
    const toggleWrap = document.getElementById("projects-toggle-wrap");
    const toggleBtn = document.getElementById("toggle-projects-btn");
    const toggleBtnTop = document.getElementById("toggle-projects-btn-top");
    const toggleLabel = document.getElementById("toggle-projects-label");
    const toggleIcon = document.getElementById("toggle-projects-icon");

    const render = () => {
      const grid = document.getElementById("projects-grid");
      if (!grid) return;

      const visibleProjects = projectsExpanded ? projects : projects.slice(0, PROJECTS_INITIAL_LIMIT);

      grid.innerHTML = visibleProjects
        .map(
          (proj, idx) => `
        <a href="${proj.link}" target="_blank" rel="noopener noreferrer" class="group glass-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1.5 hover:border-white/25 transition-all duration-300 [animation:animationIn_0.8s_ease-out_${0.08 * ((idx % 3) + 1)}s_both] animate-on-scroll">
          <div class="relative h-48 overflow-hidden bg-zinc-900">
            <img src="${proj.image}" alt="${proj.title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0e0e11] via-transparent to-transparent"></div>
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-medium bg-black/60 backdrop-blur-md border border-white/10 text-zinc-200">
              ${proj.category}
            </span>
          </div>

          <div class="p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div class="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
                <time datetime="${proj.datetime || ""}">${proj.date}</time>
                <iconify-icon icon="solar:arrow-right-up-linear" class="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"></iconify-icon>
              </div>
              <h3 class="text-lg font-medium font-geist text-white group-hover:text-emerald-300 transition-colors mb-2">${proj.title}</h3>
              <p class="text-sm text-zinc-400 leading-relaxed line-clamp-3">${proj.description}</p>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
              ${(proj.tags || [])
                .slice(0, 4)
                .map((tag) => `<span class="px-2.5 py-0.5 rounded-full text-[11px] bg-white/[0.04] border border-white/10 text-zinc-300">${tag}</span>`)
                .join("")}
            </div>
          </div>
        </a>
      `
        )
        .join("");

      window.initInViewAnimations("#projects-grid .animate-on-scroll");

      if (toggleWrap && toggleLabel && toggleIcon) {
        if (projects.length > PROJECTS_INITIAL_LIMIT) {
          toggleWrap.classList.remove("hidden");
          const remaining = projects.length - PROJECTS_INITIAL_LIMIT;
          toggleLabel.textContent = projectsExpanded ? "Show Less Projects" : `View More Projects (${remaining} more)`;
          toggleIcon.setAttribute("icon", projectsExpanded ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear");
          if (toggleBtnTop) toggleBtnTop.classList.toggle("hidden", !projectsExpanded);
        } else {
          toggleWrap.classList.add("hidden");
          if (toggleBtnTop) toggleBtnTop.classList.add("hidden");
        }
      }
    };

    render();

    const handleProjectsToggle = () => {
      projectsExpanded = !projectsExpanded;
      render();
      if (!projectsExpanded) {
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (toggleBtn) toggleBtn.addEventListener("click", handleProjectsToggle);
    if (toggleBtnTop) toggleBtnTop.addEventListener("click", handleProjectsToggle);
  } catch (err) {
    console.error("Error loading projects.json:", err);
  }
}

async function loadCertificates() {
  try {
    const res = await fetch("./certificates.json?t=" + Date.now());
    if (!res.ok) throw new Error("Failed to load certificates.json");
    const certs = await res.json();
    window.globalCertificates = certs;

    let currentFilteredCerts = certs;
    let certsExpanded = false;

    const toggleWrap = document.getElementById("certs-toggle-wrap");
    const toggleBtn = document.getElementById("toggle-certs-btn");
    const toggleBtnTop = document.getElementById("toggle-certs-btn-top");
    const toggleLabel = document.getElementById("toggle-certs-label");
    const toggleIcon = document.getElementById("toggle-certs-icon");

    const renderView = () => {
      renderCertificates(currentFilteredCerts, certsExpanded);

      if (toggleWrap && toggleLabel && toggleIcon) {
        if (currentFilteredCerts.length > CERTS_INITIAL_LIMIT) {
          toggleWrap.classList.remove("hidden");
          const remaining = currentFilteredCerts.length - CERTS_INITIAL_LIMIT;
          toggleLabel.textContent = certsExpanded
            ? "Show Less Certificates"
            : `View More Certificates (${remaining} more)`;
          toggleIcon.setAttribute("icon", certsExpanded ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear");
          if (toggleBtnTop) toggleBtnTop.classList.toggle("hidden", !certsExpanded);
        } else {
          toggleWrap.classList.add("hidden");
          if (toggleBtnTop) toggleBtnTop.classList.add("hidden");
        }
      }
    };

    renderView();

    const handleCertsToggle = () => {
      certsExpanded = !certsExpanded;
      renderView();
      if (!certsExpanded) {
        document.getElementById("certificates")?.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (toggleBtn) toggleBtn.addEventListener("click", handleCertsToggle);
    if (toggleBtnTop) toggleBtnTop.addEventListener("click", handleCertsToggle);

    initCertificateFilters(certs, (filtered) => {
      currentFilteredCerts = filtered;
      certsExpanded = false;
      renderView();
    });
  } catch (err) {
    console.error("Error loading certificates.json:", err);
  }
}

function renderCertificates(certs, expanded = false) {
  const grid = document.getElementById("certificates-grid");
  const badge = document.getElementById("cert-count-badge");
  if (!grid) return;

  if (badge) badge.textContent = `(${certs.length})`;

  const visibleCerts = expanded ? certs : certs.slice(0, CERTS_INITIAL_LIMIT);

  grid.innerHTML = visibleCerts
    .map(
      (cert) => `
    <a href="${cert.link}" target="_blank" rel="noopener noreferrer" data-category="${(cert.category || "").toLowerCase()}" class="group glass-surface rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1 hover:border-white/25 transition-all duration-300">
      <div class="relative h-40 overflow-hidden bg-zinc-900">
        <img src="${cert.image}" alt="${cert.title}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#0e0e11]/90 via-transparent to-transparent"></div>
        <span class="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full text-[11px] bg-black/60 backdrop-blur-md border border-white/10 text-emerald-300">
          ${cert.displayCategory || cert.category}
        </span>
      </div>
      <div class="p-4 flex items-center justify-between gap-2">
        <h3 class="text-sm font-medium text-zinc-100 group-hover:text-white line-clamp-2">${cert.title}</h3>
        <iconify-icon icon="solar:eye-linear" class="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0"></iconify-icon>
      </div>
    </a>
  `
    )
    .join("");
}

function initCertificateFilters(allCerts, onFilterChange) {
  const filterBtns = document.querySelectorAll("#cert-filters .cert-filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");
      const filtered =
        filter === "all"
          ? allCerts
          : allCerts.filter((c) => (c.category || "").toLowerCase() === filter);

      if (onFilterChange) {
        onFilterChange(filtered);
      } else {
        renderCertificates(filtered, false);
      }
    });
  });
}

// ==========================================
// 3. OPTIONAL MAP & CONTACT FORM
// ==========================================

function initOptionalMap() {
  const btn = document.getElementById("toggle-map-btn");
  const label = document.getElementById("toggle-map-label");
  const container = document.getElementById("optional-map-container");
  if (!btn || !container) return;

  btn.addEventListener("click", () => {
    const isOpen = container.classList.toggle("open");
    if (label) label.textContent = isOpen ? "Hide Map" : "Show Map";
  });
}

function initContactForm() {
  const form = document.querySelector("[data-form]");
  const inputs = document.querySelectorAll("[data-form-input]");
  const submitBtn = document.querySelector("[data-form-btn]");
  if (!form || !submitBtn) return;

  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      if (form.checkValidity()) {
        submitBtn.removeAttribute("disabled");
      } else {
        submitBtn.setAttribute("disabled", "");
      }
    });
  });

  form.addEventListener("submit", () => {
    submitBtn.setAttribute("disabled", "");
    const span = submitBtn.querySelector("span");
    if (span) span.textContent = "Sending...";
  });
}

// ==========================================
// 4. ROLE FIT ANALYZER MODAL
// ==========================================

function initRecruiterFitAnalyzer() {
  const openBtn1 = document.getElementById("open-recruiter-modal-btn");
  const openBtn2 = document.getElementById("open-recruiter-modal-btn-2");
  const modal = document.getElementById("recruiter-modal");
  const closeBtn = document.getElementById("recruiter-close-btn");
  const overlay = document.getElementById("recruiter-overlay");
  const analyzeBtn = document.getElementById("recruiter-analyze-btn");
  const textarea = document.getElementById("recruiter-input");

  const stateInput = document.getElementById("recruiter-state-input");
  const stateAnim = document.getElementById("recruiter-state-anim");
  const stateResults = document.getElementById("recruiter-state-results");
  const animText = document.getElementById("recruiter-anim-text");
  const presetChips = document.querySelectorAll(".preset-chip");

  if (!modal) return;

  function hasWord(text, word) {
    if (!text || !word) return false;
    const escaped = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    const reg = new RegExp(`(^|[^a-zA-Z0-9_#+])${escaped}(?=[^a-zA-Z0-9_#+]|$)`, "i");
    return reg.test(text);
  }

  const presets = {
    aiml: "Looking for an AI / Machine Learning Engineer with strong Python proficiency, experience in Deep Learning (CNNs, PyTorch or TensorFlow), Computer Vision, model benchmarking, and Explainable AI (Grad-CAM). Must understand data preprocessing and neural network architecture design.",
    fullstack: "Seeking a Full-Stack Software Developer proficient in React, modern JavaScript/TypeScript, Python backend (FastAPI/Node.js), REST APIs, database architecture (MongoDB, MySQL), and engineering responsive web interfaces.",
    frontend: "Hiring a Frontend Engineer proficient in React 18/19, TypeScript, modern CSS3 styling, responsive UI/UX design, micro-interactions, component state management, and modern build tooling (Vite).",
    backend: "Hiring a Backend & API Developer to engineer robust RESTful APIs with Python (FastAPI) and Node.js, data schemas (MySQL/MongoDB), microservices, backend data pipelines, and database optimization.",
    datascience: "Seeking a Data Scientist or Analytics Engineer experienced in exploratory data analysis, statistical modeling with Pandas and NumPy, predictive modeling (LightGBM/XGBoost), SHAP explainability, and sensor/environmental data analytics.",
    research: "Seeking a Computer Science Research Engineer with strong foundations in neural network architectures, medical image classification, empirical evaluation (Macro-AUC, accuracy, sensitivity), and peer-reviewed IEEE publications."
  };

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const type = chip.getAttribute("data-preset");
      if (presets[type] && textarea) {
        textarea.value = presets[type];
        textarea.focus();
      }
    });
  });

  function toggleRecruiterModal() {
    modal.classList.toggle("active");
    if (!modal.classList.contains("active")) {
      setTimeout(() => {
        if (stateInput) stateInput.classList.add("active");
        if (stateAnim) stateAnim.classList.remove("active");
        if (stateResults) stateResults.classList.remove("active");
        if (textarea) textarea.value = "";
      }, 300);
    } else {
      setTimeout(() => {
        if (textarea) textarea.focus();
      }, 100);
    }
  }

  if (openBtn1) openBtn1.addEventListener("click", toggleRecruiterModal);
  if (openBtn2) openBtn2.addEventListener("click", toggleRecruiterModal);
  if (closeBtn) closeBtn.addEventListener("click", toggleRecruiterModal);
  if (overlay) overlay.addEventListener("click", toggleRecruiterModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      toggleRecruiterModal();
    }
  });

  const keywordDict = {
    "python": "Python",
    "deep learning": "Deep Learning",
    "dl": "Deep Learning",
    "machine learning": "Machine Learning",
    "ml": "Machine Learning",
    "ai": "Artificial Intelligence",
    "artificial intelligence": "Artificial Intelligence",
    "cnn": "CNNs (Convolutional Neural Networks)",
    "cnns": "CNNs (Convolutional Neural Networks)",
    "efficientnet": "EfficientNetV2",
    "efficientnetv2": "EfficientNetV2",
    "resnet": "ResNet",
    "densenet": "DenseNet",
    "grad-cam": "Grad-CAM (Explainable AI)",
    "gradcam": "Grad-CAM (Explainable AI)",
    "xai": "Explainable AI (XAI)",
    "explainable ai": "Explainable AI",
    "computer vision": "Computer Vision",
    "cv": "Computer Vision",
    "image classification": "Image Classification",
    "medical imaging": "Medical Imaging AI",
    "tensorflow": "TensorFlow",
    "pytorch": "PyTorch",
    "keras": "Keras",
    "nlp": "Natural Language Processing (NLP)",
    "natural language processing": "Natural Language Processing",
    "transformers": "Transformers (DistilBERT)",
    "distilbert": "DistilBERT",
    "bert": "BERT / Transformers",
    "hugging face": "Hugging Face",
    "huggingface": "Hugging Face",
    "rag": "RAG (Retrieval-Augmented Generation)",
    "faiss": "FAISS Vector Search",
    "gemini": "Google Gemini API",
    "llm": "LLMs / Generative AI",
    "generative ai": "Generative AI",
    "genai": "Generative AI",
    "fastapi": "FastAPI",
    "flask": "Flask",
    "django": "Django",
    "react": "React.js",
    "reactjs": "React.js",
    "react.js": "React.js",
    "javascript": "JavaScript",
    "js": "JavaScript",
    "typescript": "TypeScript",
    "ts": "TypeScript",
    "node": "Node.js",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "express": "Express.js",
    "expressjs": "Express.js",
    "html": "HTML5",
    "css": "CSS3",
    "tailwind": "Tailwind CSS",
    "tailwindcss": "Tailwind CSS",
    "mongodb": "MongoDB",
    "mongo": "MongoDB",
    "mysql": "MySQL",
    "sql": "SQL Databases",
    "rest": "REST APIs",
    "api": "REST APIs",
    "apis": "REST APIs",
    "backend": "Backend Engineering",
    "frontend": "Frontend Development",
    "fullstack": "Full-Stack Development",
    "full-stack": "Full-Stack Development",
    "git": "Git / GitHub",
    "github": "Git / GitHub",
    "docker": "Docker",
    "linux": "Linux",
    "data science": "Data Science",
    "data analysis": "Data Analysis",
    "pandas": "Pandas",
    "numpy": "NumPy",
    "scikit-learn": "Scikit-Learn",
    "sklearn": "Scikit-Learn",
    "research": "Academic Research",
    "publication": "IEEE Publications",
    "publications": "IEEE Publications",
    "ieee": "IEEE Published Research",
    "paper": "Research & Publications",
    "c": "C Programming",
    "c++": "C++",
    "cpp": "C++",
    "java": "Java",
    "blockchain": "Blockchain",
    "network": "Networking",
    "cloud": "Cloud Computing"
  };

  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", () => {
      if (!textarea) return;
      const input = textarea.value.trim().toLowerCase();
      if (input === "") {
        textarea.focus();
        return;
      }

      if (stateInput) stateInput.classList.remove("active");
      if (stateAnim) stateAnim.classList.add("active");

      const texts = [
        "Parsing job description & requirements...",
        "Benchmarking skills & tech stack...",
        "Cross-referencing projects & credentials...",
        "Synthesizing personalized fit report..."
      ];
      let i = 0;
      let textInterval;
      if (animText) {
        animText.textContent = texts[0];
        textInterval = setInterval(() => {
          i++;
          if (i < texts.length) animText.textContent = texts[i];
        }, 550);
      }

      setTimeout(() => {
        if (textInterval) clearInterval(textInterval);
        processCandidateFit(input);
        if (stateAnim) stateAnim.classList.remove("active");
        if (stateResults) stateResults.classList.add("active");
      }, 2000);
    });
  }

  function processCandidateFit(input) {
    const rawInput = input.trim();
    const lowerInput = rawInput.toLowerCase();

    const matchedKeywords = new Set();
    for (let key in keywordDict) {
      if (hasWord(lowerInput, key)) {
        matchedKeywords.add(keywordDict[key]);
      }
    }
    const matchesArray = Array.from(matchedKeywords);

    const trackKeywords = {
      aiml: [
        "ai", "artificial intelligence", "machine learning", "ml", "deep learning", "dl",
        "cnn", "cnns", "convolutional neural network", "convolutional neural networks",
        "computer vision", "cv", "image classification", "object detection",
        "tensorflow", "pytorch", "keras", "transfer learning", "grad-cam", "gradcam",
        "explainable ai", "xai", "transformers", "distilbert", "hugging face", "huggingface",
        "llm", "llms", "large language model", "generative ai", "genai", "gemini",
        "rag", "faiss", "vector database"
      ],
      research: [
        "research", "researcher", "paper", "papers", "publication", "publications",
        "ieee", "iconica", "conference", "journal", "peer-reviewed", "doi",
        "benchmark", "empirical", "novel", "academic", "phd", "macro-auc", "specificity"
      ],
      fullstack: [
        "fullstack", "full-stack", "full stack", "web developer", "web development",
        "mern", "mean", "frontend and backend", "end-to-end web"
      ],
      frontend: [
        "frontend", "front-end", "front end", "ui", "ux", "ui/ux", "user interface",
        "react", "reactjs", "react.js", "nextjs", "next.js", "vue", "angular",
        "html", "html5", "css", "css3", "tailwind", "tailwindcss", "responsive",
        "web design", "vite", "typescript", "javascript", "figma"
      ],
      backend: [
        "backend", "back-end", "back end", "api", "apis", "rest", "restful", "rest api",
        "fastapi", "flask", "django", "node", "nodejs", "node.js", "express", "expressjs",
        "sql", "mysql", "postgresql", "postgres", "mongodb", "mongo", "nosql",
        "database", "databases", "microservices", "orm", "crud"
      ],
      datascience: [
        "data science", "data scientist", "data analysis", "data analyst", "analytics",
        "pandas", "numpy", "scikit-learn", "sklearn", "lightgbm", "xgboost",
        "shap", "gis", "data visualization", "matplotlib", "seaborn", "statistics",
        "predictive modeling", "forecasting"
      ],
      mobile: [
        "mobile", "android", "ios", "kotlin", "flutter", "react native", "swift",
        "mobile app", "mobile developer", "sqlite", "room database", "android studio"
      ],
      cloud_devops: [
        "cloud", "aws", "azure", "gcp", "docker", "kubernetes", "k8s", "devops",
        "ci/cd", "ci cd", "linux", "bash", "server", "virtualization", "infrastructure",
        "networking", "sysadmin"
      ],
      general_swe: [
        "software engineer", "software developer", "sde", "swe", "algorithms", "dsa",
        "data structures", "oop", "object oriented", "c++", "cpp", "c", "java"
      ]
    };

    const trackScores = {
      aiml: 0, research: 0, fullstack: 0, frontend: 0, backend: 0,
      datascience: 0, mobile: 0, cloud_devops: 0, general_swe: 0
    };

    for (let track in trackKeywords) {
      trackKeywords[track].forEach((word) => {
        if (hasWord(lowerInput, word)) trackScores[track] += 2;
      });
    }

    if (trackScores.frontend >= 4 && trackScores.backend >= 4) {
      trackScores.fullstack += 6;
    }

    let primaryTrack = "general_swe";
    let highestScore = 0;
    for (let track in trackScores) {
      if (trackScores[track] > highestScore) {
        highestScore = trackScores[track];
        primaryTrack = track;
      }
    }

    const titlePatterns = [
      { pattern: /ai\s*\/\s*ml\s*(engineer|developer|specialist|intern)/i, title: "AI / ML Engineer" },
      { pattern: /machine\s*learning\s*(engineer|developer|specialist|intern)/i, title: "Machine Learning Engineer" },
      { pattern: /deep\s*learning\s*(engineer|specialist|researcher)/i, title: "Deep Learning Engineer" },
      { pattern: /computer\s*vision\s*(engineer|specialist|researcher)/i, title: "Computer Vision Engineer" },
      { pattern: /ai\s*(researcher|research\s*engineer|scientist)/i, title: "AI Research Engineer" },
      { pattern: /research\s*(engineer|associate|scientist)/i, title: "Computer Science Research Engineer" },
      { pattern: /data\s*scientist/i, title: "Data Scientist" },
      { pattern: /data\s*analyst/i, title: "Data Analyst & Analytics Engineer" },
      { pattern: /data\s*engineer/i, title: "Data Engineer" },
      { pattern: /full[\s-]stack\s*(engineer|developer|software\s*engineer)/i, title: "Full-Stack Software Developer" },
      { pattern: /react\s*(developer|engineer|frontend\s*developer)/i, title: "React & Frontend Developer" },
      { pattern: /front[\s-]end\s*(developer|engineer|software\s*engineer)/i, title: "Frontend & UI Developer" },
      { pattern: /back[\s-]end\s*(developer|engineer|software\s*engineer)/i, title: "Backend & API Engineer" },
      { pattern: /python\s*(developer|engineer|backend\s*developer)/i, title: "Python Backend Developer" },
      { pattern: /cloud\s*(engineer|specialist|architect)/i, title: "Cloud & Systems Engineer" },
      { pattern: /devops\s*(engineer|specialist)/i, title: "DevOps & Cloud Engineer" },
      { pattern: /mobile\s*(developer|engineer|app\s*developer)/i, title: "Mobile Application Developer" },
      { pattern: /software\s*development\s*engineer|sde/i, title: "Software Development Engineer (SDE)" },
      { pattern: /software\s*engineer/i, title: "Software Engineer" },
      { pattern: /software\s*developer/i, title: "Software Developer" }
    ];

    let detectedRoleTitle = "";
    for (let item of titlePatterns) {
      if (item.pattern.test(rawInput)) {
        detectedRoleTitle = item.title;
        break;
      }
    }

    if (!detectedRoleTitle) {
      const defaultTitles = {
        aiml: "AI & Machine Learning Engineer",
        research: "AI & Computer Science Research Engineer",
        fullstack: "Full-Stack Software Developer",
        frontend: "Frontend & UI Developer",
        backend: "Backend & API Engineer",
        datascience: "Data Scientist & Analytics Engineer",
        mobile: "Mobile Application Developer",
        cloud_devops: "Cloud & Systems Engineer",
        general_swe: "Software Development Engineer (SDE)"
      };
      detectedRoleTitle = defaultTitles[primaryTrack] || "Software Engineering Candidate";
    }

    let matchScorePercentage = 86;
    const matchCount = matchesArray.length;
    if (matchCount > 0) {
      if (primaryTrack === "aiml") matchScorePercentage = matchCount >= 5 ? 98 : matchCount >= 3 ? 94 : 90;
      else if (primaryTrack === "research") matchScorePercentage = matchCount >= 4 ? 98 : matchCount >= 2 ? 93 : 89;
      else if (primaryTrack === "fullstack") matchScorePercentage = matchCount >= 4 ? 96 : matchCount >= 2 ? 92 : 88;
      else if (primaryTrack === "backend") matchScorePercentage = matchCount >= 4 ? 95 : matchCount >= 2 ? 91 : 86;
      else if (primaryTrack === "frontend") matchScorePercentage = matchCount >= 3 ? 94 : 88;
      else if (primaryTrack === "datascience") matchScorePercentage = matchCount >= 3 ? 93 : 87;
      else matchScorePercentage = matchCount >= 4 ? 90 : 86;
    }

    const pitches = {
      aiml: {
        headline: "High-impact technical alignment for AI, Machine Learning, and Deep Learning engineering.",
        body: "For AI and Machine Learning engineering, Tisha offers verified competency in deep learning architectures, convolutional neural networks, and model explainability. As first author of peer-reviewed IEEE ICONICA 2026 research, she benchmarked EfficientNetV2, DenseNet121, and ResNet50V2, achieving 98.92% accuracy, 0.9999 Macro-AUC, and Grad-CAM visual explainability.",
        bullets: [
          "First-author peer-reviewed IEEE research in CNN benchmarking & Grad-CAM XAI.",
          "Production ML pipeline engineering with TensorFlow/Keras and Scikit-Learn.",
          "Practical integration of Hugging Face NLP transformers (DistilBERT) and Google Gemini APIs."
        ]
      },
      research: {
        headline: "Peer-reviewed scientific rigor, empirical benchmarking, and academic presentation track record.",
        body: "Tisha stands out as a published first author with IEEE ICONICA 2026. She formulated unified classification heads combining dual global pooling (GAP + GMP), categorical label smoothing, and 8-fold test-time augmentation.",
        bullets: [
          "First-author peer-reviewed paper indexed in IEEE Xplore (DOI: 10.1109/ICONICA70605.2026.11736701).",
          "Formal conference presentation and defense of deep learning methodology.",
          "Deep understanding of convolutional backbones and spatial heatmaps (Grad-CAM)."
        ]
      },
      fullstack: {
        headline: "Seamless end-to-end full-stack architecture bridging modern UI with robust backends.",
        body: "Tisha demonstrates comprehensive full-stack execution, bridging React 18/19 and TypeScript frontends with FastAPI and Node.js/Express backends powered by MongoDB Atlas and MySQL.",
        bullets: [
          "Frontend mastery in React 18/19, TypeScript, Vite, and responsive Tailwind CSS.",
          "Backend API design using FastAPI and Node.js/Express with schema modeling.",
          "Database persistence across MongoDB Atlas and relational MySQL."
        ]
      },
      frontend: {
        headline: "User-centric modern frontend engineering with refined visual craftsmanship.",
        body: "Tisha builds responsive, performant interfaces with React 18/19, TypeScript, Tailwind CSS, and modern glassmorphic design systems.",
        bullets: [
          "Component architecture in React, TypeScript, and Vite.",
          "Modern CSS3 styling, glassmorphism, and smooth micro-interactions.",
          "Responsive cross-device layouts with clean state management."
        ]
      },
      backend: {
        headline: "Robust API engineering, schema design, and high-performance server logic.",
        body: "Tisha focuses on designing modular server architectures, clean RESTful endpoints with FastAPI and Node.js, and structured data persistence with MongoDB Atlas and MySQL.",
        bullets: [
          "RESTful API architecture using Python (FastAPI) and Node.js/Express.",
          "Relational & NoSQL database management and querying (MySQL, MongoDB).",
          "Clean modular routing and cloud database connectivity."
        ]
      },
      datascience: {
        headline: "Rigorous data analytics, feature modeling, and quantitative validation pipelines.",
        body: "Tisha pairs data analysis with predictive modeling using LightGBM/XGBoost on 70,000+ environmental sensor records, SHAP Explainable AI, and statistical benchmarking.",
        bullets: [
          "Predictive modeling with LightGBM, XGBoost, and SHAP explainability.",
          "Statistical data analysis across high-dimensional MRI and tabular datasets.",
          "Rigorous metric benchmarking (ROC-AUC, sensitivity, specificity)."
        ]
      }
    };

    const selectedPitch = pitches[primaryTrack] || {
      headline: "Strong software engineering foundations, object-oriented design, and rapid adaptability.",
      body: "Currently pursuing an MCA at CHRIST (Deemed to be University), Tisha possesses strong foundations in Object-Oriented Programming, Data Structures & Algorithms, and multi-language delivery across Python, Java, C, and TypeScript.",
      bullets: [
        "Solid grounding in Data Structures, Algorithms, and Software Engineering.",
        "Multi-language versatility across Python, Java, C, and JavaScript/TypeScript.",
        "Proven ability to rapidly learn, architect, and deliver robust software systems."
      ]
    };

    // Prioritized Projects
    const scoredProjects = (window.globalProjects || []).map((proj) => {
      let pScore = 0;
      const text = (proj.title + " " + proj.category + " " + proj.description + " " + (proj.tags || []).join(" ")).toLowerCase();
      for (let key in keywordDict) {
        if (hasWord(lowerInput, key) && text.includes(key.toLowerCase())) pScore += 5;
      }
      if (primaryTrack === "aiml" || primaryTrack === "research") {
        if (proj.title.includes("Brain Tumor")) pScore += 25;
        if (proj.title.includes("Fake News")) pScore += 15;
      } else if (primaryTrack === "fullstack" || primaryTrack === "frontend") {
        if (proj.title.includes("Career Mentor")) pScore += 25;
        if (proj.title.includes("Study Portal")) pScore += 20;
      } else if (primaryTrack === "datascience") {
        if (proj.title.includes("LandfillPlume")) pScore += 25;
      }
      return { ...proj, relevanceScore: pScore };
    });
    scoredProjects.sort((a, b) => b.relevanceScore - a.relevanceScore);
    const topProjects = scoredProjects.slice(0, 3);

    // Research Spotlight
    const isResearchRelevant = primaryTrack === "aiml" || primaryTrack === "research" || hasWord(lowerInput, "ieee") || hasWord(lowerInput, "research");
    const matchedPublication = isResearchRelevant && window.globalResume?.publications?.length ? window.globalResume.publications[0] : null;

    // Matched Certs
    const matchedCerts = (window.globalCertificates || []).slice(0, 3);

    const skillsHTML = matchesArray.length
      ? `<div class="fit-section"><h4 class="fit-section-title"><ion-icon name="checkmark-done-circle-outline"></ion-icon><span>Directly Matched Competencies (${matchesArray.length})</span></h4><div class="matched-skills-list">${matchesArray.map((kw) => `<span class="matched-skill-chip">${kw}</span>`).join("")}</div></div>`
      : `<div class="fit-section"><h4 class="fit-section-title"><ion-icon name="flash-outline"></ion-icon><span>Core Engineering Strengths</span></h4><div class="matched-skills-list"><span class="matched-skill-chip transferable">Object-Oriented Design</span><span class="matched-skill-chip transferable">Data Structures &amp; Algorithms</span><span class="matched-skill-chip transferable">RESTful APIs</span><span class="matched-skill-chip transferable">Rapid Tech Adoption</span></div></div>`;

    const researchHTML = matchedPublication
      ? `<div class="fit-section"><h4 class="fit-section-title"><ion-icon name="ribbon-outline"></ion-icon><span>Published IEEE Research Distinction</span></h4><div class="match-research-card"><div class="research-header"><span class="research-badge">IEEE ICONICA 2026</span><span class="research-badge">First Author</span><span class="research-badge">98.92% Accuracy</span></div><h5 class="research-title">"${matchedPublication.paperTitle}"</h5><p class="research-details">${matchedPublication.conference}</p><p class="research-doi">DOI: <a href="${matchedPublication.doiUrl}" target="_blank" rel="noopener noreferrer">${matchedPublication.doi}</a></p></div></div>`
      : "";

    const projectsHTML = topProjects.length
      ? `<div class="fit-section"><h4 class="fit-section-title"><ion-icon name="code-slash-outline"></ion-icon><span>Prioritized Projects for ${detectedRoleTitle}</span></h4><div class="matched-projects-grid">${topProjects.map((proj) => `<a href="${proj.link}" target="_blank" rel="noopener noreferrer" class="match-item-card"><img src="${proj.image}" alt="${proj.title}" class="match-item-thumb" /><div class="match-item-info"><h5 class="match-item-title">${proj.title}</h5><span class="match-item-cat">${proj.category}</span><p class="match-item-desc">${proj.description.substring(0, 110)}...</p></div><ion-icon name="arrow-forward-outline" class="match-item-arrow"></ion-icon></a>`).join("")}</div></div>`
      : "";

    const certsHTML = matchedCerts.length
      ? `<div class="fit-section"><h4 class="fit-section-title"><ion-icon name="medal-outline"></ion-icon><span>Key Credentials &amp; Certifications</span></h4><div class="matched-certs-grid">${matchedCerts.map((cert) => `<a href="${cert.link}" target="_blank" rel="noopener noreferrer" class="match-cert-card"><img src="${cert.image}" alt="${cert.title}" class="match-cert-thumb" /><div class="match-cert-info"><span class="match-cert-title">${cert.title}</span><span class="match-cert-issuer">${cert.displayCategory || cert.category}</span></div></a>`).join("")}</div></div>`
      : "";

    if (stateResults) {
      stateResults.innerHTML = `
        <div class="fit-results-header">
          <div class="fit-score-badge">
            <ion-icon name="shield-checkmark"></ion-icon>
            <span>${matchScorePercentage}% Role Alignment &bull; ${detectedRoleTitle}</span>
          </div>
          <h3 class="modal-title">Role Fit Assessment</h3>
        </div>

        <div class="fit-pitch">
          <span class="fit-role-tag">${detectedRoleTitle}</span>
          <h4 class="fit-pitch-headline">${selectedPitch.headline}</h4>
          <p>${selectedPitch.body}</p>
          <ul class="fit-pitch-bullets">
            ${selectedPitch.bullets.map((bp) => `<li><ion-icon name="checkmark-circle"></ion-icon><span>${bp}</span></li>`).join("")}
          </ul>
        </div>

        ${skillsHTML}
        ${researchHTML}
        ${projectsHTML}
        ${certsHTML}

        <div class="fit-cta-group">
          <button type="button" class="fit-cta-btn primary" id="btn-fit-projects">
            <ion-icon name="folder-outline"></ion-icon>
            <span>Explore Projects</span>
          </button>
          <button type="button" class="fit-cta-btn primary" id="btn-fit-resume">
            <ion-icon name="document-text-outline"></ion-icon>
            <span>View Experience</span>
          </button>
          <button type="button" class="fit-cta-btn secondary" id="btn-fit-contact">
            <ion-icon name="mail-outline"></ion-icon>
            <span>Contact Tisha</span>
          </button>
          <button type="button" class="fit-cta-btn secondary" id="btn-fit-reset">
            <ion-icon name="refresh-outline"></ion-icon>
            <span>Analyze Another</span>
          </button>
        </div>
      `;

      const scrollToSection = (id) => {
        if (closeBtn) closeBtn.click();
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      };

      document.getElementById("btn-fit-projects")?.addEventListener("click", () => scrollToSection("projects"));
      document.getElementById("btn-fit-resume")?.addEventListener("click", () => scrollToSection("experience"));
      document.getElementById("btn-fit-contact")?.addEventListener("click", () => scrollToSection("contact"));
      document.getElementById("btn-fit-reset")?.addEventListener("click", () => {
        if (stateResults) stateResults.classList.remove("active");
        if (stateInput) stateInput.classList.add("active");
        if (textarea) {
          textarea.value = "";
          textarea.focus();
        }
      });
    }
  }
}

function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-nav-menu");
  const icon = document.getElementById("mobile-menu-icon");
  if (!btn || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("hidden", !open);
    menu.classList.toggle("flex", open);
    btn.setAttribute("aria-expanded", String(open));
    if (icon) {
      icon.setAttribute("icon", open ? "solar:close-circle-linear" : "solar:hamburger-menu-linear");
    }
  };

  btn.addEventListener("click", () => {
    const isHidden = menu.classList.contains("hidden");
    setOpen(isHidden);
  });

  menu.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

// ==========================================
// 5. BOOTSTRAP APP
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  window.initInViewAnimations();
  initMobileMenu();
  loadResume();
  loadProjects();
  loadCertificates();
  initOptionalMap();
  initContactForm();
  initRecruiterFitAnalyzer();
});
