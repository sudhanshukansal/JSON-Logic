export function handleOutsideClick(
  event: MouseEvent,
  isSidebarOpen: boolean,
  setSidebarOpen: (open: boolean) => void
) {
  const sidebar = document.querySelector(".sidebar");
  const toggleButton = document.querySelector(".toggle-button");

  if (
    isSidebarOpen &&
    sidebar &&
    !sidebar.contains(event.target as Node) &&
    (!toggleButton || !toggleButton.contains(event.target as Node)) &&
    window.innerWidth <= 1023
  ) {
    setSidebarOpen(false);
  }
}