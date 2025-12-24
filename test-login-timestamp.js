// Simple test script to verify lastLoginAt functionality
const { User, Admin } = require('./graphql/models');

async function testLastLoginAt() {
  try {
    console.log('Testing lastLoginAt functionality...\n');
    
    // Test 1: Check if User model has lastLoginAt field
    const userAttributes = Object.keys(User.rawAttributes);
    console.log('User model attributes:', userAttributes);
    console.log('Has lastLoginAt field:', userAttributes.includes('lastLoginAt'));
    
    // Test 2: Check if Admin model has lastLoginAt field  
    const adminAttributes = Object.keys(Admin.rawAttributes);
    console.log('\nAdmin model attributes:', adminAttributes);
    console.log('Has lastLoginAt field:', adminAttributes.includes('lastLoginAt'));
    
    // Test 3: Try to find a user and check lastLoginAt field
    const sampleUser = await User.findOne({ limit: 1 });
    if (sampleUser) {
      console.log('\nSample user lastLoginAt:', sampleUser.lastLoginAt);
      console.log('Sample user created at:', sampleUser.createdAt);
    } else {
      console.log('\nNo users found in database');
    }
    
    // Test 4: Try to find an admin and check lastLoginAt field
    const sampleAdmin = await Admin.findOne({ limit: 1 });
    if (sampleAdmin) {
      console.log('\nSample admin lastLoginAt:', sampleAdmin.lastLoginAt);
      console.log('Sample admin created at:', sampleAdmin.createdAt);
    } else {
      console.log('\nNo admins found in database');
    }
    
    console.log('\n✅ Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testLastLoginAt().then(() => {
  process.exit(0);
}).catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});