export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  monthlyBudget: number;
   status: 'pending' | 'approved';
}

export interface StoredUser extends User {
  password: string;
}