// Загружаем название конспекта в ИИ-чат
const params = new URLSearchParams(window.location.search);
const noteId = params.get("noteId") || "demo-1";

const savedNote = localStorage.getItem(`mynotes_note_${noteId}`);

if (savedNote) {
    try {
        const data = JSON.parse(savedNote);
        const chatNoteName = document.getElementById("chatNoteName");

        if (chatNoteName && data.title) {
            chatNoteName.textContent = data.title;
        }
    } catch (error) {
        console.error("Ошибка загрузки названия конспекта:", error);
    }
}


// Запрет масштабирования через Ctrl + колесо мыши
document.addEventListener("wheel", (event) => {
    if (event.ctrlKey) {
        event.preventDefault();
    }
}, { passive: false });

