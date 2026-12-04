// OOP: INTERFACES and ENUMS.
// An interface describes the SHAPE of something without any code.
// An enum is a fixed list of named values (no more magic strings in tests).

/**
 * INTERFACES
 * Interface Declaration
 */
export interface Credentials {
  email: string;
  password: string;
}

/** Anything that can open a login screen and log in (both of our apps do this). */
export interface Loginable {
  open(): Promise<void>;
  login(credentials: Credentials): Promise<void>;
}

/** What the Client app API gives us after a successful login. */
export interface ApiSession {
  token: string;
  userId: string;
}

export interface ClientProduct {
  _id: string;
  productName: string;
  productPrice: number;
}

/**
 * ENUMS
 * Enums Declaration
 */


export enum ClientRoute {
  Login = '/client/#/auth/login',
  Dashboard = '/client/#/dashboard/dash',
  Cart = '/client/#/dashboard/cart',
  Orders = '/client/#/dashboard/myorders',
}

export enum EventHubRoute {
  Login = '/login',
  Home = '/',
}

/** Products that exist on the practice site. */
export enum KnownProduct {
  ZaraCoat = 'ZARA COAT 3',
  AdidasOriginal = 'ADIDAS ORIGINAL',
  Iphone = 'IPHONE 13 PRO',
}
