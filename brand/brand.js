// A click on a colour or a text copies it and says so for two seconds.
const said = document.getElementById("said");
document.querySelectorAll("[data-copy]").forEach((button) => {
  const label = button.querySelector(".do");
  let timer;
  button.addEventListener("click", async () => {
    const text = button.dataset.copy;
    let message = "Skopiowane";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message = "Nie udało się";
    }
    label.textContent = message;
    said.textContent = `${message}: ${text}`;
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = "Kopiuj"; said.textContent = ""; }, 2000);
  });
});
