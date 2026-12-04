import * as dotenv from 'dotenv';
import { Credentials } from '../types/models';

dotenv.config(); // loads key-value pairs from a .env file into process.env so your code can read environment variables (like URLs, API keys, or credentials) without hardcoding them in source files

/**
 * OOP: SINGLETON + PRIVATE CONSTRUCTOR + STATIC members + GETTERS.
 *
 * Only ONE TestConfig object exists. Nobody can write "new TestConfig()" because the constructor is private.
 * Everyone calls TestConfig.getInstance() and gets the same object.
 * All URLs and passwords are read from the ".env" file in ONE place.
 */
export class TestConfig {
  // STATIC: belongs to the class itself, not to an object.
  private static instance: TestConfig | undefined;

  // READONLY: can be set once (in the constructor) and never changed afterwards.
  public readonly clientBaseUrl: string;
  public readonly clientApiUrl: string;
  public readonly eventHubBaseUrl: string;
  public readonly eventHubApiUrl: string;
  public readonly eventHubDisplayName: string;

  // PRIVATE: only code inside this class can touch these (ENCAPSULATION).
  private readonly clientEmail: string;
  private readonly clientPassword: string;
  private readonly eventHubEmail: string;
  private readonly eventHubPassword: string;

  private constructor() {
    this.clientBaseUrl = TestConfig.read('CLIENT_BASE_URL');
    this.clientApiUrl = TestConfig.read('CLIENT_API_URL');
    this.clientEmail = TestConfig.read('CLIENT_EMAIL');
    this.clientPassword = TestConfig.read('CLIENT_PASSWORD');

    this.eventHubBaseUrl = TestConfig.read('EVENTHUB_BASE_URL');
    this.eventHubApiUrl = TestConfig.read('EVENTHUB_API_URL');
    this.eventHubDisplayName = TestConfig.read('EVENTHUB_DISPLAY_NAME');
    this.eventHubEmail = TestConfig.read('EVENTHUB_EMAIL');
    this.eventHubPassword = TestConfig.read('EVENTHUB_PASSWORD');
  }

  public static getInstance(): TestConfig {
    if (!TestConfig.instance) {
      TestConfig.instance = new TestConfig();
    }
    return TestConfig.instance;
  }

  // GETTER: looks like a property (config.clientCredentials) but runs code.
  public get clientCredentials(): Credentials {
    return { email: this.clientEmail, password: this.clientPassword };
  }

  public get eventHubCredentials(): Credentials {
    return { email: this.eventHubEmail, password: this.eventHubPassword };
  }

  /**
   * Read from the ".env" file
   * 
   * @param name
   * @returns 
   */
  private static read(name: string): string {
    const value = process.env[name];
    if (!value) {
      throw new Error(`Missing setting "${name}". Copy ".env.example" to ".env" and fill it in.`);
    }
    return value;
  }
}
