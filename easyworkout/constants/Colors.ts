/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const white = '#FFFFFF';
const black = '#000000';

const darkModeColors = {
  darkblue: '#14213D',
  orange: '#FCA311',
  grey: '#E5E5E5',
  white: '#FFFFFF',
}

const lightModeColors = {

}

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: darkModeColors.orange,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: darkModeColors.orange,
  },
  dark: {
    text: '#ECEDEE',
    background: darkModeColors.darkblue,
    tint: darkModeColors.orange,
    icon: '#000000',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: black,
  },
};
