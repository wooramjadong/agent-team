import { Agent, AgentMessage, AgentTask, PDFPage } from './types';
import { PDFDocument, rgb } from 'pdf-lib';

export class MergerAgent extends Agent {
    constructor() {
        super('MergerAgent');
    }

    async handleMessage(message: AgentMessage): Promise<void> {
        console.log(`[MergerAgent] Received message:`, message);
    }

    async processTask(task: AgentTask): Promise<Uint8Array> {
        console.log(`[MergerAgent] Processing task:`, task.id);

        const { pages, edits }: { pages: PDFPage[]; edits: any[] } = task.data;

        // 새 PDF 생성
        const pdfDoc = await PDFDocument.create();

        for (const pageData of pages) {
            // 페이지 추가
            const page = pdfDoc.addPage([pageData.width, pageData.height]);

            // 배경 이미지 삽입
            const imageBytes = this.base64ToBytes(pageData.imageData);
            const image = await pdfDoc.embedPng(imageBytes);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: pageData.width,
                height: pageData.height,
            });

            // 수정된 텍스트 적용
            const pageEdits = edits.filter(
                (e) => e.pageNumber === pageData.pageNumber && e.type === 'text'
            );

            for (const edit of pageEdits) {
                page.drawText(edit.content, {
                    x: edit.x,
                    y: pageData.height - edit.y - edit.fontSize,
                    size: edit.fontSize,
                    color: this.hexToRgb(edit.color),
                });
            }
        }

        // PDF 바이트 반환
        const pdfBytes = await pdfDoc.save();
        return pdfBytes;
    }

    private base64ToBytes(base64: string): Uint8Array {
        const base64Data = base64.split(',')[1];
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    }

    private hexToRgb(hex: string): any {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            return rgb(
                parseInt(result[1], 16) / 255,
                parseInt(result[2], 16) / 255,
                parseInt(result[3], 16) / 255
            );
        }
        return rgb(0, 0, 0);
    }
}
