import { ClientMessage, ServerMessage } from "@/types/protocol";

type Config = {
    onMessage: (msg: ServerMessage) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (error: Event) => void;
};

export class GNNWebSocket {
    private ws: WebSocket | null = null;
    private url: string;
    private config: Config;
    private isConnecting: boolean = false;

    constructor(url: string, config: Config) {
        this.url = url;
        this.config = config;
    }

    connect() {
        if (this.ws) {
            // Chỉ đóng nếu WebSocket đã mở (không đóng khi đang connecting để tránh warning)
            if (this.ws.readyState === WebSocket.OPEN) {
                this.ws.close();
            } else {
                // Nếu đang connecting, chỉ remove handlers và set null
                this.ws.onopen = null;
                this.ws.onclose = null;
                this.ws.onerror = null;
                this.ws.onmessage = null;
            }
            this.ws = null;
        }

        this.isConnecting = true;
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
            this.isConnecting = false;
            console.log("WebSocket Connected");
            this.config.onOpen?.();
        };

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data) as ServerMessage;
                this.config.onMessage(data);
            } catch (err) {
                console.error("Failed to parse WebSocket message:", err);
            }
        };

        this.ws.onclose = () => {
            this.isConnecting = false;
            console.log("WebSocket Disconnected");
            this.config.onClose?.();
        };

        this.ws.onerror = (error) => {
            // Chỉ log error nếu thực sự có lỗi kết nối (không phải do disconnect)
            if (this.isConnecting && this.ws && this.ws.readyState !== WebSocket.CLOSED) {
                console.error("WebSocket Error:", error);
                this.config.onError?.(error);
            }
        };
    }

    send(msg: ClientMessage) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(msg));
        } else {
            console.warn("WebSocket is not open. Cannot send message.");
        }
    }

    disconnect() {
        if (this.ws) {
            // Chỉ đóng nếu WebSocket đã mở (OPEN)
            // Không đóng khi đang CONNECTING để tránh warning "closed before connection established"
            if (this.ws.readyState === WebSocket.OPEN) {
                this.ws.close();
            } else if (this.ws.readyState === WebSocket.CONNECTING) {
                // Nếu đang connecting, chỉ remove handlers để tránh callbacks
                // WebSocket sẽ tự đóng khi không thể kết nối
                this.ws.onopen = null;
                this.ws.onclose = null;
                this.ws.onerror = null;
                this.ws.onmessage = null;
                this.isConnecting = false;
            }
            this.ws = null;
        }
    }
}
