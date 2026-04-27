import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../src/app/core/auth.service';
import { TransactionService } from '../../src/app/core/transaction.service';
import { map, shareReplay } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent {
    balance$;
    user$;
    
  constructor(public auth: AuthService, public txService: TransactionService) {
    this.user$ = this.auth.currentUser$.pipe(shareReplay(1));
    this.balance$ = this.txService.transactions$.pipe(
      map(() => this.txService.getBalance()),
      shareReplay(1)
    );
  }

  logout() {
    this.auth.logout(); // already handles localStorage clear + redirect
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