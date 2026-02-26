
export enum AppState {
  SPLASH = 'SPLASH',
  LOGIN = 'LOGIN',
  KYC_VERIFICATION = 'KYC_VERIFICATION',
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  SELECTING_RIDE = 'SELECTING_RIDE',
  PAYMENT_PROCESS = 'PAYMENT_PROCESS',
  FINDING_DRIVER = 'FINDING_DRIVER',
  DRIVER_ASSIGNED = 'DRIVER_ASSIGNED',
  ON_TRIP = 'ON_TRIP',
  ARRIVED = 'ARRIVED',
  RATING = 'RATING',
  DRIVER_WAITING = 'DRIVER_WAITING',
  DRIVER_RIDE_REQUEST = 'DRIVER_RIDE_REQUEST'
}

export type UserRole = 'passenger' | 'driver' | 'admin' | null;

export type SubScreenType = 'viagens' | 'pagamentos' | 'promocoes' | 'seguranca' | 'configuracoes' | 'ajuda' | 'suporte' | 'termos' | 'admin_panel' | null;

export enum RideCategory {
  CAR = 'OnCar Carro',
  MOTO = 'OnCar Moto',
  FLASH = 'OnCar Flash'
}

export interface PaymentMethod {
  id: string;
  label: string;
  icon: string;
  type: 'card' | 'cash' | 'wallet' | 'pix';
}

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  carModel: string;
  plate: string;
  photo: string;
  location: { lat: number, lng: number };
}

export interface RideOption {
  type: RideCategory;
  price: number;
  eta: number;
  icon: string;
  capacity: number;
}

export interface Trip {
  id?: string;
  origin: Location;
  destination: Location;
  rideType: RideCategory;
  price: number;
  paymentMethod?: PaymentMethod;
  driver?: Driver;
  startTime?: Date;
  status?: 'pending' | 'accepted' | 'arrived' | 'ongoing' | 'completed' | 'cancelled';
  passengerName?: string;
  passengerId?: string;
  created_at?: string;
  // Added flat database fields to fix property access errors in components
  passenger_name?: string;
  origin_address?: string;
  dest_address?: string;
}

export interface Message {
  id: string;
  sender: 'passenger' | 'driver';
  text: string;
  timestamp: Date;
}

export interface SupportTicket {
  id: string;
  tripId?: string;
  subject: string;
  description: string;
  status: 'open' | 'pending' | 'resolved';
  createdAt: Date;
  aiResolution?: string;
}