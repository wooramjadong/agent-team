import { Agent, AgentMessage, AgentTask, EditRequest } from './types';

export class TextEditorAgent extends Agent {
    constructor() {
        super('TextEditorAgent');
    }

    async handleMessage(message: AgentMessage): Promise<void> {
        console.log(`[TextEditorAgent] Received message:`, message);
    }

    async processTask(task: AgentTask): Promise<any> {
        console.log(`[TextEditorAgent] Processing task:`, task.id);

        const { editRequest }: { editRequest: EditRequest } = task.data;
        const { changes } = editRequest;

        // 텍스트 편집 결과 반환
        return {
            elementId: editRequest.elementId,
            content: changes.content || changes.text,
            fontSize: changes.fontSize,
            fontFamily: changes.fontFamily,
            color: changes.color,
            x: changes.x,
            y: changes.y,
        };
    }
}
