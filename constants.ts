
import { User, Chat } from './types';

export const CURRENT_USER: User = {
  id: 'me',
  name: 'Alex Rivera',
  email: 'alex@example.com',
  avatar: 'https://picsum.photos/seed/alex/200',
  status: 'online',
  bio: 'Building the future of communication.'
};

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@example.com', avatar: 'https://picsum.photos/seed/sarah/200', status: 'online', bio: 'AI researcher & cat lover' },
  { id: '2', name: 'Marcus Jones', email: 'marcus@example.com', avatar: 'https://picsum.photos/seed/marcus/200', status: 'offline', bio: 'Designing better worlds' },
  { id: '3', name: 'Lina Watts', email: 'lina@example.com', avatar: 'https://picsum.photos/seed/lina/200', status: 'away', bio: 'Coffee first. Code second.' },
  { id: '4', name: 'Devin Smith', email: 'devin@example.com', avatar: 'https://picsum.photos/seed/devin/200', status: 'online', bio: 'Full stack wizard' }
];

export const MOCK_CHATS: Chat[] = [
  {
    id: 'chat1',
    participants: [CURRENT_USER, MOCK_USERS[0]],
    unreadCount: 2,
    messages: [
      { id: 'm1', senderId: '1', text: 'Hey Alex, did you check out the new Gemini API?', timestamp: Date.now() - 3600000, status: 'read', type: 'text' },
      { id: 'm2', senderId: 'me', text: 'Not yet, looking at it now!', timestamp: Date.now() - 3000000, status: 'read', type: 'text' },
      { id: 'm3', senderId: '1', text: 'It is amazing. Can summarize our whole chat history.', timestamp: Date.now() - 500000, status: 'delivered', type: 'text' }
    ]
  },
  {
    id: 'chat2',
    participants: [CURRENT_USER, MOCK_USERS[1]],
    unreadCount: 0,
    messages: [
      { id: 'm4', senderId: '2', text: 'Are we still on for the design sync?', timestamp: Date.now() - 86400000, status: 'read', type: 'text' }
    ]
  }
];
