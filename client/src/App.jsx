import React, { useState } from "react";

import FileUpload from "./components/FileUpload";
import StoryInput from "./components/StoryInput";

import PromptInput from "./components/PromptInput";
import QuestionDisplay from "./components/QuestionDisplay";
import ChatInterface from "./components/ChatInterface"; // Import new component
import api from "./api";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [step, setStep] = useState("upload"); // upload, config, results, chat
  const [uploadMode, setUploadMode] = useState("pdf"); // 'pdf' or 'story'
  const [loading, setLoading] = useState(false);
  const [bookId, setBookId] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [chatHistory, setChatHistory] = useState([]); // { role, content }
  const [activeContext, setActiveContext] = useState(null); // Store { startChapter, endChapter }
  const [tokenUsage, setTokenUsage] = useState(null);
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setBookId(res.data.bookId);

      // Fetch chapters immediately
      const chapRes = await api.get(`/books/${res.data.bookId}/chapters`);
      setChapters(chapRes.data);
      setStep("config");
    } catch (err) {
      console.error(err);
      setError("Failed to upload PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStorySubmit = async (storyData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post("/upload-story", storyData);
      setBookId(res.data.bookId);

      // Fetch chapters (will be just one)
      const chapRes = await api.get(`/books/${res.data.bookId}/chapters`);
      setChapters(chapRes.data);
      setStep("config");
    } catch (err) {
      console.error(err);
      setError("Failed to process story. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Initial Generation (First prompt from specific inputs)
  const handleGenerate = async (config) => {
    setLoading(true);
    setError(null);

    // Optimistic Update
    const userMsg = {
      role: "user",
      content:
        config.customPrompt ||
        `Generate ${config.count} ${config.questionType} questions.`,
    };
    setChatHistory([userMsg]);
    setActiveContext({
      startChapter: config.startChapter,
      endChapter: config.endChapter,
    });
    setStep("chat"); // Switch to Chat Mode

    try {
      const res = await api.post("/generate-questions", {
        bookId,
        ...config,
        history: [], // First message, no history
      });

      const aiContent = res.data.questions[0].content; // Assuming simplified structure for chat
      const aiMsg = { role: "assistant", content: aiContent };

      setChatHistory((prev) => [...prev, aiMsg]);
      setTokenUsage(res.data.usage);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to generate response.",
      );
      // Revert step if failed (optional, but keeps user in context)
    } finally {
      setLoading(false);
    }
  };

  // Chat Loop (Subsequent prompts)
  const handleChatSend = async (message) => {
    setLoading(true);
    setError(null);

    // Optimistic Update
    const newHistory = [...chatHistory, { role: "user", content: message }];
    setChatHistory(newHistory);

    try {
      // Use preserved context or fallback to single chapter if missing
      const contextStart =
        activeContext?.startChapter || chapters[0]?.chapterNumber || 1;
      const contextEnd = activeContext?.endChapter || contextStart;

      const res = await api.post("/generate-questions", {
        bookId,
        startChapter: contextStart,
        endChapter: contextEnd,
        customPrompt: message,
        questionType: "Custom",
        history: chatHistory,
      });

      const aiContent = res.data.questions[0].content;
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", content: aiContent },
      ]);
      setTokenUsage(res.data.usage);
    } catch (err) {
      console.error(err);
      setError("Failed to get response.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
            AI Knowledge Extractor
          </h1>
          <p className="text-gray-500">
            Upload a book, select chapters, and test your knowledge.
          </p>
        </header>

        {/* Error Notification */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6 text-center text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        {/* Loading Overlay */}
        {loading && step !== "chat" && (
          <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600 font-medium animate-pulse">
                Processing...
              </p>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <AnimatePresence mode="wait">
          {/* Step 1: Upload */}
          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="flex justify-center mb-6">
                <div className="bg-white p-1 rounded-lg border border-gray-200 inline-flex">
                  <button
                    onClick={() => setUploadMode("pdf")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      uploadMode === "pdf"
                        ? "bg-blue-100 text-blue-700 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Upload PDF
                  </button>
                  <button
                    onClick={() => setUploadMode("story")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      uploadMode === "story"
                        ? "bg-blue-100 text-blue-700 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Paste Story
                  </button>
                </div>
              </div>

              {uploadMode === "pdf" ? (
                <FileUpload onUpload={handleUpload} />
              ) : (
                <StoryInput onStorySubmit={handleStorySubmit} />
              )}
            </motion.div>
          )}

          {/* Step 2: Config & View */}
          {step === "config" && (
            <motion.div
              key="config"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <button
                onClick={() => setStep("upload")}
                className="text-sm text-gray-400 hover:text-gray-600 mb-4 flex items-center gap-1"
              >
                ← Upload different file
              </button>

              <div className="max-w-2xl mx-auto">
                <PromptInput chapters={chapters} onGenerate={handleGenerate} />
              </div>
            </motion.div>
          )}

          {/* Step 3: Chat Interface */}
          {step === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setStep("config")}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  ← Back to Config
                </button>
                <button
                  onClick={() => {
                    setStep("upload");
                    setChatHistory([]);
                  }}
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  Start Over
                </button>
              </div>

              <ChatInterface
                history={chatHistory}
                onSend={handleChatSend}
                loading={loading}
                tokenUsage={tokenUsage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
