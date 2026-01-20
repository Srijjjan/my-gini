import React, { useState } from "react";
import { Sparkles, Send } from "lucide-react";

const PromptInput = ({ chapters, onGenerate }) => {
  const [prompt, setPrompt] = useState("");
  const [startChapter, setStartChapter] = useState("");
  // const [endChapter, setEndChapter] = useState(""); // No longer used separately

  const handleSubmit = (e) => {
    e.preventDefault();
    // Default to first chapter if not selected
    const start = startChapter
      ? Number(startChapter)
      : chapters[0]?.chapterNumber;
    const end = start; // Single chapter mode

    onGenerate({
      startChapter: start,
      endChapter: end,
      customPrompt: prompt,
      questionType: "Custom",
    });
  };

  if (!chapters || chapters.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-6 sticky top-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-blue-600" />
        Ask AI
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Single Chapter Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Select Chapter
          </label>
          <select
            value={startChapter}
            onChange={(e) => setStartChapter(e.target.value)}
            className="w-full p-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">Select a Chapter</option>
            {chapters.map((c) => (
              <option key={c._id} value={c.chapterNumber}>
                Chapter {c.chapterNumber}:{" "}
                {c.title ? c.title.substring(0, 40) : "Untitled"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What should I do with this content?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Generate 5 quiz questions, Summarize the key points, Rewrite as a fairytale..."
            className="w-full p-3 h-32 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none text-base"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          Generate Response
        </button>
      </form>
    </div>
  );
};

export default PromptInput;
