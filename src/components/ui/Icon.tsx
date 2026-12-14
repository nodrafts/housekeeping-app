import React from 'react';
import Svg, {
  Circle,
  Line,
  Path,
  Polyline,
  Rect,
  SvgProps,
} from 'react-native-svg';

export type IconName =
  | 'alert-circle'
  | 'bed'
  | 'calendar'
  | 'chat'
  | 'check'
  | 'arrow-right'
  | 'arrow-up'
  | 'chevron-down'
  | 'eye'
  | 'home'
  | 'lock'
  | 'mail'
  | 'map-marker'
  | 'document'
  | 'download'
  | 'fingerprint'
  | 'help-circle'
  | 'hand'
  | 'logout'
  | 'lifebuoy'
  | 'swap-horizontal'
  | 'shield'
  | 'settings'
  | 'skip'
  | 'sparkles'
  | 'user'
  | 'x';

interface IconProps extends SvgProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({
  name,
  size = 20,
  color = '#0f172a',
  strokeWidth = 2,
  ...props
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {name === 'home' ? (
        <>
          <Path d="M3 10.5 12 3l9 7.5" />
          <Path d="M5 9.5V21h14V9.5" />
          <Path d="M9 21v-6h6v6" />
        </>
      ) : null}

      {name === 'map-marker' ? (
        <>
          <Path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <Circle cx="12" cy="10" r="2.5" />
        </>
      ) : null}

      {name === 'calendar' ? (
        <>
          <Rect x="3" y="4" width="18" height="17" rx="2" />
          <Line x1="8" y1="2.5" x2="8" y2="6.5" />
          <Line x1="16" y1="2.5" x2="16" y2="6.5" />
          <Line x1="3" y1="10" x2="21" y2="10" />
        </>
      ) : null}

      {name === 'chat' ? (
        <>
          <Path d="M20 11.5a8 8 0 0 1-8.5 8 8.7 8.7 0 0 1-4-.9L3 20l1.4-4A8 8 0 1 1 20 11.5Z" />
        </>
      ) : null}

      {name === 'mail' ? (
        <>
          <Rect x="3" y="5" width="18" height="14" rx="2" />
          <Polyline points="4 7 12 13 20 7" />
        </>
      ) : null}

      {name === 'lock' ? (
        <>
          <Rect x="5" y="10" width="14" height="11" rx="2" />
          <Path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </>
      ) : null}

      {name === 'eye' ? (
        <>
          <Path d="M2.5 12s3.2-5 9.5-5 9.5 5 9.5 5-3.2 5-9.5 5-9.5-5-9.5-5Z" />
          <Circle cx="12" cy="12" r="2.5" />
        </>
      ) : null}

      {name === 'arrow-right' ? <Polyline points="9 6 15 12 9 18" /> : null}

      {name === 'arrow-up' ? (
        <>
          <Line x1="12" y1="20" x2="12" y2="4" />
          <Polyline points="6 10 12 4 18 10" />
        </>
      ) : null}

      {name === 'bed' ? (
        <>
          <Path d="M4 11V5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5V11" />
          <Path d="M4 21v-8" />
          <Path d="M20 21v-8" />
          <Path d="M3 13h18" />
          <Path d="M5 17h14" />
          <Path d="M7 11V8h4v3" />
          <Path d="M13 11V8h4v3" />
        </>
      ) : null}

      {name === 'settings' ? (
        <>
          <Circle cx="12" cy="12" r="3" />
          <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1A2 2 0 1 1 4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1A2 2 0 1 1 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z" />
        </>
      ) : null}

      {name === 'user' ? (
        <>
          <Circle cx="12" cy="8" r="4" />
          <Path d="M4 21a8 8 0 0 1 16 0" />
        </>
      ) : null}

      {name === 'check' ? <Polyline points="20 6 9 17 4 12" /> : null}

      {name === 'chevron-down' ? <Polyline points="6 9 12 15 18 9" /> : null}

      {name === 'x' ? (
        <>
          <Line x1="18" y1="6" x2="6" y2="18" />
          <Line x1="6" y1="6" x2="18" y2="18" />
        </>
      ) : null}

      {name === 'download' ? (
        <>
          <Path d="M12 3v11" />
          <Polyline points="7 10 12 15 17 10" />
          <Path d="M5 21h14" />
        </>
      ) : null}

      {name === 'logout' ? (
        <>
          <Path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
          <Polyline points="14 8 18 12 14 16" />
          <Line x1="18" y1="12" x2="9" y2="12" />
        </>
      ) : null}

      {name === 'swap-horizontal' ? (
        <>
          <Path d="M7 7h12l-3-3" />
          <Path d="m17 7 2-3" />
          <Path d="M17 17H5l3 3" />
          <Path d="m7 17-2 3" />
        </>
      ) : null}

      {name === 'skip' ? (
        <>
          <Path d="m5 5 14 14" />
          <Path d="m19 5-14 14" />
        </>
      ) : null}

      {name === 'sparkles' ? (
        <>
          <Path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
          <Path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" />
          <Path d="M5 13l.8 1.7L7.5 15.5l-1.7.8L5 18l-.8-1.7-1.7-.8 1.7-.8L5 13Z" />
        </>
      ) : null}

      {name === 'alert-circle' ? (
        <>
          <Circle cx="12" cy="12" r="10" />
          <Line x1="12" y1="8" x2="12" y2="12" />
          <Line x1="12" y1="16" x2="12.01" y2="16" />
        </>
      ) : null}

      {name === 'document' ? (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <Polyline points="14 2 14 8 20 8" />
          <Line x1="8" y1="13" x2="16" y2="13" />
          <Line x1="8" y1="17" x2="16" y2="17" />
        </>
      ) : null}

      {name === 'help-circle' ? (
        <>
          <Circle cx="12" cy="12" r="10" />
          <Path d="M9.1 9a3 3 0 1 1 5.1 2.1c-1.2.8-2.2 1.4-2.2 2.9" />
          <Line x1="12" y1="18" x2="12.01" y2="18" />
        </>
      ) : null}

      {name === 'fingerprint' ? (
        <>
          <Path d="M12 11a3 3 0 0 1 3 3v1" />
          <Path d="M9 14a3 3 0 0 1 6 0v3" />
          <Path d="M7 14a5 5 0 0 1 10 0v1" />
          <Path d="M5 14a7 7 0 0 1 14 0v2" />
          <Path d="M9 19a7 7 0 0 0 6-2" />
        </>
      ) : null}

      {name === 'lifebuoy' ? (
        <>
          <Circle cx="12" cy="12" r="9" />
          <Circle cx="12" cy="12" r="3" />
          <Path d="m5.6 5.6 4.3 4.3M14.1 14.1l4.3 4.3M18.4 5.6l-4.3 4.3M9.9 14.1l-4.3 4.3" />
        </>
      ) : null}

      {name === 'hand' ? (
        <>
          <Path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10" />
          <Path d="M10 10V4.5a1.5 1.5 0 0 1 3 0V10" />
          <Path d="M13 10V6a1.5 1.5 0 0 1 3 0v6" />
          <Path d="M16 11V8.5a1.5 1.5 0 0 1 3 0v5.2c0 4.1-2.8 7.3-6.8 7.3H10c-2.3 0-3.5-1.1-4.5-2.5L3 14.8a1.6 1.6 0 0 1 2.5-2L7 14" />
        </>
      ) : null}

      {name === 'shield' ? (
        <>
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <Polyline points="9 12 11 14 15 10" />
        </>
      ) : null}
    </Svg>
  );
}
