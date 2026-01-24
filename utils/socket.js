const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User, Admin, Conversation, Message } = require('../graphql/models');

let io;

const initializeSocket = (server) => {
  // Get CORS origins from environment or use defaults
  const corsOrigins = process.env.SOCKET_IO_CORS_ORIGIN
    ? process.env.SOCKET_IO_CORS_ORIGIN.split(',').map(origin => origin.trim())
    : [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:5174",
      "https://admin.twilightfinland.eu",
      "https://adminpanel.twilightfinland.eu",
      "https://exam.twilightfinland.eu",
      "https://api.twilightfinland.eu"
    ];

  console.log('🔧 Socket.IO CORS Origins:', corsOrigins);

  io = new Server(server, {
    cors: {
      origin: function(origin, callback) {
        console.log(`🌐 Socket.IO connection attempt from origin: ${origin || 'no-origin'}`);
        
        // Allow requests with no origin (like mobile apps, Postman, curl)
        if (!origin) {
          console.log('✅ Allowing connection with no origin');
          return callback(null, true);
        }
        
        // Build complete allowed origins list
        const allowedOrigins = [
          ...corsOrigins,
          "capacitor://localhost",
          "ionic://localhost",
          "http://localhost",
          "https://localhost"
        ];
        
        // Check if origin is allowed
        if (corsOrigins.includes('*') || allowedOrigins.includes(origin)) {
          console.log(`✅ Allowing origin: ${origin}`);
          callback(null, true);
        } else {
          console.log(`⚠️ Origin not in whitelist but allowing anyway: ${origin}`);
          // Allow anyway for development - change to false in production if needed
          callback(null, true);
        }
      },
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
      allowEIO3: true
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true,
    pingTimeout: 60000,
    pingInterval: 25000,
    // Add these for better compatibility
    allowUpgrades: true,
    perMessageDeflate: false,
    httpCompression: true,
    cookie: false,
    // Add path explicitly
    path: '/socket.io/'
  });

  console.log('✅ Socket.IO server created with CORS configuration');

  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      console.log('\n' + '='.repeat(70));
      console.log('🔐 NEW SOCKET AUTHENTICATION ATTEMPT');
      console.log('='.repeat(70));
      console.log('   - Socket ID:', socket.id);
      console.log('   - Origin:', socket.handshake.headers.origin || 'no-origin');
      console.log('   - User-Agent:', socket.handshake.headers['user-agent']?.substring(0, 50) || 'unknown');
      console.log('   - Auth token present:', !!socket.handshake.auth.token);
      console.log('   - Auth header present:', !!socket.handshake.headers.authorization);
      
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        console.log('❌ AUTHENTICATION FAILED: No token provided');
        console.log('='.repeat(70) + '\n');
        return next(new Error('Authentication error: No token provided'));
      }

      console.log('🔍 Verifying token...');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Token verified:', { 
        id: decoded.id, 
        type: decoded.type,
        role: decoded.role,
        username: decoded.username,
        email: decoded.email,
        exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : 'no expiry'
      });

      // Determine role from token
      // Priority: type field > role field (for superadmin/admin) > default to student
      let role;
      if (decoded.type === 'admin') {
        role = 'admin';
      } else if (decoded.role === 'superadmin' || decoded.role === 'admin') {
        role = 'admin';
      } else {
        role = 'student';
      }
      console.log('👤 Determined role:', role);

      // Fetch user details based on role
      let user;
      if (role === 'admin') {
        console.log('🔍 Looking up admin with ID:', decoded.id);
        user = await Admin.findByPk(decoded.id);
        if (!user) {
          console.log('❌ Admin not found in database with ID:', decoded.id);
          // List all admins for debugging
          const allAdmins = await Admin.findAll({ attributes: ['id', 'username', 'role'] });
          console.log('📋 Available admins:', allAdmins.map(a => ({ id: a.id, username: a.username, role: a.role })));
        }
      } else {
        console.log('🔍 Looking up user with ID:', decoded.id);
        user = await User.findByPk(decoded.id);
        if (!user) {
          console.log('❌ User not found in database with ID:', decoded.id);
          // Check if any users exist
          const userCount = await User.count();
          console.log('📊 Total users in database:', userCount);
          if (userCount > 0) {
            const sampleUsers = await User.findAll({ 
              attributes: ['id', 'fullname', 'email'],
              limit: 5 
            });
            console.log('📋 Sample users:', sampleUsers.map(u => ({ id: u.id, fullname: u.fullname, email: u.email })));
          }
        }
      }

      if (!user) {
        console.log('❌ AUTHENTICATION FAILED: User not found in database');
        console.log('💡 Tip: The token might be from a different environment or the user was deleted');
        console.log('='.repeat(70) + '\n');
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = {
        id: user.id,
        role: role,
        fullname: user.fullname || user.username,
        email: user.email || `${user.username}@admin.local` // Fallback for admins without email
      };

      console.log('✅ AUTHENTICATION SUCCESS');
      console.log('   - User:', socket.user.fullname || socket.user.email);
      console.log('   - Role:', socket.user.role);
      console.log('   - ID:', socket.user.id);
      console.log('='.repeat(70) + '\n');
      next();
    } catch (error) {
      console.error('❌ AUTHENTICATION ERROR:', error.message);
      if (error.name === 'JsonWebTokenError') {
        console.error('   → Token is malformed or invalid');
      } else if (error.name === 'TokenExpiredError') {
        console.error('   → Token has expired at:', error.expiredAt);
      }
      console.log('='.repeat(70) + '\n');
      next(new Error(`Authentication error: ${error.message}`));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.user.fullname || socket.user.email} (${socket.user.role}) - Socket ID: ${socket.id}`);

    // Join user to their personal room
    socket.join(`user_${socket.user.id}`);

    // If admin, join admin room for notifications
    if (socket.user.role === 'admin') {
      socket.join('admin_room');
    }

    // Join conversation rooms for active conversations
    socket.on('join_conversation', async (data) => {
      try {
        // Handle both simple ID and object format { conversationId: id }
        const conversationId = typeof data === 'object' ? data.conversationId : data;

        console.log(`🔗 User ${socket.user.email} attempting to join conversation ${conversationId}`);

        if (!conversationId) {
          socket.emit('error', { message: 'Conversation ID is required' });
          return;
        }

        const conversation = await Conversation.findByPk(conversationId);

        if (!conversation) {
          socket.emit('error', { message: 'Conversation not found' });
          return;
        }

        // Check if user has access to this conversation
        let hasAccess = false;
        if (socket.user.role === 'student' && conversation.studentId === socket.user.id) {
          hasAccess = true;
        } else if (socket.user.role === 'admin' &&
          (conversation.adminId === socket.user.id || !conversation.adminId)) {
          hasAccess = true;
        }

        if (!hasAccess) {
          socket.emit('error', { message: 'Access denied to this conversation' });
          return;
        }

        const roomName = `conversation_${conversationId}`;
        socket.join(roomName);
        socket.emit('joined_conversation', { conversationId });

        console.log(`✅ User ${socket.user.email} (${socket.user.role}) joined room: ${roomName}`);
        
        // Log current room size
        const room = io.sockets.adapter.rooms.get(roomName);
        console.log(`📊 Room ${roomName} now has ${room ? room.size : 0} connected clients`);
        
      } catch (error) {
        console.error('❌ Error joining conversation:', error);
        socket.emit('error', { message: 'Failed to join conversation' });
      }
    });

    // Leave conversation room
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      socket.emit('left_conversation', { conversationId });
      console.log(`User ${socket.user.email} left conversation ${conversationId}`);
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      const displayName = socket.user.role === 'admin' ? 'TwilightX Support' : socket.user.fullname;

      socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
        userId: socket.user.id,
        userName: displayName,
        userRole: socket.user.role,
        isTyping: true
      });
    });

    socket.on('typing_stop', (data) => {
      socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
        userId: socket.user.id,
        userName: socket.user.role === 'admin' ? 'TwilightX Support' : socket.user.fullname,
        userRole: socket.user.role,
        isTyping: false
      });
    });

    // Handle marking messages as read
    socket.on('mark_messages_read', async (data) => {
      try {
        const { conversationId } = data;

        // Update messages as read in database
        await Message.update(
          { isRead: true },
          {
            where: {
              conversationId,
              senderType: socket.user.role === 'student' ? 'admin' : 'student',
              isRead: false
            }
          }
        );

        // Notify other participants
        socket.to(`conversation_${conversationId}`).emit('messages_marked_read', {
          conversationId,
          readBy: socket.user.id,
          readByRole: socket.user.role
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
        socket.emit('error', { message: 'Failed to mark messages as read' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.email} (${socket.user.role})`);
    });
  });

  return io;
};

// Utility functions to emit events from GraphQL mutations
const emitNewMessage = (conversationId, message) => {
  if (io) {
    console.log(`📡 Emitting new message to conversation_${conversationId}:`, {
      id: message.id,
      text: message.messageText,
      senderType: message.senderType
    });

    // Transform message to show "TwilightX Support" for admin messages
    const transformedMessage = {
      ...message.toJSON(),
      senderDisplayName: message.senderType === 'ADMIN' ? 'TwilightX Support' : null
    };

    // Get the room info for debugging
    const room = io.sockets.adapter.rooms.get(`conversation_${conversationId}`);
    console.log(`📡 Room conversation_${conversationId} has ${room ? room.size : 0} connected clients`);

    io.to(`conversation_${conversationId}`).emit('new_message', transformedMessage);
    
    console.log(`✅ Message emitted to conversation_${conversationId}`);
  } else {
    console.error('❌ Socket.io instance not available for emitting message');
  }
};

const emitConversationUpdate = (conversationId, conversation) => {
  if (io) {
    io.to(`conversation_${conversationId}`).emit('conversation_updated', conversation);

    // Also notify admins about new conversations
    if (conversation.status === 'open' && !conversation.adminId) {
      io.to('admin_room').emit('new_conversation', conversation);
    }
  }
};

const emitConversationClaimed = (conversationId, adminId, conversation) => {
  if (io) {
    io.to(`conversation_${conversationId}`).emit('conversation_claimed', {
      conversationId,
      adminId,
      conversation
    });

    // Notify other admins that this conversation is no longer available
    io.to('admin_room').emit('conversation_claimed_by_other', {
      conversationId,
      claimedBy: adminId
    });
  }
};

const emitConversationClosed = (conversationId, conversation) => {
  if (io) {
    io.to(`conversation_${conversationId}`).emit('conversation_closed', conversation);
  }
};

module.exports = {
  initializeSocket,
  emitNewMessage,
  emitConversationUpdate,
  emitConversationClaimed,
  emitConversationClosed
};