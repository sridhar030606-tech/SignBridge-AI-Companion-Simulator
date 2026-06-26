import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { Camera, useCameraDevices } from "react-native-vision-camera";

interface CameraViewProps {
  onFrame: (frame: any) => void;
  isActive: boolean;
}

export const CameraView: React.FC<CameraViewProps> = ({ onFrame, isActive }) => {
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [requestPending, setRequestPending] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      const status = await Camera.getCameraPermissionStatus();
      if (status === "granted") {
        setHasPermission(true);
      } else {
        const newStatus = await Camera.requestCameraPermission();
        setHasPermission(newStatus === "granted");
      }
      setRequestPending(false);
    })();
  }, []);

  const devices = useCameraDevices();
  const device = devices.find(d => d.position === "front") || devices.find(d => d.position === "back");

  if (requestPending) {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>Requesting camera authorization...</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Camera Permission Denied</Text>
        <Text style={styles.subText}>SignBridge requires camera permissions to detect hand gestures.</Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.text}>Isolating camera sensor...</Text>
        {/* Mock representation for developer sandbox / simulator execution */}
        <View style={styles.simulatorMock}>
          <Text style={styles.simulatorTitle}>[ CAMERA SANDBOX ACTIVE ]</Text>
          <Text style={styles.simulatorSub}>Simulating offline camera frame captures...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFillObject}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        enableZoomGesture
      />
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: "#020617",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  text: {
    color: "#94a3b8",
    fontSize: 14,
    fontFamily: "monospace",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subText: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
  },
  simulatorMock: {
    marginTop: 20,
    width: "100%",
    height: 240,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#334155",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f172a",
  },
  simulatorTitle: {
    color: "#06b6d4",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 1,
  },
  simulatorSub: {
    color: "#64748b",
    fontSize: 10,
    marginTop: 4,
  },
});

export default CameraView;
