/**
 * Static File Server
 * Handles serving static files (CSS, JS, images, fonts)
 */
import fs from 'fs';
import path from 'path';
import http from 'http';

export class StaticFileServer {
    /**
     * Try to serve a static file from the dist directory
     * @returns true if file was served, false otherwise
     */
    tryServeStatic(pathname: string, res: http.ServerResponse): boolean {
        if (!pathname.startsWith('/dist/')) return false;

        const baseDir = path.resolve(process.cwd(), 'dist');
        const relativePath = pathname.slice('/dist/'.length);
        const filePath = path.resolve(baseDir, relativePath);

        if (!filePath.startsWith(baseDir)) {
            res.writeHead(403, { 'Content-Type': 'text/plain' });
            res.end('Forbidden');
            return true;
        }

        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not Found');
            return true;
        }

        res.writeHead(200, { 'Content-Type': this.getContentType(filePath) });
        res.end(fs.readFileSync(filePath));
        return true;
    }

    /**
     * Get MIME type for a file based on its extension
     */
    private getContentType(filePath: string): string {
        const ext = path.extname(filePath).toLowerCase();
        const types: Record<string, string> = {
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.webp': 'image/webp',
            '.woff': 'font/woff',
            '.woff2': 'font/woff2',
            '.ttf': 'font/ttf',
        };

        return types[ext] || 'application/octet-stream';
    }
}
