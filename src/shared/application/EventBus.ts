export interface DomainEvent {
  type: string;
  payload: unknown;
  occurredAt: Date;
}

export interface EventBus {
  publish(event: DomainEvent): void;
  subscribe(type: string, handler: (event: DomainEvent) => Promise<void> | void): void;
}
