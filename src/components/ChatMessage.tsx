import { motion } from 'framer-motion';
import { ChatMessage as ChatMessageType } from '@/types/certificate';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: ChatMessageType;
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isBot = message.type === 'bot';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-card">
          <Bot className="w-4 h-4 text-primary-foreground" />
        </div>
      )}
      
      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl shadow-card ${
          isBot
            ? 'bg-chat-bot text-chat-bot-foreground rounded-bl-md'
            : 'bg-chat-user text-chat-user-foreground rounded-br-md'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>

      {!isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center shadow-card">
          <User className="w-4 h-4 text-accent-foreground" />
        </div>
      )}
    </motion.div>
  );
};

export default ChatMessage;
