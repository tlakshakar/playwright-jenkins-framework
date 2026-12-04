import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * OOP: ABSTRACT CLASS + GENERICS.
 * "<T>" is a placeholder for a type. get<ProductList>(...) returns a ProductList,
 * get<OrderDetails>(...) returns OrderDetails. One method, many return types, still type-safe.
 */
export abstract class BaseApiClient {
  constructor(
    protected readonly request: APIRequestContext, // "parameter property": declares AND sets the field in one go
    protected readonly baseUrl: string,
  ) {}

  protected async get<T>(path: string, headers: Record<string, string> = {}): Promise<T> {
    const response = await this.request.get(`${this.baseUrl}${path}`, { headers });
    await this.assertOk(response, 'GET', path);
    return (await response.json()) as T;
  }

  protected async post<T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
    const response = await this.request.post(`${this.baseUrl}${path}`, { data: body, headers });
    await this.assertOk(response, 'POST', path);
    return (await response.json()) as T;
  }

  protected async delete<T>(path: string, headers: Record<string, string> = {}): Promise<T> {
    const response = await this.request.delete(`${this.baseUrl}${path}`, { headers });
    await this.assertOk(response, 'DELETE', path);
    return (await response.json()) as T;
  }

  // PRIVATE: an internal detail. Children and tests cannot call it.
  private async assertOk(response: APIResponse, method: string, path: string): Promise<void> {
    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`${method} ${path} failed with status ${response.status()}: ${body}`);
    }
  }
}
