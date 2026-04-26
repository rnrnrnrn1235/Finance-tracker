import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../core/transaction.service';
import { ExpenseFormComponent } from '../expenses/expense-form/expense-form.component';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ExpenseFormComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements AfterViewInit {
  @ViewChild('donut') donutRef!: ElementRef;
  showModal = false;

  constructor(public txService: TransactionService) {}

  ngAfterViewInit() {
    new Chart(this.donutRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Food', 'Rent', 'Transport', 'Entertainment', 'Subscriptions'],
        datasets: [{ data: [230, 1200, 32, 120, 25.98], backgroundColor: ['#f97316','#7c3aed','#3b82f6','#ec4899','#22c55e'], borderWidth: 0 }]
      },
      options: { plugins: { legend: { position: 'bottom' } }, cutout: '68%' }
    });
  }
}