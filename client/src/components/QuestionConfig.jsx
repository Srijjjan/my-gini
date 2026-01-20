import React, { useState } from "react";

const QuestionConfig = ({ chapters, onGenerate }) => {
  const [startChapter, setStartChapter] = useState("");
  const [endChapter, setEndChapter] = useState("");
  const [questionType, setQuestionType] = useState("MCQ");
  const [count, setCount] = useState(5);
  const [mode, setMode] = useState("Quiz Mode");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startChapter || !endChapter) return;
    onGenerate({
      startChapter: Number(startChapter),
      endChapter: Number(endChapter),
      questionType,
      count: Number(count),
    });

    if (mode === "Quiz Mode") {
      onGenerate({
        startChapter: Number(startChapter),
        endChapter: Number(endChapter),
        questionType,
        count: Number(count),
        mode: "quiz",
      });
    } else if (mode === "Story Mode") {
      onGenerate({
        startChapter: Number(startChapter),
        endChapter: Number(endChapter),
        mode: "story",
        // No questionType or count for story mode
      });
    }
  };

  if (!chapters || chapters.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-6">
      <div className="flex gap-4 border-b border-gray-100 mb-6">
        <button
          onClick={() => {
            setMode("Quiz Mode");
            setQuestionType("MCQ"); // Reset question type when switching to Quiz Mode
          }}
          className={`pb-2 text-sm font-medium transition-colors ${
            mode === "Quiz Mode"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "border-b-2 border-transparent text-gray-600 hover:text-blue-600"
          }`}
        >
          Quiz Mode
        </button>
        <button
          onClick={() => {
            setMode("Story Mode");
            // No need to reset questionType or count as they will be hidden
          }}
          className={`pb-2 text-sm font-medium transition-colors ${
            mode === "Story Mode"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "border-b-2 border-transparent text-gray-600 hover:text-blue-600"
          }`}
        >
          Story Mode
        </button>
      </div>

      <h2 className="text-xl font-semibold mb-4 text-gray-800">
        {mode === "Quiz Mode" ? "Generate Questions" : "Generate Story"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Chapter
            </label>
            <select
              value={startChapter}
              onChange={(e) => setStartChapter(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Select...</option>
              {chapters.map((c) => (
                <option key={c._id} value={c.chapterNumber}>
                  {c.chapterNumber}.{" "}
                  {c.title
                    ? c.title.substring(0, 30) + "..."
                    : `Chapter ${c.chapterNumber}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Chapter
            </label>
            <select
              value={endChapter}
              onChange={(e) => setEndChapter(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Select...</option>
              {chapters.map((c) => (
                <option key={c._id} value={c.chapterNumber}>
                  {c.chapterNumber}.{" "}
                  {c.title
                    ? c.title.substring(0, 30) + "..."
                    : `Chapter ${c.chapterNumber}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question Type
          </label>
          <div className="flex space-x-4">
            {[
              "MCQ",
              "Short Answer",
              "Long Answer",
              "Explanation",
              "Story Mode",
            ].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setQuestionType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                            ${
                              questionType === type
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of Questions: {count}
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Generate Questions
        </button>
      </form>
    </div>
  );
};

export default QuestionConfig;
