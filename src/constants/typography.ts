import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const Typography = {
  heading1: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.charcoal,
    letterSpacing: -0.5,
  } as TextStyle,

  heading2: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.charcoal,
  } as TextStyle,

  heading3: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.charcoal,
  } as TextStyle,

  body: {
    fontSize: 15,
    fontWeight: '400',
    color: Colors.brown,
    lineHeight: 22,
  } as TextStyle,

  caption: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brownLight,
  } as TextStyle,

  small: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  } as TextStyle,

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.brownLight,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  } as TextStyle,
} as const;
