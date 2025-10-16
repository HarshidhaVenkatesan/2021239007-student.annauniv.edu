// Chat App JavaScript for Node.js backend integration

class ChatApp {
    constructor() {
        this.currentChat = null;
        this.chats = [];
        this.messages = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadChats();
        this.connectToBackend();
    }

    bindEvents() {
        // Search functionality
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.filterChats(e.target.value);
        });

        // Menu button for mobile
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Send message
        document.getElementById('send-btn').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Other buttons
        document.getElementById('attach-btn').addEventListener('click', () => {
            this.handleAttach();
        });

        document.getElementById('emoji-btn').addEventListener('click', () => {
            this.showEmojiPicker();
        });

        document.getElementById('record-btn').addEventListener('click', () => {
            this.toggleRecording();
        });

        document.getElementById('video-btn').addEventListener('click', () => {
            this.startVideoCall();
        });

        document.getElementById('call-btn').addEventListener('click', () => {
            this.startAudioCall();
        });

        document.getElementById('theme-btn').addEventListener('click', () => {
            this.toggleTheme();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });
    }

    connectToBackend() {
        // WebSocket connection for real-time messaging
        this.socket = new WebSocket('ws://localhost:3000'); // Adjust URL as needed

        this.socket.onopen = () => {
            console.log('Connected to backend');
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleIncomingMessage(data);
        };

        this.socket.onclose = () => {
            console.log('Disconnected from backend');
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
    }

    async loadChats() {
        try {
            const response = await fetch('http://localhost:3000/posts'); // Adjust endpoint
            const data = await response.json();
            if (data.success) {
                this.chats = data.data;
                this.renderChats();
            }
        } catch (error) {
            console.error('Error loading chats:', error);
        }
    }

    renderChats() {
        const chatsList = document.getElementById('chats-list');
        chatsList.innerHTML = '';

        this.chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item';
            chatItem.dataset.chatId = chat.id;
            chatItem.addEventListener('click', () => this.selectChat(chat.id));

            chatItem.innerHTML = `
                <img src="../CHAT/Assets/avatar1.jpeg" alt="Avatar" class="avatar">
                <div class="chat-info">
                    <div class="name">${chat.author}</div>
                    <div class="last-message">${chat.title}</div>
                </div>
                <div class="time">${new Date(chat.timestamp).toLocaleTimeString()}</div>
            `;

            chatsList.appendChild(chatItem);
        });
    }

    async selectChat(chatId) {
        this.currentChat = chatId;
        this.updateActiveChat();

        try {
            const response = await fetch(`http://localhost:3000/posts/${chatId}`);
            const data = await response.json();
            if (data.success) {
                this.messages = [data.data]; // For now, just show the post as a message
                this.renderMessages();
                this.updateChatHeader();
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }

    updateActiveChat() {
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-chat-id="${this.currentChat}"]`).classList.add('active');
    }

    updateChatHeader() {
        const chat = this.chats.find(c => c.id === this.currentChat);
        if (chat) {
            document.getElementById('contact-avatar').src = '../CHAT/Assets/avatar1.jpeg';
            document.getElementById('contact-name').textContent = chat.author;
            document.getElementById('contact-status').textContent = 'Online';
        }
    }

    renderMessages() {
        const messagesContainer = document.getElementById('messages');
        messagesContainer.innerHTML = '';

        this.messages.forEach(message => {
            const messageElement = document.createElement('div');
            messageElement.className = `message received`;

            messageElement.innerHTML = `
                <img src="../CHAT/Assets/avatar1.jpeg" alt="Avatar" class="avatar">
                <div class="message-content">
                    <p>${message.content}</p>
                    <span class="timestamp">${new Date(message.timestamp).toLocaleTimeString()}</span>
                </div>
            `;

            messagesContainer.appendChild(messageElement);
        });

        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async sendMessage() {
        const input = document.getElementById('message-input');
        const content = input.value.trim();

        if (!content || !this.currentChat) return;

        const message = {
            title: 'New Message',
            content: content,
            author: 'You',
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetch('http://localhost:3000/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(message),
            });

            const data = await response.json();
            if (data.success) {
                this.messages.push(data.data);
                this.renderMessages();
                input.value = '';
                this.loadChats(); // Refresh the chat list
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    }

    handleIncomingMessage(data) {
        if (data.chatId === this.currentChat) {
            this.messages.push(data);
            this.renderMessages();
        }
        // Update chat list if needed
        this.updateChatLastMessage(data.chatId, data.content, data.timestamp);
    }

    updateChatLastMessage(chatId, lastMessage, time) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            chat.title = lastMessage;
            chat.timestamp = time;
            this.renderChats();
        }
    }

    filterChats(query) {
        const filteredChats = this.chats.filter(chat =>
            chat.author.toLowerCase().includes(query.toLowerCase()) ||
            chat.title.toLowerCase().includes(query.toLowerCase())
        );
        this.renderFilteredChats(filteredChats);
    }

    renderFilteredChats(filteredChats) {
        const chatsList = document.getElementById('chats-list');
        chatsList.innerHTML = '';

        filteredChats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item';
            chatItem.dataset.chatId = chat.id;
            chatItem.addEventListener('click', () => this.selectChat(chat.id));

            chatItem.innerHTML = `
                <img src="../CHAT/Assets/avatar1.jpeg" alt="Avatar" class="avatar">
                <div class="chat-info">
                    <div class="name">${chat.author}</div>
                    <div class="last-message">${chat.title}</div>
                </div>
                <div class="time">${new Date(chat.timestamp).toLocaleTimeString()}</div>
            `;

            chatsList.appendChild(chatItem);
        });
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('open');
    }

    handleAttach() {
        // Implement file attachment logic
        console.log('Attach file');
    }

    showEmojiPicker() {
        // Implement emoji picker
        console.log('Show emoji picker');
    }

    toggleRecording() {
        // Implement voice recording
        console.log('Toggle recording');
    }

    startVideoCall() {
        // Implement video call
        console.log('Start video call');
    }

    startAudioCall() {
        // Implement audio call
        console.log('Start audio call');
    }

    toggleTheme() {
        // Implement theme switching
        document.body.classList.toggle('dark-theme');
    }

    logout() {
        // Implement logout
        console.log('Logout');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});
