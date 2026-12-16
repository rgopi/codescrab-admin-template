/**
 * Mock session data for the demo. Replace with your API (Laravel, Yii,
 * Node.js...) by returning the same shape from a fetch call.
 */
export interface SessionUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
}

export const currentUser: SessionUser = {
  id: 'u-1001',
  name: 'Gopi Ram',
  initials: 'GR',
  email: 'gopi@yourdomain.com',
  role: 'Administrator',
};

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  icon: string;
  tone: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  read: boolean;
}

export const initialNotifications: AppNotification[] = [
  { id: 'n1', title: 'New order #ORD-20491', body: 'Rahul Verma placed an order for ₹12,480.', time: '2 min ago', icon: 'shopping-cart', tone: 'primary', read: false },
  { id: 'n2', title: 'Payment received', body: 'Invoice INV-1042 was paid by Sunrise Gifting Desk.', time: '18 min ago', icon: 'credit-card', tone: 'success', read: false },
  { id: 'n3', title: 'Low stock alert', body: 'Wireless Mouse M220 has 4 units left.', time: '1 hour ago', icon: 'package', tone: 'warning', read: false },
  { id: 'n4', title: 'Server CPU at 92%', body: 'api-02 has been above 90% for 10 minutes.', time: '3 hours ago', icon: 'alert-triangle', tone: 'danger', read: true },
  { id: 'n5', title: 'Weekly report ready', body: 'Sales report for week 50 is available.', time: 'Yesterday', icon: 'chart-bar', tone: 'info', read: true },
];
