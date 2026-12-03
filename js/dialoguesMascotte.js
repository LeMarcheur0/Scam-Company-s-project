// get items
const button = document.getElementById("testing-button");
const area = document.getElementById("testing-area");
let bubbleText = document.getElementById("bubble-text");

button.addEventListener("click", () => {
    changeDialogues(area.value);
});

function changeDialogues(message) {
    bubbleText.textContent = message;
}