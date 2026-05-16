import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ChatMessage, ChatRequest } from '../models/chat.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private base = `${environment.apiUrl}/api/chat`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  getHistory() {
    return this.http.get<ChatMessage[]>(this.base + '/history');
  }

  clearHistory() {
    return this.http.delete(this.base + '/history');
  }

  async *streamChat(req: ChatRequest): AsyncGenerator<string> {
    const sessionId = this.auth.getSessionId();

    const response = await fetch(this.base, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessionId ? { 'X-Session-Id': sessionId } : {})
      },
      body: JSON.stringify(req)
    });

    if (!response.ok || !response.body) throw new Error('Chat isteği başarısız.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') return;
        try {
          yield JSON.parse(data) as string;
        } catch { /* invalid chunk, skip */ }
      }
    }
  }
}
