import React from 'react';
import { VoiceAssistantModal } from './VoiceAssistantModal';

interface AiAssistantModalProps {
  onClose: () => void;
  initialMode?: 'voice' | 'chat';
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({ onClose, initialMode }) => {
  return <VoiceAssistantModal onClose={onClose} initialMode={initialMode} />;
};

