/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-require-imports, @typescript-eslint/no-unused-vars */
import '@testing-library/jest-dom';

// Polyfill for Next.js Request/Response
import { TextEncoder, TextDecoder } from 'util';
import { ReadableStream } from 'stream/web';

global.TextEncoder = TextEncoder as typeof global.TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;

// Polyfill for ReadableStream
if (typeof global.ReadableStream === 'undefined') {
  global.ReadableStream = ReadableStream as any;
}

// Polyfill for Web Streams API
if (typeof global.Headers === 'undefined') {
  global.Headers = class Headers {
    private map = new Map<string, string>();
    
    get(name: string): string | null {
      return this.map.get(name.toLowerCase()) || null;
    }
    
    set(name: string, value: string): void {
      this.map.set(name.toLowerCase(), value);
    }
    
    has(name: string): boolean {
      return this.map.has(name.toLowerCase());
    }
    
    delete(name: string): void {
      this.map.delete(name.toLowerCase());
    }
    
    forEach(callback: (value: string, key: string) => void): void {
      this.map.forEach((value, key) => callback(value, key));
    }
    
    entries(): IterableIterator<[string, string]> {
      return this.map.entries();
    }
    
    keys(): IterableIterator<string> {
      return this.map.keys();
    }
    
    values(): IterableIterator<string> {
      return this.map.values();
    }
  } as any;
}

// Polyfill for Request (must be before NextRequest import)
if (typeof global.Request === 'undefined') {
  global.Request = class Request {
    headers: Headers;
    method: string;
    private _url: string;
    body: ReadableStream | null;
    bodyUsed: boolean;
    private _bodyText: string | null = null;
    
    get url() {
      return this._url;
    }
    
    constructor(public input: RequestInfo | URL, public init?: RequestInit) {
      this.method = init?.method || 'GET';
      this._url = typeof input === 'string' ? input : input.toString();
      this.headers = new Headers(init?.headers as any);
      
      // Store body text if provided
      if (typeof init?.body === 'string') {
        this._bodyText = init.body;
        this.body = null;
      } else if (init?.body instanceof ReadableStream) {
        this.body = init.body;
        this._bodyText = null;
      } else {
        this.body = null;
        this._bodyText = null;
      }
      
      this.bodyUsed = false;
    }
    
    async json() {
      if (this.bodyUsed) {
        throw new Error('Body already used');
      }
      this.bodyUsed = true;
      
      try {
        let text = '';
        
        // Check if we have cached text
        if (this._bodyText) {
          text = this._bodyText;
        }
        // If body is a ReadableStream, read it
        else if (this.body instanceof ReadableStream) {
          text = await readStream(this.body);
        }
        // Fallback
        else {
          text = '{}';
        }
        
        return JSON.parse(text);
      } catch {
        return {};
      }
    }
    
    async text() {
      if (this.bodyUsed) {
        throw new Error('Body already used');
      }
      this.bodyUsed = true;
      
      if (this._bodyText) {
        return this._bodyText;
      }
      if (this.body instanceof ReadableStream) {
        return await readStream(this.body);
      }
      return '';
    }
  } as any;
}

// Helper function to read ReadableStream
async function readStream(stream: ReadableStream | null | any): Promise<string> {
  if (!stream) return '';
  
  // Check if it has getReader method (ReadableStream-like)
  if (typeof stream.getReader !== 'function') {
    return '';
  }
  
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let result = '';
  
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        result += decoder.decode(value, { stream: true });
      }
    }
    result += decoder.decode(); // Final decode
  } catch (error) {
    // If reading fails, return empty string
    console.warn('readStream error:', error);
    return '';
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Ignore release errors
    }
  }
  
  return result;
}

// Polyfill for Response (must be before NextResponse import)
if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    headers: Headers;
    status: number;
    statusText: string;
    ok: boolean;
    body: ReadableStream | null;
    bodyUsed: boolean;
    private _bodyText: string | null = null;
    private _bodyInit: BodyInit | null = null;
    
    constructor(public bodyInit?: BodyInit | null, public init?: ResponseInit) {
      this.status = init?.status || 200;
      this.statusText = init?.statusText || 'OK';
      this.ok = this.status >= 200 && this.status < 300;
      this.headers = new Headers(init?.headers as any);
      this._bodyInit = bodyInit || null;
      
      // If bodyInit is a ReadableStream, store it as body
      // If it's a string, store as text for easy access
      if (bodyInit instanceof ReadableStream) {
        this.body = bodyInit;
      } else if (typeof bodyInit === 'string') {
        this._bodyText = bodyInit;
        this.body = null;
      } else {
        this.body = null;
      }
      
      this.bodyUsed = false;
    }
    
    async json() {
      if (this.bodyUsed) {
        throw new Error('Body already used');
      }
      this.bodyUsed = true;
      
      try {
        let text = '';
        
        // Check if this is a NextResponse instance (has body set after construction)
        // NextResponse sets body as ReadableStream after construction
        // We need to check both this.body and (this as any).body
        const actualBody = (this as any).body || this.body;
        
        // If we have cached text, use it
        if (this._bodyText) {
          text = this._bodyText;
        }
        // If body is a ReadableStream, read it
        // Check for ReadableStream by looking for getReader method (most reliable)
        else if (actualBody && typeof actualBody.getReader === 'function') {
          try {
            text = await readStream(actualBody as ReadableStream);
          } catch (streamError) {
            // If reading stream fails, try to get from bodyInit
            text = typeof this._bodyInit === 'string' ? this._bodyInit : '{}';
          }
        }
        // Also check if it's a ReadableStream instance (for polyfill compatibility)
        else if (actualBody && actualBody.constructor && actualBody.constructor.name === 'ReadableStream') {
          try {
            text = await readStream(actualBody as ReadableStream);
          } catch (streamError) {
            text = typeof this._bodyInit === 'string' ? this._bodyInit : '{}';
          }
        }
        // Otherwise try to get from bodyInit
        else if (typeof this._bodyInit === 'string') {
          text = this._bodyInit;
        }
        // Check if NextResponse stored the body data somewhere else
        else if ((this as any)._bodyData) {
          text = typeof (this as any)._bodyData === 'string' 
            ? (this as any)._bodyData 
            : JSON.stringify((this as any)._bodyData);
        }
        // Fallback: try to read from body property directly if it exists
        else if (actualBody && actualBody !== null) {
          // Last resort: try to read as stream anyway
          try {
            if (typeof (actualBody as any).getReader === 'function') {
              text = await readStream(actualBody as ReadableStream);
            } else {
              text = '{}';
            }
          } catch {
            text = '{}';
          }
        }
        // Final fallback
        else {
          text = '{}';
        }
        
        // If text is empty, return empty object
        if (!text || text.trim() === '') {
          return {};
        }
        
        return JSON.parse(text);
      } catch (error) {
        // Log error in test environment for debugging
        if (process.env.NODE_ENV === 'test') {
          console.warn('Response.json() parse error:', error, 'Body:', (this as any).body);
        }
        return {};
      }
    }
    
    async text() {
      if (this.bodyUsed) {
        throw new Error('Body already used');
      }
      this.bodyUsed = true;
      
      // Check if this is a NextResponse instance
      const actualBody = (this as any).body;
      
      // If we have cached text, use it
      if (this._bodyText) {
        return this._bodyText;
      }
      // If body is a ReadableStream, read it
      if (actualBody instanceof ReadableStream) {
        return await readStream(actualBody);
      }
      // Otherwise try to get from bodyInit
      if (typeof this._bodyInit === 'string') {
        return this._bodyInit;
      }
      // Fallback
      return '';
    }
    
    static json(data: any, init?: ResponseInit) {
      const bodyText = JSON.stringify(data);
      const response = new Response(bodyText, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...init?.headers },
      });
      response._bodyText = bodyText;
      return response;
    }
  } as any;
}

// Import Next.js Edge Runtime Cookies (internal module)
try {
  const { RequestCookies, ResponseCookies } = require('next/dist/compiled/@edge-runtime/cookies');
  
  // Make RequestCookies and ResponseCookies available globally
  if (typeof (global as any).RequestCookies === 'undefined') {
    (global as any).RequestCookies = RequestCookies;
  }
  if (typeof (global as any).ResponseCookies === 'undefined') {
    (global as any).ResponseCookies = ResponseCookies;
  }
} catch (error) {
  // Fallback: Create mock implementations if import fails
  class MockRequestCookies {
    private cookies = new Map<string, string>();
    
    get(name: string) {
      return this.cookies.get(name) ? { name, value: this.cookies.get(name)! } : undefined;
    }
    
    set(name: string, value: string) {
      this.cookies.set(name, value);
    }
    
    delete(name: string) {
      this.cookies.delete(name);
    }
    
    has(name: string) {
      return this.cookies.has(name);
    }
    
    getAll() {
      return Array.from(this.cookies.entries()).map(([name, value]) => ({ name, value }));
    }
    
    toString() {
      return Array.from(this.cookies.entries())
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
    }
  }
  
  class MockResponseCookies extends MockRequestCookies {
    getSetCookie() {
      return [];
    }
  }
  
  (global as any).RequestCookies = MockRequestCookies;
  (global as any).ResponseCookies = MockResponseCookies;
}

// Mock environment variables for tests
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
process.env.TRANSLATE_API_KEY = 'test-translate-key';
process.env.HUGGINGFACE_API_KEY = 'test-hf-key';
process.env.GEMINI_API_KEY = 'test-gemini-key';
process.env.LEXICALA_API_KEY = 'test-lexicala-key';
