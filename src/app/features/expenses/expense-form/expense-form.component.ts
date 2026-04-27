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

  submitted = false;

 form = this.fb.group({
    type:        ['expense', Validators.required],
    description: ['', [Validators.required, Validators.minLength(2)]],
    amount:      [null as number | null, [Validators.required, Validators.min(0.01)]],
    category:    ['', Validators.required],
    date:        [new Date().toISOString().substring(0, 10), Validators.required],
    monthlyBudget: [null as number | null] 
  });

  get isEdit() { return !!this.existing; }

  // helpers for template
  err(field: string): boolean {
    const c = this.form.get(field);
    return !!(this.submitted && c && c.invalid);
  }

   msg(field: string): string {
    const c = this.form.get(field);
    if (!c || !c.errors) return '';
    if (c.errors['required'])   return 'This field is required';
    if (c.errors['min'])        return 'Amount must be greater than 0';
    if (c.errors['minlength'])  return 'Must be at least 2 characters';
    return 'Invalid value';
  }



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
    this.submitted = true;
    if (this.form.invalid) return;

    const v = this.form.value;
    const payload = {
      type: v.type as Transaction['type'],
      description: v.description!.trim(),
      amount: +v.amount!,
      category: v.category!,
      date: v.date!,
      userId: this.auth.currentUser.getValue()?.id || '1'
    };

    if (this.isEdit) {
      this.txService.update(this.existing!.id, payload);
    } else {
    const budget = this.form.value.monthlyBudget;
      if (budget && budget > 0) {
         this.auth.updateBudget(+budget);
      }
      this.txService.add(payload);
    }
    this.close.emit();
  }
}