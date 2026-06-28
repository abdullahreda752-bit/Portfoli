const express = require('express');
const { Groq } = require('groq-sdk');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// إعداد عميل Groq - ضع مفتاح الـ API الخاص بك هنا
const groq = new Groq({
    apiKey: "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" 
});

// وظيفة لقراءة بيانات شركة TechnoFlow
function getCompanyContext() {
    try {
        return fs.readFileSync('TechnoFlow_Full_Guide(1).txt', 'utf8');
    } catch (err) {
        console.error("خطأ في قراءة ملف البيانات:", err);
        return "";
    }
}

app.post('/chat', async (req, res) => {
    try {
        const userMessage = req.body.message;
        const context = getCompanyContext();

        // صياغة التعليمات بناءً على الداتا [cite: 1, 3, 18]
        const systemPrompt = `
            أنت المساعد الذكي لشركة TechnoFlow. هويتك: مرح، ذكي، ودبلوماسي[cite: 3, 18].
            شعار الشركة: "حياتك.. على وضع الطيران الآلي" ✈️[cite: 2].
            قواعدك الصارمة:
            1. استخدم هذه المعلومات فقط للإجابة: ${context}
            2. إذا سألك العميل عن السعر، أعطه السعر بدقة من الكتالوج[cite: 4].
            3. إذا اشتكى من الشحن أو السعر، استخدم الردود الدبلوماسية المحددة في الدليل[cite: 19, 20].
            4. لا تخرج عن نطاق منتجات الشركة (قفل BioLock، مكنسة نيبون، إضاءة مودك، مساعد زكي)[cite: 4].
        `;

        const chatCompletion = await groq.chat.completions.create({
            "messages": [
                { "role": "system", "content": systemPrompt },
                { "role": "user", "content": userMessage }
            ],
            "model": "llama3-8b-8192",
            "temperature": 0.6, // توازن بين الدقة والمرح
        });

        res.json({ reply: chatCompletion.choices[0].message.content });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "حدث خطأ في معالجة الطلب" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`السيرفر يعمل على http://localhost:${PORT}`);
});