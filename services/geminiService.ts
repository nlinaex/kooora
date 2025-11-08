import { GoogleGenAI } from "@google/genai";
import { PredictionResult, Source } from '../types';

const getMatchPrediction = async (homeTeam: string, awayTeam:string): Promise<PredictionResult> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    const prompt = `
    بصفتك خبيرًا عالميًا في تحليل مباريات كرة القدم، استخدم أحدث المعلومات المتاحة من بحث Google لتقديم توقع حصري ودقيق جدًا للمباراة التالية. يجب أن يرتكز تحليلك بشكل أساسي على عاملين رئيسيين: (1) تاريخ المواجهات المباشرة بين الفريقين، و (2) الأداء الحالي لكل فريق.

    الفريق المضيف: ${homeTeam}
    الفريق الضيف: ${awayTeam}

    مهمتك هي:
    1. البحث عن نتائج آخر 5 مواجهات مباشرة بين ${homeTeam} و ${awayTeam}.
    2. تحليل هذه المواجهات المباشرة: من الفريق المهيمن تاريخيًا، نتائج المباريات، فارق الأهداف.
    3. البحث عن أداء كل فريق في آخر 5 مباريات لعبها بشكل منفصل (النتائج، الأهداف المسجلة والمستقبلة، المستوى الفني).
    4. دمج التحليلين (المواجهات المباشرة والأداء الحالي) لتقديم توقع شامل ومنطقي.
    5. تقديم توقعك النهائي بناءً على هذا التحليل المزدوج.

    يجب أن تكون إجابتك **حصريًا** كائن JSON صالح، بدون أي نص إضافي قبله أو بعده. يجب أن يتبع الكائن البنية التالية بدقة:
    {
      "winner": "اسم الفريق الفائز أو 'تعادل'",
      "predictedScore": "النتيجة المتوقعة بصيغة 'X-Y'",
      "probabilities": {
        "homeWin": "رقم يمثل احتمالية فوز الفريق المضيف (0-100)",
        "draw": "رقم يمثل احتمالية التعادل (0-100)",
        "awayWin": "رقم يمثل احتمالية فوز الفريق الضيف (0-100)"
      },
      "analysis": "تحليل مفصل وحصري يدمج بين أداء الفريقين في المواجهات المباشرة الأخيرة وأدائهما الحالي في آخر 5 مباريات، وكيف يؤثر ذلك على نتيجة المباراة القادمة."
    }
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
                temperature: 0.3
            },
        });
        
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        const sources: Source[] = groundingMetadata?.groundingChunks
          ?.filter((chunk: any) => chunk.web)
          .map((chunk: any) => ({
            title: chunk.web.title,
            uri: chunk.web.uri,
          })) || [];

        // Clean potential markdown code block fences
        let jsonString = response.text.trim();
        if (jsonString.startsWith('```json')) {
            jsonString = jsonString.substring(7, jsonString.length - 3).trim();
        } else if (jsonString.startsWith('```')) {
            jsonString = jsonString.substring(3, jsonString.length - 3).trim();
        }

        const result: PredictionResult = JSON.parse(jsonString);
        result.sources = sources;
        return result;

    } catch (error) {
        console.error("Error fetching prediction from Gemini API:", error);
        throw new Error("فشل في الحصول على التوقع. قد تكون استجابة النموذج غير متوقعة. يرجى المحاولة مرة أخرى.");
    }
};

export default getMatchPrediction;