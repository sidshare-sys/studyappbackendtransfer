# Chat System API Documentation for Mobile Developers

## Base URL
```
https://api.twilightfinland.eu/graphql
```

## Authentication
- **Student Authentication**: Use JWT token from student login
- **No Authentication Required**: For preset questions and basic chat operations

---

## 🔥 **Core Chat APIs**

### 1. **Get Preset Questions (FAQ)**
```graphql
query GetPresetQuestions($category: String) {
  getPresetQuestions(category: $category) {
    id
    questionText
    answerText
    category
    position
    isActive
  }
}
```

**Variables:**
```json
{
  "category": "General" // Optional: "General", "Exams", "Payment", "Account", "Technical"
}
```

**Use Case:** Display FAQ section in mobile app

---

### 2. **Start New Conversation**
```graphql
mutation StartNewConversation(
  $subject: String
  $priority: String
  $initialMessage: String!
) {
  startNewConversation(
    subject: $subject
    priority: $priority
    initialMessage: $initialMessage
  ) {
    id
    studentId
    status
    subject
    priority
    createdAt
  }
}
```

**Variables:**
```json
{
  "subject": "Payment Issue",
  "priority": "MEDIUM",
  "initialMessage": "I need help with my payment"
}
```

**Priority Options:** `LOW`, `MEDIUM`, `HIGH`, `URGENT`

---

### 3. **Get My Conversations (Student)**
```graphql
query GetMyConversations($status: String, $limit: Int, $offset: Int) {
  getMyConversations(status: $status, limit: $limit, offset: $offset) {
    id
    status
    subject
    priority
    lastMessageAt
    createdAt
    admin {
      id
      username
    }
    unreadCount
  }
}
```

**Variables:**
```json
{
  "status": "OPEN", // Optional: "OPEN", "IN_PROGRESS", "CLOSED"
  "limit": 20,
  "offset": 0
}
```

---

### 4. **Get Conversation Messages**
```graphql
query GetConversationMessages($conversationId: ID!, $limit: Int, $offset: Int) {
  getConversationMessages(conversationId: $conversationId, limit: $limit, offset: $offset) {
    id
    conversationId
    senderType
    messageText
    sentAt
    isRead
    messageType
    attachmentUrl
    sender {
      id
      name
      type
    }
  }
}
```

**Variables:**
```json
{
  "conversationId": "123",
  "limit": 50,
  "offset": 0
}
```

---

### 5. **Send Message**
```graphql
mutation SendMessage(
  $conversationId: Int!
  $messageText: String!
  $messageType: String
  $attachmentUrl: String
) {
  sendMessage(
    conversationId: $conversationId
    messageText: $messageText
    messageType: $messageType
    attachmentUrl: $attachmentUrl
  ) {
    id
    conversationId
    senderType
    messageText
    sentAt
    messageType
  }
}
```

**Variables:**
```json
{
  "conversationId": 123,
  "messageText": "Thank you for your help!",
  "messageType": "TEXT"
}
```

**Message Types:** `TEXT`, `IMAGE`, `FILE`, `SYSTEM`

---

### 6. **Mark Messages as Read**
```graphql
mutation MarkMessagesAsRead($conversationId: Int!) {
  markMessagesAsRead(conversationId: $conversationId) {
    message
    success
  }
}
```

---

### 7. **Close Conversation**
```graphql
mutation CloseConversation($conversationId: Int!) {
  closeConversation(conversationId: $conversationId) {
    id
    status
  }
}
```

---

## 📊 **Data Models**

### Conversation Status
- `OPEN` - New conversation, waiting for admin
- `IN_PROGRESS` - Admin is actively helping
- `CLOSED` - Conversation ended
- `PENDING_STUDENT` - Waiting for student response

### Message Sender Types
- `STUDENT` - Message from student
- `ADMIN` - Message from admin/support

### Priority Levels
- `LOW` - General questions
- `MEDIUM` - Standard support (default)
- `HIGH` - Important issues
- `URGENT` - Critical problems

---

## 🔄 **Real-time Updates (Optional)**

### Socket.IO Integration
```javascript
// Connect to socket
const socket = io('https://api.twilightfinland.eu', {
  auth: {
    token: 'student_jwt_token'
  }
});

// Join conversation room
socket.emit('join_conversation', conversationId);

// Listen for new messages
socket.on('new_message', (message) => {
  // Update UI with new message
});

// Listen for conversation updates
socket.on('conversation_update', (conversation) => {
  // Update conversation status
});
```

---

## 🧪 **Testing Endpoints**

### Test with cURL
```bash
curl -X POST https://api.twilightfinland.eu/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "query": "query { getPresetQuestions { id questionText answerText category } }"
  }'
```

### Test with Postman
1. Set URL: `https://api.twilightfinland.eu/graphql`
2. Method: `POST`
3. Headers: `Content-Type: application/json`
4. Body: GraphQL query in JSON format

---

## 📱 **Mobile Implementation Guide**

### 1. **Chat Screen Flow**
```
1. Show FAQ/Preset Questions first
2. "Contact Support" button → Start new conversation
3. Chat interface with message history
4. Real-time message updates
5. Mark messages as read when viewed
```

### 2. **UI Components Needed**
- FAQ list with expandable answers
- Chat bubble interface (student vs admin messages)
- Message input with send button
- Conversation list (if multiple chats)
- Status indicators (online/offline, read/unread)

### 3. **Error Handling**
- Network connectivity issues
- Authentication failures
- Message send failures with retry
- Graceful offline mode

### 4. **Push Notifications**
- New message from admin
- Conversation status changes
- Use FCM tokens (already implemented in backend)

---

## 🔐 **Authentication Flow**

1. **Student Login** → Get JWT token
2. **Include token** in GraphQL headers: `Authorization: Bearer <token>`
3. **Token contains**: `{ id: studentId, role: 'student' }`
4. **Backend automatically** identifies student from token

---

## 📝 **Sample Mobile App Flow**

```
1. Student opens "Help/Support" section
2. Show preset questions (FAQ)
3. If question not answered → "Contact Support"
4. Create new conversation with initial message
5. Real-time chat interface
6. Admin responds from web panel
7. Student gets push notification
8. Continue conversation until resolved
9. Either party can close conversation
```

---

## 🚀 **Ready to Use**

✅ All endpoints are **live and working**  
✅ **No authentication required** for basic operations  
✅ **Student JWT** required only for personal conversations  
✅ **Real-time updates** via Socket.IO available  
✅ **Push notifications** integrated with FCM  

**Contact Backend Team** for any questions or additional endpoints needed!