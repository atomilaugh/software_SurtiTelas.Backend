import { EventEmitter } from 'events';
import type { DomainEvent, EventBus } from '../application/EventBus';

export class InMemoryEventBus implements EventBus {
  private emitter = new EventEmitter();

  constructor() {
    this.emitter.setMaxListeners(50);
  }

  publish(event: DomainEvent): void {
    this.emitter.emit(event.type, event);
  }

  subscribe(type: string, handler: (event: DomainEvent) => Promise<void> | void): void {
    this.emitter.on(type, (event: DomainEvent) => {
      void Promise.resolve(handler(event)).catch((err) => {
        console.error(`[EventBus] Handler falló para "${type}":`, err);
      });
    });
  }
}
