import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

const USER_KEY = 'financehub_user';
const USERS_KEY = 'financehub_users';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Seed default users if none exist
  private seedUsers() {
    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify([
        { id:'1', email:'user@test.com', password:'123456', role:'user' },
        { id:'2', email:'admin@test.com', password:'123456', role:'admin' },
      ]));
    }
  }

  currentUser = new BehaviorSubject<User | null>(
    JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  );
  currentUser$ = this.currentUser.asObservable();

  constructor(private router: Router) { this.seedUsers(); }

  login(email: string, password: string): boolean {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const match = users.find((u: any) => u.email === email && u.password === password);
    if (!match) return false;
    const user: User = { id: match.id, email: match.email, role: match.role };
    this.currentUser.next(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return true;
  }

  register(email: string, password: string): boolean {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.find((u: any) => u.email === email)) return false; // already exists
    const newUser = { id: Date.now().toString(), email, password, role: 'user' };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return this.login(email, password);
  }

  logout() {
    this.currentUser.next(null);
    localStorage.removeItem(USER_KEY);
    this.router.navigate(['/login']);
  }

  getRole() { return this.currentUser.getValue()?.role || null; }
}