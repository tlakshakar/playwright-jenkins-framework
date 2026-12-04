import { ClientApi } from './ClientApi';
import { ApiSession } from '../types/models';

/**
 * Keeps a list of orders a test created and deletes them afterwards,
 * so tests do not leave rubbish behind and never depend on each other.
 */
export class OrderCleaner {
  private readonly orderIds: string[] = [];

  public track(orderId: string): void {
    this.orderIds.push(orderId);
  }

  public async deleteAll(api: ClientApi, session: ApiSession): Promise<void> {
    for (const orderId of this.orderIds) {
      try {
        await api.deleteOrder(session, orderId);
      } catch {
        // Cleanup problems must not fail the test itself.
      }
    }
  }
}
