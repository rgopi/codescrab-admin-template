/** Icon categories (spec section 4), in explorer order. */
export interface IconCategory {
  id: string;
  label: string;
}

export const ICON_CATEGORIES: IconCategory[] = [
  { id: 'general', label: 'General' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'arrows', label: 'Arrows' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'users', label: 'User and users' },
  { id: 'account', label: 'Account and authentication' },
  { id: 'business', label: 'Business' },
  { id: 'finance', label: 'Finance and banking' },
  { id: 'ecommerce', label: 'E-commerce and shopping' },
  { id: 'products', label: 'Products and orders' },
  { id: 'payments', label: 'Payments and shipping' },
  { id: 'analytics', label: 'Analytics and charts' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'communication', label: 'Communication' },
  { id: 'email-chat', label: 'Email and chat' },
  { id: 'calendar', label: 'Calendar and time' },
  { id: 'files', label: 'Files and documents' },
  { id: 'media', label: 'Media, images, video and audio' },
  { id: 'text', label: 'Text and editor' },
  { id: 'security', label: 'Security' },
  { id: 'settings', label: 'Settings' },
  { id: 'development', label: 'Development and programming' },
  { id: 'database', label: 'Database' },
  { id: 'cloud', label: 'Cloud and network' },
  { id: 'devices', label: 'Devices' },
  { id: 'social', label: 'Social media' },
  { id: 'education', label: 'Education' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'travel', label: 'Travel' },
  { id: 'food', label: 'Food' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'support', label: 'Support' },
  { id: 'maps', label: 'Maps and location' },
  { id: 'weather', label: 'Weather' },
  { id: 'shapes', label: 'Shapes and layout' },
  { id: 'misc', label: 'Miscellaneous' },
  { id: 'india', label: 'India' },
  { id: 'india-finance', label: 'Indian currency and finance' },
  { id: 'india-culture', label: 'Indian culture and heritage' },
  { id: 'religion', label: 'World religions and cultural symbols' },
];

export const categoryLabel = (id: string) => ICON_CATEGORIES.find((c) => c.id === id)?.label ?? id;
