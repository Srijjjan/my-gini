const Chapter = require("../models/Chapter");
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // User must set this in .env
});

const generateQuestions = async (req, res) => {
  try {
    const {
      bookId,
      startChapter,
      endChapter,
      questionType = "Custom", // Default
      count = 5, // Default
      customPrompt,
      history = [], // Array of { role: "user" | "assistant", content: string }
    } = req.body;

    if (!bookId || !startChapter || !endChapter) {
      console.log("[Error] Missing fields:", {
        bookId,
        startChapter,
        endChapter,
      });
      return res.status(400).json({ message: "Missing required fields" });
    }

    console.log("[Info] Fetching chapters for:", {
      bookId,
      startChapter,
      endChapter,
    });
    console.log("[Info] API Key Present:", !!process.env.OPENAI_API_KEY);

    // 1. Fetch relevant chapters
    const chapters = await Chapter.find({
      bookId,
      chapterNumber: { $gte: startChapter, $lte: endChapter },
    }).sort({ chapterNumber: 1 });

    console.log("[Info] Chapters found:", chapters.length);

    if (chapters.length === 0) {
      console.log("[Error] No chapters found");
      return res
        .status(404)
        .json({ message: "No chapters found in this range" });
    }

    let combinedText = chapters
      .map((c) => `Chapter ${c.chapterNumber}: ${c.title}\n${c.content}`)
      .join("\n\n");

    // Simple truncation to avoid error if text is massive (e.g. 100k+ chars)
    const MAX_CHARS = 50000;
    if (combinedText.length > MAX_CHARS) {
      combinedText =
        combinedText.substring(0, MAX_CHARS) + "\n...[Content Truncated]...";
    }

    // 3. Construct Prompt
    let systemInstruction =
      "You are a helpful AI assistant. Analyze the provided content and respond to the user's prompt. " +
      "STRICT RULE: usage of outside knowledge is FORBIDDEN. " +
      "If the user asks about a specific topic, event, or chapter NOT present in the provided content, " +
      "you MUST respond with exactly: '[out of syllabus]'. " +
      "Do NOT explain why. Do NOT provide an answer from your own knowledge.";

    // If it's a specific question type request (not custom), enforce JSON
    if (questionType !== "Custom" && questionType !== "Story Mode") {
      systemInstruction +=
        " You MUST output the response in valid JSON format with a 'questions' array.";
    }

    let messages = [
      {
        role: "system",
        content: systemInstruction,
      },
      {
        role: "user",
        content: `Content:
${combinedText}`,
      },
    ];

    // Append history (Last 8 messages max)
    if (history && Array.isArray(history)) {
      const recentHistory = history.slice(-8);
      messages = messages.concat(recentHistory);
    }

    // Append current prompt
    messages.push({
      role: "user",
      content: `User Prompt: ${customPrompt || `Generate ${count} ${questionType} questions.`}`,
    });

    // 4. Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages,
    });

    const content = completion.choices[0].message.content;

    // Naively try to parse JSON if possible, otherwise return as text string
    let finalQuestions = [];
    try {
      const parsed = JSON.parse(content);
      // data normalization for frontend
      if (parsed.questions) finalQuestions = parsed.questions;
      else if (parsed.story)
        finalQuestions = [{ isStory: true, content: parsed.story }];
      else
        finalQuestions = [
          { isStory: true, content: JSON.stringify(parsed, null, 2) },
        ];
    } catch (e) {
      // Not JSON, just return raw text
      finalQuestions = [{ isStory: true, content: content }];
    }

    const usage = completion.usage;

    console.log("[OpenAI Usage]", usage);

    res.json({
      questions: finalQuestions,
      usage,
    });
  } catch (error) {
    console.error("AI Generation Error:", error);
    res
      .status(500)
      .json({ message: "Error generating questions", error: error.message });
  }
};

module.exports = { generateQuestions };
