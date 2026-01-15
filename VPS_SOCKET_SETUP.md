# VPS Socket.IO Configuration Guide

## 🚀 **VPS Changes Required**

### 1. **Nginx Configuration (if using Nginx)**

Add this to your Nginx configuration for Socket.IO support:

```nginx
# /etc/nginx/sites-available/your-site
server {
    listen 80;
    server_name api.twilightfinland.eu;

    location / {
        proxy_pass http://localhost:4001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Socket.IO specific settings
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Server $host;
        proxy_redirect off;
        
        # Increase timeouts for long-polling
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }

    # Specific location for Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:4001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Socket.IO timeouts
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
}
```

### 2. **PM2 Configuration (if using PM2)**

Update your `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'studyapp-backend',
    script: 'server.js',
    instances: 1, // Don't use cluster mode with Socket.IO
    exec_mode: 'fork', // Use fork mode for Socket.IO
    env: {
      NODE_ENV: 'production',
      PORT: 4001
    },
    // Increase memory limit for Socket.IO
    max_memory_restart: '1G',
    // Enable watch for development
    watch: false,
    // Log configuration
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

### 3. **Firewall Configuration**

Ensure your VPS firewall allows WebSocket connections:

```bash
# Ubuntu/Debian with ufw
sudo ufw allow 4001/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# CentOS/RHEL with firewalld
sudo firewall-cmd --permanent --add-port=4001/tcp
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp
sudo firewall-cmd --reload
```

### 4. **Environment Variables**

Add these to your `.env` file:

```bash
# Socket.IO Configuration
SOCKET_IO_ENABLED=true
SOCKET_IO_CORS_ORIGIN=https://api.twilightfinland.eu,https://admin.twilightfinland.eu,https://adminpanel.twilightfinland.eu

# JWT Configuration (ensure this matches your existing JWT_SECRET)
JWT_SECRET=twilightx_2025

# Server Configuration
NODE_ENV=production
PORT=4001
```

## 📱 **Mobile App Configuration**

### For Mobile Developers:

```javascript
// Socket.IO Client Configuration for Mobile
import io from 'socket.io-client';

const socket = io('https://api.twilightfinland.eu', {
  transports: ['websocket', 'polling'], // Fallback to polling if websocket fails
  timeout: 20000,
  forceNew: true,
  auth: {
    token: 'student_jwt_token_here'
  }
});

// Connection events
socket.on('connect', () => {
  console.log('Connected to chat server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from chat server');
});

socket.on('connect_error', (error) => {
  console.log('Connection error:', error);
});
```

## 🧪 **Testing Socket.IO**

### 1. **Test WebSocket Connection**

```bash
# Install wscat for testing
npm install -g wscat

# Test WebSocket connection
wscat -c wss://api.twilightfinland.eu/socket.io/?EIO=4&transport=websocket
```

### 2. **Test with Browser Console**

```javascript
// Open browser console on https://api.twilightfinland.eu
const socket = io('https://api.twilightfinland.eu', {
  auth: {
    token: 'your_jwt_token_here'
  }
});

socket.on('connect', () => {
  console.log('Connected!', socket.id);
});

socket.on('disconnect', () => {
  console.log('Disconnected!');
});
```

### 3. **Test Chat Events**

```javascript
// Join a conversation
socket.emit('join_conversation', 123);

// Listen for new messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Send typing indicator
socket.emit('typing_start', { conversationId: 123 });
```

## 🔧 **Deployment Commands**

### 1. **Update Server Code**

```bash
cd /path/to/studyappbackend
git pull origin main
npm install
```

### 2. **Restart Services**

```bash
# If using PM2
pm2 restart studyapp-backend
pm2 logs studyapp-backend

# If using systemd
sudo systemctl restart studyapp-backend
sudo systemctl status studyapp-backend

# If using Nginx
sudo nginx -t
sudo systemctl reload nginx
```

### 3. **Check Logs**

```bash
# PM2 logs
pm2 logs studyapp-backend --lines 100

# System logs
sudo journalctl -u studyapp-backend -f

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 🚨 **Troubleshooting**

### Common Issues:

1. **CORS Errors**
   - Check Socket.IO CORS origins in `utils/socket.js`
   - Verify Nginx proxy headers

2. **Connection Timeouts**
   - Increase Nginx proxy timeouts
   - Check firewall settings

3. **Authentication Failures**
   - Verify JWT_SECRET matches
   - Check token format in mobile app

4. **Memory Issues**
   - Monitor PM2 memory usage
   - Increase max_memory_restart if needed

### Debug Commands:

```bash
# Check if Socket.IO is running
netstat -tulpn | grep :4001

# Test HTTP endpoint
curl -I https://api.twilightfinland.eu/graphql

# Check SSL certificate
openssl s_client -connect api.twilightfinland.eu:443

# Monitor real-time connections
pm2 monit
```

## ✅ **Verification Checklist**

- [ ] Socket.IO server starts without errors
- [ ] WebSocket connections work through Nginx
- [ ] JWT authentication works for Socket.IO
- [ ] Mobile apps can connect to Socket.IO
- [ ] Real-time messages are delivered
- [ ] Typing indicators work
- [ ] Connection survives network interruptions
- [ ] Multiple concurrent connections work
- [ ] Memory usage is stable
- [ ] Logs show no errors

---

**Status: Ready for Production Deployment** 🚀