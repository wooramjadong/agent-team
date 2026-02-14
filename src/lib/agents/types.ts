// AI Agent 시스템의 타입 정의

export interface AgentMessage {
    id: string;
    from: string;
    to: string;
    type: 'task' | 'response' | 'error';
    payload: any;
    timestamp: number;
}

export interface AgentTask {
    id: string;
    type: 'parse' | 'edit-image' | 'edit-text' | 'merge' | 'ai-suggest';
    data: any;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    result?: any;
    error?: string;
}

export interface PDFPage {
    pageNumber: number;
    width: number;
    height: number;
    imageData: string; // base64
    textContent: TextItem[];
    imageElements: ImageElement[];
}

export interface TextItem {
    id: string;
    content: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize: number;
    fontFamily: string;
    color: string;
}

export interface ImageElement {
    id: string;
    data: string; // base64
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface EditRequest {
    pageNumber: number;
    elementId: string;
    type: 'text' | 'image';
    changes: any;
}

export interface AIEditSuggestion {
    elementId: string;
    type: 'text' | 'image';
    suggestion: string;
    reason: string;
    confidence: number;
}

export abstract class Agent {
    protected name: string;
    protected coordinator: AgentCoordinator | null = null;

    constructor(name: string) {
        this.name = name;
    }

    setCoordinator(coordinator: AgentCoordinator) {
        this.coordinator = coordinator;
    }

    protected sendMessage(to: string, type: AgentMessage['type'], payload: any) {
        if (!this.coordinator) {
            throw new Error('Coordinator not set');
        }
        this.coordinator.sendMessage({
            id: `${Date.now()}-${Math.random()}`,
            from: this.name,
            to,
            type,
            payload,
            timestamp: Date.now(),
        });
    }

    abstract handleMessage(message: AgentMessage): Promise<void>;
    abstract processTask(task: AgentTask): Promise<any>;
}

export class AgentCoordinator {
    private agents: Map<string, Agent> = new Map();
    private tasks: Map<string, AgentTask> = new Map();
    private messageQueue: AgentMessage[] = [];

    registerAgent(name: string, agent: Agent) {
        this.agents.set(name, agent);
        agent.setCoordinator(this);
    }

    sendMessage(message: AgentMessage) {
        this.messageQueue.push(message);
        this.processMessages();
    }

    private async processMessages() {
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            if (!message) continue;

            const agent = this.agents.get(message.to);
            if (agent) {
                await agent.handleMessage(message);
            }
        }
    }

    async executeTask(task: AgentTask): Promise<any> {
        this.tasks.set(task.id, task);

        let agentName: string;
        switch (task.type) {
            case 'parse':
                agentName = 'PDFParserAgent';
                break;
            case 'edit-image':
                agentName = 'ImageEditorAgent';
                break;
            case 'edit-text':
                agentName = 'TextEditorAgent';
                break;
            case 'merge':
                agentName = 'MergerAgent';
                break;
            case 'ai-suggest':
                agentName = 'AIAssistantAgent';
                break;
            default:
                throw new Error(`Unknown task type: ${task.type}`);
        }

        const agent = this.agents.get(agentName);
        if (!agent) {
            throw new Error(`Agent ${agentName} not found`);
        }

        task.status = 'processing';
        try {
            const result = await agent.processTask(task);
            task.status = 'completed';
            task.result = result;
            return result;
        } catch (error) {
            task.status = 'failed';
            task.error = error instanceof Error ? error.message : String(error);
            throw error;
        }
    }

    getTask(taskId: string): AgentTask | undefined {
        return this.tasks.get(taskId);
    }

    getAllTasks(): AgentTask[] {
        return Array.from(this.tasks.values());
    }
}
