import WebSocket from 'ws';

export class WebSocketData {

    public ws!: WebSocket;
    public shard: number;
    public resume = false;
    public resume_url = '';
    public session_id = '';
    public seq = -1;
    public reconnectAttempts = 0;
    public reconnectTimer?: NodeJS.Timeout;
    public ackPending = false;

    constructor(shard: number) {
        this.shard = shard;
    }
}