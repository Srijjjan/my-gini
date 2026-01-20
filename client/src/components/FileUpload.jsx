import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import { motion } from 'framer-motion';

const FileUpload = ({ onUpload }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  return (
    <motion.div
      {...getRootProps()}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`p-10 border-2 border-dashed rounded-xl cursor-pointer transition-colors duration-200 flex flex-col items-center justify-center h-64
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 bg-white'}`}
    >
      <input {...getInputProps()} />
      <Upload className={`w-12 h-12 mb-4 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
      <p className="text-lg font-medium text-gray-700">
        {isDragActive ? "Drop the PDF here..." : "Drag & Drop PDF here"}
      </p>
      <p className="text-sm text-gray-500 mt-2">or click to select file</p>
    </motion.div>
  );
};

export default FileUpload;
