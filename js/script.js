const btnOpen = document.querySelector(".musee");
const btnClose = document.getElementById("closePopup");
const popup = document.getElementById("popupOpen");

btnOpen.addEventListener("click", () => {
    popup.showModal();
});

btnClose.addEventListener("click", () => {
    popup.close();
});

popup.addEventListener("click", (event) => {
    if (event.target === popup) {
        popup.close();
    }
});

function toggleBlurPage(isBlurred) {
    document.body.classList.toggle("popup-ouverte", isBlurred);
}

btnOpen.addEventListener("click", () => {
    toggleBlurPage(true);
});

popup.addEventListener("close", () => {
    toggleBlurPage(false);
});