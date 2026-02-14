import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

interface ParseResponse {
    success: boolean;
    pages?: any[];
    error?: string;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<ParseResponse>
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const { jobId } = req.body;

    if (!jobId) {
        return res.status(400).json({ success: false, error: 'Job ID required' });
    }

    const pdfPath = path.join(process.cwd(), 'uploads', `${jobId}.pdf`);

    if (!fs.existsSync(pdfPath)) {
        return res.status(404).json({ success: false, error: 'PDF not found' });
    }

    try {
        // PDF를 base64로 인코딩하여 클라이언트로 전달
        // 클라이언트에서 PDFParserAgent를 실행
        const pdfBuffer = fs.readFileSync(pdfPath);
        const base64 = pdfBuffer.toString('base64');

        res.status(200).json({
            success: true,
            pages: [], // 클라이언트에서 파싱
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Parse failed',
        });
    }
}
