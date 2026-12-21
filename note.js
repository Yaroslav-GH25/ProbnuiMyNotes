document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. ПОЛУЧАЕМ ЭЛЕМЕНТЫ СТРАНИЦЫ
    // ========================================

    const noteName = document.getElementById("noteName");
    const noteDate = document.getElementById("noteDate");
    const noteContent = document.getElementById("noteContent");

    const renameButton = document.getElementById("renameNote");
    const themeButton = document.getElementById("changeTheme");
    const editButton = document.getElementById("editNote");

    // В твоём HTML пока используется expand-button
    const exitButton =
        document.getElementById("exitNote") ||
        document.querySelector(".expand-button");

    // Проверяем основные элементы
    if (
        !noteName ||
        !noteContent ||
        !renameButton ||
        !themeButton ||
        !editButton
    ) {
        console.error("MyNotes: проверь ID элементов в note.html.");
        return;
    }

    // ========================================
    // 2. ПОЛУЧАЕМ ID КОНСПЕКТА
    // ========================================

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const noteId = urlParams.get("noteId") || "demo-1";

    const storageKey = `mynotes_note_${noteId}`;

    // ========================================
    // 3. ЗАГРУЗКА ДАННЫХ
    // ========================================

    function loadSavedNote() {
        try {
            const saved = localStorage.getItem(storageKey);

            if (!saved) return null;

            const data = JSON.parse(saved);

            if (!data || typeof data !== "object") {
                return null;
            }

            return data;

        } catch (error) {
            console.error("Ошибка загрузки:", error);
            return null;
        }
    }

    const savedNote = loadSavedNote();

    let noteData = {
        title:
            typeof savedNote?.title === "string"
                ? savedNote.title
                : noteName.textContent.trim(),

        theme:
            typeof savedNote?.theme === "string"
                ? savedNote.theme
                : "",

        content:
            typeof savedNote?.content === "string"
                ? savedNote.content
                : noteContent.textContent,

        date:
            typeof savedNote?.date === "string"
                ? savedNote.date
                : noteDate?.textContent.trim() || ""
    };

    // ========================================
    // 4. СОХРАНЕНИЕ ДАННЫХ
    // ========================================

    function saveNote() {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(noteData)
            );

            return true;

        } catch (error) {
            console.error("Ошибка сохранения:", error);

            alert(
                "Не удалось сохранить конспект. " +
                "Проверьте настройки и свободное место браузера."
            );

            return false;
        }
    }

    // ========================================
    // 5. ОТОБРАЖЕНИЕ КОНСПЕКТА
    // ========================================

    function renderNote() {

        noteName.textContent = noteData.title;

        if (noteDate) {
            noteDate.textContent = noteData.date;
        }

        noteContent.textContent = noteData.content;

        noteContent.contentEditable = "false";

        document.title = noteData.title + " — MyNotes";

        updateThemeLabel();
    }

    // ========================================
    // 6. КНОПКА ВЫХОДА
    // ========================================

    if (exitButton) {

        exitButton.addEventListener("click", () => {
            window.location.href = "index.html";
        });

        exitButton.setAttribute(
            "aria-label",
            "Вернуться на главный экран"
        );

        exitButton.title = "Вернуться на главный экран";

    }

    // ========================================
    // 7. СМЕНА НАЗВАНИЯ
    // ========================================

    renameButton.addEventListener("click", () => {

        const newTitle = prompt(
            "Введите новое название конспекта:",
            noteData.title
        );

        if (newTitle === null) return;

        const title = newTitle.trim();

        if (!title) {
            alert("Название не может быть пустым.");
            return;
        }

        if (title.length > 80) {
            alert("Максимальная длина названия — 80 символов.");
            return;
        }

        const oldTitle = noteData.title;

        noteData.title = title;

        if (saveNote()) {

            renderNote();

            // Уведомляем другие скрипты
            window.dispatchEvent(
                new CustomEvent("mynotes:note-updated", {
                    detail: {
                        noteId,
                        oldTitle,
                        title
                    }
                })
            );

        } else {
            noteData.title = oldTitle;
        }

    });

    // ========================================
    // 8. СМЕНА ТЕМЫ
    // ========================================

    const subjects = [
        "Русский язык",
        "Литература",
        "Математика",
        "Алгебра",
        "Геометрия",
        "Информатика",
        "История",
        "Обществознание",
        "География",
        "Физика",
        "Химия",
        "Биология",
        "Английский язык",
        "Иностранный язык",
        "Физическая культура",
        "Основы безопасности",
        "Технология",
        "Другое"
    ];

   

 // Создаём выпадающий список
const themeMenu = document.createElement("div");

themeMenu.className = "note-theme-menu";
themeMenu.hidden = true;

// Создаём пункты списка
subjects.forEach(subject => {

    const item = document.createElement("button");

    item.type = "button";
    item.className = "note-theme-option";
    item.textContent = subject;

    item.addEventListener("click", () => {

        let newTheme = subject;

        // Если выбрано «Другое»
        if (subject === "Другое") {

            newTheme = prompt("Введите свою тему:");

            if (newTheme === null || !newTheme.trim()) {
                return;
            }

            newTheme = newTheme.trim();
        }

        if (newTheme.length > 60) {
            alert("Название темы слишком длинное.");
            return;
        }

        const oldTheme = noteData.theme;

        noteData.theme = newTheme;

        if (saveNote()) {
            updateThemeLabel();
            themeMenu.hidden = true;
        } else {
            noteData.theme = oldTheme;
        }

    });

    themeMenu.appendChild(item);

});

// Добавляем список сразу после кнопки
themeButton.insertAdjacentElement("afterend", themeMenu);

// Создаём подпись предмета
const themeLabel = document.createElement("span");

themeLabel.className = "note-theme-label";
themeLabel.id = "noteThemeLabel";

themeButton.insertAdjacentElement("afterend", themeLabel);

// Отображаем выбранный предмет
function updateThemeLabel() {
    themeLabel.textContent = noteData.theme
        ? "Предмет: " + noteData.theme
        : "";
}

// Открываем список одним нажатием
themeButton.addEventListener("click", () => {

    themeMenu.hidden = !themeMenu.hidden;

});

// Закрываем список при нажатии вне него
document.addEventListener("click", (event) => {

    if (
        !themeButton.contains(event.target) &&
        !themeMenu.contains(event.target)
    ) {
        themeMenu.hidden = true;
    }

});

     // ========================================
    // 9. РЕДАКТИРОВАНИЕ КОНСПЕКТА
    // ========================================

    let isEditing = false;

    const editButtonText = editButton.querySelector("span");

    function setEditButtonText(text) {

        if (editButtonText) {
            editButtonText.textContent = text;
        }

    }

    editButton.addEventListener("click", () => {

        // Включаем редактирование
        if (!isEditing) {

            isEditing = true;

            noteContent.contentEditable = "true";

            noteContent.classList.add("editing");

            noteContent.focus();

            setEditButtonText("Сохранить изменения");

        }

        // Сохраняем изменения
        else {

            const oldContent = noteData.content;

            noteData.content = noteContent.innerText;

            if (saveNote()) {

                isEditing = false;

                noteContent.contentEditable = "false";

                noteContent.classList.remove("editing");

                setEditButtonText("Изменить конспект");

                alert("Конспект сохранён!");

            } else {

                noteData.content = oldContent;

            }

        }

    });

    // ========================================
    // 10. ЗАПУСК
    // ========================================

    renderNote();

    console.log(
        "MyNotes: конспект успешно загружен.",
        noteId
    );

// Запрет масштабирования через Ctrl + колесо мыши
document.addEventListener("wheel", (event) => {
    if (event.ctrlKey) {
        event.preventDefault();
    }
}, { passive: false });


    

});

 
