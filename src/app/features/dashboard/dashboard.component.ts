import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService } from '../../core/transaction.service';
import { ExpenseFormComponent } from '../expenses/expense-form/expense-form.component';
import { NavbarComponent } from '../../../shared/navbar.component';
import { Chart, registerables } from 'chart.js';
import { AuthService } from '../../core/auth.service';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NavbarComponent, ExpenseFormComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements AfterViewInit {
  @ViewChild('donut') donutRef!: ElementRef;
  showModal = false;

  constructor(public txService: TransactionService, public auth: AuthService) {}

  ngAfterViewInit() {
  const txs = this.txService.getAll(); // scoped to current user

  const categories = ['Food','Rent','Transport','Entertainment','Netflix','Spotify','Salary'];
  const colors = ['#f97316','#7c3aed','#3b82f6','#ec4899','#ef4444','#22c55e','#facc15'];

  const data = categories.map(cat =>
    txs.filter(t => t.category === cat && t.type !== 'income')
       .reduce((s, t) => s + t.amount, 0)
  ).filter((v, i) => v > 0 || i < 0); // only show categories with data

  const activeCategories = categories.filter((_, i) =>
    txs.some(t => t.category === categories[i] && t.type !== 'income')
  );
  const activeColors = categories.map((cat, i) =>
    txs.some(t => t.category === cat && t.type !== 'income') ? colors[i] : null
  ).filter(Boolean) as string[];
  const activeData = categories.map((cat) =>
    txs.filter(t => t.category === cat && t.type !== 'income')
       .reduce((s, t) => s + t.amount, 0)
  ).filter((v) => v > 0);

  new Chart(this.donutRef.nativeElement, {
    type: 'doughnut',
    data: {
      labels: activeCategories,
      datasets: [{
        data: activeData,
        backgroundColor: activeColors,
        borderWidth: 0
      }]
    },
    options: {
      plugins: { legend: { position: 'bottom' } },
      cutout: '68%'
    }
  });
}

  exportJSON() {
    const data = this.txService.getAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financehub-transactions-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}