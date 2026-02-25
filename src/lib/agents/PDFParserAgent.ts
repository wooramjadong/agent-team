import { Agent, AgentMessage, AgentTask, PDFPage, TextItem, ImageElement } from './types';

export class PDFParserAgent extends Agent {
    constructor() {
        super('PDFParserAgent');
        console.log('[PDFParserAgent] 초기화됨');
    }

    async handleMessage(message: AgentMessage): Promise<void> {
        console.log(`[PDFParserAgent] 메시지 수신:`, message);
    }

    async processTask(task: AgentTask): Promise<PDFPage[]> {
        console.log(`[PDFParserAgent] 작업 처리 시작:`, task.id);

        // 브라우저 환경 확인
        if (typeof window === 'undefined') {
            console.error('[PDFParserAgent] 서버 환경에서 실행됨 - PDF 파싱은 브라우저에서만 가능');
            throw new Error('PDF 파싱은 브라우저 환경에서만 가능합니다');
        }

        if (typeof document === 'undefined') {
            console.error('[PDFParserAgent] document가 없음');
            throw new Error('document 객체가 필요합니다');
        }

        const { pdfBuffer } = task.data;
        console.log('[PDFParserAgent] PDF 버퍼 크기:', pdfBuffer?.length || 0);

        // PDF.js를 동적으로 import
        const pdfjsLib = await import('pdfjs-dist');

        // Worker 설정
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
        console.log('[PDFParserAgent] PDF.js 버전:', pdfjsLib.version);

        // PDF 로드
        const loadingTask = pdfjsLib.getDocument({ data: pdfBuffer });
        const pdf = await loadingTask.promise;
        console.log('[PDFParserAgent] PDF 로드 완료, 페이지 수:', pdf.numPages);

        const pages: PDFPage[] = [];

        // 각 페이지 처리
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            console.log(`[PDFParserAgent] 페이지 ${pageNum} 처리 중...`);

            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2.0 });

            // 텍스트 추출 (먼저 수행)
            const textContent = await page.getTextContent();
            console.log(`[PDFParserAgent] 페이지 ${pageNum} 텍스트 항목 수:`, textContent.items.length);

            const textItems: TextItem[] = textContent.items
                .filter((item: any) => item.str && item.str.trim().length > 0)
                .map((item: any, index: number) => {
                    const transform = item.transform;
                    const fontSize = Math.sqrt(transform[2] * transform[2] + transform[3] * transform[3]);

                    return {
                        id: `text-${pageNum}-${index}`,
                        content: item.str,
                        x: transform[4],
                        y: viewport.height - transform[5] - fontSize,
                        width: item.width,
                        height: fontSize,
                        fontSize: fontSize,
                        fontFamily: item.fontName || 'sans-serif',
                        color: '#000000',
                    };
                });

            console.log(`[PDFParserAgent] 페이지 ${pageNum} 유효한 텍스트:`, textItems.length);

            // 배경 이미지 렌더링 (텍스트 제외)
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d')!;
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            // 페이지 전체 렌더링
            await page.render({
                canvasContext: context,
                viewport: viewport,
            }).promise;

            // 텍스트 영역을 흰색으로 마스킹 (배경 이미지만 남김)
            context.fillStyle = 'white';
            textItems.forEach((textItem) => {
                const padding = 2;
                context.fillRect(
                    textItem.x - padding,
                    textItem.y - padding,
                    textItem.width + padding * 2,
                    textItem.height + padding * 2
                );
            });

            const imageData = canvas.toDataURL('image/png');

            // 이미지 요소 추출 (TODO: 실제 구현 필요)
            const imageElements: ImageElement[] = [];

            pages.push({
                pageNumber: pageNum,
                width: viewport.width,
                height: viewport.height,
                imageData,
                textContent: textItems,
                imageElements,
            });

            console.log(`[PDFParserAgent] 페이지 ${pageNum} 완료`);
        }

        console.log('[PDFParserAgent] 전체 파싱 완료, 총 페이지:', pages.length);
        return pages;
    }
}
