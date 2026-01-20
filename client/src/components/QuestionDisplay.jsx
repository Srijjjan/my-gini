import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, HelpCircle } from "lucide-react";

const QuestionDisplay = ({ questions, tokenUsage }) => {
  if (!questions || questions.length === 0) return null;

  // Calculate cost based on GPT-4o-mini pricing (as of Jan 2025)
  // Input: $0.15 per 1M tokens, Output: $0.60 per 1M tokens
  const calculateCost = (usage) => {
    if (!usage) return null;
    const inputCost = (usage.prompt_tokens / 1000000) * 0.15;
    const outputCost = (usage.completion_tokens / 1000000) * 0.6;
    const totalCost = inputCost + outputCost;
    return {
      input: inputCost.toFixed(4),
      output: outputCost.toFixed(4),
      total: totalCost.toFixed(4),
    };
  };

  const cost =
    tokenUsage && tokenUsage.total_tokens ? calculateCost(tokenUsage) : null;

  // Guard clause - if no questions, don't render
  if (!questions || questions.length === 0) return null;
  useEffect(() => {
    console.log("tokenUsage", tokenUsage);
  }, [tokenUsage]);
  return (
    <div className="mt-8 space-y-6 pb-20">
      {/* Header with Token Usage */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-green-600" />
            Generated Questions
            <span className="text-sm font-normal text-gray-500">
              ({questions.length} questions)
            </span>
          </h2>
        </div>

        {tokenUsage && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
            <div className="flex flex-col gap-3">
              {/* Token Usage Bar */}
              <div className="flex gap-4 text-xs font-mono bg-gray-900 text-gray-300 p-3 px-4 rounded-lg shadow-inner">
                <span title="Input tokens (context provided)">
                  In:{" "}
                  <span className="text-white font-bold">
                    {tokenUsage?.prompt_tokens?.toLocaleString() || "0"}
                  </span>
                </span>
                <span className="w-px bg-gray-700"></span>
                <span title="Output tokens (generated response)">
                  Out:{" "}
                  <span className="text-white font-bold">
                    {tokenUsage?.completion_tokens?.toLocaleString() || "0"}
                  </span>
                </span>
                <span className="w-px bg-gray-700"></span>
                <span title="Total tokens used" className="text-yellow-400">
                  Total:{" "}
                  <span className="font-bold">
                    {tokenUsage?.total_tokens?.toLocaleString() || "0"}
                  </span>
                </span>
              </div>

              {/* Cost Breakdown */}
              {cost && (
                <div className="flex flex-wrap gap-4 items-center justify-between">
                  <div className="text-xs font-mono bg-green-50 border border-green-200 text-green-700 p-2 px-4 rounded-full shadow-sm flex gap-3">
                    <span>
                      Input: <span className="font-bold">${cost.input}</span>
                    </span>
                    <span>
                      Output: <span className="font-bold">${cost.output}</span>
                    </span>
                    <span className="text-green-800">
                      Total:{" "}
                      <span className="font-bold text-lg">${cost.total}</span>
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">
                    <span className="font-semibold">Model:</span> GPT-4o-mini •
                    <span className="font-semibold"> Cost per 1M tokens:</span>{" "}
                    $0.15 (in) / $0.60 (out)
                  </div>
                </div>
              )}

              {/* Visual Progress Bar */}
              <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${
                      (tokenUsage.prompt_tokens / tokenUsage.total_tokens) * 100
                    }%`,
                  }}
                  title="Input tokens"
                />
                <div
                  className="absolute left-0 top-0 h-full bg-green-500 transition-all duration-500"
                  style={{
                    width: `${
                      (tokenUsage.completion_tokens / tokenUsage.total_tokens) *
                      100
                    }%`,
                    marginLeft: `${
                      (tokenUsage.prompt_tokens / tokenUsage.total_tokens) * 100
                    }%`,
                  }}
                  title="Output tokens"
                />
              </div>
              <div className="flex justify-between text-xs text-gray-600 font-mono">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Input (
                  {(
                    (tokenUsage.prompt_tokens / tokenUsage.total_tokens) *
                    100
                  ).toFixed(1)}
                  %)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Output (
                  {(
                    (tokenUsage.completion_tokens / tokenUsage.total_tokens) *
                    100
                  ).toFixed(1)}
                  %)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {questions.map((q, idx) => (
        <QuestionItem key={idx} question={q} index={idx} />
      ))}
    </div>
  );
};

const QuestionItem = ({ question, index }) => {
  const [showAnswer, setShowAnswer] = useState(false);

  if (question.isStory) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden p-8"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-2xl">✨</span> AI Response
        </h3>
        <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
          {question.content}
        </div>
      </motion.div>
    );
  }

  // Fallback for generic content that might not have isStory flag but has content (safety net)
  if (question.content && !question.question) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden p-8"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-2xl">✨</span> AI Response
        </h3>
        <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
          {question.content}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex gap-4">
          <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full font-bold text-gray-500 text-sm">
            {index + 1}
          </span>
          <div className="flex-grow">
            <h3 className="text-lg font-medium text-gray-800 mb-4">
              {question.question}
            </h3>

            {/* MCQ Options */}
            {question.options && (
              <div className="space-y-2 mb-4">
                {question.options.map((opt, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-4 h-4 rounded-full border border-gray-400"></div>
                    <span className="text-gray-700">{opt}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAnswer(!showAnswer)}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none"
            >
              {showAnswer
                ? "Hide Answer/Explanation"
                : "Show Answer/Explanation"}
            </button>

            {showAnswer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-3 p-4 bg-green-50 rounded-lg text-green-800 flex items-start gap-2"
              >
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-xs uppercase tracking-wider mb-1 opacity-70">
                    Answer / Explanation
                  </span>
                  {question.answer}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuestionDisplay;
