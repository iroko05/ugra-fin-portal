export type EventStatus = 'planned' | 'conducted' | 'cancelled';

export interface EventItem {
  id: string;
  date: string; // ISO формат YYYY-MM-DD
  title: string;
  municipality: string;
  topic: string;
  status: EventStatus;
}