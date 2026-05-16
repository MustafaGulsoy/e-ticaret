import { Component, inject, signal, OnInit, AfterViewChecked, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../core/services/chat.service';
import { ProductService } from '../../core/services/product.service';
import { ChatMessage, ChatRequest } from '../../core/models/chat.model';
import { ColorTone } from '../../core/models/product.model';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, ChatMessageComponent],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-64px)]">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-xl font-bold text-gray-900">AI Giyim Asistanı</h1>
          <p class="text-sm text-gray-500">Sana en uygun kombinleri önereyim</p>
        </div>
        <button (click)="clearHistory()" class="text-sm text-red-500 hover:text-red-700">
          Sohbeti Sıfırla
        </button>
      </div>

      <!-- Filtreler -->
      <div class="flex gap-3 mb-4">
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 whitespace-nowrap">Bütçe (₺)</label>
          <input type="number" [(ngModel)]="budget" placeholder="Maks. bütçe"
            class="input-field w-32 text-sm" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 whitespace-nowrap">Renk Tonu</label>
          <select [(ngModel)]="colorTone" class="input-field w-36 text-sm">
            <option value="">Fark etmez</option>
            <option value="Light">Açık Tonlar</option>
            <option value="Dark">Koyu Tonlar</option>
            <option value="Neutral">Nötr</option>
            <option value="Warm">Sıcak Tonlar</option>
            <option value="Cool">Soğuk Tonlar</option>
          </select>
        </div>
      </div>

      <!-- Mesajlar -->
      <div #messagesContainer class="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        @if (messages().length === 0) {
          <div class="text-center py-16">
            <div class="text-5xl mb-4">👔</div>
            <p class="text-gray-500 text-sm">Merhaba! Sana uygun kombin önerileri için bir şeyler yaz.</p>
            <p class="text-gray-400 text-xs mt-2">Örnek: "Lacivert tonlarında 500₺ altı bir ofis kombini arıyorum"</p>
          </div>
        }

        @for (msg of messages(); track msg.id) {
          <app-chat-message [message]="msg" />
        }

        @if (streaming()) {
          <div class="flex justify-start">
            <div class="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 max-w-xl shadow-sm">
              <p class="text-sm whitespace-pre-wrap">{{ streamingText() }}<span class="animate-pulse">▊</span></p>
            </div>
          </div>
        }
      </div>

      <!-- Input -->
      <div class="flex gap-2">
        <input
          type="text"
          [(ngModel)]="inputText"
          (keyup.enter)="sendMessage()"
          placeholder="Ne tür kıyafet arıyorsun?"
          class="input-field flex-1"
          [disabled]="streaming()"
        />
        <button (click)="sendMessage()" [disabled]="streaming() || !inputText.trim()" class="btn-primary px-6">
          @if (streaming()) { ... } @else { Gönder }
        </button>
      </div>
    </div>
  `
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private container!: ElementRef;

  private chatService = inject(ChatService);
  private productService = inject(ProductService);

  messages = signal<ChatMessage[]>([]);
  streaming = signal(false);
  streamingText = signal('');
  inputText = '';
  budget?: number;
  colorTone = '';

  ngOnInit() {
    this.chatService.getHistory().subscribe(msgs => this.messages.set(msgs));
  }

  ngAfterViewChecked() {
    if (this.container) {
      this.container.nativeElement.scrollTop = this.container.nativeElement.scrollHeight;
    }
  }

  clearHistory() {
    this.chatService.clearHistory().subscribe(() => this.messages.set([]));
  }

  async sendMessage() {
    if (!this.inputText.trim() || this.streaming()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'User',
      content: this.inputText.trim(),
      createdAt: new Date().toISOString()
    };

    this.messages.update(msgs => [...msgs, userMsg]);
    const req: ChatRequest = {
      message: this.inputText.trim(),
      budget: this.budget,
      colorTone: (this.colorTone || undefined) as ColorTone | undefined
    };
    this.inputText = '';
    this.streaming.set(true);
    this.streamingText.set('');

    let fullText = '';

    try {
      for await (const chunk of this.chatService.streamChat(req)) {
        fullText += chunk;
        this.streamingText.set(fullText);
      }

      const match = fullText.match(/\{"recommendedProductIds":\s*\[([^\]]+)\]\}/);
      let recommendedProducts: any[] = [];

      if (match) {
        const ids = match[1].split(',').map((s: string) => parseInt(s.trim())).filter((n: number) => !isNaN(n));
        if (ids.length > 0) {
          const result = await this.productService.getByIds(ids).toPromise();
          recommendedProducts = result?.items ?? [];
        }
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'Assistant',
        content: fullText,
        createdAt: new Date().toISOString(),
        recommendedProducts
      };

      this.messages.update(msgs => [...msgs, assistantMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'Assistant',
        content: 'Bir hata oluştu. Lütfen AI Ayarları sayfasından Gemini API anahtarınızı kontrol edin.',
        createdAt: new Date().toISOString()
      };
      this.messages.update(msgs => [...msgs, errorMsg]);
    } finally {
      this.streaming.set(false);
      this.streamingText.set('');
    }
  }
}
