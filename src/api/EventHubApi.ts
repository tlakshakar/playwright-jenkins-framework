import { BaseApiClient } from './BaseApiClient';
import { Credentials } from '../types/models';

/**
 * NOTE FOR THE TEAM: endpoint paths here were taken from the usual pattern of this kind of API
 * ("/auth/login", "/events"). Confirm them once in the API docs
 * (https://api.eventhub.rahulshettyacademy.com/api/docs/) and fix them in THIS file only.
 */
export class EventHubApi extends BaseApiClient {
  public async login(credentials: Credentials): Promise<string> {
    const body = await this.post<{ token?: string; access_token?: string }>('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });
    const token = body.token ?? body.access_token;
    if (!token) {
      throw new Error(`Login response had no token. Response was: ${JSON.stringify(body)}`);
    }
    return token;
  }

  public async getEvents(token: string): Promise<unknown> {
    return this.get<unknown>('/events', { Authorization: `Bearer ${token}` });
  }
}
