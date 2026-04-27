import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { User, StoredUser } from './user.model';

const USER_KEY  = 'financehub_user';
const USERS_KEY = 'financehub_users';

const DEFAULT_USERS: StoredUser[] = [
  { id: '1', name:'Admin',  email: 'admin@example.com', password: 'admin123', role: 'admin', monthlyBudget: 0, status:'approved' },
  { id: '2', name:'User', email: 'user@example.com',  password: 'user123',  role: 'user',  monthlyBudget: 0, status:'approved' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  // public so guards can call .getValue()
  currentUser = new BehaviorSubject<User | null>(this.loadUser());
  currentUser$ = this.currentUser.asObservable();

  constructor(private router: Router) {
    this.seedUsers();
  }

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

   private seedUsers(): void {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const existing: StoredUser[] = raw ? JSON.parse(raw) : [];
      const toAdd = DEFAULT_USERS.filter(d => !existing.some(e => e.email === d.email));

      if (toAdd.length) {
        localStorage.setItem(USERS_KEY, JSON.stringify([...existing, ...toAdd]));
      }
    } catch {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    }
  }

 getAllUsers(): StoredUser[] {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

    } catch { return []; }
  }

  deleteUser(id: string): void {
    const users = this.getAllUsers().filter(u => u.id !== id);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  updateBudget(budget: number): void {
    const user = this.currentUser.getValue();

    if (!user) return;

    const users = this.getAllUsers().map(u =>
      u.id === user.id ?
      { ...u, monthlyBudget: budget } : u
    );

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const updated = { ...user, monthlyBudget: budget };
    this.currentUser.next(updated);
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
  }


  login(email: string, password: string): 'ok' | 'invalid' | 'pending' {
  try {
    const users: StoredUser[] = this.getAllUsers();
    const match = users.find(u => u.email === email && u.password === password);

    if (!match) return 'invalid';

    if (match.status === 'pending') return 'pending';

    const user: User = { id: match.id, name: match.name, email: match.email, role: match.role, monthlyBudget: match.monthlyBudget, status: match.status };
    this.currentUser.next(user);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return 'ok';

  } catch { return 'invalid'; }
}

  register(name: string, email: string, password: string): boolean {
    try {
      const users: StoredUser[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      if (users.find(u => u.email === email)) return false;
      const newUser: StoredUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        role: 'user',
        monthlyBudget: 0,
        status:'pending'
      };

      users.push(newUser);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
       return true;
      //return this.login(email, password);
    } catch {
      return false;
    }
  }

  logout(): void {
    this.currentUser.next(null);
    localStorage.removeItem(USER_KEY);
    this.router.navigate(['/login']);
  }

  getRole(): 'admin' | 'user' | null {
    return this.currentUser.getValue()?.role ?? null;
  }
  
  approveUser(id: string): void {
  const users = this.getAllUsers().map(u =>
    u.id === id ? { ...u, status: 'approved' as const } : u
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

rejectUser(id: string): void {
  const users = this.getAllUsers().filter(u => u.id !== id);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

getPendingUsers(): StoredUser[] {
  return this.getAllUsers().filter(u => u.status === 'pending');
}
}