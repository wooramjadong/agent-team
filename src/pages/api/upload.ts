import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
    api: {
        bodyParser: false,
    },
};

interface UploadResponse {
    success: boolean;
    jobId?: string;
    filename?: string;
    error?: string;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<UploadResponse>
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const uploadDir = path.join(process.cwd(), 'uploads');

    // uploads 디렉토리 생성
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    const form = formidable({
        uploadDir,
        keepExtensions: true,
        maxFileSize: 50 * 1024 * 1024, // 50MB
        filter: ({ mimetype }) => {
            return mimetype === 'application/pdf' || false;
        },
    });

    form.parse(req, (err, fields, files) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }

        const file = Array.isArray(files.file) ? files.file[0] : files.file;

        if (!file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        // Job ID 생성
        const jobId = `job-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        const newPath = path.join(uploadDir, `${jobId}.pdf`);

        // 파일 이름 변경
        fs.renameSync(file.filepath, newPath);

        res.status(200).json({
            success: true,
            jobId,
            filename: file.originalFilename || 'document.pdf',
        });
    });
}
