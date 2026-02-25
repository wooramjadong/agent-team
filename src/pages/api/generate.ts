import type { NextApiRequest, NextApiResponse } from 'next';

interface GenerateResponse {
    success: boolean;
    data?: string;
    error?: string;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<GenerateResponse>
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    try {
        const { pdfBytes } = req.body;

        if (!pdfBytes) {
            return res.status(400).json({ success: false, error: 'PDF data required' });
        }

        // PDF 바이트를 base64로 변환하여 반환
        res.status(200).json({
            success: true,
            data: pdfBytes,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Generation failed',
        });
    }
}
