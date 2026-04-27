import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { TransactionService, Transaction } from '../../../core/transaction.service';
import { ExpenseFormComponent } from '../expense-form/expense-form.component';
import { combineLatest, map, startWith } from 'rxjs';
import { NavbarComponent } from '../../../../shared/navbar.component';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ExpenseFormComponent,  NavbarComponent],
  templateUrl: './expense-list.component.html'
})
export class ExpenseListComponent {
  private txService = inject(TransactionService);

  filter: 'all' | 'income' | 'expense' | 'subscription' = 'all';
  showModal = false;
  editingTransaction: Transaction | null = null;
  search = new FormControl('');

  filtered$ = combineLatest([
    this.txService.transactions$,
    this.search.valueChanges.pipe(startWith(''))
  ]).pipe(
    map(([transactions, query]) => {
      const q = (query || '').toLowerCase();
      return transactions.filter(t => {
        const matchesFilter = this.filter === 'all' || t.type === this.filter;
        const matchesSearch = t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
        return matchesFilter && matchesSearch;
      });
    })
  );

  setFilter(f: any) {
    this.filter = f;
    // retrigger search stream
    this.search.setValue(this.search.value);
  }

  edit(tx: Transaction) {
    this.editingTransaction = tx;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingTransaction = null;
  }

  delete(id: string) { this.txService.delete(id); }
}