// Наперед задані дані для перевірки (вимога Лабораторної №3)
const VALID_USER = {
  email: "nazar@footballhub.ua",
  password: "Football2026"
};

const form = document.getElementById("auth-form");
const modeSelect = document.getElementById("auth-mode");
const emailInput = document.getElementById("login-email");
const passwordInput = document.getElementById("login-password");
const leagueSelect = document.getElementById("fav-league");
const submitBtn = document.getElementById("auth-submit-btn");
const emailHint = document.getElementById("email-hint");
const feedbackBox = document.getElementById("auth-feedback");

// Забороняємо стандартне перезавантаження сторінки при відправці форми
form.addEventListener("submit", (event) => {
  event.preventDefault();
});

// Допоміжна функція виводу результату в DOM
function showFeedback(message, isSuccess) {
  feedbackBox.textContent = message;
  feedbackBox.className = isSuccess
    ? "feedback-box feedback-success"
    : "feedback-box feedback-error";
}

// ПОДІЯ 1: Перевірка формату email при втраті фокусу (blur)
emailInput.addEventListener("blur", () => {
  const value = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(value)) {
    emailInput.classList.remove("input-valid");
    emailInput.classList.add("input-invalid");
    emailHint.textContent = "Некоректний формат email (приклад: nazar@footballhub.ua).";
    emailHint.className = "field-hint hint-error";
    return;
  }

  emailInput.classList.remove("input-invalid");
  emailInput.classList.add("input-valid");
  emailHint.textContent = "Формат email коректний.";
  emailHint.className = "field-hint hint-ok";
});

// Три окремі функції-обробники для кнопки (ПОДІЯ 2: click)
function handleLogin() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const isMatch = email === VALID_USER.email && password === VALID_USER.password;
  if (isMatch) {
    showFeedback(
      `Вітаємо, ${email}! Вхід виконано. Ваш турнір: ${leagueSelect.value}.`,
      true
    );
  } else {
    showFeedback(
      "Помилка входу: невірний логін або пароль (спробуйте nazar@footballhub.ua / Football2026).",
      false
    );
  }
}

function handleLeagueInfo() {
  showFeedback(
    `Обрано турнір «${leagueSelect.value}». Статистика готова до перегляду в розділі «Турніри».`,
    true
  );
}

function handleDemoLogin() {
  showFeedback(
    "Гостьовий режим активовано без введення пароля. Деякі функції адміністратора обмежені.",
    true
  );
}

// БОНУС: Динамічна зміна обробника події click через систему подій (без if)
const modeHandlers = {
  login: handleLogin,
  leagueInfo: handleLeagueInfo,
  demo: handleDemoLogin
};

let currentClickHandler = modeHandlers[modeSelect.value];
submitBtn.addEventListener("click", currentClickHandler);

modeSelect.addEventListener("change", (event) => {
  submitBtn.removeEventListener("click", currentClickHandler);
  currentClickHandler = modeHandlers[event.target.value];
  submitBtn.addEventListener("click", currentClickHandler);
});