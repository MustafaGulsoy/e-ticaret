import { Component, Input } from '@angular/core';
import { ChatMessage } from '../../../../core/models/chat.model';
import { ProductRecommendationComponent } from '../product-recommendation/product-recommendation.component';

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [ProductRecommendationComponent],
  template: `
    <div [class]="message.role === 'User' ? 'flex justify-end' : 'flex justify-start'">
      <div [class]="message.role === 'User'
        ? 'bg-trendyol-orange text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-xs md:max-w-md'
        : 'bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 max-w-xl w-full shadow-sm'">

        <p class="text-sm whitespace-pre-wrap">{{ message.content }}</p>

        @if (message.recommendedProducts?.length) {
          <app-product-recommendation [products]="message.recommendedProducts!" />
        }
      </div>
    </div>
  `
})
export class ChatMessageComponent {
  @Input({ required: true }) message!: ChatMessage;
}
