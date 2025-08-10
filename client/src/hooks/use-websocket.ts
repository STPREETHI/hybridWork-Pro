import { useEffect } from 'react';
import { webSocketService } from '@/lib/websocket';

export const useWebSocket = () => {
  useEffect(() => {
    webSocketService.connect();

    return () => {
      webSocketService.disconnect();
    };
  }, []);

  return webSocketService;
};
