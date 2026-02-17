const STORAGE_KEY = "todo_app_tasks_v1";

/** @type {{id: string, text: string, completed: boolean}[]} */
let tasks = [];
let currentFilter = "all";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const itemsLeft = document.querySelector("#items-left");
const filterButtons = Array.from(document.querySelectorAll(".filter"));
const clearCompletedButton = document.querySelector("#clear-completed");

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      tasks = parsed.filter(
        (task) =>
          task &&
          typeof task.id === "string" &&
          typeof task.text === "string" &&
          typeof task.completed === "boolean"
      );
    }
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function filteredTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function updateFooter() {
  const activeCount = tasks.filter((task) => !task.completed).length;
  itemsLeft.textContent = `${activeCount} 件の未完了`;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
}

function render() {
  const visibleTasks = filteredTasks();
  list.innerHTML = "";

  for (const task of visibleTasks) {
    const li = document.createElement("li");
    li.className = `todo-item${task.completed ? " is-completed" : ""}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `完了切替: ${task.text}`);

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = task.text;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "delete-btn";
    removeButton.dataset.action = "delete";
    removeButton.textContent = "削除";
    removeButton.setAttribute("aria-label", `削除: ${task.text}`);

    li.append(checkbox, text, removeButton);
    list.appendChild(li);
  }

  emptyState.hidden = visibleTasks.length > 0;
  updateFooter();
}

function addTask(text) {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (!normalized) return;
  tasks.unshift({
    id: String(Date.now()) + Math.random().toString(16).slice(2),
    text: normalized,
    completed: false,
  });
  saveTasks();
  render();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(input.value);
  form.reset();
  input.focus();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;
  if (event.target instanceof HTMLButtonElement && event.target.dataset.action === "delete") {
    deleteTask(item.dataset.id);
  }
});

list.addEventListener("change", (event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  if (event.target.type !== "checkbox") return;
  const item = event.target.closest(".todo-item");
  if (!item) return;
  toggleTask(item.dataset.id);
});

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    for (const b of filterButtons) {
      b.classList.toggle("is-active", b === button);
    }
    render();
  });
}

clearCompletedButton.addEventListener("click", clearCompleted);

loadTasks();
render();
