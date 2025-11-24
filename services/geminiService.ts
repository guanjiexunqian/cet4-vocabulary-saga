import { GoogleGenAI, Type } from "@google/genai";
import { WordChallenge } from "../types";

// Fallback data optimized for CET-4 context
const FALLBACK_WORDS: WordChallenge[] = [
  {
    word: "Ambiguous",
    pronunciation: "/æmˈbɪɡjuəs/",
    correctMeaning: "模棱两可的",
    wrongMeanings: ["雄心勃勃的", "极其愤怒的", "透明可见的"],
    exampleSentence: "The instructions were ambiguous, leading to confusion."
  },
  {
    word: "Dilemma",
    pronunciation: "/dɪˈlemə/",
    correctMeaning: "进退两难的困境",
    wrongMeanings: ["珍贵的宝石", "戏剧性的事件", "外交关系"],
    exampleSentence: "She faced a difficult dilemma: stay or leave."
  },
  {
    word: "Inevitable",
    pronunciation: "/ɪnˈevɪtəbl/",
    correctMeaning: "不可避免的",
    wrongMeanings: ["无价值的", "发明创造的", "可邀请的"],
    exampleSentence: "Change is inevitable in life."
  }
];

export const generateWordBatch = async (difficulty: number): Promise<WordChallenge[]> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found, using fallback data.");
    return FALLBACK_WORDS;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prompt optimized for CET-4 and Chinese context
  const prompt = `生成 5 个适合中国大学生英语四级 (CET-4) 考试的英语单词挑战。
  难度等级: ${difficulty} (1-10).
  
  要求:
  1. word: 英语单词。
  2. pronunciation: IPA 音标。
  3. correctMeaning: 准确的中文释义 (CET-4 常见考法)。
  4. wrongMeanings: 3个错误的中文释义 (看起来像真的，具有干扰性)。
  5. exampleSentence: 包含该单词的简短英文例句。
  
  输出必须是合法的 JSON 数组。`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一个专业的英语四级出题老师。你只输出标准的 JSON 格式，不要包含 Markdown 标记。",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              pronunciation: { type: Type.STRING },
              correctMeaning: { type: Type.STRING },
              wrongMeanings: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              exampleSentence: { type: Type.STRING }
            },
            required: ["word", "pronunciation", "correctMeaning", "wrongMeanings", "exampleSentence"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");

    const data = JSON.parse(jsonText) as WordChallenge[];
    return data;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return [...FALLBACK_WORDS].sort(() => Math.random() - 0.5);
  }
};
