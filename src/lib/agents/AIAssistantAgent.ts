import { Agent, AgentMessage, AgentTask, AIEditSuggestion, PDFPage } from './types';

export class AIAssistantAgent extends Agent {
    constructor() {
        super('AIAssistantAgent');
    }

    async handleMessage(message: AgentMessage): Promise<void> {
        console.log(`[AIAssistantAgent] Received message:`, message);
    }

    async processTask(task: AgentTask): Promise<AIEditSuggestion[]> {
        console.log(`[AIAssistantAgent] Processing task:`, task.id);

        const { pages, mode }: { pages: PDFPage[]; mode: string } = task.data;
        const suggestions: AIEditSuggestion[] = [];

        // AI 제안 생성 로직
        for (const page of pages) {
            // 텍스트 개선 제안
            for (const textItem of page.textContent) {
                if (mode === 'grammar' || mode === 'all') {
                    // 문법 검사 및 개선 제안
                    if (textItem.content.length > 10) {
                        suggestions.push({
                            elementId: textItem.id,
                            type: 'text',
                            suggestion: await this.suggestTextImprovement(textItem.content),
                            reason: '문법 및 표현 개선',
                            confidence: 0.85,
                        });
                    }
                }
            }

            // 이미지 개선 제안
            for (const imageElement of page.imageElements) {
                if (mode === 'image' || mode === 'all') {
                    suggestions.push({
                        elementId: imageElement.id,
                        type: 'image',
                        suggestion: '이미지 품질 향상 (밝기 조정)',
                        reason: '이미지가 너무 어둡습니다',
                        confidence: 0.75,
                    });
                }
            }
        }

        return suggestions;
    }

    private async suggestTextImprovement(text: string): Promise<string> {
        // 실제로는 Gemini API나 다른 AI API를 호출하여 텍스트 개선 제안
        // 여기서는 간단한 예시만 제공

        // TODO: Gemini API 통합
        return text.trim();
    }
}
