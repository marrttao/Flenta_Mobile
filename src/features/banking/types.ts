export interface Account { id: string; iban: string; currency: string; balance: number; createdAt: string }
export interface Card { id: string; accountId: string; maskedNumber: string; status: string; expiryMonth: number; expiryYear: number; sandbox: boolean;
  onlinePayments: boolean; contactlessPayments: boolean; cashWithdrawals: boolean; monthlyLimit: number; adminFrozen: boolean; hasPin?: boolean }
export interface CardSecrets { number: string; cvv: string; expiryMonth: number; expiryYear: number; sandbox: boolean }
export interface Transaction {
  id: string; kind: string; status: string; amount: number; fee: number; currency: string;
  createdAt: string; failureCode: string | null; sourceAccountId: string | null; destinationAccountId: string | null;
  category?: string | null; merchant?: string | null; reference?: string | null; cardId?: string | null;
}
export interface TransferQuote { amount: number; fee: number; total: number; currency: string; sufficientFunds: boolean }
export interface CardSettings { onlinePayments: boolean; contactlessPayments: boolean; cashWithdrawals: boolean; monthlyLimit: number }
export interface Transfer { sourceAccountId: string; amount: number }
export interface CategoryTotal { name: string; amount: number; percent: number }
export interface AnalyticsBucket { total: number; categories: CategoryTotal[]; previousTotal: number; changePercent: number }
export interface AnalyticsSummary { currency: string; from: string; through: string; spending: AnalyticsBucket; income: AnalyticsBucket }