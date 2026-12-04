import { BaseApiClient } from './BaseApiClient';
import { ApiSession, ClientProduct, Credentials } from '../types/models';

interface CreateOrderResponse {
  orders: string[];
}

interface ProductListResponse {
  data: ClientProduct[];
}

export interface OrderDetails {
  _id: string;
  productName: string;
}

/**
 * Talks to the Client app's backend directly (no browser).
 * We use it to SET UP and CLEAN UP test data quickly, so UI tests stay short and independent.
 */
export class ClientApi extends BaseApiClient {
  private defaultCountry = 'India';

  // GETTER + SETTER: controlled access to a private field. The setter refuses bad values.
  public get country(): string {
    return this.defaultCountry;
  }

  public set country(value: string) {
    if (!value.trim()) {
      throw new Error('Country cannot be empty');
    }
    this.defaultCountry = value;
  }

  public async login(credentials: Credentials): Promise<ApiSession> {
    const body = await this.post<{ token: string; userId: string }>('/auth/login', {
      userEmail: credentials.email,
      userPassword: credentials.password,
    });
    return { token: body.token, userId: body.userId };
  }

  public async findProductId(session: ApiSession, productName: string): Promise<string> {
    const response = await this.post<ProductListResponse>(
      '/product/get-all-products',
      { productName: '', minPrice: null, maxPrice: null, productCategory: [], productSubCategory: [], productFor: [] },
      this.authHeader(session),
    );
    const match = response.data.find((p) => p.productName.toLowerCase() === productName.toLowerCase());
    if (!match) {
      throw new Error(`Product "${productName}" was not found by the API`);
    }
    return match._id;
  }

  public async createOrder(session: ApiSession, productId: string): Promise<string> {
    const response = await this.post<CreateOrderResponse>(
      '/order/create-order',
      { orders: [{ country: this.country, productOrderedId: productId }] },
      this.authHeader(session),
    );
    return response.orders[0];
  }

  public async getOrderDetails(session: ApiSession, orderId: string): Promise<OrderDetails> {
    const response = await this.get<{ data: OrderDetails }>(
      `/order/get-orders-details?id=${orderId}`,
      this.authHeader(session),
    );
    return response.data;
  }

  public async deleteOrder(session: ApiSession, orderId: string): Promise<void> {
    await this.delete(`/order/delete-order/${orderId}`, this.authHeader(session));
  }

  private authHeader(session: ApiSession): Record<string, string> {
    return { Authorization: session.token };
  }
}
