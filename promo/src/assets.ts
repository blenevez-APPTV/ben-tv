/**
 * Single place to swap assets. Paths are relative to promo/public/.
 *
 *  assets/logo/        → BEN TV logo (transparent PNG) + app icon
 *  assets/screens/     → real app captures (iPad / Apple TV / iPhone) used on the devices
 *  assets/posters/     → optional real key-art (otherwise procedural fictional posters are drawn)
 *  assets/demo-video/  → optional demo footage (otherwise procedural fictional "live" feeds are drawn)
 *  assets/devices/     → optional device renders (otherwise CSS devices are drawn)
 *  assets/badges/      → official "Download on the App Store" badge (Apple marketing resources)
 */
export const ASSETS = {
  logo: 'assets/logo/logo.png',
  appIcon: 'assets/logo/app-icon-512.png',
  ipadScreen: 'assets/screens/ipad-home.jpg',
  tvScreen: 'assets/screens/appletv-home.jpg',
  /** Set to e.g. 'assets/badges/app-store-fr.svg' once the official badge is added. */
  appStoreBadge: null as string | null,
  fonts: {
    black: 'assets/fonts/InterDisplay-Black.otf',
    extrabold: 'assets/fonts/InterDisplay-ExtraBold.otf',
    bold: 'assets/fonts/InterDisplay-Bold.otf',
    semibold: 'assets/fonts/InterDisplay-SemiBold.otf',
    medium: 'assets/fonts/InterDisplay-Medium.otf',
    regular: 'assets/fonts/InterDisplay-Regular.otf',
    serif: 'assets/fonts/Caladea-Bold.ttf',
  },
};
