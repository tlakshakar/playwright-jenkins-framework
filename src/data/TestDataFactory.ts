import { Credentials } from '../types/models';

/**
 * OOP: STATIC METHODS. A "utility class": call TestDataFactory.something() without creating an object.
 * Keeps test data creation in one place.
 */
export class TestDataFactory {
  public static withWrongPassword(valid: Credentials): Credentials {
    return { email: valid.email, password: `Wrong-${TestDataFactory.uniqueSuffix()}` };
  }

  public static unknownUser(): Credentials {
    return { email: `nobody-${TestDataFactory.uniqueSuffix()}@example.com`, password: 'Not-A-Real-Password-1' };
  }

  private static uniqueSuffix(): string {
    return `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  }
}
