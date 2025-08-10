const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Schedule = require('../models/Schedule');
const WFHRequest = require('../models/WFHRequest');
const AIRecommendation = require('../models/AIRecommendation');

const seedDemoData = async () => {
  try {
    console.log('Checking for existing demo data...');
    
    const existingUser = await User.findOne({ email: 'manager@company.com' });
    if (existingUser) {
      console.log('Demo data already exists. Skipping seed.');
      return;
    }

    console.log('Seeding demo data...');

    // Hash password for demo users
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Create demo users
    const demoUsers = [
      {
        email: 'manager@company.com',
        password: hashedPassword,
        name: 'John Manager',
        role: 'manager',
        department: 'Engineering',
        isActive: true,
        preferences: {
          emailNotifications: true,
          pushNotifications: true,
          theme: 'light',
          workLocation: 'hybrid'
        }
      },
      {
        email: 'hr@company.com',
        password: hashedPassword,
        name: 'Sarah HR',
        role: 'hr',
        department: 'Human Resources',
        isActive: true,
        preferences: {
          emailNotifications: true,
          pushNotifications: true,
          theme: 'light',
          workLocation: 'office'
        }
      },
      {
        email: 'worker@company.com',
        password: hashedPassword,
        name: 'Mike Worker',
        role: 'worker',
        department: 'Engineering',
        isActive: true,
        preferences: {
          emailNotifications: true,
          pushNotifications: true,
          theme: 'light',
          workLocation: 'hybrid'
        }
      },
      {
        email: 'alice@company.com',
        password: hashedPassword,
        name: 'Alice Developer',
        role: 'worker',
        department: 'Engineering',
        isActive: true,
        preferences: {
          emailNotifications: true,
          pushNotifications: false,
          theme: 'dark',
          workLocation: 'home'
        }
      },
      {
        email: 'bob@company.com',
        password: hashedPassword,
        name: 'Bob Designer',
        role: 'worker',
        department: 'Design',
        isActive: true,
        preferences: {
          emailNotifications: true,
          pushNotifications: true,
          theme: 'light',
          workLocation: 'office'
        }
      }
    ];

    const createdUsers = await User.insertMany(demoUsers);
    console.log(`Created ${createdUsers.length} demo users`);

    // Create demo schedules for the next 7 days
    const schedules = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      createdUsers.forEach((user, index) => {
        const locations = ['office', 'home', 'hybrid'];
        const location = locations[i % 3];
        
        schedules.push({
          userId: user._id,
          date,
          location,
          status: 'confirmed',
          notes: `Demo schedule for ${date.toDateString()}`
        });
      });
    }

    await Schedule.insertMany(schedules);
    console.log(`Created ${schedules.length} demo schedules`);

    // Create demo WFH requests
    const workerUsers = createdUsers.filter(user => user.role === 'worker');
    const wfhRequests = [];
    
    workerUsers.forEach((user, index) => {
      const requestDate = new Date(today);
      requestDate.setDate(today.getDate() + 3 + index);
      
      wfhRequests.push({
        userId: user._id,
        startDate: requestDate,
        endDate: requestDate,
        reason: `Demo WFH request - Personal appointment`,
        status: index % 2 === 0 ? 'pending' : 'approved',
        priority: 'medium'
      });
    });

    await WFHRequest.insertMany(wfhRequests);
    console.log(`Created ${wfhRequests.length} demo WFH requests`);

    // Create demo AI recommendations
    const recommendations = [];
    
    workerUsers.forEach(user => {
      const recDate = new Date(today);
      recDate.setDate(today.getDate() + 1);
      
      recommendations.push({
        userId: user._id,
        date: recDate,
        recommendedLocation: 'home',
        confidence: 85,
        priority: 'medium',
        factors: {
          weather: {
            condition: 'Rain',
            temperature: 15,
            description: 'Light rain expected',
            score: 30
          },
          productivity: {
            historicalScore: 80,
            preferredLocation: 'home',
            score: 90
          },
          team: {
            officeCount: 2,
            homeCount: 5,
            meetings: 1,
            score: 70
          }
        },
        reasoning: 'Weather conditions suggest working from home. Your productivity is typically higher at home, and most team members will be remote.',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Expires in 24 hours
      });
    });

    await AIRecommendation.insertMany(recommendations);
    console.log(`Created ${recommendations.length} demo AI recommendations`);

    console.log('Demo data seeded successfully!');
    console.log('\nDemo Login Credentials:');
    console.log('Manager: manager@company.com / password123');
    console.log('HR: hr@company.com / password123');
    console.log('Worker: worker@company.com / password123');
    console.log('Alice: alice@company.com / password123');
    console.log('Bob: bob@company.com / password123');

  } catch (error) {
    console.error('Error seeding demo data:', error);
  }
};

module.exports = {
  seedDemoData
};