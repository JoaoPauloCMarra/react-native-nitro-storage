import React, { useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus, View } from "react-native";
import {
  AccessControl,
  StorageScope,
  createStorageItem,
  storage,
} from "react-native-nitro-storage";
import {
  Button,
  Card,
  Colors,
  StatusRow,
  describeStorageError,
  styles,
} from "./shared";

const probeValue = "lifecycle-probe-sentinel";

const keychainLifecycleItem = createStorageItem<string>({
  key: "__keychain_lifecycle_probe__",
  scope: StorageScope.Secure,
  defaultValue: "",
  accessControl: AccessControl.WhenUnlockedThisDeviceOnly,
});

function readProbe(): string {
  try {
    return keychainLifecycleItem.get() === probeValue
      ? "readable"
      : "missing or changed";
  } catch (error) {
    return describeStorageError(error);
  }
}

export function KeychainLifecycleProbe() {
  const armed = useRef(false);
  const [status, setStatus] = useState("idle");
  const [backgroundResult, setBackgroundResult] = useState("not run");
  const [foregroundResult, setForegroundResult] = useState("not run");
  const [protectedData, setProtectedData] = useState(() =>
    storage.isProtectedDataAvailable(),
  );
  const [protectedDataCalls, setProtectedDataCalls] = useState(0);

  useEffect(() => {
    const unsubscribe = storage.onProtectedDataAvailable(() => {
      setProtectedData(storage.isProtectedDataAvailable());
      setProtectedDataCalls((count) => count + 1);
    });
    // The listener does not replay a change made before it subscribed.
    setProtectedData(storage.isProtectedDataAvailable());
    return unsubscribe;
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        setProtectedData(storage.isProtectedDataAvailable());
        if (!armed.current) return;

        if (nextState === "inactive" || nextState === "background") {
          setBackgroundResult(readProbe());
          return;
        }

        if (nextState === "active") {
          setForegroundResult(readProbe());
          setStatus("completed");
          armed.current = false;
        }
      },
    );
    return () => {
      subscription.remove();
    };
  }, []);

  const seed = () => {
    try {
      keychainLifecycleItem.set(probeValue);
      setStatus("seeded");
    } catch (error) {
      setStatus(`seed failed: ${describeStorageError(error)}`);
    }
  };

  const arm = () => {
    setBackgroundResult("waiting");
    setForegroundResult("waiting");
    setStatus("armed: lock and unlock the device");
    armed.current = true;
  };

  const wipe = () => {
    keychainLifecycleItem.delete();
    armed.current = false;
    setBackgroundResult("not run");
    setForegroundResult("not run");
    setStatus("wiped");
  };

  return (
    <Card
      title="Keychain Lifecycle Probe"
      subtitle="Physical-device lock and resume contract"
      indicatorColor={Colors.secure}
    >
      <View style={styles.row}>
        <Button
          testID="keychain-probe-seed"
          title="Seed"
          onPress={seed}
          variant="success"
          style={styles.flex1}
        />
        <Button
          testID="keychain-probe-arm"
          title="Arm"
          onPress={arm}
          style={styles.flex1}
        />
        <Button
          testID="keychain-probe-wipe"
          title="Wipe"
          onPress={wipe}
          variant="danger"
          style={styles.flex1}
        />
      </View>
      <StatusRow label="Status" value={status} />
      <StatusRow
        testID="keychain-probe-background"
        label="Lock transition"
        value={backgroundResult}
      />
      <StatusRow
        testID="keychain-probe-foreground"
        label="Resume transition"
        value={foregroundResult}
      />
      <StatusRow
        testID="keychain-probe-protected-data"
        label="Protected data"
        value={`protected-data=${String(protectedData)}`}
      />
      <StatusRow
        testID="keychain-probe-protected-calls"
        label="Availability listener calls"
        value={`listener-calls=${String(protectedDataCalls)}`}
      />
    </Card>
  );
}
