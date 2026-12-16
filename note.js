
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ HTML
    // ==========================================

    const noteName = document.getElementById("noteName");
    const noteDate = document.getElementById("noteDate");
    const noteContent = document.getElementById("noteContent");

    const renameButton = document.getElementById("renameNote");
    const themeButton = document.getElementById("changeTheme");
    const editButton = document.getElementById("editNote");

    // Кнопка выхода необязательна на этапе загрузки
    const exitButton = document.getElementById("exitNote");

    // Проверяем только основные элементы
    if (
        !noteName ||
        !noteContent ||
        !renameButton ||
        !themeButton ||
        !editButton
    ) {
        console.error(
            "MyNotes: проверь ID элементов в note.html."
        );
        return;
    }


    // ==========================================
    // 2. ПОЛУЧЕНИЕ ID КОНСПЕКТА
    // ==========================================

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const noteId = urlParams.get("noteId") || "demo-1";

    // У каждого конспекта собственное хранилище
    const storageKey = `mynotes_note_${noteId}`;


    // ==========================================
    // 3. ЗАГРУЗКА И СОХРАНЕНИЕ ДАННЫХ
    // ==========================================

    function loadNote() {
        try {
            const saved = localStorage.getItem(storageKey);

            if (saved) {
                const parsed = JSON.parse(saved);

                if (
                    parsed &&
                    typeof parsed === "object" &&
                    !Array.isArray(parsed)
                ) {
                    return parsed;
                }
            }

        } catch (error) {
            console.error("Ошибка загрузки конспекта:", error);
        }

        return null;
    }

    const initialTitle =
        noteName.textContent.trim() || "Новый конспект";

    const initialContent =
        noteContent.textContent || "";

    const initialDate =
        noteDate ? noteDate.textContent.trim() : "";

    const savedNote = loadNote();

    let noteData = {
        title: typeof savedNote?.title === "string"
            ? savedNote.title
            : initialTitle,

        theme: typeof savedNote?.theme === "string"
            ? savedNote.theme
            : "",

        content: typeof savedNote?.content === "string"
            ? savedNote.content
            : initialContent,

        date: typeof savedNote?.date === "string"
            ? savedNote.date
            : initialDate
    };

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
                "Проверьте доступное место в браузере."
            );

            return false;
        }
    }


    // ==========================================
    // 4. ОТОБРАЖЕНИЕ КОНСПЕКТА
    // ==========================================

    function renderNote() {

        noteName.textContent = noteData.title;

        noteContent.textContent = noteData.content;

        noteContent.contentEditable = "false";

        noteContent.spellcheck = true;

        document.title = noteData.title + " — MyNotes";

        updateThemeLabel();
    }

    renderNote();


    // ==========================================
    // 5. КНОПКА «ВЫЙТИ»
    // ==========================================

    if (exitButton) {

        exitButton.addEventListener("click", () => {

            window.location.href = "index.html";

        });

    } else {

        console.warn(
            "Кнопка выхода не найдена. Добавь id='exitNote' в note.html."
        );

    }


    // ==========================================
    // 6. СМЕНА НАЗВАНИЯ КОНСПЕКТА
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
            alert("Максимальная длина названия — 80 символов.");
            return;
        }

        const oldTitle = noteData.title;

        noteData.title = cleanedTitle;

        if (saveNote()) {

            renderNote();

            // Сообщаем другим скриптам об изменении
            window.dispatchEvent(
                new CustomEvent("mynotes:note-updated", {
                    detail: {
                        noteId: noteId,
                        oldTitle: oldTitle,
                        title: cleanedTitle
                    }
                })
            );

        } else {

            noteData.title = oldTitle;

        }

    });


    // ==========================================
    // 7. ВЫБОР ШКОЛЬНОГО ПРЕДМЕТА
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

    themeSelect.setAttribute(
        "aria-label",
        "Выберите предмет"
    );

    schoolSubjects.forEach(subject => {

        const option = document.createElement("option");

        option.value = subject;

        option.textContent = subject;

        themeSelect.appendChild(option);

    });

    // Добавляем список после кнопки смены темы
    themeButton.insertAdjacentElement(
        "afterend",
        themeSelect
    );

    themeSelect.hidden = true;


    // Создаём подпись с выбранной темой
    const themeLabel = document.createElement("span");

    themeLabel.id = "noteThemeLabel";

    themeLabel.className = "note-theme-label";

    themeButton.insertAdjacentElement(
        "afterend",
        themeLabel
    );

    function updateThemeLabel() {

        themeLabel.textContent = noteData.theme
            ? "Предмет: " + noteData.theme
            : "";

    }

    // Устанавливаем сохранённое значение
    themeSelect.value = schoolSubjects.includes(noteData.theme)
        ? noteData.theme
        : "Другое";


    // Показываем или скрываем список
    themeButton.addEventListener("click", () => {

        themeSelect.hidden = !themeSelect.hidden;

        if (!themeSelect.hidden) {
            themeSelect.focus();
        }

    });


    // Сохраняем выбранный предмет
    themeSelect.addEventListener("change", () => {

        let selectedTheme = themeSelect.value;

        if (selectedTheme === "Другое") {

            const customTheme = prompt(
                "Введите название своей темы или предмета:"
            );

            if (customTheme === null || !customTheme.trim()) {

                themeSelect.value =
                    schoolSubjects.includes(noteData.theme)
                        ? noteData.theme
                        : "Другое";

                return;
            }

            selectedTheme = customTheme.trim();

        }

        if (selectedTheme.length > 60) {
            alert("Название темы слишком длинное.");
            return;
        }

        const oldTheme = noteData.theme;

        noteData.theme = selectedTheme;

        if (saveNote()) {

            updateThemeLabel();

            themeSelect.hidden = true;

        } else {

            noteData.theme = oldTheme;

        }

    });


    // ==========================================
    // 8. РЕДАКТИРОВАНИЕ КОНСПЕКТА
    // ==========================================

    let isEditing = false;

    // Ищем текст кнопки, чтобы не удалять её иконку
    let editButtonLabel = editButton.querySelector("span");

    function setEditButtonText(text) {

        if (editButtonLabel) {

            editButtonLabel.textContent = text;

        } else {

            editButton.textContent = text;

        }

    }


    editButton.addEventListener("click", () => {

        // --------------------------------------
        // ВКЛЮЧАЕМ РЕДАКТИРОВАНИЕ
        // --------------------------------------

        if (!isEditing) {

            isEditing = true;

            noteContent.contentEditable = "true";

            noteContent.classList.add("editing");

            noteContent.focus();

            setEditButtonText("Сохранить изменения");

        }

        // --------------------------------------
        // СОХРАНЯЕМ ИЗМЕНЕНИЯ
        // --------------------------------------

        else {

            const previousContent = noteData.content;

            noteData.content = noteContent.innerText;

            if (saveNote()) {

                isEditing = false;

                noteContent.contentEditable = "false";

                noteContent.classList.remove("editing");

                setEditButtonText("Изменить конспект");

                alert("Конспект успешно сохранён!");

            } else {

                noteData.content = previousContent;

            }

        }

    });


    // ==========================================
    // 9. ЗАВЕРШЕНИЕ ЗАГРУЗКИ
    // ==========================================

    console.log(
        "MyNotes: конспект загружен.",
        noteId
    );

});
