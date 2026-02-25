'use client';

import React, { useState, useCallback } from 'react';

interface PDFUploaderProps {
    onUploadSuccess: (jobId: string, filename: string) => void;
}

export default function PDFUploader({ onUploadSuccess }: PDFUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        const pdfFile = files.find((f) => f.type === 'application/pdf');

        if (pdfFile) {
            await uploadFile(pdfFile);
        } else {
            alert('PDF 파일만 업로드할 수 있습니다.');
        }
    }, []);

    const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files[0]) {
            await uploadFile(files[0]);
        }
    }, []);

    const uploadFile = async (file: File) => {
        setIsUploading(true);
        setUploadProgress(0);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (data.success) {
                setUploadProgress(100);
                setTimeout(() => {
                    onUploadSuccess(data.jobId, data.filename);
                }, 500);
            } else {
                alert(`업로드 실패: ${data.error}`);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('업로드 중 오류가 발생했습니다.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-8">
            <div className="glass max-w-2xl w-full p-12 animate-fade-in-up">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
                        AI PDF Editor
                    </h1>
                    <p className="text-gray-300 text-lg">
                        PDF를 업로드하면 AI가 이미지와 텍스트를 분석하여 수정할 수 있습니다
                    </p>
                </div>

                <div
                    className={`
            relative border-4 border-dashed rounded-2xl p-16 transition-all duration-300
            ${isDragging
                            ? 'border-blue-400 bg-blue-500/20 scale-105'
                            : 'border-gray-500 hover:border-purple-400'
                        }
            ${isUploading ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
          `}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('file-input')?.click()}
                >
                    <input
                        id="file-input"
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={handleFileSelect}
                    />

                    <div className="text-center">
                        {isUploading ? (
                            <div className="space-y-4">
                                <div className="animate-pulse-slow">
                                    <svg
                                        className="w-24 h-24 mx-auto text-blue-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                        />
                                    </svg>
                                </div>
                                <p className="text-xl font-semibold">업로드 중...</p>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        ) : (
                            <>
                                <svg
                                    className="w-24 h-24 mx-auto mb-6 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                    />
                                </svg>
                                <p className="text-2xl font-semibold mb-2">
                                    PDF 파일을 드래그하거나 클릭하여 선택
                                </p>
                                <p className="text-gray-400">최대 50MB, 약 20페이지까지 지원</p>
                            </>
                        )}
                    </div>
                </div>

                <div className="mt-8 p-6 glass-dark rounded-xl">
                    <h3 className="font-semibold mb-3 text-lg">✨ 지원 기능</h3>
                    <ul className="space-y-2 text-gray-300">
                        <li className="flex items-start">
                            <span className="text-blue-400 mr-2">•</span>
                            <span><strong>수동 편집 모드:</strong> 텍스트와 이미지를 직접 수정</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-purple-400 mr-2">•</span>
                            <span><strong>AI 자동 모드:</strong> AI가 개선 제안을 자동으로 생성</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-pink-400 mr-2">•</span>
                            <span><strong>실시간 미리보기:</strong> 변경 사항을 즉시 확인</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
