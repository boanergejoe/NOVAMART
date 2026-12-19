const searchForm = document.querySelector("#searchForm");
const searchInput = searchForm.querySelector("input");

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (searchInput.value.trim()) {
    searchInput.blur();
  }
});

document.querySelectorAll(".popular button").forEach((button) => {
  button.addEventListener("click", () => {
    searchInput.value = button.textContent;
    searchInput.focus();
  });
});

document.querySelectorAll(".heart").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("saved");
    button.textContent = button.classList.contains("saved") ? "♥" : "♡";
  });
});

const aiButton = document.querySelector("#aiButton");
const aiDialog = document.querySelector("#aiDialog");
const dialogClose = aiDialog.querySelector(".dialog-close");

aiButton.addEventListener("click", () => aiDialog.showModal());
dialogClose.addEventListener("click", () => aiDialog.close());

aiDialog.addEventListener("click", (event) => {
  if (event.target === aiDialog) aiDialog.close();
});

let remainingSeconds = (8 * 60 * 60) + (42 * 60) + 19;

function updateCountdown() {
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  document.querySelector("#hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(seconds).padStart(2, "0");

  remainingSeconds = remainingSeconds > 0 ? remainingSeconds - 1 : (8 * 60 * 60);
}

updateCountdown();
setInterval(updateCountdown, 1000);
