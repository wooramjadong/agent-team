'use client';

import React, { useState, useEffect } from 'react';
import { getAgentCoordinator, PDFPage, AIEditSuggestion } from '@/lib/agents';

interface PDFEditorProps {
    jobId: string;
    filename: string;
}

type EditMode = 'manual' | 'ai';
type ToolMode = 'text' | 'image';

export default function PDFEditor({ jobId, filename }: PDFEditorProps) {
    const [pages, setPages] = useState<PDFPage[]>([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [editMode, setEditMode] = useState<EditMode>('manual');
    const [toolMode, setToolMode] = useState<ToolMode>('text');
    const [isLoading, setIsLoading] = useState(true);
    const [aiSuggestions, setAiSuggestions] = useState<AIEditSuggestion[]>([]);
    const [edits, setEdits] = useState<any[]>([]);
    const [selectedElement, setSelectedElement] = useState<string | null>(null);

    useEffect(() => {
        loadPDF();
    }, [jobId]);

    const loadPDF = async () => {
        try {
            setIsLoading(true);
            console.log('[PDFEditor] PDF 로딩 시작, jobId:', jobId);

            // PDF 데이터 가져오기
            const response = await fetch(`/api/getPDF?jobId=${jobId}`);
            const data = await response.json();

            console.log('[PDFEditor] API 응답:', data);

            if (!data.success) {
                throw new Error(data.error);
            }

            if (!data.data) {
                throw new Error('PDF 데이터가 없습니다');
            }

            console.log('[PDFEditor] PDF 파싱 시작');

            // PDF 파싱
            const pdfBuffer = Uint8Array.from(atob(data.data), c => c.charCodeAt(0));
            console.log('[PDFEditor] PDF 버퍼 크기:', pdfBuffer.length);

            const coordinator = getAgentCoordinator();

            const parsedPages = await coordinator.executeTask({
                id: `parse-${Date.now()}`,
                type: 'parse',
                status: 'pending',
                data: { pdfBuffer },
            });

            console.log('[PDFEditor] 파싱된 페이지 수:', parsedPages.length);
            console.log('[PDFEditor] 첫 페이지 텍스트 수:', parsedPages[0]?.textContent?.length || 0);

            setPages(parsedPages);
        } catch (error) {
            console.error('[PDFEditor] PDF 로딩 실패:', error);
            alert(`PDF를 불러오는데 실패했습니다: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsLoading(false);
        }
    };

    const requestAISuggestions = async () => {
        try {
            const coordinator = getAgentCoordinator();
            const suggestions = await coordinator.executeTask({
                id: `ai-suggest-${Date.now()}`,
                type: 'ai-suggest',
                status: 'pending',
                data: { pages, mode: 'all' },
            });

            setAiSuggestions(suggestions);
        } catch (error) {
            console.error('AI 제안 실패:', error);
        }
    };

    const applyAISuggestion = (suggestion: AIEditSuggestion) => {
        const page = pages.find(p =>
            p.textContent.some(t => t.id === suggestion.elementId) ||
            p.imageElements.some(i => i.id === suggestion.elementId)
        );

        if (!page) return;

        const edit = {
            pageNumber: page.pageNumber,
            elementId: suggestion.elementId,
            type: suggestion.type,
            changes: { content: suggestion.suggestion },
        };

        setEdits([...edits, edit]);
    };

    const handleTextEdit = (elementId: string, newContent: string) => {
        const page = pages[currentPage];
        const edit = {
            pageNumber: page.pageNumber,
            elementId,
            type: 'text',
            changes: { content: newContent },
        };

        setEdits([...edits, edit]);
    };

    const generateFinalPDF = async () => {
        try {
            const coordinator = getAgentCoordinator();
            const pdfBytes = await coordinator.executeTask({
                id: `merge-${Date.now()}`,
                type: 'merge',
                status: 'pending',
                data: { pages, edits },
            });

            // PDF 다운로드
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `edited-${filename}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('PDF 생성 실패:', error);
            alert('PDF 생성에 실패했습니다.');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-pulse-slow mb-4">
                        <div className="w-16 h-16 mx-auto border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-xl">PDF 분석 중...</p>
                </div>
            </div>
        );
    }

    const currentPageData = pages[currentPage];

    return (
        <div className="min-h-screen p-8">
            {/* 헤더 */}
            <div className="glass mb-8 p-6 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">{filename}</h2>
                    <p className="text-gray-400">{pages.length} 페이지</p>
                </div>

                <div className="flex gap-4">
                    {/* 모드 선택 */}
                    <div className="flex gap-2 bg-black/30 p-2 rounded-xl">
                        <button
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${editMode === 'manual'
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                : 'text-gray-400 hover:text-white'
                                }`}
                            onClick={() => setEditMode('manual')}
                        >
                            수동 편집
                        </button>
                        <button
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${editMode === 'ai'
                                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white'
                                : 'text-gray-400 hover:text-white'
                                }`}
                            onClick={() => {
                                setEditMode('ai');
                                if (aiSuggestions.length === 0) {
                                    requestAISuggestions();
                                }
                            }}
                        >
                            AI 자동
                        </button>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={generateFinalPDF}
                    >
                        PDF 생성
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* 메인 편집 영역 */}
                <div className="col-span-8">
                    <div className="glass p-8">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    className="btn-secondary px-4 py-2"
                                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                                    disabled={currentPage === 0}
                                >
                                    ← 이전
                                </button>
                                <span className="text-lg font-semibold">
                                    {currentPage + 1} / {pages.length}
                                </span>
                                <button
                                    className="btn-secondary px-4 py-2"
                                    onClick={() => setCurrentPage(Math.min(pages.length - 1, currentPage + 1))}
                                    disabled={currentPage === pages.length - 1}
                                >
                                    다음 →
                                </button>
                            </div>

                            {editMode === 'manual' && (
                                <div className="flex gap-2">
                                    <button
                                        className={`px-4 py-2 rounded-lg ${toolMode === 'text' ? 'bg-blue-600' : 'bg-gray-700'
                                            }`}
                                        onClick={() => setToolMode('text')}
                                    >
                                        텍스트
                                    </button>
                                    <button
                                        className={`px-4 py-2 rounded-lg ${toolMode === 'image' ? 'bg-blue-600' : 'bg-gray-700'
                                            }`}
                                        onClick={() => setToolMode('image')}
                                    >
                                        이미지
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* PDF 페이지 미리보기 */}
                        <div className="bg-white rounded-lg p-4 relative overflow-hidden">
                            {/* 배경 이미지 (텍스트 제외) */}
                            <img
                                src={currentPageData?.imageData}
                                alt={`Page ${currentPage + 1}`}
                                className="w-full"
                            />

                            {/* 디버그: 텍스트 개수 표시 */}
                            <div className="absolute top-2 right-2 bg-black/70 text-white px-3 py-1 rounded text-sm">
                                텍스트: {currentPageData?.textContent?.length || 0}개
                            </div>

                            {/* 텍스트 레이어 오버레이 - 항상 표시 */}
                            {currentPageData?.textContent.map((text) => (
                                <div
                                    key={text.id}
                                    className={`absolute ${editMode === 'manual' && toolMode === 'text'
                                            ? 'border-2 border-blue-400/50 hover:border-blue-400 cursor-pointer bg-blue-500/10'
                                            : 'hover:bg-yellow-200/20'
                                        }`}
                                    style={{
                                        left: `${text.x}px`,
                                        top: `${text.y}px`,
                                        width: `${text.width}px`,
                                        height: `${text.height}px`,
                                        fontSize: `${text.fontSize}px`,
                                        fontFamily: text.fontFamily,
                                        color: text.color,
                                        lineHeight: `${text.height}px`,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                    }}
                                    onClick={() => {
                                        if (editMode === 'manual' && toolMode === 'text') {
                                            setSelectedElement(text.id);
                                        }
                                    }}
                                >
                                    {/* 선택되지 않은 텍스트 - 항상 표시 */}
                                    {selectedElement !== text.id && (
                                        <span className="select-none">{text.content}</span>
                                    )}
                                    {/* 선택된 텍스트는 편집 가능 */}
                                    {selectedElement === text.id && (
                                        <input
                                            type="text"
                                            className="w-full h-full bg-white/80 border-2 border-blue-500 outline-none px-1"
                                            style={{
                                                fontSize: `${text.fontSize}px`,
                                                fontFamily: text.fontFamily,
                                                color: text.color,
                                            }}
                                            defaultValue={text.content}
                                            onChange={(e) => handleTextEdit(text.id, e.target.value)}
                                            onBlur={() => setSelectedElement(null)}
                                            autoFocus
                                        />
                                    )}
                                </div>
                            ))}

                            {/* 이미지 오버레이 (편집 가능) */}
                            {editMode === 'manual' && toolMode === 'image' && currentPageData?.imageElements.map((img) => (
                                <div
                                    key={img.id}
                                    className="absolute border-2 border-green-400/50 hover:border-green-400 cursor-pointer bg-green-500/10"
                                    style={{
                                        left: `${img.x}px`,
                                        top: `${img.y}px`,
                                        width: `${img.width}px`,
                                        height: `${img.height}px`,
                                    }}
                                    onClick={() => setSelectedElement(img.id)}
                                >
                                    <img src={img.data} alt="Element" className="w-full h-full object-contain" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 사이드바 */}
                <div className="col-span-4">
                    {editMode === 'manual' ? (
                        <div className="glass p-6">
                            <h3 className="text-xl font-bold mb-4">수동 편집</h3>
                            {selectedElement ? (
                                <div>
                                    <p className="text-gray-400 mb-4">선택된 요소를 편집하세요</p>
                                    <textarea
                                        className="w-full p-3 bg-black/30 border border-gray-600 rounded-lg text-white"
                                        rows={4}
                                        placeholder="텍스트 입력..."
                                        onChange={(e) => handleTextEdit(selectedElement, e.target.value)}
                                    />
                                </div>
                            ) : (
                                <p className="text-gray-400">편집할 요소를 선택하세요</p>
                            )}
                        </div>
                    ) : (
                        <div className="glass p-6">
                            <h3 className="text-xl font-bold mb-4">AI 제안</h3>
                            {aiSuggestions.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 mb-4">AI가 개선 제안을 생성 중...</p>
                                    <div className="animate-pulse-slow">
                                        <div className="w-12 h-12 mx-auto border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {aiSuggestions.map((suggestion, index) => (
                                        <div key={index} className="glass-dark p-4 rounded-lg">
                                            <div className="flex items-start justify-between mb-2">
                                                <span className="text-sm text-gray-400">{suggestion.type}</span>
                                                <span className="text-xs bg-green-600 px-2 py-1 rounded">
                                                    {Math.round(suggestion.confidence * 100)}%
                                                </span>
                                            </div>
                                            <p className="text-sm mb-2">{suggestion.reason}</p>
                                            <button
                                                className="w-full btn-primary py-2 text-sm"
                                                onClick={() => applyAISuggestion(suggestion)}
                                            >
                                                적용하기
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 편집 히스토리 */}
                    <div className="glass p-6 mt-4">
                        <h3 className="text-xl font-bold mb-4">편집 히스토리</h3>
                        <div className="space-y-2">
                            {edits.length === 0 ? (
                                <p className="text-gray-400 text-sm">아직 편집 내역이 없습니다</p>
                            ) : (
                                edits.map((edit, index) => (
                                    <div key={index} className="text-sm glass-dark p-2 rounded">
                                        <span className="text-blue-400">페이지 {edit.pageNumber}</span>
                                        <span className="text-gray-400 mx-2">•</span>
                                        <span>{edit.type} 수정</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
