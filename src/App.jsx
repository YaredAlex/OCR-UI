import { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function App() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
const [seconds, setSeconds] = useState(0);
  const fileInputRef = useRef(null);

 
  const handleFiles = (selectedFiles) => {
    const accepted = Array.from(selectedFiles).filter(file =>
      file.type.startsWith("image/") || file.type === "application/pdf"
    );
    setFiles(prev => [...prev, ...accepted]);
  };

 
  useEffect(() => {
    const newPreviews = files.map(file => {
      if (file.type.startsWith("image/")) {
        return {
          name: file.name,
          type: "image",
          url: URL.createObjectURL(file)
        };
      }
      return {
        name: file.name,
        type: "pdf"
      };
    });

    setPreviews(newPreviews);

    return () => {
      newPreviews.forEach(p => p.url && URL.revokeObjectURL(p.url));
    };
  }, [files]);

 
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  
  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };


  const handleUpload = async () => {
    if (!files.length) return;

    setLoading(true);
    setError(null);
    setResults([]);

    const formData = new FormData();
    files.forEach(file => formData.append("files", file));
const timerId = setInterval(() => {
    setSeconds((prev) => prev + 1);
  }, 1000);
    try {
      const res = await axios.post(
        "http://localhost:8000/ocr",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setResults(res.data.results);
    } catch (err) {
      setError("Failed to process documents");
    } finally {
      clearInterval(timerId);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-lg shadow p-6">

        <h1 className="text-2xl font-bold text-center mb-6">
          OCR Pipeline
        </h1>

        {/* Upload Box */}
        <div
          className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition
            ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"}
          `}
          onClick={() => fileInputRef.current.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />

          <p className="text-gray-600">
            Drag & drop images or PDFs here or
            <span className="text-blue-600 font-semibold"> click to upload</span>
          </p>

          {files.length > 0 && (
            <p className="mt-2 text-sm text-gray-500">
              {files.length} file(s) selected
            </p>
          )}
        </div>

        {/* Preview Thumbnails */}
        {previews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-6">
            {previews.map((preview, index) => (
              <div
                key={index}
                className="relative border rounded-lg p-2 bg-gray-50 w-100"
              >
                {/* Remove Button */}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 text-xs"
                >
                  ✕
                </button>

                {/* Image Preview */}
                {preview.type === "image" ? (
                  <img
                    src={preview.url}
                    alt={preview.name}
                    className="h-55 w-full object-cover rounded"
                  />
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center bg-gray-200 rounded">
                    <span className="text-4xl">📄</span>
                    <p className="text-xs mt-2 truncate px-1">
                      {preview.name}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Process Button */}
        <button
          onClick={handleUpload}
          disabled={!files.length || loading}
          className={`w-full mt-6 py-2 rounded-lg font-semibold transition
            ${!files.length || loading
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 text-white"}
          `}
        >
          {loading ? "Processing..." : "Process Documents"}
        </button>

        {/* Error */}
        {error && (
          <p className="text-red-600 text-center mt-4">{error}</p>
        )}

        {/* Results */}
        <div className="mt-6 space-y-4">
          {results.map((res, idx) => (
            <div key={idx} className="border rounded p-4 bg-gray-50">
              <h3 className="font-semibold mb-2">{res.file}</h3>
              <p>Time taken :{seconds}{" "}seconds</p>
              {res.success ? (
                <pre className="bg-black text-green-400 text-sm p-3 rounded overflow-auto">
                  {JSON.stringify(res.result, null, 2)}
                </pre>
              ) : (
                <p className="text-red-500">{res.error}</p>
              )}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
