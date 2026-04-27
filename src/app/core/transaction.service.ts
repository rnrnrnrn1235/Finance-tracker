import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';


export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'subscription';
  description: string;
  amount: number;
  category: string;
  date: string; 
  userId: string;
}

const STORAGE_KEY = 'financehub_transactions';

/*const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id:'1', type:'income',       description:'Monthly Salary',   amount:5000,  category:'Salary',  date:'2026-04-18', userId:'1' },
  { id:'2', type:'expense',      description:'Grocery Shopping',  amount:145.5, category:'Food',    date:'2026-04-17', userId:'1' },
  { id:'3', type:'expense',      description:'Monthly Rent',      amount:1200,  category:'Rent',    date:'2026-04-15', userId:'1' },
  { id:'4', type:'subscription', description:'Netflix',           amount:15.99, category:'Netflix', date:'2026-04-14', userId:'1' },
  { id:'5', type:'subscription', description:'Spotify Premium',   amount:9.99,  category:'Spotify', date:'2026-04-12', userId:'1' },
];*/

@Injectable({ providedIn: 'root' })
export class TransactionService 
{
  // load() called inline so BehaviorSubject gets data immediately
    private transactions = new BehaviorSubject<Transaction[]>(this.loadAll());
    transactions$;

    constructor(private auth: AuthService) {
      // Scope observable to current user only
      this.transactions$ = new BehaviorSubject<Transaction[]>(this.getUserTransactions());

      // Whenever auth user changes, re-scope
      this.auth.currentUser$.subscribe(() => {
        this.transactions$.next(this.getUserTransactions());
      });

      // Whenever all transactions change, re-scope
      this.transactions.subscribe(() => {
        this.transactions$.next(this.getUserTransactions());
      });
    }

    private loadAll(): Transaction[] {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];

        } catch { return []; }
      }

  private saveAll(data: Transaction[]): void {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) { console.error('Save failed:', e); }
    }


    private getUserTransactions(): Transaction[] {
      const userId = this.auth.currentUser.getValue()?.id;
      if (!userId) return [];
      return this.transactions.getValue().filter(t => t.userId === userId);
    }

    // Admin only — get all transactions for all users
    getAllTransactions(): Transaction[] {
      return this.transactions.getValue();
    }

    // Current user's transactions for export
    getAll(): Transaction[] {
      return this.getUserTransactions();
    }

    add(tx: Omit<Transaction, 'id'>): void {
      const all = this.transactions.getValue();
      const updated = [{ ...tx, id: Date.now().toString() }, ...all];
      this.transactions.next(updated);
      this.saveAll(updated);
    }

    update(id: string, changes: Partial<Transaction>): void {
      const updated = this.transactions.getValue()
      .map(t => t.id === id ? { ...t, ...changes } : t);
      this.transactions.next(updated);
      this.saveAll(updated);
    }

    delete(id: string): void {
      const updated = this.transactions.getValue().filter(t => t.id !== id);
      this.transactions.next(updated);
      this.saveAll(updated);
    }

    getTotalIncome(): number {
      return this.getUserTransactions()
        .filter(t => t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
    }

    getTotalExpenses(): number {
      return this.getUserTransactions()
        .filter(t => t.type !== 'income')
        .reduce((s, t) => s + t.amount, 0);
    }

    getBalance(): number {
      return this.getTotalIncome() - this.getTotalExpenses();
    }
}