
import React, { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const FileUpload = ({ onDataLoaded }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const processFile = async (file) => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);

            if (jsonData.length === 0) {
                throw new Error("The file appears to be empty.");
            }

            onDataLoaded(jsonData);
        } catch (err) {
            console.error(err);
            setError(`Failed to process file: ${err.message || "Unknown error"}`);
        } finally {
            setIsLoading(false);
        }
    };

    const onDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    }, []);

    const onFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto mt-10">
            <div
                className={`card flex flex-col items-center justify-center p-12 text-center border-2 border-dashed transition-all
          ${isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-gray-300 hover:border-primary/50'}
        `}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                style={{ minHeight: '400px', cursor: 'pointer' }}
                onClick={() => document.getElementById('fileInput').click()}
            >
                <input
                    type="file"
                    id="fileInput"
                    className="hidden"
                    accept=".xlsx, .xls, .csv"
                    onChange={onFileChange}
                />

                {isLoading ? (
                    <div className="flex flex-col items-center animate-fade-in">
                        <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Processing Results...</h3>
                        <p className="text-gray-500">Calculating grades and ranking students</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center animate-fade-in">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                            <Upload className="w-10 h-10 text-primary" />
                        </div>

                        <h2 className="text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                            Upload Exam Results
                        </h2>

                        <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
                            Drag and drop your spreadsheet here, or click to browse.
                            <br />
                            <span className="text-sm opacity-75">Supports .xlsx, .xls, .csv</span>
                        </p>

                        <button className="btn btn-primary text-lg px-8 py-4 shadow-lg shadow-primary/20">
                            <FileSpreadsheet className="w-5 h-5" />
                            Select File
                        </button>
                    </div>
                )}

                {error && (
                    <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 animate-fade-in">
                        <AlertCircle className="w-5 h-5" />
                        {error}
                    </div>
                )}
            </div>

            <div className="mt-8 text-center text-sm text-gray-400">
                <p>Ensure your file has columns for Student details and Subjects.</p>
                <p>Grades should be standard KCSE formats (A, A-, etc).</p>
            </div>
        </div>
    );
};

export default FileUpload;
