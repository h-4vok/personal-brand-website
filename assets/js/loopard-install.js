for (const snippet of document.querySelectorAll(".install-command")) {
  const code = snippet.querySelector("code");
  const button = snippet.querySelector(".install-copy");
  const status = snippet.querySelector(".install-status");

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "Copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Couldn’t copy to the clipboard. Copy the selected text manually.";
    }
  });
  button.hidden = false;
}
