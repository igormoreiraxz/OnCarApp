
import { RideCategory, RideOption, Driver } from './types';

export const RIDE_OPTIONS: RideOption[] = [
  {
    type: RideCategory.CAR,
    price: 18.50,
    eta: 4,
    icon: 'fa-car',
    capacity: 4
  },
  {
    type: RideCategory.MOTO,
    price: 11.20,
    eta: 3,
    icon: 'fa-motorcycle',
    capacity: 1
  },
  {
    type: RideCategory.FLASH,
    price: 14.00,
    eta: 5,
    icon: 'fa-box-open',
    capacity: 0 // Usado para identificar serviço de entrega no componente
  }
];

export const MOCK_DRIVERS: Driver[] = [
  {
    id: 'd1',
    name: 'Roberto Silva',
    rating: 4.9,
    carModel: 'Toyota Corolla (Prata)',
    plate: 'ABC-1234',
    photo: 'https://picsum.photos/seed/rob/100/100',
    location: { lat: -23.5505, lng: -46.6333 }
  },
  {
    id: 'd2',
    name: 'Ana Oliveira',
    rating: 4.8,
    carModel: 'Honda CB 500 (Preta)',
    plate: 'XYZ-5678',
    photo: 'https://picsum.photos/seed/ana/100/100',
    location: { lat: -23.5515, lng: -46.6343 }
  }
];

export const INITIAL_LOCATION = {
  address: 'Sua Localização Atual',
  lat: -23.5505,
  lng: -46.6333
};
