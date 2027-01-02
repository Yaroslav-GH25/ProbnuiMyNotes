
const express = require("express");

const router = express.Router();

router.post(
    "/transcribe",
    express.raw({
        type: "audio/*",
        limit: "25mb"
    }),
    (req, res) => {

        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Аудиозапись не получена."
            });
        }

        console.log(
            "Аудиозапись получена. Размер:",
            req.body.length,
            "байт"
        );

        return res.json({
            success: true,
            received: true,
            message: "Аудиозапись успешно получена сервером.",
            size: req.body.length
        });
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
