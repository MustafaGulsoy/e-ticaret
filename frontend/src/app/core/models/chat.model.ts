import { ColorTone } from './product.model';
import { Product } from './product.model';

export type ChatRole = 'User' | 'Assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  recommendedProducts?: Product[];
}

export interface ChatRequest {
  message: string;
  budget?: number;
  colorTone?: ColorTone;
}
