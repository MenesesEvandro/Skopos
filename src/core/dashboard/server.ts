import http from 'http';
import { getDashboardHTML } from './dashboard-html.js';
import { getPreviewHTML } from './preview-html.js';
import { RequestHandlers } from './request-handlers.js';
import { StaticFileServer } from './static-server.js';

/**
 * Visual Dashboard Server
 * Provides a web interface for visual configuration of SKOPOS
 */
export class DashboardServer {
    private server: http.Server | null = null;
    private port: number = 3030;
    private configPath: string;
    private requestHandlers: RequestHandlers;
    private staticServer: StaticFileServer;

    constructor(configPath: string, port: number = 3030) {
        this.configPath = configPath;
        this.port = port;
        this.requestHandlers = new RequestHandlers(configPath);
        this.staticServer = new StaticFileServer();
    }

    /**
     * Start the dashboard server
     */
    public async start(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.server = http.createServer((req, res) => {
                this.handleRequest(req, res);
            });

            this.server.on('error', (error) => {
                reject(error);
            });

            this.server.listen(this.port, () => {
                console.log(`\n🎨 SKOPOS Visual Dashboard`);
                console.log(`\n   Local:   http://localhost:${this.port}`);
                console.log(`   Network: http://0.0.0.0:${this.port}`);
                console.log(`\n   Press Ctrl+C to stop\n`);
                resolve();
            });
        });
    }

    /**
     * Stop the dashboard server
     */
    public stop(): void {
        if (this.server) {
            this.server.close();
            this.server = null;
        }
    }

    /**
     * Handle HTTP requests
     */
    private handleRequest(req: http.IncomingMessage, res: http.ServerResponse): void {
        const url = req.url || '/';
        const parsedUrl = new URL(url, 'http://localhost');
        const pathname = decodeURIComponent(parsedUrl.pathname);

        // Preview routes
        if (pathname === '/preview' && req.method === 'GET') {
            this.servePreview(res);
            return;
        }

        if (pathname === '/api/preview-vars' && req.method === 'POST') {
            this.requestHandlers.handlePreviewVars(req, res);
            return;
        }

        // Static files
        if (this.staticServer.tryServeStatic(pathname, res)) {
            return;
        }

        // API routes
        if (url === '/api/config' && req.method === 'GET') {
            this.requestHandlers.handleGetConfig(res);
            return;
        }

        if (url === '/api/config' && req.method === 'POST') {
            this.requestHandlers.handleUpdateConfig(req, res);
            return;
        }

        if (url === '/api/generate' && req.method === 'POST') {
            this.requestHandlers.handleGenerate(req, res);
            return;
        }

        if (url === '/api/components' && req.method === 'GET') {
            this.requestHandlers.handleGetComponents(res);
            return;
        }

        if (url === '/api/component-preview' && req.method === 'POST') {
            this.requestHandlers.handleComponentPreview(req, res);
            return;
        }

        // Serve the dashboard HTML
        this.serveDashboard(res);
    }

    /**
     * Serve the dashboard HTML
     */
    private serveDashboard(res: http.ServerResponse): void {
        const html = getDashboardHTML();
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(html);
    }

    /**
     * Serve the preview iframe HTML
     */
    private servePreview(res: http.ServerResponse): void {
        const html = getPreviewHTML();
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(html);
    }
}
