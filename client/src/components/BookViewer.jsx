import React, { useState } from 'react';
import { Book as BookIcon, ChevronDown, ChevronRight, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BookViewer = ({ bookId, chapters }) => {
  const [expandedChapter, setExpandedChapter] = useState(null);

  const toggleChapter = (id) => {
    setExpandedChapter(expandedChapter === id ? null : id);
  };

  if (!chapters || chapters.length === 0) {
     return <div className="text-gray-500 italic mt-4">No chapters loaded yet.</div>
  }

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <BookIcon className="w-6 h-6 text-blue-600"/>
        Extracted Chapters
      </h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
        {chapters.map((chapter) => (
          <div key={chapter._id} className="group">
             <button 
                onClick={() => toggleChapter(chapter._id)}
                className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
             >
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 text-blue-700 font-semibold px-2 py-1 rounded text-sm">
                        Ch. {chapter.chapterNumber}
                    </div>
                    <span className="font-medium text-gray-700">
                        {chapter.title || `Chapter ${chapter.chapterNumber}`}
                    </span>
                </div>
                {expandedChapter === chapter._id ? <ChevronDown className="w-5 h-5 text-gray-400"/> : <ChevronRight className="w-5 h-5 text-gray-400"/>}
             </button>
             
             <AnimatePresence>
               {expandedChapter === chapter._id && (
                 <motion.div 
                   initial={{ height: 0, opacity: 0 }}
                   animate={{ height: "auto", opacity: 1 }}
                   exit={{ height: 0, opacity: 0 }}
                   className="overflow-hidden bg-gray-50 border-t border-gray-100"
                 > 
                    <div className="p-6 text-sm text-gray-600 leading-relaxed font-serif">
                       <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-gray-400 mb-2">
                          <FileText className="w-3 h-3"/> Preview Content
                       </div>
                       {/* We don't have full content here in list view usually, but if we did: */}
                       It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout...
                       (Content preview not loaded for optimization)
                    </div>
                 </motion.div>
               )}
             </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookViewer;
