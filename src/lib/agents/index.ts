import { AgentCoordinator } from './types';
import { PDFParserAgent } from './PDFParserAgent';
import { ImageEditorAgent } from './ImageEditorAgent';
import { TextEditorAgent } from './TextEditorAgent';
import { AIAssistantAgent } from './AIAssistantAgent';
import { MergerAgent } from './MergerAgent';

// 글로벌 에이전트 코디네이터 인스턴스
let globalCoordinator: AgentCoordinator | null = null;

export function getAgentCoordinator(): AgentCoordinator {
    if (!globalCoordinator) {
        globalCoordinator = new AgentCoordinator();

        // 모든 에이전트 등록
        globalCoordinator.registerAgent('PDFParserAgent', new PDFParserAgent());
        globalCoordinator.registerAgent('ImageEditorAgent', new ImageEditorAgent());
        globalCoordinator.registerAgent('TextEditorAgent', new TextEditorAgent());
        globalCoordinator.registerAgent('AIAssistantAgent', new AIAssistantAgent());
        globalCoordinator.registerAgent('MergerAgent', new MergerAgent());
    }

    return globalCoordinator;
}

// 모든 agent export
export { PDFParserAgent } from './PDFParserAgent';
export { ImageEditorAgent } from './ImageEditorAgent';
export { TextEditorAgent } from './TextEditorAgent';
export { AIAssistantAgent } from './AIAssistantAgent';
export { MergerAgent } from './MergerAgent';
export * from './types';
