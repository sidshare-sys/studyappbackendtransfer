// Quick Chat Test - Send message as student
const axios = require('axios');

const BASE_URL = 'http://localhost:4001/graphql';
const TEST_USER_EMAIL = 'siddharthpsutariya@gmail.com';
const TEST_USER_PASSWORD = 'test@123';

async function graphqlRequest(query, variables = {}, token = null) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await axios.post(BASE_URL, { query, variables }, { headers });
    if (response.data.errors) {
      console.error('GraphQL Errors:', response.data.errors);
      return null;
    }
    return response.data.data;
  } catch (error) {
    console.error('Request Error:', error.response?.data || error.message);
    return null;
  }
}

async function sendStudentMessage() {
  console.log('🔐 Logging in as student...');
  
  // Login
  const loginResult = await graphqlRequest(`
    mutation Login($email: String!, $password: String!) {
      login(email: $email, password: $password) {
        token
        user { id fullname email }
      }
    }
  `, { email: TEST_USER_EMAIL, password: TEST_USER_PASSWORD });

  if (!loginResult?.login?.token) {
    console.log('❌ Login failed');
    return;
  }

  const token = loginResult.login.token;
  console.log('✅ Login successful:', loginResult.login.user.fullname);

  // Send message to conversation ID 1
  console.log('📤 Sending message to conversation...');
  const messageResult = await graphqlRequest(`
    mutation SendMessage($conversationId: Int!, $messageText: String!) {
      sendMessage(conversationId: $conversationId, messageText: $messageText) {
        id
        messageText
        sentAt
        senderType
      }
    }
  `, {
    conversationId: 1,
    messageText: `Hello Admin! This is a follow-up message from the student. Time: ${new Date().toLocaleTimeString()}`
  }, token);

  if (messageResult?.sendMessage) {
    console.log('✅ Message sent successfully!');
    console.log('📨 Message ID:', messageResult.sendMessage.id);
    console.log('💬 Content:', messageResult.sendMessage.messageText);
    console.log('👤 Sender:', messageResult.sendMessage.senderType);
  } else {
    console.log('❌ Failed to send message');
  }
}

sendStudentMessage();