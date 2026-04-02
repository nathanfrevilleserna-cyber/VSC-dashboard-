const clockElement = document.getElementById("clock");
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoDueInput = document.getElementById("todo-due");
const todoList = document.getElementById("todo-list");
const wallpaperButtons = document.querySelectorAll(".wallpaper-controls button");

const TODO_STORAGE_KEY = "dashboardTodos";
const BACKGROUND_STORAGE_KEY = "dashboardBackground";

function formatTime(value) {
  return value.toString().padStart(2, "0");
}

function updateClock() {
  const now = new Date();
  const hours = formatTime(now.getHours());
  const minutes = formatTime(now.getMinutes());
  const seconds = formatTime(now.getSeconds());
  clockElement.textContent = `${hours}:${minutes}:${seconds}`;
}

setInterval(updateClock, 1000);
updateClock();

const backgrounds = {
  default: "linear-gradient(135deg, #050816 0%, #0d1335 50%, #161b45 100%)",
  soft: "linear-gradient(135deg, #0f2545 0%, #3b4f7d 55%, #6f8bbf 100%)",
  dark: "linear-gradient(135deg, #04060f 0%, #101827 50%, #181d33 100%)",
};

function applyBackground(mode) {
  const currentMode = mode || document.body.dataset.background || "default";
  document.body.dataset.background = currentMode;
  document.body.style.background = backgrounds[currentMode];
}

function saveBackground(mode) {
  localStorage.setItem(BACKGROUND_STORAGE_KEY, mode);
}

function loadBackground() {
  const savedMode = localStorage.getItem(BACKGROUND_STORAGE_KEY) || "default";
  applyBackground(savedMode);
}

function saveTodos() {
  const items = Array.from(todoList.children).map((item) => ({
    text: item.querySelector(".todo-text").textContent,
    dueDate: item.dataset.due || "",
    completed: item.dataset.completed === "true",
  }));
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(items));
}

function formatDueDate(dateString) {
  if (!dateString) return "Sans échéance";
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function createTodoItem(text, dueDate = "", completed = false) {
  const item = document.createElement("li");
  item.className = "todo-item";
  item.dataset.due = dueDate;
  item.dataset.completed = completed;

  const line = document.createElement("label");
  line.className = "todo-item__line";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = completed;

  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = text;

  line.appendChild(checkbox);
  line.appendChild(span);

  const meta = document.createElement("div");
  meta.className = "todo-meta";

  const due = document.createElement("span");
  due.className = "todo-due";
  due.textContent = `Échéance: ${formatDueDate(dueDate)}`;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "todo-remove";
  removeButton.textContent = "Supprimer";

  meta.appendChild(due);
  meta.appendChild(removeButton);

  item.appendChild(line);
  item.appendChild(meta);

  if (completed) {
    item.classList.add("completed");
  }

  checkbox.addEventListener("change", () => {
    const isDone = checkbox.checked;
    item.dataset.completed = isDone;
    item.classList.toggle("completed", isDone);
    saveTodos();
  });

  removeButton.addEventListener("click", () => {
    item.remove();
    saveTodos();
  });

  return item;
}

function loadTodos() {
  const saved = localStorage.getItem(TODO_STORAGE_KEY);
  if (!saved) return;
  try {
    const items = JSON.parse(saved);
    items.forEach((todo) => {
      todoList.appendChild(createTodoItem(todo.text, todo.dueDate, todo.completed));
    });
  } catch (error) {
    console.warn("Impossible de charger les tâches sauvegardées", error);
  }
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = todoInput.value.trim();
  const dueDate = todoDueInput.value;
  if (!value) return;
  todoList.appendChild(createTodoItem(value, dueDate, false));
  saveTodos();
  todoInput.value = "";
  todoDueInput.value = "";
  todoInput.focus();
});

wallpaperButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.bg;
    applyBackground(mode);
    saveBackground(mode);
  });
});

loadTodos();
loadBackground();
