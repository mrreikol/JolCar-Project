// Curated JolCar Astana fleet catalog with full mechanical specifications and dual rates

export const FLEET_VEHICLES = [
  {
    slug: 'kia-k5',
    name: 'Kia K5',
    brand: 'Kia',
    model: 'K5 GT-Line',
    category: 'Sedan',
    classLabel: 'Executive fastback sedan',
    pricePerDay: 29900,
    pricePerMin: 85,
    engine: '2.5L GDI Inline-4',
    horsepower: 194,
    zeroToHundred: '8.6 s',
    transmission: '8-speed automatic',
    fuelType: 'Gasoline',
    drivetrain: 'Front-wheel drive',
    consumption: '7.1 L / 100 km',
    seats: 5,
    zone: 'Baiterek Esplanade',
    walkTime: '3 min walk',
    image: './assets/images/car-kia-k5.png',
    summary:
      'Quiet cabin acoustics, heated seats for Astana winters, and composed highway poise between Left Bank and the airport.'
  },
  {
    slug: 'toyota-camry',
    name: 'Toyota Camry',
    brand: 'Toyota',
    model: 'Camry 2.5 Hybrid',
    category: 'Sedan',
    classLabel: 'Executive hybrid sedan',
    pricePerDay: 32500,
    pricePerMin: 95,
    engine: '2.5L Dynamic Force Hybrid',
    horsepower: 225,
    zeroToHundred: '7.7 s',
    transmission: 'e-CVT automatic',
    fuelType: 'Hybrid',
    drivetrain: 'All-wheel drive',
    consumption: '4.8 L / 100 km',
    seats: 5,
    zone: 'EXPO Boulevard',
    walkTime: '4 min walk',
    image: './assets/images/car-toyota-camry.png',
    summary:
      'All-wheel hybrid traction paired with generous rear legroom and low fuel consumption across full-day executive schedules.'
  },
  {
    slug: 'hyundai-tucson',
    name: 'Hyundai Tucson',
    brand: 'Hyundai',
    model: 'Tucson HTRAC Hybrid',
    category: 'Crossover',
    classLabel: 'All-wheel urban crossover',
    pricePerDay: 33900,
    pricePerMin: 92,
    engine: '1.6L T-GDI Hybrid',
    horsepower: 230,
    zeroToHundred: '8.0 s',
    transmission: '6-speed automatic',
    fuelType: 'Hybrid',
    drivetrain: 'HTRAC AWD',
    consumption: '5.9 L / 100 km',
    seats: 5,
    zone: 'Khan Shatyr Plaza',
    walkTime: '5 min walk',
    image: './assets/images/car-hyundai-tucson.png',
    summary:
      'Commanding ground clearance, HTRAC all-wheel grip, and expansive cargo capacity built for family trips and winter avenues.'
  },
  {
    slug: 'toyota-rav4',
    name: 'Toyota RAV4',
    brand: 'Toyota',
    model: 'RAV4 Adventure AWD',
    category: 'Crossover',
    classLabel: 'All-terrain crossover',
    pricePerDay: 34900,
    pricePerMin: 98,
    engine: '2.5L Inline-4 AWD',
    horsepower: 203,
    zeroToHundred: '8.4 s',
    transmission: '8-speed automatic',
    fuelType: 'Gasoline',
    drivetrain: 'Dynamic Torque AWD',
    consumption: '7.3 L / 100 km',
    seats: 5,
    zone: 'Astana International Airport',
    walkTime: '2 min walk',
    image: './assets/images/car-toyota-rav4.png',
    summary:
      'Multi-terrain all-wheel confidence ready for terminal pickups and weekend escapes toward Burabay.'
  },
  {
    slug: 'hyundai-elantra',
    name: 'Hyundai Elantra',
    brand: 'Hyundai',
    model: 'Elantra Smartstream',
    category: 'Sedan',
    classLabel: 'City sedan',
    pricePerDay: 19900,
    pricePerMin: 75,
    engine: '2.0L MPI Inline-4',
    horsepower: 149,
    zeroToHundred: '9.5 s',
    transmission: 'Smartstream IVT',
    fuelType: 'Gasoline',
    drivetrain: 'Front-wheel drive',
    consumption: '6.4 L / 100 km',
    seats: 5,
    zone: 'Botanical Garden North',
    walkTime: '3 min walk',
    image: './assets/images/car-hyundai-elantra.png',
    summary:
      'Agile city footprint, dual-screen digital cockpit, and our most accessible per-minute rate across central Astana.'
  },
  {
    slug: 'lexus-lc500',
    name: 'Lexus LC 500',
    brand: 'Lexus',
    model: 'LC 500 Coupe',
    category: 'Grand Tourer',
    classLabel: 'Flagship grand touring coupe',
    pricePerDay: 89900,
    pricePerMin: 240,
    engine: '5.0L Naturally Aspirated V8',
    horsepower: 471,
    zeroToHundred: '4.4 s',
    transmission: '10-speed Direct-Shift',
    fuelType: 'Gasoline',
    drivetrain: 'Rear-wheel drive',
    consumption: '11.6 L / 100 km',
    seats: 4,
    zone: 'EXPO Boulevard',
    walkTime: '2 min walk',
    image: './assets/images/car-lexus-lc500.png',
    summary:
      'Naturally aspirated V8 response and sculpted grand touring ergonomics crafted for open boulevards and milestone drives.'
  }
];

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatTenge(amount) {
  return `${numberFormatter.format(Number(amount) || 0)} ₸`;
}

export function findFleetVehicleByName(carName) {
  if (typeof carName !== 'string' || !carName.trim()) {
    return null;
  }

  const normalized = carName.trim().toLowerCase();

  const exact = FLEET_VEHICLES.find(
    (vehicle) =>
      vehicle.name.toLowerCase() === normalized ||
      `${vehicle.brand} ${vehicle.model}`.toLowerCase() === normalized
  );

  if (exact) {
    return exact;
  }

  return (
    FLEET_VEHICLES.find(
      (vehicle) =>
        normalized.includes(vehicle.name.toLowerCase()) ||
        vehicle.name.toLowerCase().includes(normalized)
    ) || null
  );
}

export function findFleetVehicleByZone(zoneName) {
  return (
    FLEET_VEHICLES.find((vehicle) => vehicle.zone === zoneName) ||
    FLEET_VEHICLES[0]
  );
}

export function calculateRentalDays(startDate, endDate) {
  if (!startDate || !endDate) {
    return null;
  }
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  return diffDays > 0 ? diffDays : null;
}
