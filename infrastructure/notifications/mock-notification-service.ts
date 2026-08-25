export type NotificationPayload = {
  userId: string;
  type: string;
  message: string;
  splitEventId?: string;
};

export type NotificationService = {
  send(payload: NotificationPayload): Promise<void>;
};

export function createMockNotificationService() {
  const sent: NotificationPayload[] = [];

  const service: NotificationService & { sent: NotificationPayload[] } = {
    sent,
    async send(payload) {
      sent.push(payload);
    },
  };

  return service;
}
