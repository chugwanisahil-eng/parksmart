import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  CarFront,
  Grid2x2,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  supportsSearch?: boolean;
  searchPlaceholder?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    title: 'Dashboard',
    subtitle: 'Real-time facility occupancy, revenue & vehicle activity',
  },
  {
    label: 'Vehicle Entry',
    path: '/entry',
    icon: LogIn,
    title: 'Vehicle Entry',
    subtitle: 'Register incoming vehicles and assign available parking slots',
  },
  {
    label: 'Vehicle Exit',
    path: '/exit',
    icon: LogOut,
    title: 'Vehicle Exit',
    subtitle: 'Calculate parking duration, settle fees & release slots',
  },
  {
    label: 'Parking Slots',
    path: '/slots',
    icon: Grid2x2,
    title: 'Parking Slots',
    subtitle: 'Visual facility layout across zones and vehicle categories',
    supportsSearch: true,
    searchPlaceholder: 'Search slot or vehicle plate...',
  },
  {
    label: 'Parked Vehicles',
    path: '/vehicles',
    icon: CarFront,
    title: 'Parked Vehicles',
    subtitle: 'All active vehicles currently occupying facility slots',
    supportsSearch: true,
    searchPlaceholder: 'Search parked vehicle plate...',
  },
  {
    label: 'Parking History',
    path: '/history',
    icon: History,
    title: 'Parking History',
    subtitle: 'Completed parking sessions, receipts & duration logs',
    supportsSearch: true,
    searchPlaceholder: 'Search by registration or session ID...',
  },
  {
    label: 'Earnings & Reports',
    path: '/earnings',
    icon: BarChart3,
    title: 'Earnings & Reports',
    subtitle: 'Daily revenue analytics, trends & vehicle-category breakdown',
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    title: 'Settings',
    subtitle: 'Facility slots, vehicle categories, tariff rates & admin profile',
  },
];
