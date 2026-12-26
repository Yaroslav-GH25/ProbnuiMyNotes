
document.addEventListener("DOMContentLoaded", () => {
// ======================================


 
 
// ЗАГРУЗКА НАЗВАНИЯ И ТЕМЫ КОНСПЕКТОВ
// ======================================

document.querySelectorAll(".note-card").forEach(card => {

    const noteId = card.dataset.noteId;

    if (!noteId) return;

    const titleElement = card.querySelector(".note-info h3");
    const subtitleElement = card.querySelector(".note-info p");

    if (!titleElement || !subtitleElement) return;

    try {

        const saved = localStorage.getItem(
            `mynotes_note_${noteId}`
        );

        if (!saved) return;

        const data = JSON.parse(saved);

        // Меняем название
        if (data.title) {
            titleElement.textContent = data.title;
        }

        // Меняем школьный предмет
        if (data.theme) {

            const originalText = subtitleElement.textContent;

            // Оставляем дату и время без изменений
            const date = originalText
                .split("•")
                .pop()
                .trim();

            subtitleElement.textContent =
                `${data.theme} • ${date}`;
        }

    } catch (error) {

        console.error(
            "Ошибка загрузки данных конспекта:",
            error
        );

    }

});







    

    // ==========================================
    // 1. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ HTML
    // ==========================================

    const profile = document.querySelector(".profile");
    const logo = document.querySelector(".logo");
    const username = document.querySelector(".username");

    const status = document.querySelector(".status");
    const microphoneButton = document.querySelector(".microphone-button");

    const recorder = document.querySelector(".recorder");
    const recorderTitle = recorder.querySelector("h1");
    const recorderDescription = recorder.querySelector("p");

    const notesContainer = document.querySelector(".notes-container");
    // Загружаем сохранённые названия и темы конспектов
// ======================================
// ЗАГРУЗКА НАЗВАНИЯ И ТЕМЫ КОНСПЕКТОВ
// ======================================

document.querySelectorAll(".note-card").forEach(card => {

    const noteId = card.dataset.noteId;

    if (!noteId) return;

    const titleElement = card.querySelector(".note-info h3");
    const subtitleElement = card.querySelector(".note-info p");

    if (!titleElement || !subtitleElement) return;

    try {

        const saved = localStorage.getItem(
            `mynotes_note_${noteId}`
        );

        if (!saved) return;

        const data = JSON.parse(saved);

        // Обновляем название
        if (data.title) {
            titleElement.textContent = data.title;
        }

        // Получаем дату из исходного текста
        const originalText = subtitleElement.textContent;

        const date = originalText
            .split(/[•·]/)
            .pop()
            .trim();

        // Формируем подпись заново, без дублирования
        if (data.theme) {
            subtitleElement.textContent =
                `${data.theme} • ${date}`;
        }

    } catch (error) {
        console.error("Ошибка загрузки конспекта:", error);
    }

});

    // ==========================================
    // 2. ПЕРЕМЕННЫЕ ЗАПИСИ
    // ==========================================

    let mediaRecorder = null;
    let audioStream = null;
    let audioChunks = [];

    let isRecording = false;
    let isPaused = false;

    let lastRecordingBlob = null;
 
// Распознавание речи
let speechRecognition = null;
let recognizedText = "";
let recognitionError = null;
let recognitionStopped = true;
let recorderStopped = false;
let shouldRestartRecognition = false;

 


    // ==========================================
    // 3. СТАТУС ЗАПИСИ
    // ==========================================

    function updateRecordingStatus(active) {

        const statusText = status.children[1];

        if (active) {
            statusText.textContent = "Активный";
            status.classList.add("is-recording");

            microphoneButton.classList.add("recording");

            recorderTitle.textContent = "Идёт запись";
            recorderDescription.textContent =
                "Вы можете приостановить запись или завершить её";

        } else {
            statusText.textContent = "Пассивный";
            status.classList.remove("is-recording");

            microphoneButton.classList.remove("recording");

            recorderTitle.textContent = "Начать запись";
            recorderDescription.textContent =
                "Нажмите, чтобы начать запись";
        }
    }


    // ==========================================
    // 4. СОЗДАНИЕ КНОПОК УПРАВЛЕНИЯ
    // ==========================================

    const recordingControls = document.createElement("div");

    recordingControls.className = "recording-controls";
    recordingControls.hidden = true;

    const pauseButton = document.createElement("button");

    pauseButton.type = "button";
    pauseButton.className = "recording-control-button";
    pauseButton.textContent = "Пауза";

    const stopButton = document.createElement("button");

    stopButton.type = "button";
    stopButton.className = "recording-stop-button";
    stopButton.textContent = "Завершить запись";

    recordingControls.append(pauseButton, stopButton);

    recorder.appendChild(recordingControls);


    // ==========================================
    // 5. НАЧАЛО ЗАПИСИ
    // ==========================================
function startSpeechRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        throw new Error(
            "Ваш браузер не поддерживает распознавание речи."
        );
    }

    speechRecognition = new SpeechRecognition();

    speechRecognition.lang = "ru-RU";
    speechRecognition.continuous = true;
    speechRecognition.interimResults = false;

    speechRecognition.onresult = (event) => {

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {
            if (event.results[i].isFinal) {
                recognizedText +=
                    event.results[i][0].transcript + " ";
            }
        }
    };

    speechRecognition.onerror = (event) => {

        if (
            event.error !== "no-speech" &&
            event.error !== "aborted"
        ) {
            recognitionError = event.error;
            shouldRestartRecognition = false;

            if (
                mediaRecorder &&
                mediaRecorder.state !== "inactive"
            ) {
                mediaRecorder.stop();
            }
        }
    };

    speechRecognition.onend = () => {

        if (shouldRestartRecognition && isRecording) {

            try {
                speechRecognition.start();
            } catch (error) {
                console.error(
                    "Ошибка повторного запуска распознавания:",
                    error
                );
            }

        } else {

            recognitionStopped = true;
            finishRecordingProcessing();
        }
    };

    recognitionStopped = false;
    shouldRestartRecognition = true;

    speechRecognition.start();
}






function finishRecordingProcessing() {

    if (!recorderStopped || !recognitionStopped) {
        return;
    }

    if (recognitionError) {
        alert(
            "Ошибка распознавания речи: " +
            recognitionError
        );
        return;
    }

    if (!recognizedText.trim()) {
        alert(
            "Не удалось распознать речь. " +
            "Попробуйте записать ещё раз."
        );
        return;
    }

    createStructuredNote(recognizedText.trim());
}

 


 


 
    async function startRecording() {

        try {

            if (!navigator.mediaDevices ||
                !navigator.mediaDevices.getUserMedia) {

                throw new Error(
                    "Браузер не поддерживает доступ к микрофону."
                );
            }

            // Запрашиваем разрешение на использование микрофона
            audioStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

           audioChunks = [];

lastRecordingBlob = null;

recognizedText = "";
recognitionError = null;
recorderStopped = false;
recognitionStopped = true;
shouldRestartRecognition = false;

            // Создаём объект записи
            mediaRecorder = new MediaRecorder(audioStream);

            // Получаем части аудиозаписи
            mediaRecorder.ondataavailable = (event) => {

                if (event.data && event.data.size > 0) {
                    audioChunks.push(event.data);
                }

            };

            // Действия после завершения записи
            mediaRecorder.onstop = () => {

                const mimeType =
                    mediaRecorder.mimeType || "audio/webm";

                lastRecordingBlob = new Blob(audioChunks, {
                    type: mimeType
                });

                // Отключаем микрофон
                audioStream.getTracks().forEach(track => {
                    track.stop();
                });

                audioStream = null;

                audioChunks = [];

                recordingControls.hidden = true;

                pauseButton.textContent = "Пауза";

                isRecording = false;
                isPaused = false;

                updateRecordingStatus(false);

                console.log(
                    "Запись завершена.",
                    lastRecordingBlob
                );

                recorderStopped = true;

shouldRestartRecognition = false;

if (speechRecognition) {
    speechRecognition.stop();
} else {
    recognitionStopped = true;
}

finishRecordingProcessing();
             
            };

            mediaRecorder.start();

            isRecording = true;
            isPaused = false;
            startSpeechRecognition();

            recordingControls.hidden = false;

            updateRecordingStatus(true);

        } catch (error) {

            console.error("Ошибка записи:", error);

            if (audioStream) {

                audioStream.getTracks().forEach(track => {
                    track.stop();
                });

                audioStream = null;
            }

            alert(
                "Не удалось начать запись. " +
                "Проверьте подключение микрофона и разрешения браузера."
            );

            isRecording = false;
            isPaused = false;

            updateRecordingStatus(false);
        }
    }


    // ==========================================
    // 6. ПАУЗА И ВОЗОБНОВЛЕНИЕ
    // ==========================================

    function togglePause() {

        if (!mediaRecorder || !isRecording) {
            return;
        }

        if (!isPaused) {

            // Ставим запись на паузу
            mediaRecorder.pause();

            isPaused = true;

            pauseButton.textContent = "Продолжить";

            recorderTitle.textContent = "Запись приостановлена";
            recorderDescription.textContent =
                "Нажмите «Продолжить», чтобы возобновить запись";

            microphoneButton.classList.remove("recording");

        } else {

            // Продолжаем запись
            mediaRecorder.resume();

            isPaused = false;

            pauseButton.textContent = "Пауза";

            recorderTitle.textContent = "Идёт запись";
            recorderDescription.textContent =
                "Вы можете приостановить запись или завершить её";

            microphoneButton.classList.add("recording");
        }
    }


    // ==========================================
    // 7. ЗАВЕРШЕНИЕ ЗАПИСИ
    // ==========================================

    function stopRecording() {

        if (!mediaRecorder || !isRecording) {
            return;
        }

        if (mediaRecorder.state !== "inactive") {
            shouldRestartRecognition = false;
            mediaRecorder.stop();
        }
    }


    // Нажатие на микрофон начинает запись
    microphoneButton.addEventListener("click", () => {

        if (!isRecording) {
            startRecording();
        }

    });

    pauseButton.addEventListener("click", togglePause);

    stopButton.addEventListener("click", stopRecording);


    // ==========================================
    // 8. СМЕНА АВАТАРА
    // ==========================================

    const avatarInput = document.createElement("input");

    avatarInput.type = "file";
    avatarInput.accept = "image/png, image/jpeg, image/webp";
    avatarInput.hidden = true;

    document.body.appendChild(avatarInput);

    logo.style.cursor = "pointer";
    logo.title = "Изменить аватар";

    logo.addEventListener("click", () => {
        avatarInput.click();
    });

    let currentAvatarUrl = null;

    avatarInput.addEventListener("change", () => {

        const file = avatarInput.files[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Выберите изображение.");
            avatarInput.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Размер изображения не должен превышать 5 МБ.");
            avatarInput.value = "";
            return;
        }

        // Создаём временный адрес изображения
        const newAvatarUrl = URL.createObjectURL(file);

        if (currentAvatarUrl) {
            URL.revokeObjectURL(currentAvatarUrl);
        }

        currentAvatarUrl = newAvatarUrl;

        // Заменяем букву на изображение
        const avatarImage = document.createElement("img");

        avatarImage.src = currentAvatarUrl;
        avatarImage.alt = "Аватар пользователя";

        avatarImage.style.width = "100%";
        avatarImage.style.height = "100%";
        avatarImage.style.objectFit = "cover";
        avatarImage.style.borderRadius = "50%";

        logo.replaceChildren(avatarImage);

        avatarInput.value = "";
    });


   // ==========================================
// 10. ОБРАБОТКА ТЕКСТА ЧЕРЕЗ ИИ
// ==========================================

async function createStructuredNote(transcribedText) {

    try {
        const response = await fetch("/api/ai/structure-note", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: transcribedText
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Не удалось создать конспект."
            );
        }

        const noteId = "note-" + Date.now();

        const noteData = {
            title: data.note.title,
            theme: data.note.theme,
            content: data.note.content,
            date: new Date().toLocaleDateString("ru-RU")
        };

        localStorage.setItem(
            `mynotes_note_${noteId}`,
            JSON.stringify(noteData)
        );

        window.location.href =
            "note.html?noteId=" + encodeURIComponent(noteId);

    } catch (error) {
        console.error("Ошибка обработки текста:", error);
        alert(error.message || "Ошибка подключения к серверу.");
    }
}

  
   
    


 



    

    // ==========================================
    // 10. ОТКРЫТИЕ КОНСПЕКТА
    // ==========================================

    function openNote(noteId) {

        if (!noteId) {
            return;
        }

        window.location.href =
            "note.html?noteId=" + encodeURIComponent(noteId);
    }


    // ==========================================
    // 11. ПЕРЕХОД В ИИ-ЧАТ
    // ==========================================

    function openChat(noteId) {

        if (!noteId) {
            return;
        }

        window.location.href =
            "chat.html?noteId=" + encodeURIComponent(noteId);
    }


    // ==========================================
    // 12. УДАЛЕНИЕ КОНСПЕКТА
    // ==========================================

    function deleteNote(noteCard) {

        const confirmed = confirm(
            "Вы хотите удалить этот конспект?"
        );

        if (!confirmed) {
            return;
        }

        // Пока удаляем только карточку с экрана.
        // Удаление из базы данных подключим позже.
        noteCard.remove();
    }


    // ==========================================
    // 13. ОБРАБОТКА КАРТОЧЕК
    // ==========================================

    notesContainer.addEventListener("click", (event) => {

        const noteCard = event.target.closest(".note-card");

        if (!noteCard) {
            return;
        }

        const noteId = noteCard.dataset.noteId;

        // Кнопка ИИ
        if (event.target.closest(".chat-button")) {

            openChat(noteId);

            return;
        }

        // Кнопка удаления
        if (event.target.closest(".delete-button")) {

            deleteNote(noteCard);

            return;
        }

        // Нажатие на карточку
        openNote(noteId);

    });


    // ==========================================
    // 14. НАЧАЛЬНЫЕ НАСТРОЙКИ
    // ==========================================

    updateRecordingStatus(false);

    console.log("MyNotes app.js успешно загружен.");




    
/* =========================================
   МОЙ АККАУНТ — ГЛАВНЫЙ ЭКРАН
========================================= */

(() => {
    const profile = document.querySelector(".profile");
    const username = document.querySelector(".username");
 
    const guestAccount = document.getElementById("guestAccount");
    const registeredAccount = document.getElementById("registeredAccount");

    const closeAccount = document.getElementById("closeAccount");
    const loginButton = document.getElementById("loginButton");
    const registerButton = document.getElementById("registerButton");
    const logoutButton = document.getElementById("logoutButton");
    const changePasswordButton = document.getElementById("changePasswordButton");

    const accountUsername = document.getElementById("accountUsername");

    let isRegistered = false;

    // Показываем нужную плашку
    function showAccountPopup() {
        if (guestAccount) guestAccount.hidden = isRegistered;
        if (registeredAccount) registeredAccount.hidden = !isRegistered;
    }

    // Проверяем авторизацию на сервере
    async function checkAccount() {
        try {
            const response = await fetch("/api/auth/me", {
                credentials: "include"
            });

            if (!response.ok) {
                isRegistered = false;
                return;
            }

            const data = await response.json();
            const user = data.user || data;

            if (user && user.username) {
                isRegistered = true;

                if (accountUsername) {
                    accountUsername.textContent = user.username;
                }

                const usernameElement =
                    document.querySelector(".username");

                if (usernameElement) {
                    usernameElement.textContent = user.username;
                }
            } else {
                isRegistered = false;
            }

        } catch (error) {
            console.error("Ошибка проверки аккаунта:", error);
            isRegistered = false;
        }
    }

    // Открываем плашку нажатием на профиль
    if (username) {
        username.addEventListener("click", async (event) => {
       
            event.stopPropagation();

            const isOpen =
                (guestAccount && !guestAccount.hidden) ||
                (registeredAccount && !registeredAccount.hidden);

            if (isOpen) {
                if (guestAccount) guestAccount.hidden = true;
                if (registeredAccount) registeredAccount.hidden = true;
                return;
            }

            await checkAccount();
            showAccountPopup();
        });
    }

    // Закрываем зарегистрированную плашку
    if (closeAccount) {
        closeAccount.addEventListener("click", () => {
            registeredAccount.hidden = true;
        });
    }

    // Закрытие при нажатии за пределами плашек
    document.addEventListener("click", (event) => {
        const clickedProfile = username && username.contains(event.target);
        const clickedGuest = guestAccount && guestAccount.contains(event.target);
        const clickedRegistered =
            registeredAccount && registeredAccount.contains(event.target);

        if (!clickedProfile && !clickedGuest && !clickedRegistered) {
            if (guestAccount) guestAccount.hidden = true;
            if (registeredAccount) registeredAccount.hidden = true;
        }
    });

    // Закрытие клавишей Escape
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (guestAccount) guestAccount.hidden = true;
            if (registeredAccount) registeredAccount.hidden = true;
        }
    });

   // Кнопка «Войти»
if (loginButton) {
    loginButton.addEventListener("click", () => {
        window.location.href = "login.html?mode=login";
    });
}

// Кнопка «Зарегистрироваться»
if (registerButton) {
    registerButton.addEventListener("click", () => {
        window.location.href = "login.html?mode=register";
    });
}

    // Смена пароля
    if (changePasswordButton) {
        changePasswordButton.addEventListener("click", async () => {
            const newPassword = prompt("Введите новый пароль:");

            if (newPassword === null) return;

            if (newPassword.length < 8) {
                alert("Пароль должен содержать минимум 8 символов.");
                return;
            }

            const confirmPassword = prompt("Повторите новый пароль:");

            if (confirmPassword === null) return;

            if (newPassword !== confirmPassword) {
                alert("Пароли не совпадают.");
                return;
            }

            try {
                const response = await fetch("/api/auth/change-password", {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        newPassword: newPassword
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Ошибка смены пароля.");
                }

                alert("Пароль успешно изменён.");

            } catch (error) {
                console.error(error);
                alert(error.message || "Не удалось связаться с сервером.");
            }
        });
    }

    // Выход из аккаунта
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            try {
                const response = await fetch("/api/auth/logout", {
                    method: "POST",
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("Не удалось завершить сеанс.");
                }

                window.location.href = "login.html";

            } catch (error) {
                console.error(error);
                alert("Ошибка выхода из аккаунта.");
            }
        });
    }

})();

// Запрет масштабирования через Ctrl + колесо мыши
document.addEventListener("wheel", (event) => {
    if (event.ctrlKey) {
        event.preventDefault();
    }
}, { passive: false });



 

});
