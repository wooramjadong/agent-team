'use client';

import { useState } from 'react';
import PDFUploader from '@/components/PDFUploader';
import PDFEditor from '@/components/PDFEditor';

export default function Home() {
    const [jobId, setJobId] = useState<string | null>(null);
    const [filename, setFilename] = useState<string>('');
    const [stage, setStage] = useState<'upload' | 'edit'>('upload');

    const handleUploadSuccess = (newJobId: string, newFilename: string) => {
        setJobId(newJobId);
        setFilename(newFilename);
        setStage('edit');
    };

    const handleReset = () => {
        setJobId(null);
        setFilename('');
        setStage('upload');
    };

    return (
        <main>
            {stage === 'upload' ? (
                <PDFUploader onUploadSuccess={handleUploadSuccess} />
            ) : jobId ? (
                <div>
                    <div className="fixed top-4 left-4 z-50">
                        <button
                            className="btn-secondary px-4 py-2 text-sm"
                            onClick={handleReset}
                        >
                            ← 새 PDF 업로드
                        </button>
                    </div>
                    <PDFEditor jobId={jobId} filename={filename} />
                </div>
            ) : null}
        </main>
    );
}
