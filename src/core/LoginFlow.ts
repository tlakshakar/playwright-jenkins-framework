import { Credentials, Loginable } from '../types/models';

/**
 * OOP: POLYMORPHISM through an INTERFACE.
 *
 * This function does not care WHICH login page it receives.
 * The Client app LoginPage and the EventHub login page both "implement Loginable",
 * so both can be passed in. Each one performs the login in its own way.
 */
export async function attemptLogin(loginPage: Loginable, credentials: Credentials): Promise<void> {
  await loginPage.open();
  await loginPage.login(credentials);
}
