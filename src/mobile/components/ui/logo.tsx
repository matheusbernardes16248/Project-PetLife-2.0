import React from 'react';
import { Image } from 'react-native';

export default function Logo({ size = 100 }) {
  return (
    <Image
      source={require('../../assets/images/logo.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}