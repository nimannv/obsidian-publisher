// Light/dark toggle. Default follows the OS; a click saves an explicit choice.
export function setupThemeToggle(button) {
  const root = document.documentElement;
  const systemDark = () => matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark());

  button.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });
}
