
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. ПОЛУЧАЕМ ЭЛЕМЕНТЫ СТРАНИЦЫ
    // ==========================================

    const noteName = document.getElementById("noteName");
    const noteDate = document.getElementById("noteDate");
    const noteContent = document.getElementById("noteContent");

    const renameButton = document.getElementById("renameNote");
    const themeButton = document.getElementById("changeTheme");
    const editButton = document.getElementById("editNote");
    const exitButton = document.getElementById("exitNote");

    if (!noteName || !noteContent || !renameButton ||
    !themeButton || !editButton) {
    console.error("Не найдены необходимые элементы note.html.");
    return;
    }

    // ==========================================
    // 2. ПОЛУЧАЕМ ID ТЕКУЩЕГО КОНСПЕКТА
    // ==========================================

    const params = new URLSearchParams(window.location.search);
    const noteId = params.get("noteId") || "demo-1";

    const storageKey = `mynotes_note_${noteId}`;

    // ==========================================
    // 3. ДАННЫЕ КОНСПЕКТА
    // ==========================================

    const originalTitle = noteName.textContent.trim() || "Новый конспект";
    const originalDate = noteDate ? noteDate.textContent.trim() : "";

    function loadNote() {
        try {
            const savedData = localStorage.getItem(storageKey);
            return savedData ? JSON.parse(savedData) : null;
        } catch (error) {
            console.error("Не удалось прочитать конспект:", error);
            return null;
        }
    }

    let noteData = loadNote() || {
        title: originalTitle,
        theme: "Не выбрана",
        content: "",
        date: originalDate
    };

    function saveNote() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(noteData));
            return true;
        } catch (error) {
            console.error("Не удалось сохранить конспект:", error);
            alert("Не удалось сохранить изменения. Проверьте свободное место браузера.");
            return false;
        }
    }

    // ==========================================
    // 4. ОТОБРАЖАЕМ ДАННЫЕ
    // ==========================================

    function renderNote() {
        noteName.textContent = noteData.title;

        // Используем textContent, чтобы текст не выполнялся как HTML-код
        noteContent.textContent = noteData.content || "";

        noteContent.contentEditable = "false";
        noteContent.spellcheck = true;

        document.title = `${noteData.title} — MyNotes`;
        updateThemeLabel();
    }

    renderNote();

    // ==========================================
    // 5. КНОПКА «ВЫЙТИ»
    // ==========================================

   // Кнопка выхода
  if (exitButton) {
    exitButton.addEventListener("click", () => {
        window.location.href = "index.html";
    });

    // ==========================================
    // 6. СМЕНИТЬ ИМЯ КОНСПЕКТА
    // ==========================================

    renameButton.addEventListener("click", () => {

        const newTitle = prompt(
            "Введите новое название конспекта:",
            noteData.title
        );

        if (newTitle === null) return;

        const cleanedTitle = newTitle.trim();

        if (!cleanedTitle) {
            alert("Название не может быть пустым.");
            return;
        }

        if (cleanedTitle.length > 80) {
            alert("Название слишком длинное. Максимум 80 символов.");
            return;
        }

        const oldTitle = noteData.title;
        noteData.title = cleanedTitle;

        if (saveNote()) {
            renderNote();
            window.dispatchEvent(new CustomEvent("mynotes:note-updated", {
                detail: { noteId, oldTitle, title: cleanedTitle }
            }));
        } else {
            noteData.title = oldTitle;
        }
    });

    // ==========================================
    // 7. СМЕНИТЬ ТЕМУ
    // ==========================================

    const schoolSubjects = [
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

    const themeSelect = document.createElement("select");
    themeSelect.className = "note-theme-select";
    themeSelect.setAttribute("aria-label", "Выберите предмет");

    schoolSubjects.forEach(subject => {
        const option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        themeSelect.appendChild(option);
    });

    // Добавляем список после кнопки темы
    themeButton.insertAdjacentElement("afterend", themeSelect);

    function updateThemeLabel() {
        let themeLabel = document.getElementById("noteThemeLabel");

        if (!themeLabel) {
            themeLabel = document.createElement("span");
            themeLabel.id = "noteThemeLabel";
            themeLabel.className = "note-theme-label";

            const subtitle = document.querySelector(".note-subtitle");

            if (subtitle) {
                subtitle.insertAdjacentElement("afterend", themeLabel);
            }
        }

        themeLabel.textContent =
            noteData.theme && noteData.theme !== "Не выбрана"
                ? `Предмет: ${noteData.theme}`
                : "";
    }

    themeSelect.value = schoolSubjects.includes(noteData.theme)
        ? noteData.theme
        : "Другое";

    themeButton.addEventListener("click", () => {
        themeSelect.hidden = !themeSelect.hidden;

        if (!themeSelect.hidden) {
            themeSelect.focus();
        }
    });

    themeSelect.addEventListener("change", () => {

        let selectedTheme = themeSelect.value;

        if (selectedTheme === "Другое") {
            const customTheme = prompt("Введите свою тему или предмет:");

            if (customTheme === null || !customTheme.trim()) {
                themeSelect.value = schoolSubjects.includes(noteData.theme)
                    ? noteData.theme
                    : "Другое";
                return;
            }

            selectedTheme = customTheme.trim();
        }

        noteData.theme = selectedTheme;

        if (saveNote()) {
            updateThemeLabel();
            themeSelect.hidden = true;
        }
    });

    // Список изначально скрыт
    themeSelect.hidden = true;

    // ==========================================
    // 8. ИЗМЕНИТЬ И СОХРАНИТЬ КОНСПЕКТ
    // ==========================================

    let isEditing = false;

    const editButtonText = editButton.querySelector("span");

    editButton.addEventListener("click", () => {

        if (!isEditing) {

            // Включаем редактирование
            isEditing = true;
            noteContent.contentEditable = "true";
            noteContent.focus();

            noteContent.classList.add("editing");

            if (editButtonText) {
                editButtonText.textContent = "Сохранить изменения";
            } else {
                editButton.textContent = "Сохранить изменения";
            }

        } else {

            // Сохраняем изменения
            const previousContent = noteData.content;

            noteData.content = noteContent.textContent;

            if (saveNote()) {

                isEditing = false;
                noteContent.contentEditable = "false";
                noteContent.classList.remove("editing");

                if (editButtonText) {
                    editButtonText.textContent = "Изменить конспект";
                } else {
                    editButton.textContent = "Изменить конспект";
                }

                alert("Конспект успешно сохранён!");

            } else {
                noteData.content = previousContent;
            }
        }
    });

    console.log("MyNotes: экран конспекта загружен.", noteId);

});
