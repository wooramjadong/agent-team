import { Agent, AgentMessage, AgentTask, EditRequest } from './types';

export class ImageEditorAgent extends Agent {
    constructor() {
        super('ImageEditorAgent');
    }

    async handleMessage(message: AgentMessage): Promise<void> {
        console.log(`[ImageEditorAgent] Received message:`, message);
    }

    async processTask(task: AgentTask): Promise<any> {
        console.log(`[ImageEditorAgent] Processing task:`, task.id);

        const { editRequest }: { editRequest: EditRequest } = task.data;
        const { changes } = editRequest;

        // 이미지 편집 로직
        // 예: 필터 적용, 크기 조정, 교체 등

        if (changes.filter) {
            return await this.applyFilter(changes.imageData, changes.filter);
        }

        if (changes.replace) {
            return { imageData: changes.newImageData };
        }

        if (changes.resize) {
            return await this.resizeImage(changes.imageData, changes.resize);
        }

        return { imageData: changes.imageData };
    }

    private async applyFilter(imageData: string, filter: any): Promise<any> {
        // 필터 적용 로직 (Canvas API 사용)
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        const img = new Image();
        img.src = imageData;

        await new Promise((resolve) => {
            img.onload = resolve;
        });

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // 필터 적용
        if (filter.brightness !== undefined) {
            ctx.filter = `brightness(${filter.brightness}%)`;
            ctx.drawImage(canvas, 0, 0);
        }

        if (filter.contrast !== undefined) {
            ctx.filter = `contrast(${filter.contrast}%)`;
            ctx.drawImage(canvas, 0, 0);
        }

        return { imageData: canvas.toDataURL('image/png') };
    }

    private async resizeImage(imageData: string, resize: { width: number; height: number }): Promise<any> {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        const img = new Image();
        img.src = imageData;

        await new Promise((resolve) => {
            img.onload = resolve;
        });

        canvas.width = resize.width;
        canvas.height = resize.height;
        ctx.drawImage(img, 0, 0, resize.width, resize.height);

        return { imageData: canvas.toDataURL('image/png') };
    }
}
