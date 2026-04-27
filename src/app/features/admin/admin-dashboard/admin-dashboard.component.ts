import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth.service';
import { NavbarComponent } from '../../../../shared/navbar.component';
import { TransactionService, Transaction } from '../../../core/transaction.service';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  transactionCount: number;
  totalVolume: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('adminDonut') donutRef!: ElementRef;

  users: AdminUser[] = [];
  totalTransactions = 0;
  totalVolume = 0;
  totalIncome = 0;
  totalExpenses = 0;

  get adminCount() { return this.users.filter(u => u.role === 'admin').length; }

  constructor(private auth: AuthService, private txService: TransactionService) {}

  ngOnInit() { this.buildStats(); }

  pendingUsers: any[] = [];

buildStats() {
  const storedUsers = this.auth.getAllUsers();
  const allTx = this.txService.getAllTransactions();

  this.pendingUsers = storedUsers.filter(u => u.status === 'pending');

  this.users = storedUsers
    .filter(u => u.status === 'approved')  // only show approved in main table
    .map(u => {
      const userTx = allTx.filter(t => t.userId === u.id);
      return {
        id: u.id,
        name: u.name || u.email.split('@')[0],
        email: u.email,
        role: u.role,
        transactionCount: userTx.length,
        totalVolume: userTx.reduce((s, t) => s + t.amount, 0)
      };
    });

  this.totalTransactions = allTx.length;
  this.totalVolume = allTx.reduce((s, t) => s + t.amount, 0);
  this.totalIncome = allTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  this.totalExpenses = allTx.filter(t => t.type !== 'income').reduce((s, t) => s + t.amount, 0);
}

approve(id: string) {
  this.auth.approveUser(id);
  this.buildStats();
}

reject(id: string) {
  this.auth.rejectUser(id);
  this.buildStats();
}

  ngAfterViewInit() {
    const allTx = this.txService.getAllTransactions();
    const categories = ['Food','Rent','Transport','Entertainment','Netflix','Spotify'];
    const colors = ['#f97316','#7c3aed','#3b82f6','#ec4899','#ef4444','#22c55e'];

    const activeCategories = categories.filter(cat =>
      allTx.some(t => t.category === cat && t.type !== 'income')
    );
    const activeData = activeCategories.map(cat =>
      allTx.filter(t => t.category === cat && t.type !== 'income')
            .reduce((s, t) => s + t.amount, 0)
    );
    const activeColors = activeCategories.map(cat =>
      colors[categories.indexOf(cat)]
    );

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
      options: { plugins: { legend: { position: 'bottom' } }, cutout: '68%' }
    });
  }

  deleteUser(id: string) {
    this.auth.deleteUser(id);
    this.buildStats();
  }
}