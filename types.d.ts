declare module 'express' {
  import { IncomingMessage, ServerResponse } from 'http';
  
  export interface Request extends IncomingMessage {
    body: any;
    params: any;
    query: any;
    headers: any;
    user?: any;
    path: string;
    method: string;
    originalUrl: string;
    rawBody?: Buffer;
  }
  
  export interface Response extends ServerResponse {
    status(code: number): Response;
    json(obj: any): Response;
    send(data: any): Response;
    redirect(url: string): Response;
    cookie(name: string, value: string, options?: any): Response;
    sendFile(path: string): Response;
    set(headers: any): Response;
    statusCode: number;
  }
  
  export interface NextFunction {
    (error?: any): void;
  }
  
  export interface Express {
    use(...args: any[]): Express;
    get(path: string, ...handlers: any[]): Express;
    get(setting: string): any;
    post(path: string, ...handlers: any[]): Express;
    put(path: string, ...handlers: any[]): Express;
    patch(path: string, ...handlers: any[]): Express;
    delete(path: string, ...handlers: any[]): Express;
    listen(port: number, callback?: () => void): any;
    static(path: string): any;
    (req: any, res: any, next?: any): void;
  }
  
  interface ExpressStatic {
    (): Express & ((req: any, res: any, next?: any) => void);
    json(options?: any): any;
    urlencoded(options?: any): any;
    static(path: string): any;
  }
  
  declare const express: ExpressStatic;
  export default express;
}

declare module 'vite' {
  export function createServer(config?: any): Promise<any>;
  export function createLogger(): any;
  export function defineConfig(config: any): any;
}

declare module '@vitejs/plugin-react' {
  function react(options?: any): any;
  export default react;
}