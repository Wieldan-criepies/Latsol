(function () {
  "use strict";

  const FORM_PASSWORD = "daniel runggut";
  const POINTS_PER_QUESTION = 2;

  // State
  const userAnswers = new Array(QUIZ_QUESTIONS.length).fill(null);
  let lastResults = [];
  let currentFilter = "all";

  // DOM Elements
  const section1 = document.getElementById("section-1");
  const section2 = document.getElementById("section-2");
  const sectionResults = document.getElementById("section-results");

  const inputNama = document.getElementById("input-nama");
  const inputAngkatan = document.getElementById("input-angkatan");
  const inputPassword = document.getElementById("input-password");
  const togglePasswordBtn = document.getElementById("toggle-password");

  const cardNama = document.getElementById("card-nama");
  const cardAngkatan = document.getElementById("card-angkatan");
  const cardPassword = document.getElementById("card-password");

  const errorNama = document.getElementById("error-nama");
  const errorAngkatan = document.getElementById("error-angkatan");
  const errorPassword = document.getElementById("error-password");

  const btnNext = document.getElementById("btn-next");
  const btnClear1 = document.getElementById("btn-clear-1");
  const btnBack = document.getElementById("btn-back");
  const btnSubmit = document.getElementById("btn-submit");
  const btnClear2 = document.getElementById("btn-clear-2");
  const btnRetry = document.getElementById("btn-retry");
  const btnRetryBottom = document.getElementById("btn-retry-bottom");

  const questionsContainer = document.getElementById("questions-container");
  const progressText = document.getElementById("progress-text");
  const progressPercent = document.getElementById("progress-percent");
  const progressFill = document.getElementById("progress-fill");

  const resultsParticipant = document.getElementById("results-participant");
  const scoreTotalEl = document.getElementById("score-total");
  const statCorrectEl = document.getElementById("stat-correct");
  const statWrongEl = document.getElementById("stat-wrong");
  const filterAllBtn = document.getElementById("filter-all");
  const filterCorrectBtn = document.getElementById("filter-correct");
  const filterWrongBtn = document.getElementById("filter-wrong");
  const resultsContainer = document.getElementById("results-container");

  // Helper: Show specific section
  function showSection(sectionEl) {
    [section1, section2, sectionResults].forEach((sec) => {
      sec.classList.remove("active");
    });
    sectionEl.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Helper: Set field error
  function setFieldError(cardEl, errorEl, message) {
    if (message) {
      cardEl.classList.add("has-error");
      errorEl.textContent = message;
    } else {
      cardEl.classList.remove("has-error");
      errorEl.textContent = "";
    }
  }

  // Validate Section 1
  function validateSection1() {
    let valid = true;
    let firstErrorCard = null;

    const nama = inputNama.value.trim();
    const angkatan = inputAngkatan.value.trim();
    const password = inputPassword.value;

    if (!nama) {
      setFieldError(cardNama, errorNama, "Pertanyaan ini wajib diisi");
      valid = false;
      firstErrorCard = firstErrorCard || cardNama;
    } else {
      setFieldError(cardNama, errorNama, "");
    }

    if (!angkatan) {
      setFieldError(cardAngkatan, errorAngkatan, "Pertanyaan ini wajib diisi");
      valid = false;
      firstErrorCard = firstErrorCard || cardAngkatan;
    } else {
      setFieldError(cardAngkatan, errorAngkatan, "");
    }

    if (!password.trim()) {
      setFieldError(cardPassword, errorPassword, "Pertanyaan ini wajib diisi");
      valid = false;
      firstErrorCard = firstErrorCard || cardPassword;
    } else if (password.trim().toLowerCase() !== FORM_PASSWORD.toLowerCase()) {
      setFieldError(cardPassword, errorPassword, "Password Salah!");
      valid = false;
      firstErrorCard = firstErrorCard || cardPassword;
    } else {
      setFieldError(cardPassword, errorPassword, "");
    }

    if (!valid && firstErrorCard) {
      firstErrorCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return valid;
  }

  // Clear errors on input
  inputNama.addEventListener("input", () => setFieldError(cardNama, errorNama, ""));
  inputAngkatan.addEventListener("input", () => setFieldError(cardAngkatan, errorAngkatan, ""));
  inputPassword.addEventListener("input", () => setFieldError(cardPassword, errorPassword, ""));

  // Toggle password visibility
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = inputPassword.type === "password";
    inputPassword.type = isPassword ? "text" : "password";
    togglePasswordBtn.setAttribute(
      "aria-label",
      isPassword ? "Sembunyikan password" : "Tampilkan password"
    );
  });

  // Render all 50 questions in Section 2
  function renderQuestions() {
    const fragment = document.createDocumentFragment();

    QUIZ_QUESTIONS.forEach((q, qIdx) => {
      const card = document.createElement("div");
      card.className = "card question-card";
      card.id = `q-card-${q.num}`;

      const body = document.createElement("div");
      body.className = "card-body";

      // Header row
      const headerRow = document.createElement("div");
      headerRow.className = "question-header-row";

      const titleEl = document.createElement("div");
      titleEl.className = "question-title-text";
      const numSpan = document.createElement("span");
      numSpan.className = "question-num";
      numSpan.textContent = `${q.num}.`;
      titleEl.appendChild(numSpan);
      titleEl.appendChild(document.createTextNode(" " + q.question.trim()));

      const pointsEl = document.createElement("span");
      pointsEl.className = "points-badge";
      pointsEl.textContent = `${POINTS_PER_QUESTION} poin`;

      headerRow.appendChild(titleEl);
      headerRow.appendChild(pointsEl);
      body.appendChild(headerRow);

      // Options
      const optionsList = document.createElement("div");
      optionsList.className = "options-list";
      optionsList.setAttribute("role", "radiogroup");
      optionsList.setAttribute("aria-label", `Soal nomor ${q.num}`);

      q.options.forEach((optText, optIdx) => {
        const label = document.createElement("label");
        label.className = "option-item";

        const radioWrap = document.createElement("span");
        radioWrap.className = "option-radio";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = `question-${q.num}`;
        input.value = optText;
        input.id = `q-${q.num}-opt-${optIdx}`;
        if (userAnswers[qIdx] === optText) {
          input.checked = true;
        }

        input.addEventListener("change", () => {
          userAnswers[qIdx] = optText;
          updateProgress();
        });

        const circle = document.createElement("span");
        circle.className = "radio-circle";
        const dot = document.createElement("span");
        dot.className = "radio-dot";
        circle.appendChild(dot);

        radioWrap.appendChild(input);
        radioWrap.appendChild(circle);

        const textSpan = document.createElement("span");
        textSpan.className = "option-text";
        textSpan.textContent = optText;

        label.appendChild(radioWrap);
        label.appendChild(textSpan);
        optionsList.appendChild(label);
      });

      body.appendChild(optionsList);
      card.appendChild(body);
      fragment.appendChild(card);
    });

    questionsContainer.innerHTML = "";
    questionsContainer.appendChild(fragment);
    updateProgress();
  }

  // Update progress bar
  function updateProgress() {
    const answeredCount = userAnswers.filter((a) => a !== null).length;
    const total = QUIZ_QUESTIONS.length;
    const pct = Math.round((answeredCount / total) * 100);
    progressText.textContent = `${answeredCount} dari ${total} soal dijawab`;
    progressPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
  }

  // Clear Section 1
  function clearSection1() {
    inputNama.value = "";
    inputAngkatan.value = "";
    inputPassword.value = "";
    setFieldError(cardNama, errorNama, "");
    setFieldError(cardAngkatan, errorAngkatan, "");
    setFieldError(cardPassword, errorPassword, "");
  }

  // Clear Section 2
  function clearSection2() {
    userAnswers.fill(null);
    const radios = questionsContainer.querySelectorAll('input[type="radio"]');
    radios.forEach((r) => {
      r.checked = false;
    });
    updateProgress();
  }

  // Grade quiz and render results
  function submitQuiz() {
    let correctCount = 0;
    lastResults = QUIZ_QUESTIONS.map((q, idx) => {
      const selected = userAnswers[idx];
      const isCorrect = selected === q.answer;
      if (isCorrect) correctCount++;
      return {
        num: q.num,
        question: q.question.trim(),
        options: q.options,
        selected: selected,
        correctAnswer: q.answer,
        isCorrect: isCorrect,
        points: isCorrect ? POINTS_PER_QUESTION : 0
      };
    });

    const totalQuestions = QUIZ_QUESTIONS.length;
    const totalScore = correctCount * POINTS_PER_QUESTION;
    const maxScore = totalQuestions * POINTS_PER_QUESTION;
    const wrongCount = totalQuestions - correctCount;

    const nama = inputNama.value.trim();
    const angkatan = inputAngkatan.value.trim();
    resultsParticipant.textContent = `Peserta: ${nama} • Angkatan: ${angkatan}`;
    scoreTotalEl.textContent = `${totalScore}/${maxScore}`;
    statCorrectEl.textContent = `Benar: ${correctCount}`;
    statWrongEl.textContent = `Salah / Kosong: ${wrongCount}`;

    filterAllBtn.textContent = `Semua (${totalQuestions})`;
    filterCorrectBtn.textContent = `Benar (${correctCount})`;
    filterWrongBtn.textContent = `Salah (${wrongCount})`;

    currentFilter = "all";
    updateFilterButtons();
    renderResultCards();
    showSection(sectionResults);
  }

  function updateFilterButtons() {
    [filterAllBtn, filterCorrectBtn, filterWrongBtn].forEach((btn) => {
      const isActive = btn.dataset.filter === currentFilter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  }

  function renderResultCards() {
    const filtered = lastResults.filter((item) => {
      if (currentFilter === "correct") return item.isCorrect;
      if (currentFilter === "wrong") return !item.isCorrect;
      return true;
    });

    resultsContainer.innerHTML = "";

    if (filtered.length === 0) {
      const emptyCard = document.createElement("div");
      emptyCard.className = "card empty-filter-card";
      emptyCard.textContent =
        currentFilter === "correct"
          ? "Belum ada jawaban yang benar."
          : "Selamat! Tidak ada jawaban yang salah.";
      resultsContainer.appendChild(emptyCard);
      return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach((item) => {
      const card = document.createElement("div");
      card.className = `card review-card ${item.isCorrect ? "is-correct" : "is-wrong"}`;

      const body = document.createElement("div");
      body.className = "card-body";

      // Header row
      const headerRow = document.createElement("div");
      headerRow.className = "question-header-row";

      const titleEl = document.createElement("div");
      titleEl.className = "question-title-text";

      const statusIcon = document.createElement("span");
      statusIcon.className = `status-icon ${item.isCorrect ? "correct" : "wrong"}`;
      statusIcon.textContent = item.isCorrect ? "✓" : "✗";
      statusIcon.setAttribute("aria-label", item.isCorrect ? "Benar" : "Salah");

      const numSpan = document.createElement("span");
      numSpan.className = "question-num";
      numSpan.textContent = `${item.num}.`;

      titleEl.appendChild(statusIcon);
      titleEl.appendChild(numSpan);
      titleEl.appendChild(document.createTextNode(" " + item.question));

      const pointsEl = document.createElement("span");
      pointsEl.className = `points-result ${item.isCorrect ? "correct" : "wrong"}`;
      pointsEl.textContent = `${item.points}/${POINTS_PER_QUESTION}`;

      headerRow.appendChild(titleEl);
      headerRow.appendChild(pointsEl);
      body.appendChild(headerRow);

      // Options display
      const optionsList = document.createElement("div");
      optionsList.className = "options-list";

      item.options.forEach((optText) => {
        const optDiv = document.createElement("div");
        optDiv.className = "review-option";

        const isSelected = item.selected === optText;
        if (isSelected && item.isCorrect) {
          optDiv.classList.add("selected-correct");
        } else if (isSelected && !item.isCorrect) {
          optDiv.classList.add("selected-wrong");
        }

        const radioMark = document.createElement("span");
        radioMark.className = "review-radio-mark";

        const textSpan = document.createElement("span");
        textSpan.className = "option-text";
        textSpan.textContent = optText;

        optDiv.appendChild(radioMark);
        optDiv.appendChild(textSpan);
        optionsList.appendChild(optDiv);
      });

      body.appendChild(optionsList);

      if (item.selected === null) {
        const blankNotice = document.createElement("p");
        blankNotice.className = "blank-notice";
        blankNotice.textContent = "Tidak dijawab (kosong)";
        body.appendChild(blankNotice);
      }

      // Show "Jawaban yang benar" box for every wrong or blank question
      if (!item.isCorrect) {
        const correctBox = document.createElement("div");
        correctBox.className = "correct-answer-box";

        const boxTitle = document.createElement("div");
        boxTitle.className = "correct-answer-title";
        boxTitle.textContent = "Jawaban yang benar";

        const boxText = document.createElement("div");
        boxText.className = "correct-answer-text";
        boxText.textContent = item.correctAnswer;

        correctBox.appendChild(boxTitle);
        correctBox.appendChild(boxText);
        body.appendChild(correctBox);
      }

      card.appendChild(body);
      fragment.appendChild(card);
    });

    resultsContainer.appendChild(fragment);
  }

  // Retry quiz
  function retryQuiz() {
    clearSection2();
    showSection(section1);
  }

  // Event Listeners
  btnNext.addEventListener("click", () => {
    if (validateSection1()) {
      showSection(section2);
    }
  });

  // Allow Enter key on Section 1 inputs to trigger Next
  [inputNama, inputAngkatan, inputPassword].forEach((input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        btnNext.click();
      }
    });
  });

  btnClear1.addEventListener("click", clearSection1);
  btnBack.addEventListener("click", () => showSection(section1));
  btnClear2.addEventListener("click", clearSection2);
  btnSubmit.addEventListener("click", submitQuiz);
  btnRetry.addEventListener("click", retryQuiz);
  btnRetryBottom.addEventListener("click", retryQuiz);

  [filterAllBtn, filterCorrectBtn, filterWrongBtn].forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      updateFilterButtons();
      renderResultCards();
    });
  });

  // Initialize
  renderQuestions();
})();
