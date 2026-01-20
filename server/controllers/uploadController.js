// uploadController.js
const Book = require("../models/Book");
const Chapter = require("../models/Chapter");
const fs = require("fs");
const pdf = require("pdf-parse");

// Helper to sanitize text
const sanitizeSync = (text) => text.replace(/\0/g, "");

const uploadPDF = async (req, res) => {
  let filePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { originalname, path: uploadPath } = req.file;
    filePath = uploadPath;

    // 1. Create Book Entry
    const newBook = new Book({
      filename: originalname,
      path: filePath,
    });
    const savedBook = await newBook.save();

    // 2. Read PDF Buffer
    const dataBuffer = fs.readFileSync(filePath);

    // 3. Extract Text
    const data = await pdf(dataBuffer);
    const fullText = sanitizeSync(data.text);

    console.log(`[Processing] File: ${originalname}`);
    console.log(`[Processing] Total Text Length: ${fullText.length}`);

    // 4. Split into Chapters
    // Strategy: Try multiple patterns to detect chapters.

    let matches = [];

    // Strategy A: Explicit "Chapter X" or "Unit X" (Case insensitive)
    // Matches: "Chapter 1", "CHAPTER 1", "Unit 1", "UNIT 1"
    const explicitRegex = /(?:^|\n)(?:CHAPTER|Chapter|UNIT|Unit)\s+(\d+)/gim;
    let rawMatches = [...fullText.matchAll(explicitRegex)];

    matches = rawMatches
      .filter((m) => {
        const lineEnd = fullText.indexOf("\n", m.index + 1);
        const lineLength = lineEnd !== -1 ? lineEnd - m.index : 100;
        return lineLength < 80; // Title shouldn't be a whole paragraph
      })
      .map((m) => ({
        index: m.index,
        chapterNum: parseInt(m[1]),
        titleMatch: m[0].trim(),
      }));

    // Strategy B: "1. Title" Pattern (Common in textbooks)
    // Only use if Strategy A failed to find multiple chapters
    if (matches.length < 2) {
      console.log(
        "[Processing] 'Chapter X' pattern failed, trying '1. Title' pattern...",
      );
      // Matches: "1. Introduction", "2. The World", etc.
      // Constraint: Starts with number, dot, space, capital letter.
      const numberTitleRegex =
        /(?:^|\n)(\d+)\.\s+([A-Z][\w\s\-,:']+)(?:\r?\n|$)/gm;
      rawMatches = [...fullText.matchAll(numberTitleRegex)];

      const potentialMatches = rawMatches
        .filter((m) => {
          const lineEnd = fullText.indexOf("\n", m.index + 1);
          const lineLength = lineEnd !== -1 ? lineEnd - m.index : 100;
          return lineLength < 100 && lineLength > 5; // Reasonable title length
        })
        .map((m) => ({
          index: m.index,
          chapterNum: parseInt(m[1]),
          titleMatch: m[0].trim(),
        }));

      // Basic heuristic: check if we found a good number of chapters (e.g. > 2) or if numbers are sequential
      if (potentialMatches.length >= 2) {
        matches = potentialMatches;
      }
    }

    console.log(`[Processing] Detected Chapters: ${matches.length}`);

    let chaptersToSave = [];

    if (matches.length === 0) {
      chaptersToSave.push({
        bookId: savedBook._id,
        chapterNumber: 1,
        title: "Full Content",
        content: fullText,
      });
    } else {
      for (let i = 0; i < matches.length; i++) {
        const start = matches[i].index;
        const end = matches[i + 1] ? matches[i + 1].index : fullText.length;
        const content = fullText.substring(start, end).trim();

        const firstLineEnd = content.indexOf("\n");
        const titleLine =
          firstLineEnd !== -1
            ? content.substring(0, firstLineEnd)
            : "Chapter " + matches[i].chapterNum;

        chaptersToSave.push({
          bookId: savedBook._id,
          chapterNumber: matches[i].chapterNum,
          title: titleLine.substring(0, 100),
          content: content,
        });
      }
    }

    // Bulk insert chapters
    await Chapter.insertMany(chaptersToSave);

    console.log(
      `[Processing] Processed & Saved ${chaptersToSave.length} chapters.`,
    );
    chaptersToSave.forEach((c) =>
      console.log(` - Ch ${c.chapterNumber}: ${c.title}`),
    );

    res.status(201).json({
      message: "Book processed successfully",
      bookId: savedBook._id,
      chaptersCount: chaptersToSave.length,
    });
  } catch (error) {
    console.error("[Error]", error);

    // Cleanup on failure
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(500).json({
      message: "Server Error processing PDF",
      error: error.message,
    });
  }
};

const uploadStory = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    // 1. Create Book Entry
    const newBook = new Book({
      filename: title,
      path: null, // No file path for manually entered stories
    });
    const savedBook = await newBook.save();

    // 2. Create Chapter (Single chapter for the whole story)
    const newChapter = new Chapter({
      bookId: savedBook._id,
      chapterNumber: 1,
      title: title,
      content: content,
    });

    await newChapter.save();

    res.status(201).json({
      message: "Story processed successfully",
      bookId: savedBook._id,
      chaptersCount: 1,
    });
  } catch (error) {
    console.error("[Error] uploadStory:", error);
    res
      .status(500)
      .json({ message: "Error saving story", error: error.message });
  }
};

const getBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ uploadDate: -1 });
    res.json(books);
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({ message: "Error fetching books" });
  }
};

const getBookChapters = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid book ID" });
    }

    const chapters = await Chapter.find({ bookId: id }, "chapterNumber title");

    if (chapters.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(chapters);
  } catch (error) {
    console.error("[Error]", error);
    res.status(500).json({ message: "Error fetching chapters" });
  }
};

module.exports = {
  uploadPDF,
  uploadStory,
  getBooks,
  getBookChapters,
};

// ============================================
// routes/uploadRoutes.js
// ============================================
