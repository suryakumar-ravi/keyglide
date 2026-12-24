import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface KeyglideProps {
  /** Off, the content stays put and has its whole height. On by default. */
  enabled?: boolean;
  /**
   * Room at the content's own bottom that the keyboard may cover, such as padding for the navigation bar.
   * 0 by default.
   */
  spare?: number;
  /** The view fills its parent unless this says otherwise. */
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface KeyglideStillProps {
  children?: ReactNode;
}
