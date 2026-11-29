require('dotenv').config();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const User = require('../models/User');

const SEED_USER_EMAIL = 'seed@nestora.example';

const sampleProperties = [
  {
    title: '3 BHK Apartment in Bandra West',
    description: 'Spacious 3 BHK apartment in the heart of Bandra West with sea-facing balcony, modular kitchen, and 24/7 security. Well-connected to public transport.',
    listingType: 'Buy',
    propertyType: 'Apartment',
    price: 18500000,
    city: 'Mumbai',
    locality: 'Bandra West',
    state: 'Maharashtra',
    bedrooms: 3,
    bathrooms: 2,
    area: 1250,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
    ],
  },
  {
    title: '2 BHK Flat for Rent in Koramangala',
    description: 'Modern 2 BHK flat available for rent in Koramangala. Close to tech parks, restaurants, and metro station. Fully furnished with air conditioning.',
    listingType: 'Rent',
    propertyType: 'Apartment',
    price: 32000,
    city: 'Bangalore',
    locality: 'Koramangala',
    state: 'Karnataka',
    bedrooms: 2,
    bathrooms: 2,
    area: 980,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
    ],
  },
  {
    title: 'Independent Villa in DLF Phase 2',
    description: '4 BHK independent villa with private garden, covered parking, and home automation system. Quiet neighbourhood with top schools nearby.',
    listingType: 'Buy',
    propertyType: 'Villa',
    price: 42000000,
    city: 'Gurgaon',
    locality: 'DLF Phase 2',
    state: 'Haryana',
    bedrooms: 4,
    bathrooms: 4,
    area: 3200,
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    ],
  },
  {
    title: 'Commercial Office Space in Anna Nagar',
    description: 'Well-maintained commercial office space suitable for IT firms and startups. Dedicated power backup, high-speed internet, and ample parking.',
    listingType: 'Rent',
    propertyType: 'Commercial',
    price: 85000,
    city: 'Chennai',
    locality: 'Anna Nagar',
    state: 'Tamil Nadu',
    bedrooms: 0,
    bathrooms: 2,
    area: 2100,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    ],
  },
  {
    title: 'Residential Plot in Miyapur',
    description: 'GHMC-approved residential plot in a rapidly growing locality. Clear title, corner plot with road on two sides. Ideal for building your dream home.',
    listingType: 'Buy',
    propertyType: 'Plot',
    price: 7500000,
    city: 'Hyderabad',
    locality: 'Miyapur',
    state: 'Telangana',
    area: 240,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    ],
  },
  {
    title: '1 BHK Studio Apartment in Wakad',
    description: 'Cosy studio apartment perfect for working professionals. Fully furnished, in a gated society with gym and swimming pool.',
    listingType: 'Rent',
    propertyType: 'Apartment',
    price: 14000,
    city: 'Pune',
    locality: 'Wakad',
    state: 'Maharashtra',
    bedrooms: 1,
    bathrooms: 1,
    area: 520,
    images: [
      'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=800',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800',
    ],
  },
  {
    title: '3 BHK House in Salt Lake City',
    description: 'Well-constructed 3 BHK house on a 1200 sq ft plot. Recently renovated kitchen and bathrooms. Located in a peaceful locality with good connectivity.',
    listingType: 'Buy',
    propertyType: 'House',
    price: 9800000,
    city: 'Kolkata',
    locality: 'Salt Lake City',
    state: 'West Bengal',
    bedrooms: 3,
    bathrooms: 3,
    area: 1600,
    images: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800',
      'https://images.unsplash.com/photo-1558036117-15d82a90b9b1?w=800',
    ],
  },
  {
    title: '2 BHK Apartment in Vastrapur',
    description: 'Bright and airy 2 BHK apartment near Vastrapur Lake. Semi-furnished with built-in wardrobes. Ideal for small families.',
    listingType: 'Buy',
    propertyType: 'Apartment',
    price: 6200000,
    city: 'Ahmedabad',
    locality: 'Vastrapur',
    state: 'Gujarat',
    bedrooms: 2,
    bathrooms: 2,
    area: 1050,
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
    ],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find or create a seed user (not a demo account)
    let seedUser = await User.findOne({ email: SEED_USER_EMAIL });
    if (!seedUser) {
      // We don't expose credentials — this is a system seed account
      seedUser = await User.create({
        name: 'Nestora Seed Account',
        email: SEED_USER_EMAIL,
        password: require('crypto').randomBytes(32).toString('hex'),
        phone: '',
      });
      console.log('Created seed user');
    }

    // Remove old seeded properties
    await Property.deleteMany({ owner: seedUser._id });

    const withOwner = sampleProperties.map((p) => ({ ...p, owner: seedUser._id }));
    await Property.insertMany(withOwner);
    console.log(`Seeded ${sampleProperties.length} properties`);

    mongoose.disconnect();
    console.log('Done');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
