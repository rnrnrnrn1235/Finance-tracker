import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {
  users = [
    { name: 'John Doe', email: 'john@example.com', role: 'user', active: true, transactions: 142 },
    { name: 'Sara Ahmed', email: 'sara@example.com', role: 'admin', active: true, transactions: 89 },
    { name: 'Mark Chen', email: 'mark@example.com', role: 'user', active: false, transactions: 34 },
    { name: 'Lena Koch', email: 'lena@example.com', role: 'user', active: true, transactions: 217 },
  ];

  deleteUser(email: string) {
    this.users = this.users.filter(u => u.email !== email);
  }
}