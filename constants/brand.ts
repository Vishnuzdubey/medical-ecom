import type { ImageSourcePropType } from 'react-native';

/** Single source of truth for the app brand. */
export const BRAND = {
  name: 'Manav Sewa Ecart',
  shortName: 'MS Ecart',
  tagline: 'Groceries & home essentials, delivered fresh',
  supportPhone: '1800-123-4567',
  supportHours: '7 AM – 11 PM',
  supportEmail: 'care@manavSewaecart.example',
  version: 'v1.0',
} as const;

export const LOGO: ImageSourcePropType = require('../assets/images/logo.png');
