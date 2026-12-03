const btnOpen = document.querySelector(".musee");
const btnClose = document.getElementById("closePopup");
const popup = document.getElementById("popupOpen");
const btnSettings = document.getElementById("btnParametre");
const parametre = document.getElementById("parametre");

btnOpen.addEventListener("click", () => {
    popup.showModal();
});

btnClose.addEventListener("click", () => {
    popup.close();
});

btnSettings.addEventListener("click",() =>{
    parametre.showModal();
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

btnSettings.addEventListener("click",() =>{
    toggleBlurPage(true);
});

popup.addEventListener("close", () => {
    toggleBlurPage(false);
});
