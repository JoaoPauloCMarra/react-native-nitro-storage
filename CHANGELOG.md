# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Breaking changes are always listed first in each release section.

## [0.17.5] - 2026-12-28

### Breaking changes

- None.

### Changed

- Updated the example to Expo 58.1.5 and Expo Router 58.1.2. The example keeps React Native 0.88.2 and React 19.3.0.
- Updated Expo Linking to 58.0.18 so web links preserve query values with spaces and special characters.

## [0.17.4] - 2026-12-21

### Breaking changes

- None.

### Changed

- No library code changed. The JavaScript, TypeScript declarations, C++, Swift, Objective-C, Kotlin and generated Nitro bindings in the package are identical to 0.17.3. Peer dependency ranges are unchanged.
- Updated the development and example dependency baseline: Expo SDK 58.1.4 (`expo` was 58.1.0), React Native 0.88.2 (was 0.88.1), `expo-router` 58.1, `react-native-screens` 4.31, `react-native-worklets` 0.13.3, and patch or minor updates of the matching Babel and Jest presets, `react-native-builder-bob`, `@testing-library/react-native`, `test-renderer`, ESLint, `@swc/core`, `rimraf` and type packages.
- The example app's `LabLink` passes one flattened style object to its `Pressable` instead of a style array.

### Compatibility

- Tested with Expo SDK 58.1.4 (React Native 0.88.2, React 19.3.0, Nitro Modules 0.37.2).

## [0.17.3] - 2026-11-26

### Breaking changes

- None.

### Changed

- `getStorageErrorCode` and `isStorageError` also read the code from
  `error.cause`, up to five levels deep. An app that wraps a storage error in
  its own error no longer needs its own cause walk or message matching to
  classify it. The outer error's tag wins when both carry one, and a cause
  cycle ends the search.

## [0.17.2] - 2026-11-18

### Breaking changes

- None.

### Fixed

- `storage.clear(scope, { except })` no longer removes the internal migration version marker, so `migrateToLatest()` does not rerun completed migrations after a partial clear. A plain `clear(scope)` still resets everything.
- `getBatch` honours `fallbackToCacheOnReadError` and `onReadError`. A batch that contains such an item reads each item through `get()`, so a locked keychain returns the cached value and calls `onReadError` once, as a single read does. Items without these options keep the single bridge call and still throw.
- Coalesced or asynchronous writes no longer swallow the next real native change for a key. N writes to one key that flush as one batch now leave one native-echo mark, so a later change from outside the app fires an `external` event and updates the cache.
- A Disk `setBatch`, `storage.import` or `removeBatch` that throws midway (for example a web backend that hits its quota after the first key) no longer leaves `readCache` items returning the old value. The cache for the batch keys is dropped before the backend call, so the next read matches what the backend stored.

### Changed

- `has()` on an item with `expiration` answers from its single value read and reuses the parsed expiry, so it no longer makes a second bridge call or parses the stored value again.
- Tested with Expo SDK 58.0.26 (React Native 0.88.1, React 19.3.0). Development tooling moved to `react-native-builder-bob` 0.44, `eslint-config-expo-magic` 5.5 with ESLint 10, `@testing-library/react-native` 14 and Bun 1.4.4. Peer dependency ranges are unchanged.

### Documentation

- Documented that on web the default Disk backend covers every non-secure `localStorage` key of the origin, so `clear(Disk)`, `clearAll()`, `getAll`, `export`, `getAllKeys` and `size(Disk)` reach keys this library did not write. Added a prefixed `setWebDiskStorageBackend` example that limits Disk to your own keys.

## [0.17.1] - 2026-11-10

### Breaking changes

- None.

### Changed

- Updated the development and example dependency baseline within the current majors: Expo SDK 58 (`expo` 58.0.23), React Native 0.88.1, Nitro Modules and Nitrogen 0.37.2, plus the matching Expo packages, `@react-native/babel-preset`, `@react-native/jest-preset`, `react-native-safe-area-context`, `react-native-screens`, `@swc/core` and `rimraf`.
- Regenerated the Nitro bindings with Nitrogen 0.37.2. Only the header comment URL changed; the generated code is otherwise identical.
- Peer dependency ranges are unchanged.

### Compatibility

- Tested with Expo SDK 58 (React Native 0.88.1, React 19.3.0, Nitro Modules 0.37.2).

## [0.17.0] - 2026-10-15

### Breaking changes

- **Web: Disk keys that start with `__secure_` or `__bio_` are rejected on the default backend.** The default web backends store Secure values under those prefixes in the same `localStorage` namespace, so a Disk item with such a key could read and overwrite a Secure value. `get`, `set`, `remove`, `getBatch`, `setBatch` and `removeBatch` on the default web Disk backend now throw the same `[nitro-error:invalid_key]` error as an empty key, with a message naming the prefix. Custom backends set through `setWebDiskStorageBackend` are not affected. Migration: rename such Disk keys (for example with `renameFrom` on a new key).

### Fixed

- `storage.clear(StorageScope.Memory)` now reports every cleared key in its change event, including keys that held objects, numbers or booleans. Key subscribers for those keys are notified.
- After `storage.clear(StorageScope.Disk)` or `clear(StorageScope.Secure)` with a scope subscriber, a later change written by native code to a cleared key is delivered as an `external` event again. It was silently dropped.
- Web: setting a new Secure backend no longer closes a backend instance that is still bound to Disk.
- `item.has()` reports `false` for an expired TTL value without a prior `get()`, and fires `onExpired`. Biometric items keep the existence-only check, so `has()` never shows a biometric prompt.
- `resetNitroStorageMock()` also clears registered migrations, the duplicate-key registry and the Disk async-write mode, so tests that call it in `beforeEach` are isolated.
- Web: a failed IndexedDB write is reported once to `onError` and counted once by `flush()`.
- A rolled-back Secure transaction no longer leaves the previous plaintext in the JavaScript raw cache for items without `readCache`.
- Android: reading the key list, size, prefix keys or presence of the Secure scope reports a value that cannot be decrypted as `[nitro-error:storage_corruption]`, as single reads do. `clearBiometric()` lists biometric keys in one native call.
- iOS: `clear(StorageScope.Secure)` invalidates the key cache when the biometric delete fails after the plain delete.

### Compatibility

- Tested with Expo SDK 58 (React Native 0.88.0, React 19.3.0).

## [0.16.1] - 2026-10-14

### Breaking changes

- None.

### Fixed

- iOS Disk storage now also opens and reads on a full device that reports the failure as `SQLITE_CANTOPEN` ("unable to open database file"). A full APFS volume reports the missing WAL index file (`-shm`) this way, with no usable errno, so the 0.16.0 `storage_full` fallback did not run and every Disk read on that launch failed. The open now retries with `PRAGMA locking_mode=EXCLUSIVE` for this error too, so existing rows stay readable. Writes and deletes keep failing until space frees. If the exclusive retry also fails, the original error is thrown as before. A `CANTOPEN` error with `ENOSPC` or `EDQUOT` is now tagged `[nitro-error:storage_full]`.

## [0.16.0] - 2026-10-13

### Breaking changes

- **Android reports an undecryptable Secure value as `storage_corruption`.** Android used to delete a Secure or biometric value that failed authentication and return `null` (or the item default). `get`, `getBatch`, `getString` and biometric reads now throw `[nitro-error:storage_corruption]`, as iOS does, and the entry stays in the store. A later `set()` (including a biometric `set()`) or `delete()` replaces or removes it. Migration: catch `storage_corruption` on Secure reads (`getStorageErrorCode(error) === "storage_corruption"`) and call `delete()` or `set()` to recover.
- **`storage.clearGroup(group)` emits `"clearGroup"`.** It used to emit `"removeBatch"`, so listeners could not tell a group wipe from a batch remove. The `removeBatch` export still emits `"removeBatch"`. Migration: listeners and observers that matched `"removeBatch"` to catch group clears must also match `"clearGroup"`; an exhaustive `switch` on `StorageChangeOperation` needs no new case.
- **Secure plaintext is cached only for items that opt in.** `getBatch`, `setBatch`, `item.set` and `item.delete` fill the JavaScript raw cache for a Secure item only when it sets `readCache` or `fallbackToCacheOnReadError`. `storage.setString`, `storage.deleteString` and `storage.import` on the Secure scope drop the key's cache entry instead of caching the value, and `getCacheMetrics()` no longer counts entries for items that did not opt in. Migration: set `readCache: true` on a Secure item whose value must be served from the JavaScript cache, and stop relying on `getCacheMetrics()` entry counts for Secure items without it.

### Fixed

- iOS Disk storage opens and reads on a full device. A cold launch could not create the SQLite WAL index file (`-shm`) when the volume had no space, so `PRAGMA journal_mode=WAL` failed with `[nitro-error:storage_full] NitroStorage: Disk SQLite exec failed: disk I/O error` and every Disk read on that launch failed with it, not only writes. When the normal open fails with `storage_full`, the store now reopens with `PRAGMA locking_mode=EXCLUSIVE`, which keeps the WAL index in memory and needs no new file, so existing rows read from the first call. Writes and deletes keep failing with `storage_full` until space frees. The exclusive lock lasts for that connection; the next launch tries the normal open first. Other IO errors during open still fail as before. Android already retried its open without WAL since 0.13.0.
- Items with `readCache` no longer return a value the backend rejected. A synchronous Disk or Secure write or delete that throws (`storage_full`, `keychain_locked`, `storage_corruption`) now leaves `get()`, `has()` and `getString()` on the stored value instead of the value that failed to save. The same ordering is fixed for `storage.setString` and `storage.remove`.
- `setBatch` on a Memory key no longer keeps the deadline left by a TTL item that used the same key, matching `item.set`.
- `storage.import` and `storage.setString` on a Memory key that belongs to a TTL item no longer leave the previous expiry in place, so the written value is not expired (with an `onExpired` call and an `expire` event) at the old deadline. Disk and Secure already behaved this way.
- `migrateSecureAccessControl` no longer makes iOS subscribers see one spurious `external` change event per migrated key. The native echo of each rewrite is now suppressed like the echo of every other self-originated write. The 0.15.0 entry wrongly said each rewrite emits a change event; it never did.
- The `react-native-nitro-storage/testing` mock now treats biometric items like the native platforms: `getAllKeys`, `getKeysByPrefix`, `size`, `has`, `getAllSecureMetadata` and `migrateSecureAccessControl` include them, `clear(Secure)` removes them, and `clearBiometric` notifies each biometric key.
- `storage.clearBiometric()` on iOS and Android now notifies only the biometric keys it removed. It no longer sends the whole-scope clear signal, so pending coalesced Secure writes are not dropped and unrelated Secure subscribers do not re-run. If the native key listing fails, it falls back to the whole-scope signal.
- Web: a live event from a custom Secure backend with a key that has no `__secure_` or `__bio_` prefix no longer adds a phantom key to `has`, `size` and `getAllKeys` for the Secure scope.
- Android: if deleting or clearing Secure values fails part way (for example in a biometric store), the Secure key list is refreshed instead of staying stale until the next successful Secure write.
- iOS: `getSecureMetadata`, `hasSecure` and `has` for a biometric item no longer fail with `keychain_locked` on a physical device. The existence check asked the Keychain with user interaction disabled, and iOS answers that with `errSecInteractionNotAllowed` for an access-controlled item that exists. It now reads attributes only and treats that status as present. Listing keys (`getAllKeys`, `getKeysByPrefix`, `size`) while a biometric item exists no longer fails the same way. Overwriting an existing biometric item no longer fails for the same reason; when the old value cannot be read without authentication, a failure after the old item was replaced reports `storage_compensation_failed` because the old value cannot be restored.
- iOS: a Secure write, delete, clear or access-group change that ran while the first Secure key listing was being read from the Keychain could leave the cached key list stale, so `getAllKeys`, `getKeysByPrefix` and `size` missed a new key or listed a deleted one until the next access-group change. The listing is now read again when the cache changed during the read.

### Documentation

- The Secure storage guide now covers `migrateSecureAccessControl` and the `onProtectedDataAvailable` recovery path for `keychain_locked`, and the native storage notes describe the 0.16.0 full-device behavior on iOS and the shared C++ store.
- The Secure storage guide states that Android Secure storage still uses `androidx.security:security-crypto` 1.1.0, whose APIs Google deprecated in favour of direct Android Keystore use, and that moving off it needs a data migration planned for a later release.

## [0.15.0] - 2026-10-07

### Breaking changes

None.

### Added

- `migrateSecureAccessControl(level, options?)` sets the default Secure access control level and rewrites existing Secure items so each iOS Keychain item moves to that accessibility class. It reads each stored string and writes it back unchanged, and it never deletes a value. It returns `{ migrated, locked, missing, skipped, failed, enumerationLocked }`: a key whose read or write fails with `keychain_locked` stays untouched and is listed in `locked`; other failures are listed in `failed` with their error code; biometric-protected items, including a key whose biometric check is `keychain_locked`, are listed in `skipped` and are not read. It first runs `flushSecureWrites()`. When that flush or the listing of the Secure keys fails with `keychain_locked`, nothing changes, including the default level, and `enumerationLocked` is `true`; any other listing error is thrown with state unchanged. `options.keys` limits the keys to rewrite. On Android and web it validates the level, records the default, and lists every Secure key in `skipped`. Each rewrite writes the value back unchanged and does not emit a JavaScript change event; on iOS the native echo of each rewrite reached subscribers as an `external` event until 0.15.1, which suppresses it. It runs in JavaScript on the existing native surface, so it works with a 0.14 native binary.
- `storage.isProtectedDataAvailable()` reports whether iOS protected data is available, from a cached value that is never read on the calling thread. The state starts unknown and unknown reports `false`; the first read on the main thread usually lands within milliseconds and fires the listeners when data is available. A cold background launch inside the lock grace window can read `true` until the app next becomes active, so treat `keychain_locked` and the success of the actual read as the source of truth in background-only code. The value is re-read when the app becomes active or enters the foreground. `storage.onProtectedDataAvailable(listener)` calls `listener` each time protected data becomes available again and returns an unsubscribe function. In an iOS app extension, where `UIApplication` is unavailable, the value is `true`. On Android and web the value is always `true` and the listener never fires. Both need the 0.15.0 native module: rebuild the app. On an older native binary `isProtectedDataAvailable()` returns `true` and `onProtectedDataAvailable` returns a no-op unsubscribe instead of throwing. Both are also on the `react-native-nitro-storage/testing` entry, where availability is `true` until `setMockProtectedDataAvailable(false)` simulates a locked device (`true` fires the listeners; `resetNitroStorageMock()` restores `true` and drops every `onProtectedDataAvailable` listener).
- New exported types: `SecureAccessControlMigrationOptions` and `SecureAccessControlMigrationResult`.

### Documentation

- README explains the `setAccessControl` lifecycle (per process, call before the first Secure write, writes only, no effect on Android), when to run `migrateSecureAccessControl`, the protected-data APIs, and how to avoid `keychain_locked` by deferring Secure reads until protected data is available rather than weakening the access class. It compares `AfterFirstUnlock` and `AfterFirstUnlockThisDeviceOnly`, including backup and device-transfer behavior, and notes that raw `storage.getString` has no `fallbackToCacheOnReadError`. It warns that an app extension sharing the Keychain access group can race the read-then-rewrite in `migrateSecureAccessControl`; run it while extensions are idle.

## [0.14.0] - 2026-10-03

### Breaking changes

- Transaction and migration callbacks must finish synchronously. Promise and thenable results now throw `TypeError`, roll back writes made through the transaction context, and leave migration versions unchanged. Context methods reject calls after the callback ends. Migration: finish asynchronous work before entering the callback and keep all context access inside it. TypeScript now rejects direct async callbacks.

### Added

- `storage.setScheduledFlushErrorObserver()` reports scheduled Disk and Secure flush failures with their scope and backend adapter error. Failed writes stay queued for retry. Explicit flush calls still throw to their caller, and scheduled failures still propagate when no observer is installed.

### Documentation

- `flushSecureWrites()` drains the JavaScript queue; it is not an Android `apply()` durability barrier. Select synchronous secure-write mode before writes that need synchronous native persistence.
- Biometric policy documentation now distinguishes iOS Keychain prompts from Android authentication when a protected store first opens and its cached keyset on later access.

## [0.13.0] - 2026-10-01

### Breaking changes

- **Android no longer deletes a corrupt Disk database.** In 0.12.0, Android replaced a corrupt Disk database with an empty one when it opened. Now the file is kept and every Disk call fails with `storage_corruption`, as on iOS, until the app calls `storage.clear(StorageScope.Disk)` or `storage.clearAll()`. Migration: catch `storage_corruption` on Disk calls and call `storage.clear(StorageScope.Disk)` when the app can continue without the stored data.
- **iOS reports undecodable Secure data as `storage_corruption`.** Reading a Secure or biometric item whose Keychain data is empty or is not UTF-8 text failed with an untagged `failed with status 0` error. It now fails with the `storage_corruption` code. The item can still be deleted or replaced. Migration: handle `storage_corruption` on Secure reads if you matched the old message.

### Added

- `storage.clear(StorageScope.Disk)` and `storage.clearAll()` recover a corrupt Disk database on iOS and Android: they delete the database and its journal files and create an empty store. `clear` with `except`, namespace clears, and `removeByPrefix` need to read keys and still fail on a corrupt database.
- `storage.clear(StorageScope.Disk)` works on a full device. When the delete fails with `storage_full`, the database is deleted and created again, which frees its space.

### Changed

- Android Disk uses SQLite WAL. 0.12.0 documented WAL but did not enable it. An existing database converts on first open and keeps its rows. If the conversion cannot run, for example on a full device, the database opens without WAL so reads keep working, and the next launch tries again. With WAL and `synchronous=NORMAL`, a power loss can drop the most recent commits; an app kill cannot. This matches iOS.
- `getKeysByPrefix` on Disk uses the key index instead of reading every key, on iOS and Android. On iOS, `size(StorageScope.Disk)` no longer builds the full key list. Results are unchanged.

### Fixed

- `storage.clear(StorageScope.Disk)` no longer fails before it reaches native storage when a Disk listener or event observer is registered and the stored values cannot be read, or when pending async Disk writes cannot be flushed. The pending writes are dropped and listeners receive a `clear` batch with no key changes.
- Android: `setBatch`, `removeBatch`, and the first-launch import report a full Disk database with the `storage_full` code. They used to fail with an untagged `cannot rollback` error.
- Android: Disk values larger than 2 MiB can be read. They could be written but not read.
- Android: a Disk I/O error that occurs with less than 1 MiB of free space carries the `storage_full` code. Read errors do not.
- iOS: Disk I/O errors caused by a full device or an exceeded quota carry the `storage_full` code, including while the database opens.
- iOS: a Disk read of a legacy value that is not yet migrated no longer fails when the Disk database is full.
- iOS: `clearSecureBiometric` reports an unavailable Keychain with the `keychain_locked` code.
- iOS: the Disk WAL file is truncated after checkpoints on every SQLite build.
- iOS: a Disk key that is not valid UTF-8 is rejected before anything is written or removed.
- `removeByPrefix("", scope)` rejects an invalid scope.
- Unknown native failures in `hasSecureBiometric`, `setSecureAccessControl`, `setSecureWritesAsync`, and `setKeychainAccessGroup` surface as a `NitroStorage: … failed (unknown error)` error.
- The Android library declares its unit-test dependencies only inside the repository, so consumer builds do not resolve them.

## [0.12.0] - 2026-10-01

### Breaking changes

- **Disk failures carry error codes.** A full device or database reports the new `storage_full` code, and a corrupt or unreadable Disk database reports `storage_corruption`, which until now came only from Secure storage. Android still deletes and recreates a database that is already corrupt when it opens; only corruption found after that reports the code. The message starts with the `[nitro-error:<code>]` tag. Migration: add `storage_full` if your `StorageErrorCode` switch is exhaustive, and check the storage scope before you treat `storage_corruption` as a Secure failure.
- **Android Disk errors use the iOS message format.** SQLite failures read `NitroStorage: Disk SQLite <operation> failed: <platform message>` instead of the raw Android exception text; the original exception is kept as the cause. Migration: match on the error code instead of the message text.

### Added

- `storage_full` error code. iOS and Android report it when SQLite returns `SQLITE_FULL`, for writes and for deletes. Web reports it when the Disk or Secure backend throws `QuotaExceededError`. Use `isStorageError(error, "storage_full")` to treat a full device as an expected condition.

### Fixed

- Android opens the Disk database on first Disk use instead of at app start, so a full or corrupt database surfaces as a Disk error instead of crashing the app at launch. A failed open closes the database handle and the next Disk call retries.

## [0.11.0] - 2026-09-30

### Breaking changes

- **React Native 0.77 or newer is required.** The `react-native` peer range is now `>=0.77.0` (was `>=0.75.0`), matching the minimum for Nitro Modules 0.37, whose Android package does not compile against React Native 0.76. Supported: React Native 0.77+ / Expo SDK 53+; tested on React Native 0.86.3 / Expo SDK 57. Migration: upgrade to React Native 0.77 or Expo SDK 53 or newer.
- **iOS `has()` on Secure keys throws instead of returning `false`.** `item.has()` and `storage.has(key, StorageScope.Secure)` throw `keychain_locked` while the keychain is locked and a Keychain status error for any other unexpected status, matching `hasSecureBiometric` and Android. A biometric item that needs authentication counts as present. Migration: wrap Secure existence checks that can run while the device is locked in `try`/`catch` and retry after unlock when `isStorageError(error, "keychain_locked")`.
- **iOS Secure key listing throws on unexpected Keychain statuses.** `getAllKeys`, `size`, `getKeysByPrefix`, and `getByPrefix` for Secure scope throw a Keychain status error (for example a misconfigured access group) instead of returning an empty result. Migration: catch errors around Secure enumeration and check the Keychain access group.
- **Android permanent Secure store failures report `storage_corruption`.** When the default Secure master key or store cannot be created, Secure calls throw `storage_corruption` instead of `authentication_required`. Migration: do not retry these errors; tell the user that secure data must be reset.
- **`fallbackToCacheOnReadError` applies only to `keychain_locked`.** Other read errors such as `authentication_required`, `key_invalidated`, and `storage_corruption` now throw instead of returning the cached value. Only iOS reports `keychain_locked`, so the option has no effect on Android or web. Migration: catch those codes where you relied on the fallback, and handle them explicitly (prompt the user, or recreate the credential).
- **Native `getCapabilities().backend.disk` is `"sqlite"`.** It was `"platform-preferences"`, although native Disk has used SQLite WAL since 0.10.3. Migration: compare against `"sqlite"` if you branch on this string.
- **Empty storage keys are rejected.** `createStorageItem({ key: "" })` (also with a `namespace`), `setString("")`, `deleteString("")`, and `import({ "": value })` throw an error with the new `invalid_key` code. On native an empty key was also the clear signal, so writing it cleared pending writes and caches for the whole scope. Migration: rename any empty key; handle `invalid_key` if your `StorageErrorCode` switch is exhaustive.
- **Deprecated:** the root export of `createIndexedDBBackend`. Migration: import it from `react-native-nitro-storage/indexeddb-backend`. The root export still works in this release.

### Fixed

- Deleting an item, `deleteString()`, and transaction rollbacks read the previous value only when an event listener or an unredacted event observer needs it. Deleting or expiring a biometric item no longer shows a Face ID or passcode prompt on iOS, and a cancelled prompt no longer blocks the delete.
- Memory `setBatch()` keeps string values that start with the reserved escape prefix intact.
- Memory `clear(scope, { except })` and `deleteString()` drop TTL deadlines, so a later write to the same key no longer expires early or fires `onExpired`.
- A late native change notification for an older write no longer overwrites a newer cached value for `readCache` items and their subscribers.
- Reads fill the Disk/Secure raw cache only for items with `readCache` or `fallbackToCacheOnReadError`, so other Secure reads no longer keep plaintext values in the JavaScript heap.
- Web: when one backend instance is registered for both Disk and Secure, Disk enumeration and export skip Secure keys, `clear()` removes only the cleared scope's keys, and backend `subscribe()` events (for example from another tab) reach only the scope that owns the key.
- Web: window `storage` events update a scope only while it uses the default `localStorage` backend, and only for events from `localStorage`. Writes to `localStorage` in another tab no longer add phantom keys to IndexedDB-backed scopes.
- Web IndexedDB backend: cross-tab messages that arrive during startup hydration are applied after the snapshot instead of being overwritten.
- `react-native-nitro-storage/testing` notifies Disk and Secure subscribers, so hooks re-render for those scopes, and it exports the web backend setters, getters, and `flushWebStorageBackends` as no-ops like the native entry.
- `describeWebBackendCapabilities`, `isIndexedDBWebBackend`, and `WebBackendCapabilities` are exported from the main entry types.
- iOS Secure writes update `kSecAttrAccessible` on existing Keychain items, so a changed access control level reaches items that already exist.
- iOS Secure batch writes notify listeners for the keys that were applied before a failure is rethrown.
- iOS resolves the Disk database path once instead of on every Disk call, runs the legacy Disk migration on first Disk use instead of at module creation, and a corrupt Disk database no longer leaks a file descriptor per call or blocks Memory and Secure scopes.
- Android creates the Secure master key and preferences on first Secure use instead of at app start, so a Keystore failure surfaces as a Secure error instead of crashing the app at launch.
- Android biometric reads and existence checks open stores in the order `BiometryOrPasscode`, legacy biometric, `BiometryOnly` and stop at the first hit (previously `BiometryOnly` first), so reading a `BiometryOrPasscode` item needs only a device-credential authentication. Biometric writes still snapshot every existing store and remove the key from every other store, so no stale duplicates remain.
- Android Disk deletes also remove the key from the legacy `NitroStorage` SharedPreferences, and `clear(Disk)` clears them, so a logout wipe leaves no pre-SQLite copy. The legacy file is otherwise kept for downgrade safety, like the iOS suite domain.
- The podspec uses React Native's minimum iOS version and excludes test sources; the Android build no longer pins `kotlin-stdlib`.
- The Expo config plugin loads `expo/config-plugins`, and `expo` (`>=53.0.0`) is declared as an optional peer dependency.
- The `/testing` and `/indexeddb-backend` subpaths ship stub `package.json` folders, so they resolve when Metro package exports are disabled (the default before React Native 0.79).
- The IndexedDB backend no longer installs `pagehide` and `visibilitychange` listeners; they started no IndexedDB work.

### Documentation

- Android biometric protection is checked when a biometric store is first opened in a process; later reads in that process do not authenticate again, and the package never shows a prompt on Android. Apps must run their own `BiometricPrompt` before gated reads. The previous "30-second window" wording was wrong.
- iOS biometric reads block the JavaScript thread while the system prompt is visible.
- README web backend example uses separate stores for Disk and Secure, the events example uses the `(namespace, scope, listener)` signature, the auth-token example no longer enables `fallbackToCacheOnReadError`, and the error code table lists every code.
- Compatibility: supports React Native 0.77+ / Expo SDK 53+ (Nitro Modules 0.37 minimum); tested on React Native 0.86.3 / Expo SDK 57.
- `SECURITY.md` names the supported `0.11.x` line and private vulnerability reporting.

## [0.10.5] - 2026-09-30

### Breaking changes

- None.

### Fixed

- iOS no longer re-reads the whole UserDefaults suite and re-imports it into SQLite on every cold start. The import now runs once and records completion in the SQLite `meta` table, like Android. Existing values stay readable, and the suite domain is kept so a downgrade still sees its data.

## [0.10.4] - 2026-09-27

### Breaking changes

- None.

### Fixed

- Disk prefix queries and namespace removal now distinguish ASCII case, so clearing `user` does not remove `User` keys.
- Android Disk and Secure storage preserve embedded NUL characters in keys and values across scalar and batch operations, preventing truncated-key collisions.
- iOS Secure storage preserves embedded NUL keys and values, and legacy Disk migration no longer aliases a shorter host-app defaults key when a key contains NUL.
- Memory prefix reads return the original raw string, including values beginning with the reserved internal prefix.
- Raw enumeration, export, and set items preserve arbitrary keys such as `__proto__`, `constructor`, and `toString` as own properties.

## [0.10.3] - 2026-09-18

### Breaking changes

- None.

### Added

- `storage.getCacheMetrics()` reports live Disk/Secure raw-cache hits, misses,
  entries, and estimated bytes. The cache stays unbounded; reset zeros the
  counters only.
- Example integrity, keychain, and Disk/Secure stress labs at
  `nitrostorage://e2e-integrity`, `nitrostorage://e2e-keychain`, and
  `nitrostorage://e2e-stress`.
- Native Disk now uses SQLite WAL (`SqliteDiskStore` on iOS, `DiskSqliteStore`
  on Android). Existing UserDefaults suite keys and `NitroStorage`
  SharedPreferences values are imported once. See
  [docs/native-libraries.md](docs/native-libraries.md).

### Changed

- The example Expo pin follows SDK 57.0.24 (`expo-doctor` / `expo install --check`).
  React Native stays `0.86.3`.
- The example iOS host uses a `SceneDelegate` so the app can present a window on
  iOS 27 physical devices.

### Fixed

- Android Disk no longer crashes on first open when enabling SQLite WAL:
  `PRAGMA journal_mode=WAL` is applied with `rawQuery` instead of `execSQL`.

## [0.10.2] - 2026-09-10

### Breaking changes

- None.

### Fixed

- iOS builds using static frameworks and source-built React Native now resolve
  Folly and React Native headers when compiling the Nitro Swift/C++ bridge.

## [0.10.1] - 2026-09-09

### Breaking changes

- None.

### Fixed

- Apply the Kotlin Android plugin only when the Gradle Kotlin extension is
  absent, so AGP 9 consumers that already ship built-in Kotlin can configure
  the library.

## [0.10.0] - 2026-08-25

### Breaking changes

- None when upgrading from `0.9.x`. Direct upgrades from `0.8.x` or earlier
  still require Nitro Modules `0.37.x` and a native rebuild as described in
  the `0.9.0` entry. This release restores the previous set-item type and
  secure-write defaults for existing consumers.

### Added

- Added `isStorageError(error, code)` to select recovery behavior from an exact
  stable storage error code on native and web.

### Changed

- Restored `SetStorageItem.get()` and its `item` property to the original
  `Record<string, true>` compatibility shape. Added `getTyped()` for new code
  that wants `Partial<Record<TMember, true>>` without forcing a type migration.
- Restored synchronous Android Secure writes by default. Asynchronous
  `apply()` writes remain available through the explicit
  `storage.setSecureWritesAsync(true)` opt-in and can be drained with
  `storage.flushSecureWrites()`.
- Enabled raw read-cache lookups now reuse cached missing values in single and
  batch reads without per-item fallback calls.

### Deprecated

- Deprecated `isKeychainLockedError()`. It remains backward compatible but
  groups `keychain_locked`, `authentication_required`, and `key_invalidated`;
  use `isStorageError()` when deciding whether to retry, authenticate, or
  rebuild a credential.

### Documentation

- Documented secure-storage recovery semantics and warned against cached
  fallback for authentication tokens unless stale credentials are an explicit
  application policy.
- Clarified isolated web benchmark limits and corrected capability/API examples.

## [0.9.0] - 2026-08-20

### Breaking changes

- `react-native-nitro-modules` now has a peer range of `>=0.37.0 <0.38.0`.
  Upgrade Nitro Modules and rebuild the native app before using Nitro Storage
  0.9.0; the previous 0.36.x range is not supported.
- `SetStorageItem.get()` now returns `Partial<Record<TMember, true>>`. Use
  `has()` for membership checks or handle an indexed value as `true | undefined`
  instead of assuming every member exists.
- Android Secure writes now default to asynchronous `apply()`. Call
  `storage.setSecureWritesAsync(false)` when existing code depends on
  synchronous `commit()` durability, or call `storage.flushSecureWrites()` at
  deterministic persistence boundaries.

### Changed

- Regenerated the shipped Nitro bindings with Nitro Modules and Nitrogen 0.37.0
  while preserving synchronous JSI storage behavior across native platforms.
- Native batch reads now preserve missing entries as `undefined`, matching the
  TypeScript contract and allowing stored values that match the old internal
  sentinel string.
- Secure write flushes now retain failed and unattempted last-write-wins entries
  for retry instead of silently dropping them.
- iOS legacy Disk migration is conservative and retryable. A valid registry is
  copied into the suite domain and each `standardUserDefaults` source is
  removed only after target persistence is verified; malformed registries,
  fallback or same-domain stores, conflicts, and failed persistence leave the
  source and registry available for recovery.

### Fixed

- `storage.clearBiometric()` flushes pending Secure writes, clears the JS raw
  cache before listener notification, uses a durable Android biometric clear,
  surfaces failures, and emits the same Secure-scope `clear` event as a Secure
  clear after success.
- Android biometric corruption is checked and recovered at preference-store
  initialization instead of probing the full encrypted store on each
  existence or deletion hot path.

## [0.8.0] - 2026-08-12

### Breaking changes

- None. `getMetricsSnapshot()` keeps its unscoped, cross-scope aggregate keys.
  Use the new `getScopedMetricsSnapshot()` when per-scope counters are needed.

### Added

- Exported `PlatformStorage` and `PlatformScope` types from the native, web,
  and testing entrypoints so shared consumer code can verify platform parity
  without duplicating the package contract.
- Added `getScopedMetricsSnapshot()` with keys such as `item:set:1`, without
  changing established dashboards that consume `getMetricsSnapshot()`.

### Fixed

- **Data-loss prevention:** `storage.import()` now flushes pending coalesced Disk and Secure writes before writing, so a later scheduled flush can never overwrite imported values.
- **Biometric parity:** promoting a value to biometric storage removes the plain secure copy on iOS and web, matching Android; plain reads can no longer return stale values after promotion.
- **iOS legacy disk data:** Disk enumeration, size, prefix queries, and clear now cover both the suite domain and legacy `standardUserDefaults` values, so deleted legacy values cannot reappear.
- **Failure-atomic migrations:** each migration step runs in its own transaction with its version marker; a failed step rolls back its data and marker, and rerunning `migrateToLatest()` retries from the last completed version.
- **Transaction events:** failed transactions emit exactly one typed `rollback` batch event with pre-rollback and restored raw values.
- **Atomic memory batch removes:** `removeBatch()` in Memory scope mutates all keys first and emits a single `removeBatch` event.
- **Stable error classification:** storage error codes now come only from `[nitro-error:<code>]` tags produced by the native and web adapters; message-text scraping was removed and every public code has a producer.
- **Encoding collisions:** reserved primitive tokens and the native batch missing sentinel are escaped in the stored encoding; legacy reads are preserved and raw API round-trips are unchanged.

### Changed

- `getCapabilities().writeBuffering` now reports real per-mode durability: native Secure writes report buffering only while `setSecureWritesAsync(true)` is active on Android, and web backends report buffering only for IndexedDB-based backends.
- The IndexedDB backend reports affected keys when `flush()` fails and adds `pagehide` and hidden-visibility listeners. Those listeners started no IndexedDB work and were removed in 0.11.0.
- `setIfVersion()` is documented as optimistic (no backend-level atomicity); CAS guarantees are covered by race tests.

## [0.7.0] - 2026-07-30

### Breaking changes

- Android secure key discovery, existence checks, and cleanup now surface locked, unavailable, or invalidated biometric-store errors instead of treating inaccessible protected values as absent. Catch storage errors around these operations and use `isKeychainLockedError()` when retrying after device authentication is appropriate.

### Changes

- Upgrade the validated package baseline to Expo SDK 57, React Native 0.86.2, and Nitro Modules/Nitrogen 0.36.4.
- Preserve each item/value relationship in heterogeneous `setBatch()` calls so TypeScript rejects values assigned to the wrong storage item.
- Serialize native key-index hydration with concurrent mutations so `has`, `size`, and key queries cannot remain stale after a racing write.
- Enforce Android biometric policy levels with distinct Keystore keys, propagate locked or invalidated biometric failures, and keep secure preference files excluded from backup.
- Preflight biometric store access before aggregate secure mutations and surface native commit or corruption-recovery failures.

## [0.6.0] - 2026-06-15

### Breaking changes

All new APIs are additive — existing code keeps working. These behavior and
type changes can affect advanced consumers:

- TTL expiry now emits a `"expire"` change event instead of `"remove"`. Previously, a disk/secure value expiring on read emitted `operation: "remove"` and an expiring memory value emitted no event at all. If you subscribe to storage events and branch on `operation === "remove"` to detect expiry, also handle `"expire"` (or use the new `storage.subscribeExpired()`).
- `StorageChangeOperation` gained the `"expire"` and `"clearGroup"` members. Exhaustive `switch` statements over a change event's `operation` need cases for the new members.
- `useStorage()` now returns a three-element tuple `[value, setter, actions]` (was two). Array destructuring such as `const [value, setStore] = useStorage(item)` is unaffected; only code that annotated the result with an explicit two-element tuple type needs to widen the annotation.

### Added

- Object-state ergonomics on `StorageItem<T>`: `item.merge(partial)` for shallow object updates, `item.reset()` to return to the default value, and `item.setOrDelete(value)` which deletes on `null`/`undefined` and sets otherwise.
- Scoped item factories `memoryItem`, `diskItem`, and `secureItem` so call sites no longer repeat `scope: StorageScope.X`.
- `createSetItem()` for set-membership state backed by storage, with `add`/`delete`/`has`/`toggle`/`values`/`size`/`clear`/`reset` and no-op-safe writes (no event/render churn when adding an existing member or deleting an absent one).
- Lifecycle helpers: `storage.clear(scope, { except })` to wipe a scope while preserving listed keys/items, per-item `group` config plus `storage.clearGroup(group)` and `storage.getGroupItems(group)` (which compose for "clear all except a group").
- Declarative legacy migration: `renameFrom` on items (and per-key on `createSecureAuthStorage`) copies a legacy key to the new key on first read and removes the legacy entry. `createSecureAuthStorage` also accepts `group` and `fallbackToCacheOnReadError`.
- Secure read resilience: `fallbackToCacheOnReadError` returns the last cached value when a secure read throws a locked-keychain error, plus an `onReadError` hook.
- Global expiration events: TTL expiry now emits a `"expire"` change event (memory and disk) routed through the event bus, with `storage.subscribeExpired(scope, listener)`.
- Hook ergonomics: `useStorage` now returns a third, render-stable `actions` element (`set`/`merge`/`reset`/`remove`/`setOrDelete`); new `useStorageValue` (read-only) and `useStorageActions` hooks.
- Dev introspection: `storage.findDuplicateKeys()` and `storage.getRegisteredKeys()` to audit accidental `(scope, key)` collisions at startup.
- New `react-native-nitro-storage/testing` entrypoint: a faithful in-memory implementation of the full public surface plus `createNitroStorageMock()` and `resetNitroStorageMock()` for Jest/Storybook without native modules.

### Changed

- Writes skip listener locking when nothing is subscribed: the native write/notify path now takes a lock-free fast path (per-scope atomic listener counts) and skips locking and copying the listener vector when a scope has no listeners. Applies to both iOS and Android via the shared C++ `HybridStorage`, and is thread-safe (verified under the C++ AddressSanitizer, ThreadSanitizer, and UndefinedBehaviorSanitizer suites).

## [0.5.9] - 2026-06-11

### Fixed

- Added a package-owned Android manifest initializer so storage setup no longer requires generated `MainApplication` edits in Expo or bare React Native apps.
- Tied the Expo config plugin run-once metadata to the package version so updated package plugin behavior is reapplied correctly after package upgrades.

### Changed

- Included `CHANGELOG.md` in the packed package docs.

## [0.5.8] - 2026-06-11

### Changed

- Refactor native and web entrypoints to share the same storage core for item, batch, transaction, migration, metrics, import/export, and event behavior.
- Strengthen TypeScript checks with stricter compiler options so missing returns, switch fallthrough, and unchecked optional shapes are caught during package validation.

### Fixed

- Regenerate Nitrogen output and package build artifacts before pack-content audits so clean release and CI environments validate the actual published tarball.

## [0.5.7] - 2026-06-10

### Added

- Add C++ sanitizer release gates for AddressSanitizer, ThreadSanitizer, and UndefinedBehaviorSanitizer so native storage regressions can be isolated before publishing.
- Add C++ stress coverage for listener unsubscribe behavior, hydrated batch key indexes, and concurrent Memory scope access.

### Changed

- iOS Secure batch operations reuse the resolved Keychain access group and access-control level across each batch instead of re-reading configuration per key.
- Refactor iOS Secure set/get/delete helpers so single-item and batch paths share Keychain status handling and cache updates.
- Strengthen TypeScript inference parity on web by exporting `StorageSetter` and preserving tuple value types from `getBatch()`.

### Fixed

- Keep native and web public TypeScript entrypoints aligned so IDEs infer storage setters and batch tuple results consistently across React Native and web imports.
- Keep the README, issue template, package metadata, and release notes aligned with the current `0.5.7` package surface.

## [0.5.6] - 2026-05-22

### Added

- Update the package baseline to Expo SDK 56, React Native 0.85.3, React 19.2.3, TypeScript 6.0.3, and Nitro Modules 0.35.7.
- Add secure export guardrails: `storage.export(StorageScope.Secure)` now requires an explicit `{ includeSecureValues: true }` opt-in, with `storage.exportSecureUnsafe()` available for short-lived secure migration flows.
- Add secure event observer redaction options so `storage.setEventObserver()` redacts Secure values by default and requires explicit opt-in for raw Secure event values.
- Add Expo plugin Android backup rules that exclude Nitro Storage secure preference files from cloud backup and device transfer.
- Add public web backend contract exports for `WebDiskStorageBackend` and `WebSecureStorageBackend` from the native and web entrypoints.

### Changed

- Close replaced web storage backends so IndexedDB-backed `BroadcastChannel` and database handles do not leak after backend swaps.
- Update README and package docs for the current secure export, event observer, Expo backup, web backend, and TypeScript usage surface.
- Preserve tuple value types in `getBatch()` so IDEs infer each returned value from its matching `StorageItem`.

### Fixed

- Avoid Metro private `metro-config/src/defaults/exclusionList` imports and exclude generated Android `.cxx` directories from Metro and Watchman scans.
- Remove package-owned Android native log spam for expected unavailable biometric storage paths.
- Modernize Android Gradle assignment syntax to avoid package-owned Gradle warnings.

## [0.5.4] - 2026-05-13

### Fixed

- Align web secure runtime validation with native for access-control and biometric levels.
- Preserve secure biometric and access-control item semantics during transaction rollback.
- Keep web raw batch writes from indexing keys whose values were not written.
- Reject fractional C++ secure access-control and biometric levels before casting them for native adapters.
- Publish GitHub Releases to npm through a Trusted Publishing/OIDC workflow.
- Resolve the package build's TypeScript binary lookup warning during release checks.

## [0.5.2] - 2026-04-27

### Fixed

- Make `createIndexedDBBackend().flush()` reject queued IndexedDB write failures after surfacing them through `onError`.
- Stabilize the release benchmark gate by sampling each benchmark three times while keeping the same regression thresholds.
- Correct package content check commands in the release documentation for current Bun.

## [0.5.1] - 2026-04-24

### Added

- Add `storage.export(scope)` for raw string snapshots that can be restored with `storage.import(data, scope)`.
- Add event subscriptions with `storage.subscribe`, `storage.subscribeKey`, `storage.subscribePrefix`, and `storage.subscribeNamespace`.
- Add `StorageItem#subscribeSelector()` for selector-based subscriptions with equality checks.
- Add `storage.setEventObserver()` for devtools and storage event logging integrations.
- Add enforced JS/TS and C++ coverage gates for the package release path.

### Changed

- Improve Memory namespace clear notification fan-out so subscribers under the cleared namespace are notified consistently.
- Improve web key-index fast paths when the active backend exposes indexed key operations.
- Emit batch change envelopes for raw import/export-adjacent workflows and batch writes/removes.
- Document raw import/export workflows and warn that Secure exports expose secret values.
- Refactor the publish script to validate release docs, report check timings, support coverage gates, and avoid redundant pack dry-runs.

## [0.5.0] - 2026-04-18

### Added

- Add secure-storage capability metadata with `storage.getSecurityCapabilities()`.
- Add metadata-only secure key inspection with `storage.getSecureMetadata(key)` and `storage.getAllSecureMetadata()`.
- Add public `SecurityCapabilities` and `SecureStorageMetadata` types.
- Add security policy and focused docs for secure storage, React hooks, and MMKV migration.

### Changed

- Refresh README positioning, badges, platform support, security model, storage-library comparison guidance, and benchmark guidance for npm/GitHub discoverability.
- Tighten README decisioning with an at-a-glance API map, Expo plugin options, bare Android setup, migration paths, and a release checklist.
- Split detailed usage material into focused docs for API reference, React hooks, secure storage, web backends, batch/transaction/migration workflows, recipes, MMKV migration, and benchmarks.
- Expand npm package description and keywords around React Native secure storage, biometric storage, Keychain, Android Keystore, Nitro Modules, MMKV migration, Expo SecureStore, Zustand/Jotai, and IndexedDB.
- Harden publish dry-runs, package docs syncing, and npm pack content validation.

## [0.4.5] - 2026-04-14

### Added

- Add configurable web Disk backend hooks: `setWebDiskStorageBackend()`, `getWebDiskStorageBackend()`, and `flushWebStorageBackends()`.
- Extend the web backend contract with optional batch, sizing, subscription, and flush hooks for higher-performance custom backends.
- Add IndexedDB backend support for `getMany`, `setMany`, `removeMany`, `size`, `flush`, and `BroadcastChannel`-based cross-tab sync.
- Expand regression coverage for web backend overrides, backend subscription-driven cache invalidation, backend flush hooks, IndexedDB broadcast sync, and IndexedDB error surfacing.
- Add Disk write buffering APIs: `coalesceDiskWrites`, `storage.setDiskWritesAsync()`, `storage.flushDiskWrites()`, and `storage.getCapabilities()`.
- Add structured storage error classification via `getStorageErrorCode()` while keeping `isKeychainLockedError()` as the convenience helper, and tag native bridge errors with stable `[nitro-error:<code>]` markers.

### Changed

- Upgrade to **Nitro Modules 0.35.4** and regenerate bindings against the latest stable Nitro 0.35 line.
- Migrate `nitro.json` to the current schema (`$schema`, `ignorePaths`, `gitAttributesGeneratedFlag`, and `autolinking.all.language = "c++"`).
- Raise the published `react-native-nitro-modules` requirement to `>= 0.35.4` so package metadata matches the tested Nitro baseline.
- Refresh root tooling to current patch releases for linting, testing, and workspace orchestration.
- Switch web operation timing to `performance.now()` when available for tighter metrics on fast paths.

## 0.4.2/0.4.3 - 2026-03-05

### Fixed

- Fix crash on Android devices without biometric hardware — all biometric storage paths now catch initialization failures gracefully (non-biometric operations unaffected).
- Fix Android keystore corruption recovery incorrectly wiping data on a locked keystore — only `AEADBadTagException` now triggers wipe; all other init failures throw without touching stored data.
- Synchronize `AndroidStorageAdapter.invalidateSecureKeysCache()` under instance lock to close a race between concurrent reads and writes.
- Synchronize `setSecureBatch`/`deleteSecureBatch` under instance lock to prevent cache rebuild racing a mid-batch write.
- Propagate `SharedPreferences.commit()` failures out of `applySecureEditor` instead of swallowing them.
- Fix `IOSStorageAdapterCpp::clearDisk()` using `dictionaryRepresentation` (includes OS-injected keys) — switched to `persistentDomainForName:` scoped strictly to the app suite.
- Fix `clearSecure()`/`clearSecureBiometric()` clearing the in-memory key cache before confirming `SecItemDelete` succeeded — cache is now only updated after the deletion is confirmed.
- Fix potential unexpected biometric auth prompt in `getSecure()` — added `kSecUseAuthenticationUI = kSecUseAuthenticationUIFail` consistent with `hasSecure()`.
- Fix `setKeychainAccessGroup()` race where a concurrent `getAllKeysSecure()` could observe a stale cache between group update and cache invalidation — both are now updated atomically under both mutexes.
- Fix CFErrorRef leak in `SecAccessControlCreateWithFlags` error path.
- Fix `setSecureBiometricWithLevel()` incorrectly reporting "value restored" when backup restoration itself threw — now propagates the composite error.
- Mark `secureKeyCacheHydrated_` as `std::atomic<bool>` to satisfy the C++ memory model.
- Fix `HybridStorage::addOnChange()` unsubscribe lambda capturing `this` raw pointer — switched to `std::weak_ptr` capture to prevent use-after-free if `HybridStorage` is destroyed before the JS unsubscribe callback fires.
- Validate access control level in `setSecureAccessControl()` (must be 0–4) and biometric level in `setSecureBiometricWithLevel()` (must be 0–2) — invalid values now throw instead of being silently passed to the native adapter.
- Fix `clearSecureBiometric()` calling `onScopeClear` which unnecessarily evicted all secure keys from the index — now only marks the index stale for lazy re-hydration.
- Fix `fromJavaStringArray()` silently dropping null JNI array elements — null entries are now preserved as empty strings to maintain positional alignment.
- Extend `isKeychainLockedError()` to detect Android `KeyPermanentlyInvalidatedException` and `InvalidKeyException` in addition to existing iOS/Android patterns.
- Fix web `getAll()` performing O(n) individual reads — switched to `WebStorage.getBatch()`.
- Fix web `subscribe()` accumulating `window.addEventListener("storage", …)` calls — now reference-counted and removed when the last subscriber unsubscribes.
- Fix web `import()` for Secure scope skipping `flushSecureWrites()` and `setSecureAccessControl()` before writing.
- Expand ProGuard/R8 keep rules with explicit method-signature patterns so JNI-callable methods survive aggressive R8 shrinking in release builds.

## [0.4.1] - 2026-03-04

### Added

- Add `storage.import(data, scope)` to bulk-load a `Record<string, string>` of raw key/value pairs into any scope in one call. Memory imports are atomic (all keys visible simultaneously before any listener fires).
- Add `createIndexedDBBackend(dbName?, storeName?)` factory (exported from `react-native-nitro-storage/indexeddb-backend`) that wraps IndexedDB with a write-through in-memory cache, enabling persistent web Secure storage for large payloads without blocking the UI thread.

### Fixed

- Fix TTL expiry notification: subscribers registered via `item.subscribe()` are now correctly notified when a value expires on `item.get()` — both on cache-hit expiry and on envelope-parse expiry. Previously the notification was only emitted by the native event bus, which is not triggered in write-through or coalesced paths.
- Fix `setBatch` Memory atomicity: all values in a Memory-scope batch are now written to the store before any listener is notified, eliminating partial-batch observation windows. Items with `validate` or `expiration` config fall back to per-item sets to preserve those semantics.

### Changed

- Upgrade to **Nitro Modules 0.35.0** — regenerate nitrogen specs with the new `registerAllNatives()` JNI entry point, fixing the Kotlin `HybridObject` `jni::global_ref` memory leak (Nitro #1238).
- Update `cpp-adapter.cpp` to use `registerAllNatives()` instead of the deprecated `initialize(vm)` shim.
- Bump to **React 19.2.0** and **React Native 0.83.2** across workspace and example.
- Add `--provenance` flag to `npm publish` for npm supply-chain attestation.

## [0.4.0] - 2026-02-25

### Added

- Add prefix query APIs: `storage.getKeysByPrefix(prefix, scope)` and `storage.getByPrefix(prefix, scope)`.
- Add optimistic concurrency APIs on items: `item.getWithVersion()` and `item.setIfVersion(version, value)`.
- Add storage metrics APIs: `storage.setMetricsObserver`, `storage.getMetricsSnapshot`, and `storage.resetMetrics`.
- Add `biometricLevel` item/auth config and native bridge support for `setSecureBiometricWithLevel`.
- Add configurable web Secure backend hooks: `setWebSecureStorageBackend` and `getWebSecureStorageBackend`.
- Add native prefix key retrieval plumbing (`getKeysByPrefix`) across Nitro spec, C++ core/bindings, Android, and iOS.
- Add regression coverage for prefix APIs, versioned APIs, metrics APIs, secure coalescing with access control, cross-tab web updates, and transaction rollback batch behavior.

### Changed

- Optimize non-memory transaction rollback paths to use batch native/web writes and removals.
- Improve batch read semantics by using per-item cache hits and returning each item's default when raw batch data is missing.
- Improve native/web secure write coalescing by preserving optional access control without violating strict optional typing.
- Keep iOS secure keychain cache/index behavior aligned with new prefix query and biometric-level paths.
- Expand README/API docs to cover the new public API surface with concrete TypeScript use-case snippets.

## [0.3.2] - 2026-02-22

### Added

- Add `storage.setSecureWritesAsync(enabled)` to toggle Android secure writes between synchronous `commit()` and asynchronous `apply()`.
- Add `storage.flushSecureWrites()` for deterministic flush control of coalesced secure writes.
- Add native `removeByPrefix(prefix, scope)` plumbing and route namespace clears through the native/web prefix path.
- Add dedicated C++ binding tests for `HybridStorage` behavior (`cpp/bindings/HybridStorageTest.cpp`), wired into `test:cpp`.
- Add type-level public API tests (`test:types`) and package content guard checks (`check:pack`).

### Changed

- Skip unnecessary read path on direct `item.set(value)` writes (still reads for updater functions).
- Reuse TTL envelope parse results while entries remain unexpired to avoid repeated JSON parse/deserialization work.
- Group secure raw batch writes by per-item access control so secure batch paths stay fast even with mixed access-control settings.
- Optimize C++ batch listener dispatch by copying scoped listeners once per batch operation.
- Avoid duplicate secure biometric clearing calls by relying on secure clear paths that already include biometric cleanup.
- Optimize web secure/disk key bookkeeping with an indexed key cache (`size`, `getAllKeys`, and namespace clears no longer rescan `localStorage`).
- Improve iOS secure key union performance by deduplicating with an `unordered_set`.
- Extract shared React hooks into `src/storage-hooks.ts` to reduce native/web entrypoint duplication.
- Expand benchmark coverage to include Disk and Secure scope throughput checks and tighten regression thresholds.
- Expand README coverage so every public feature has a concrete TypeScript use-case example, including secure write flush, biometric/access-control usage, batch bootstrap, and storage utility workflows.

## [0.3.1] - 2026-02-16

### Changed

- Isolate web Secure scope keys under `__secure_` prefix while keeping biometric fallback under `__bio_`.
- Align `storage.clear(StorageScope.Secure)` with biometric cleanup semantics.
- Update README installation, enum docs, and quality command docs to match current APIs.

### Fixed

- Fix web scope bleed where clearing Disk/Secure could wipe the other secure domain.
- Fix biometric listener updates by emitting change notifications for biometric set/delete/clear paths.
- Fix secure namespace cleanup by flushing pending secure writes before namespace removal.
- Fix secure access-control leakage by applying access control at write time and disabling coalesced raw batch path when access control is configured.
- Fix global `storage.setAccessControl(...)` handling so non-item raw secure writes keep the configured level instead of being forced back to default.
- Fix Android secure key enumeration to return deduplicated key sets when secure and biometric stores share key names.

## [0.3.0] - 2026-02-15

### Added

- Add `useStorageSelector(item, selector, isEqual?)` to reduce rerenders from unrelated object updates.
- Add opt-in `coalesceSecureWrites` and per-item `readCache` controls in `createStorageItem` config.

### Changed

- Switch default serialization to a primitive fast path for primitives while preserving JSON compatibility for objects and legacy values.
- Replace broad listener fan-out with key-indexed registries and automatic pruning for memory/native/web paths.

### Fixed

- Route native batch calls through true adapter-level batch APIs (HybridStorage + iOS/Android adapters) instead of per-key loops.
- Add read-through cache invalidation on scoped/key change events and native/web clear paths.

## [0.2.1] - 2026-02-15

### Added

- Add explicit package `exports` for ESM/CJS/react-native/web resolution.

### Fixed

- Preserve validation and TTL semantics in batch APIs by falling back to per-item paths when needed.
- Preserve item-level semantics in transaction `setItem`/`removeItem` by using item methods directly.
- Decode native batch missing values correctly to avoid empty-string ambiguity on iOS/Android C++ bindings.
- Avoid duplicate observer updates on native/web `setBatch` paths.
- Scope iOS disk storage to a dedicated UserDefaults suite and avoid clearing unrelated app defaults.
- Use a package-specific Android master-key alias for encrypted storage initialization and recovery.
- Expo config plugin now preserves existing `NSFaceIDUsageDescription` values.
- Expo config plugin makes Android biometric permissions opt-in.

### Changed

- Raise `react` peer dependency floor to `>=18.2.0`.

## [0.2.0] - 2026-02-15

### Added

- Export `migrateFromMMKV` from the package root entrypoint.
- Add dedicated web storage tests and include `index.web.ts` in coverage collection.
- Add `runTransaction(scope, fn)` with rollback on thrown errors.
- Add versioned migration APIs: `registerMigration` and `migrateToLatest`.
- Add schema-aware storage options: `validate` and `onValidationError`.
- Add per-item TTL support via `expiration.ttlMs`.

### Fixed

- Validate batch operation scope to prevent mixed-scope usage.
- Avoid duplicate native remove calls in `removeBatch`.
- Clear cached item values on `delete()` to prevent stale reads (native and web).

### Changed

- Standardize internal package scripts and README contributor commands to Bun/Bunx.
- Expand README with complete API behavior/throws documentation.
- Strengthen native and web test coverage for validation, TTL, migrations, and transactions.

## [0.1.4] - 2026-02-09

### Added

- Add `clearAll` event.

### Fixed

- Fix Android behavior.

### Changed

- Bump react-native-nitro-modules to the latest version and raise the peer dependency floor.

## [0.1.3] - 2026-01-22

### Fixed

- Prevent ProGuard from stripping the JNI class in release builds.

## [0.1.2] - 2026-01-07

### Added

- Finalize batch operations and clean up the implementation.
- Add missing batch coverage and exclude web from the coverage report.

### Changed

- Point types to the correct path and simplify bob targets.

## [0.1.1] - 2025-12-15

### Added

- MMKV migration utility.
- Benchmark UI improvements.

### Changed

- Update native build configs.
- Update README screenshots.
- Add tests for memory item deletion and MMKV migration, and simplify the README.

## [0.1.0] - 2025-12-15

### Added

- Initial public release from the private repository.
