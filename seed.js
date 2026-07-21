require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Tenant = require('./models/Tenant');

const seedTenant = async () => {
  await connectDB();
  
  try {
    // Clear old data to prevent duplicates during testing
    await Tenant.deleteMany(); 

    const tenant = await Tenant.create({
      name: 'TechCorp SaaS',
      domain: 'techcorp.com'
    });

    console.log('\n✅ Success! Use this tenantId for your testing:');
    console.log(`👉 ${tenant._id} 👈\n`);
    
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedTenant();