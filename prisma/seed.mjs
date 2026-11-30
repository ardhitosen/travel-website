import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Jalan Overseas mock data...');

  // 1. Admin User (safe upsert)
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@jalanoverseas.com' },
    update: {},
    create: {
      email: 'admin@jalanoverseas.com',
      passwordHash,
      role: 'admin',
    },
  });

  // 2. Hero Banners (only insert if empty so existing production banners stay safe)
  const bannerCount = await prisma.bannerSlide.count();
  if (bannerCount === 0) {
    await prisma.bannerSlide.createMany({
      data: [
        {
          imageUrl: '/img/mock/banner-global.jpg',
          destination: 'Global Escapes',
          title: 'Eyes to see the World',
          description: 'Your trusted partner for overseas travel and visa services.',
          fact: 'Curated overseas tours, hotel stays, and visa assistance from one dedicated team.',
          position: 0,
        },
        {
          imageUrl: '/img/mock/vietnam.jpg',
          destination: 'Vietnam',
          title: 'Hanoi - Sapa - Halong',
          description: 'Northern Vietnam highlands and Halong Bay cruise.',
          fact: 'Sail past emerald limestone karsts in Halong Bay and explore Sapa mountain terraces.',
          position: 1,
        },
        {
          imageUrl: '/img/mock/south-korea.jpg',
          destination: 'South Korea',
          title: 'Winter in South Korea',
          description: 'Snow palaces, ski slopes, and Seoul night markets.',
          fact: 'Snow-dusted Gyeongbokgung Palace, Nami Island pines, and lively Seoul night markets.',
          position: 2,
        },
      ],
    });
  }

  // 3. Special Promotions (only insert if empty)
  const promoCount = await prisma.promotion.count();
  if (promoCount === 0) {
    await prisma.promotion.createMany({
      data: [
        {
          imageUrl: '/img/mock/vietnam.jpg',
          title: 'Hanoi - Sapa - Halong',
          description: 'Combine Hanoi Old Quarter, Sapa mountain terraces, and an overnight Halong Bay cruise in one seamless northern Vietnam circuit.',
          position: 1,
        },
        {
          imageUrl: '/img/mock/south-korea.jpg',
          title: 'Winter in South Korea',
          description: 'Experience snow-covered royal palaces in Seoul, ski-resort day trips, Nami Island pines, and winter night markets.',
          position: 2,
        },
      ],
    });
  }

  // 4. Destinations (safe upsert by unique name)
  const destinationsData = [
    {
      name: 'Thailand',
      description: 'Discover the wonders of Thailand — a land of golden temples, tropical beaches, lush jungles, and rich traditions. From the cultural heart of Chiang Mai to the serene islands of the south, Thailand offers an unforgettable journey filled with color, flavor, and vibrant experiences.',
      imageUrl: '/img/mock/thailand.jpg',
      highlights: ['Golden Temples', 'Tropical Beaches', 'Lush Jungles', 'Floating Markets', 'Chiang Mai Heritage'],
      badge: 'Culture & Islands',
    },
    {
      name: 'Dubai',
      description: 'Experience the ultimate luxury and modern marvels in the heart of the Middle East.',
      imageUrl: '/img/mock/dubai.jpg',
      highlights: ['Burj Khalifa', 'Luxury Shopping', 'Desert Safari', 'Modern Architecture', 'Dubai Marina'],
      badge: 'Modern Luxury',
    },
    {
      name: 'Vietnam',
      description: 'Discover the charm of Vietnam — from the peaceful beauty of Halong Bay to the bustling streets of Hanoi and Ho Chi Minh City, where history, culture, and nature come together in perfect harmony.',
      imageUrl: '/img/mock/vietnam.jpg',
      highlights: ['Scenic Landscapes', 'Ancient Temples', 'Street Food', 'Halong Bay', 'Sapa Highlands'],
      badge: 'Featured Route',
    },
    {
      name: 'India',
      description: 'Discover Incredible India — a land of timeless beauty, spiritual depth, and vibrant culture. From the royal palaces of the Golden Triangle to the breathtaking valleys of Kashmir, India offers an unforgettable journey filled with color, history, and heart.',
      imageUrl: '/img/mock/india.jpg',
      highlights: ['Majestic Palaces', 'Himalayan Landscapes', 'Spiritual Temples', 'Colorful Bazaars', 'Golden Triangle'],
      badge: 'Heritage & Palaces',
    },
    {
      name: 'South Korea',
      description: 'Discover the beauty of South Korea — a vibrant mix of modern cities, rich traditions, and stunning natural landscapes, offering unforgettable experiences in every season.',
      imageUrl: '/img/mock/south-korea.jpg',
      highlights: ['Historic Palaces', 'Trendy Districts', 'Street Food Culture', 'K-Pop & Fashion Scene', 'Nami Island'],
      badge: 'Seasonal Escape',
    },
    {
      name: 'Hong Kong',
      description: 'Discover the excitement of Hong Kong — a vibrant destination where modern city life, cultural heritage, and world-class attractions come together to create unforgettable travel experiences.',
      imageUrl: '/img/mock/hong-kong.jpg',
      highlights: ['Vibrant Cityscape', 'Cultural Heritage', 'Skyline Views', 'World-Class Shopping', 'Victoria Peak'],
      badge: 'Cityscape & Heritage',
    },
  ];

  const destMap = {};
  for (const d of destinationsData) {
    const saved = await prisma.destination.upsert({
      where: { name: d.name },
      update: {},
      create: d,
    });
    destMap[d.name] = saved;
  }

  // 5. Itineraries + Days (safe upsert by unique slug)
  await prisma.itinerary.upsert({
    where: { slug: 'hanoi-sapa-halong' },
    update: {},
    create: {
      slug: 'hanoi-sapa-halong',
      name: 'Hanoi - Sapa - Halong Overland',
      city: 'Hanoi & Sapa',
      duration: '5 Days / 4 Nights',
      price: 'Rp 11.900.000',
      imageUrl: '/img/mock/vietnam.jpg',
      description: 'Northern Vietnam highlands, Fansipan peak, and an emerald Halong Bay cruise.',
      highlights: ['Halong Bay Cruise', 'Fansipan Cable Car', 'Hanoi Old Quarter'],
      destinationId: destMap['Vietnam'].id,
      days: {
        create: [
          { dayNumber: 1, title: 'Arrive in Hanoi & Old Quarter', description: 'Airport pickup, hotel check-in, and Hoan Kiem Lake walk.', activities: ['Airport pickup', 'Hoan Kiem Lake walk'] },
          { dayNumber: 2, title: 'Sapa Mountain Terraces', description: 'Scenic transfer to Sapa and Cat Cat Village visit.', activities: ['Transfer to Sapa', 'Cat Cat Village'] },
          { dayNumber: 3, title: 'Fansipan Cable Car & Return', description: 'Ascend Fansipan peak before returning to Hanoi.', activities: ['Fansipan Cable Car', 'Return to Hanoi'] },
          { dayNumber: 4, title: 'Halong Bay Day Cruise', description: 'Emerald karst cruise with seafood lunch onboard.', activities: ['Halong Bay cruise', 'Limestone caves'] },
          { dayNumber: 5, title: 'Departure', description: 'Temple of Literature stop and airport transfer.', activities: ['Temple of Literature', 'Airport transfer'] },
        ],
      },
    },
  });

  await prisma.itinerary.upsert({
    where: { slug: 'winter-south-korea' },
    update: {},
    create: {
      slug: 'winter-south-korea',
      name: 'Winter in South Korea',
      city: 'Seoul & Nami Island',
      duration: '6 Days / 5 Nights',
      price: 'Rp 16.500.000',
      imageUrl: '/img/mock/south-korea.jpg',
      description: 'Snow-dusted royal palaces, ski resort day trip, Nami Island, and Seoul night markets.',
      highlights: ['Gyeongbokgung Palace', 'Ski Resort Day', 'Nami Island', 'Myeongdong'],
      destinationId: destMap['South Korea'].id,
      days: {
        create: [
          { dayNumber: 1, title: 'Incheon Arrival & Myeongdong', description: 'Private transfer to central Seoul and evening market stroll.', activities: ['Airport transfer', 'Myeongdong street food'] },
          { dayNumber: 2, title: 'Royal Palaces & Bukchon Hanok', description: 'Gyeongbokgung Palace ceremony and Bukchon Hanok Village.', activities: ['Gyeongbokgung Palace', 'Bukchon Hanok Village'] },
          { dayNumber: 3, title: 'Nami Island & Snow Park', description: 'Winter ferry to Nami Island and snow park excursion.', activities: ['Nami Island', 'Winter snow park'] },
        ],
      },
    },
  });

  // 6. Visa Types (only insert if empty)
  const visaCount = await prisma.visaType.count();
  if (visaCount === 0) {
    await prisma.visaType.createMany({
      data: [
        {
          name: 'South Korea Tourist Visa',
          description: 'Complete document review, form preparation, and KVAC submission support.',
          duration: '30 Days',
          processingTime: '7-10 working days',
          price: 'Rp 1.450.000',
          imageUrl: '/img/mock/south-korea.jpg',
          requirements: ['Original passport valid 6+ months', 'Last 3 months bank statement'],
          documents: ['Original Passport', '3.5x4.5cm White-Background Photo', 'Employment Letter', 'Flight & Hotel Booking'],
          validity: 'Single / Multiple Entry',
          destination: 'South Korea',
        },
        {
          name: 'Dubai (UAE) 30-Day e-Visa',
          description: 'Fast digital e-Visa processing for Dubai holidays and stopovers.',
          duration: '30 Days',
          processingTime: '3-5 working days',
          price: 'Rp 1.850.000',
          imageUrl: '/img/mock/dubai.jpg',
          requirements: ['Clear color scan of passport bio page', 'Confirmed return flight'],
          documents: ['Passport Bio Page Scan', 'Digital Photo', 'Hotel Confirmation'],
          validity: '30 Days Tourist e-Visa',
          destination: 'Dubai',
        },
        {
          name: 'India e-Tourist Visa',
          description: 'Guided online e-Tourist visa filing for Golden Triangle and Kashmir tours.',
          duration: '30 Days',
          processingTime: '3-5 working days',
          price: 'Rp 950.000',
          imageUrl: '/img/mock/india.jpg',
          requirements: ['Minimum 2 blank passport pages', 'Planned entry airport'],
          documents: ['Passport Bio Page Scan', 'Digital Photo', 'Hotel Address'],
          validity: '30 Days / 1 Year e-Tourist',
          destination: 'India',
        },
      ],
    });
  }

  console.log('Done! Admin login: admin@jalanoverseas.com / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
