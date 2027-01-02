
const express = require("express");

const router = express.Router();

// ======================================
// РАСПОЗНАВАНИЕ АУДИО ЧЕРЕЗ WHISPER
// ======================================

router.post(
    "/transcribe",
    express.raw({
        type: "audio/*",
        limit: "25mb"
    }),
    async (req, res) => {
        try {
            if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Аудиозапись не получена."
                });
            }

            const apiKey = process.env.GROQ_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: "Не настроен ключ распознавания аудио."
                });
            }

            const mimeType = req.headers["content-type"] || "audio/webm";

            const extension = mimeType.includes("mp4")
                ? "mp4"
                : mimeType.includes("ogg")
                    ? "ogg"
                    : mimeType.includes("wav")
                        ? "wav"
                        : "webm";

            const audioBlob = new Blob([req.body], {
                type: mimeType
            });

            const formData = new FormData();

            formData.append(
                "file",
                audioBlob,
                `recording.${extension}`
            );

            formData.append("model", "whisper-large-v3-turbo");
            formData.append("language", "ru");
            formData.append("response_format", "json");

            const response = await fetch(
                "https://api.groq.com/openai/v1/audio/transcriptions",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${apiKey}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                console.error("Ошибка Whisper:", data);

                return res.status(502).json({
                    success: false,
                    message: "Не удалось распознать аудиозапись."
                });
            }

            return res.json({
                success: true,
                text: data.text
            });

        } catch (error) {
            console.error("Ошибка распознавания аудио:", error);

            return res.status(500).json({
                success: false,
                message: "Ошибка при обработке аудиозаписи."
            });
        }
    }
);








// ======================================
// ПРОВЕРКА ВХОДЯЩЕГО ТЕКСТА
// ======================================

function validateText(text) {
    return (
        typeof text === "string" &&
        text.trim().length > 0 &&
        text.length <= 100000
    );
}

// ======================================
// 1. СОЗДАНИЕ ТЕСТОВОГО КОНСПЕКТА
// ======================================

router.post("/structure-note", (req, res) => {
    try {
        const { text } = req.body;

        if (!validateText(text)) {
            return res.status(400).json({
                success: false,
                message: "Передан пустой или слишком большой текст."
            });
        }

        // Пока это демонстрационная обработка,
        // а не работа настоящей нейросети.

        const paragraphs = text
            .split(/\n+/)
            .map(item => item.trim())
            .filter(Boolean);

        const content = paragraphs
            .map(item => `• ${item}`)
            .join("\n\n");

        return res.json({
            success: true,
            demo: true,
            note: {
                title: "Новый конспект",
                theme: "Не указана",
                content: content
            },
            message:
                "Создан тестовый конспект. Настоящий ИИ пока не подключён."
        });

    } catch (error) {
        console.error("Ошибка создания конспекта:", error);

        return res.status(500).json({
            success: false,
            message: "Не удалось обработать текст."
        });
    }
});

// ======================================
// 2. ИИ-ЧАТ ПО КОНСПЕКТУ
// ======================================

router.post("/chat", (req, res) => {
    try {
        const { message, noteContent } = req.body;

        if (
            !validateText(message) ||
            !validateText(noteContent)
        ) {
            return res.status(400).json({
                success: false,
                message: "Необходимо передать вопрос и текст конспекта."
            });
        }

        // Настоящая нейросеть ещё не подключена.

        return res.status(503).json({
            success: false,
            code: "AI_NOT_CONFIGURED",
            message:
                "ИИ-чат пока не подключён. Необходимо настроить языковую модель."
        });

    } catch (error) {
        console.error("Ошибка ИИ-чата:", error);

        return res.status(500).json({
            success: false,
            message: "Не удалось обработать запрос."
        });
    }
});

// ======================================
// 3. ЭКСПОРТ МАРШРУТОВ
// ======================================

module.exports = router;
