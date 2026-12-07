# Native mobile (iOS, Android, React Native, Flutter)

The principles in SKILL.md apply unchanged: states, honesty, hierarchy, the usability laws, contrast ratios, the duration table. This page maps the web-specific mechanics to native platforms. The platform's own conventions (Human Interface Guidelines, Material Design) beat the web defaults in this skill.

## Units and targets

| Concept | iOS | Android | React Native | Flutter |
|---|---|---|---|---|
| Unit | pt | dp (layout), sp (text) | dp-like points | logical pixels |
| Minimum target | 44x44 pt | 48x48 dp | 44-48 (`hitSlop` to enlarge) | 48x48 (`kMinInteractiveDimension`) |
| Spacing scale | 4/8 grid | 4/8 grid | 4/8 grid | 4/8 grid |
| Safe areas | `safeAreaInset`, `.safeAreaPadding` | `WindowInsets` | `react-native-safe-area-context` | `SafeArea` |

## Text size (the native equivalent of rem)

- iOS: Dynamic Type text styles (`.font(.body)`, `.title`...), never fixed sizes for body text. Test at the largest accessibility size.
- Android: text in `sp`, never `dp`. Compose `MaterialTheme.typography`.
- React Native: `allowFontScaling` stays on (default). Cap with `maxFontSizeMultiplier` only on tight elements like tab labels, never on body text.
- Flutter: respect `MediaQuery.textScalerOf(context)`; don't clamp it globally.
- Layouts must survive 200% text: wrapping, not truncation, for essential labels.

## Reduced motion

| Platform | Read the setting |
|---|---|
| iOS / SwiftUI | `@Environment(\.accessibilityReduceMotion) var reduceMotion` (UIKit: `UIAccessibility.isReduceMotionEnabled`) |
| Android | `Settings.Global.ANIMATOR_DURATION_SCALE` = 0 means animations off; system animators already respect it |
| React Native | `AccessibilityInfo.isReduceMotionEnabled()` and the `reduceMotionChanged` event; Reanimated `useReducedMotion()` |
| Flutter | `MediaQuery.disableAnimationsOf(context)` |

Same rule as the web: replace movement with a short fade, keep essential loading indicators.

## Screen readers and semantics

| Need | iOS | Android (Compose) | React Native | Flutter |
|---|---|---|---|---|
| Name | `accessibilityLabel` | `contentDescription` / `Modifier.semantics` | `accessibilityLabel` | `Semantics(label:)` |
| Role | traits (`.isButton`, `.isHeader`) | `Role.Button`, `heading()` | `accessibilityRole` | `Semantics(button: true, header: true)` |
| State | `accessibilityValue`, `.isSelected` | `stateDescription`, `selected` | `accessibilityState` | `Semantics(selected:, checked:)` |
| Announce | `UIAccessibility.post(.announcement)` / `AccessibilityNotification.Announcement` | `liveRegion` | `AccessibilityInfo.announceForAccessibility` | `SemanticsService.announce` |

Test with VoiceOver and TalkBack, not only with the inspector.

## Platform conventions (Jakob's law, native edition)

- Navigation: iOS uses a tab bar at the bottom and a back swipe from the left edge; Android has the system back gesture, which must always work (close sheet, then go back). Never block either.
- Primary actions: bottom of the screen in the thumb zone; a floating action button only on Android-style designs.
- Sheets: native bottom sheets with a grabber and detents rather than centered web-style modals.
- Pickers, date inputs, share: use the system components.
- Haptics confirm a success or a selection (light impact), never decorate. Pair them with a visual state; some users turn haptics off.
- Dark mode follows the system setting by default.

## Motion

- Springs are native and idiomatic on iOS (`.spring(response: 0.35, dampingFraction: 0.8)`) and in Compose (`spring(dampingRatio = Spring.DampingRatioLowBouncy)`). Keep the overshoot small, as on the web.
- Durations from the SKILL.md table still apply; Material 3's duration tokens for most UI (short to medium, 50-400ms) fall in the same range.
- Animate on the UI thread: Reanimated worklets in React Native, not JS-driven `setState` per frame.
