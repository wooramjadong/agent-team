/// <reference types="pdfjs-dist" />

declare module 'pdfjs-dist' {
    export const GlobalWorkerOptions: {
        workerSrc: string;
    };
    export const version: string;
    export function getDocument(src: { data: Uint8Array }): {
        promise: Promise<any>;
    };
}
