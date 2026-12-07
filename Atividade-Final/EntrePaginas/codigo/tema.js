import { Platform } from 'react-native';

export const colors = {
  background: '#F8F5ED',
  paper: '#FFFDFA',
  ink: '#212B24',
  muted: '#516054',
  accent: '#205543',
  accentLight: '#E8EEE3',
  border: '#DCDDD0',
  warm: '#F0E7D6',
  danger: '#923C31',
};

export const serif = Platform.select({ android: 'serif', default: 'Georgia' });

export const readableWidth = {
  width: '100%',
  maxWidth: 660,
  alignSelf: 'center',
};
