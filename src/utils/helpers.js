export function setButtonText(
  button,
  isLoading,
  defaultText = "save",
  loadingText = "saving..."
) {
  if (!button) return;

  if (isLoading) {
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    button.textContent = defaultText;
    button.disabled = false;
  }
}
