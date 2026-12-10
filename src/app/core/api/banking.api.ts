import {
  Account,
  AppNotification,
  BankCard,
  BankSnapshot,
  BillPaymentRequest,
  Biller,
  CategoryId,
  Payee,
  SavingsGoal,
  Transaction,
  TransferRequest,
  UserProfile,
} from '../models/banking.models';

export interface MoneyMovement {
  transaction: Transaction;
  account: Account;
}

/**
 * Contract between the UI and the banking backend.
 *
 * Today it is implemented by {@link MockBankingApi} (LocalStorage).
 * For the Spring Boot backend, add an `HttpBankingApi` that maps each method
 * to a REST endpoint (e.g. `transfer` → POST /api/v1/transfers) and change the
 * provider in `app.config.ts`. No component needs to change.
 */
export abstract class BankingApi {
  abstract getSnapshot(): Promise<BankSnapshot>;

  abstract transfer(req: TransferRequest): Promise<MoneyMovement>;
  abstract payBill(req: BillPaymentRequest): Promise<MoneyMovement & { biller: Biller }>;
  abstract addMoney(accountId: string, amount: number, source: string): Promise<MoneyMovement>;

  abstract savePayee(payee: Payee): Promise<Payee>;
  abstract saveBiller(biller: Biller): Promise<Biller>;
  abstract updateCard(card: BankCard): Promise<BankCard>;

  abstract saveGoal(goal: SavingsGoal): Promise<SavingsGoal>;
  abstract deleteGoal(id: string): Promise<void>;
  abstract fundGoal(goalId: string, amount: number, fromAccountId: string): Promise<MoneyMovement & { goal: SavingsGoal }>;
  abstract openFixedDeposit(amount: number, months: number, rate: number, fromAccountId: string): Promise<MoneyMovement & { deposit: Account }>;

  abstract updateProfile(profile: UserProfile): Promise<UserProfile>;
  abstract setBudgets(budgets: Partial<Record<CategoryId, number>>): Promise<void>;

  abstract addNotification(n: Omit<AppNotification, 'id' | 'time' | 'read'>): Promise<AppNotification>;
  abstract markNotificationsRead(ids: string[]): Promise<void>;
}
