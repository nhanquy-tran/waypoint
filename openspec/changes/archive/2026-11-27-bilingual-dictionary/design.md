# Design

## Data model
None. Pure TypeScript in packages/shared; nothing is stored.

## Contracts
- `export const LOCALES = ["en", "vi"] as const; export type Locale = (typeof LOCALES)[number];`
- `messages.en` is the source of the key type: `export type MessageKey = keyof typeof messages.en;` and `messages.vi` is typed `Record<MessageKey, string>` so a missing Vietnamese key fails typecheck.
- Flat dotted keys (`"nav.settings"`), no nesting.
- `t(locale: string, key: MessageKey): string` uses `messages.en` when `locale` is not a known locale.
- Seed keys (en / vi): `nav.dashboard` Dashboard / Trang chủ; `nav.discover` Discover / Khám phá; `nav.careerMap` Career map / Bản đồ nghề nghiệp; `nav.try` Try a subject / Thử môn học; `nav.activities` Activities / Hoạt động; `nav.progress` Progress / Tiến trình; `nav.linkup` LinkUp / Kết nối; `nav.settings` Settings / Cài đặt; `landing.headline` Discover yourself. Find a direction. Try it for real. / Hiểu mình. Tìm hướng đi. Thử thật.; `landing.getStarted` Get started / Bắt đầu; `settings.title` Settings / Cài đặt; `settings.save` Save changes / Lưu thay đổi; `settings.deleteAccount` Delete my account / Xoá tài khoản.

## Failure modes
None: pure functions with no external calls; invalid input returns a result, never throws.

## Alternatives
An i18n or form library: more than the app needs; zod is already a dependency.

## ADR impact
Follows decision 0005.
