import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const PATHS = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm5.2 9.3 4.6 4.6-1.4 1.4-4.6-4.6z',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zm-6 9h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V21h-2v-3.1A6 6 0 0 1 6 12z',
  person: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4.4 0 8 2 8 4.5V21H4v-2.5C4 16 7.6 14 12 14z',
  speaker: 'M4 9h4l5-4v14l-5-4H4zm12.5-1.5a6 6 0 0 1 0 9l-1.4-1.4a4 4 0 0 0 0-6.2z',
  close: 'M7 5.6 12 10.6 17 5.6 18.4 7 13.4 12 18.4 17 17 18.4 12 13.4 7 18.4 5.6 17 10.6 12 5.6 7z',
  check: 'M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z',
  document: 'M6 3h8l4 4v14H6zm7 1.5V8h3.5zM8 12h8v1.5H8zm0 3.5h8V17H8z',
  leaf: 'M20 4C11 4 5 8.500 5 15.500c0 1 .2 1.900.5 2.700C6.800 15 9.500 12.300 13.500 10.500 10 12.800 7.700 15.700 6.800 19.200c1.100.5 2.400.8 3.700.8 6.200 0 9.500-5.800 9.500-16z',
  chevron: 'M9 5.5 15.5 12 9 18.5 7.6 17.1 12.7 12 7.6 6.9z',
} as const;

export type IconName = keyof typeof PATHS;

interface IconProps {
  name: IconName;
  size?: number;
  color: ColorValue;
}

export function Icon({ name, size = 24, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={PATHS[name]} fill={color} />
    </Svg>
  );
}
