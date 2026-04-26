import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'subscription';
  description: string;
  amount: number;
  category: string;
  date: string; // store as ISO string for JSON safety
  userId: string;
}

const STORAGE_KEY = 'financehub_transactions';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private transactions = new BehaviorSubject<Transaction[]>(this.load());
  transactions$ = this.transactions.asObservable();

  private load(): Transaction[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [
      { id:'1', type:'income', description:'Monthly Salary', amount:5000, category:'Salary', date:'2026-04-18', userId:'1' },
      { id:'2', type:'expense', description:'Grocery Shopping', amount:145.5, category:'Food', date:'2026-04-17', userId:'1' },
      { id:'3', type:'expense', description:'Monthly Rent', amount:1200, category:'Rent', date:'2026-04-15', userId:'1' },
      { id:'4', type:'subscription', description:'Netflix', amount:15.99, category:'Netflix', date:'2026-04-14', userId:'1' },
      { id:'5', type:'subscription', description:'Spotify Premium', amount:9.99, category:'Spotify', date:'2026-04-12', userId:'1' },
    ];
  }

  private save(data: Transaction[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  add(tx: Omit<Transaction, 'id'>) {
    const updated = [{ ...tx, id: Date.now().toString() }, ...this.transactions.getValue()];
    this.transactions.next(updated);
    this.save(updated);
  }

  update(id: string, changes: Partial<Transaction>) {
    const updated = this.transactions.getValue().map(t => t.id === id ? { ...t, ...changes } : t);
    this.transactions.next(updated);
    this.save(updated);
  }

  delete(id: string) {
    const updated = this.transactions.getValue().filter(t => t.id !== id);
    this.transactions.next(updated);
    this.save(updated);
  }

  getTotalIncome(): number {
    return this.transactions.getValue().filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  }

  getTotalExpenses(): number {
    return this.transactions.getValue().filter(t => t.type !== 'income').reduce((s, t) => s + t.amount, 0);
  }

  getBalance(): number {
    return this.getTotalIncome() - this.getTotalExpenses();
  }
}