// get items
const button = document.getElementById("testing-button");
const area = document.getElementById("testing-area");


button.addEventListener("click", () => {
    DialoguesBot("test", "../media/png/SINDAL.png", document.getElementById("testing"));
});

function DialoguesBot(message, image, parent) {
    // Style injecté une seule fois dans le <head>
    if (!document.getElementById("dialogues-style")) {
        const style = document.createElement("style");
        style.id = "dialogues-style";
        style.textContent = `
        @font-face {
            font-family: "Pixelify";
            src: url("font/Pixelify.woff2") format("woff2");
        }

        .bubble {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            width: 90vw;

            display: flex;
            align-items: center;
            gap: 20px;
        }

        .bubble-image {
            width: 10vw;
            aspect-ratio: 1 / 1;
            border: 5px solid pink;
            object-fit: cover;
        }

        .bubble-text {
            flex: 1;
            box-sizing: border-box;
            text-align: left;
            background: white;
            font-family: "Pixelify", sans-serif;
            border: 2px solid black;
            border-radius: 8px;
            padding: 6px 10px;
            margin: 0;
            min-height: 10vw;
            max-height: 30vw;
            overflow-y: auto;
            font-size: 28px;
        }
        `;
        document.head.appendChild(style);
    }

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    const bubbleImage = document.createElement("img");
    bubbleImage.className = "bubble-image";
    bubbleImage.src = image;

    const bubbleText = document.createElement("p");
    bubbleText.className = "bubble-text";
    bubbleText.textContent = message;

    bubble.append(bubbleImage, bubbleText);
    parent.appendChild(bubble);

    function fermer() {
        bubble.remove();
        document.removeEventListener("keydown", fermer);
    }
    document.addEventListener("keydown", fermer);
    return bubble;
}