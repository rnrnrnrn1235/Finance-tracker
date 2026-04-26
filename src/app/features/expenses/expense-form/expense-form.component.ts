import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TransactionService, Transaction } from '../../../core/transaction.service';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-form.component.html'
})
export class ExpenseFormComponent implements OnInit {
  @Input() existing: Transaction | null = null;
  @Output() close = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private txService = inject(TransactionService);
  private auth = inject(AuthService);

  form = this.fb.group({
    type: ['expense', Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    category: ['Food', Validators.required],
    date: [new Date().toISOString().substring(0, 10), Validators.required]
  });

  get isEdit() { return !!this.existing; }

  ngOnInit() {
    // Pre-fill form if editing
    if (this.existing) {
      this.form.patchValue({
        type: this.existing.type,
        description: this.existing.description,
        amount: this.existing.amount,
        category: this.existing.category,
        date: this.existing.date
      });
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    const payload = {
      type: v.type as Transaction['type'],
      description: v.description!,
      amount: +v.amount!,
      category: v.category!,
      date: v.date!,
      userId: this.auth.currentUser.getValue()?.id || '1'
    };

    if (this.isEdit) {
      this.txService.update(this.existing!.id, payload);
    } else {
      this.txService.add(payload);
    }
    this.close.emit();
  }
}