import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

interface GetPDFResponse {
    success: boolean;
    data?: string;
    error?: string;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<GetPDFResponse>
) {
    if (req.method !== 'GET') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const { jobId } = req.query;

    if (!jobId || typeof jobId !== 'string') {
        return res.status(400).json({ success: false, error: 'Job ID required' });
    }

    const pdfPath = path.join(process.cwd(), 'uploads', `${jobId}.pdf`);

    if (!fs.existsSync(pdfPath)) {
        return res.status(404).json({ success: false, error: 'PDF not found' });
    }

    try {
        const pdfBuffer = fs.readFileSync(pdfPath);
        const base64 = pdfBuffer.toString('base64');

        res.status(200).json({
            success: true,
            data: base64,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to read PDF',
        });
    }
}
