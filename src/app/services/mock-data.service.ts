import { Injectable } from '@angular/core';
import { Transaction, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class MockDataService {

  /**
   * Generates a realistic array of pseudo-randomized transactions to flesh out the dashboard.
   * Useful for initial user onboarding and testing UI bound states.
   */
  generateTransactions(): Transaction[] {
    const transactions: Transaction[] = [];
    const now = new Date();
    
    // Create data retroactively for the last 6 months 
    for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
      // Offset month logic
      const targetDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 15);
      const isCurrentMonth = monthOffset === 0;

      // 1. Regular Income Injection
      // A primary income stream (salary) that stays somewhat consistent
      transactions.push({
        id: this.generateRandomId(),
        date: new Date(targetDate.getFullYear(), targetDate.getMonth(), 1).toISOString(),
        description: 'TechPulse Inc Salary',
        amount: 155000,
        type: 'income',
        category: 'Salary'
      });

      // Maybe an occasional side gig payout
      if (Math.random() > 0.6) {
        transactions.push({
          id: this.generateRandomId(),
          date: new Date(targetDate.getFullYear(), targetDate.getMonth(), 12).toISOString(),
          description: 'Freelance Frontend Contract',
          amount: Math.floor(Math.random() * 20000) + 10000,
          type: 'income',
          category: 'Investments' // Loosely mapped
        });
      }

      // 2. Variable Monthly Expenses
      // The total transactions generate roughly matches realistic spending cadences
      const maxTxns = isCurrentMonth ? now.getDate() / 2 : 12 + Math.floor(Math.random() * 8);

      for (let j = 0; j < maxTxns; j++) {
        const randomDay = Math.floor(Math.random() * (isCurrentMonth ? now.getDate() : 28)) + 1;
        const expenseDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), randomDay).toISOString();
        
        // Pick a semi-random category avoiding static biases
        const catIndex = Math.floor(Math.random() * EXPENSE_CATEGORIES.length);
        const category = EXPENSE_CATEGORIES[catIndex];

        // Assign some generic fun text flavors for mock display
        let baseAmount = 1000;
        let description = 'Miscellaneous Expense';

        switch (category) {
          case 'Rent':
            baseAmount = 30000 + (Math.random() * 5000); // 30k-35k
            description = 'Apartment Rent';
            break;
          case 'Groceries':
            baseAmount = 1500 + (Math.random() * 4000); // 1.5k-5.5k
            const storeType = ['Supermart', 'Fresh Foods', 'Local Market'];
            description = `${storeType[Math.floor(Math.random() * storeType.length)]} Run`;
            break;
          case 'Transport':
            baseAmount = 500 + (Math.random() * 2500);
            description = Math.random() > 0.5 ? 'Uber Ride' : 'Fuel Station';
            break;
          case 'Entertainment':
            baseAmount = 800 + (Math.random() * 3000);
            description = 'Netflix / Movie Night';
            break;
          case 'Healthcare':
            baseAmount = 2000 + (Math.random() * 5000);
            description = 'Pharmacy / Doctor fee';
            break;
          default:
            baseAmount = Math.random() * 5000;
            description = 'General stuff';
            break;
        }

        // Add varying amounts to make bar charts jump realistically
        transactions.push({
          id: this.generateRandomId(),
          date: expenseDate,
          description,
          amount: Math.round(baseAmount),
          type: 'expense',
          category
        });
      }
    }

    // Sort chronologically ascending to prevent sorting glitches (oldest first initially)
    return transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  /** Quick un-colliding hex id generator */
  private generateRandomId(): string {
    return 'txn_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
  }
}
