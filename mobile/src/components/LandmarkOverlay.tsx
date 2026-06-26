import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { Landmark } from "../shared/types/Landmark";

const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17]                               // Palm
];

interface LandmarkOverlayProps {
  landmarks: Landmark[];
  width: number;
  height: number;
}

export const LandmarkOverlay: React.FC<LandmarkOverlayProps> = ({
  landmarks,
  width,
  height,
}) => {
  if (!landmarks || landmarks.length !== 21) {
    return null;
  }

  // Scale point coordinates into parent viewfinder space
  const scaledPoints = landmarks.map((pt) => ({
    x: Math.round(pt.x * width),
    y: Math.round(pt.y * height),
  }));

  const indexTip = scaledPoints[8]; // Index Finger Tip joint

  return (
    <View style={[StyleSheet.absoluteFillObject, styles.container]} pointerEvents="none">
      {/* 1. Outer Glowing Neon Skeleton Lines */}
      {CONNECTIONS.map(([p1, p2], idx) => {
        const pt1 = scaledPoints[p1];
        const pt2 = scaledPoints[p2];
        if (!pt1 || !pt2) return null;

        const dx = pt2.x - pt1.x;
        const dy = pt2.y - pt1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        return (
          <React.Fragment key={`bone-wrapper-${idx}`}>
            {/* Outer Glow */}
            <View
              style={[
                styles.glowBone,
                {
                  width: distance,
                  left: pt1.x,
                  top: pt1.y,
                  transform: [{ rotate: `${angle}deg` }, { translateY: -3 }],
                },
              ]}
            />
            {/* Inner Core */}
            <View
              style={[
                styles.coreBone,
                {
                  width: distance,
                  left: pt1.x,
                  top: pt1.y,
                  transform: [{ rotate: `${angle}deg` }, { translateY: -0.5 }],
                },
              ]}
            />
          </React.Fragment>
        );
      })}

      {/* 2. Skeletal Joint Rings */}
      {scaledPoints.map((pt, idx) => {
        const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
        const isWrist = idx === 0;

        return (
          <View
            key={`joint-${idx}`}
            style={[
              styles.jointRing,
              isWrist ? styles.wristRing : isTip ? styles.tipRing : styles.normalRing,
              { left: pt.x - 6, top: pt.y - 6 },
            ]}
          >
            <View style={styles.jointCore} />
          </View>
        );
      })}

      {/* 3. Index Finger Cybernetic Targeting Reticle Overlay */}
      {indexTip && (
        <View style={[styles.reticleContainer, { left: indexTip.x, top: indexTip.y }]}>
          {/* Yellow outer target ring */}
          <View style={styles.reticleRing} />
          
          {/* Crosshair Brackets / Ticks */}
          <View style={[styles.reticleTick, styles.reticleTickLeft]} />
          <View style={[styles.reticleTick, styles.reticleTickRight]} />
          <View style={[styles.reticleTick, styles.reticleTickTop]} />
          <View style={[styles.reticleTick, styles.reticleTickBottom]} />
          
          {/* Target Core Dot */}
          <View style={styles.reticleCore} />

          {/* Coordinate Precision Display Text */}
          <Text style={styles.coordText}>
            X:{indexTip.x} Y:{indexTip.y}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
  },
  glowBone: {
    position: "absolute",
    height: 6,
    backgroundColor: "#14b8a6",
    opacity: 0.45,
    borderRadius: 3,
  },
  coreBone: {
    position: "absolute",
    height: 1.5,
    backgroundColor: "#ffffff",
    opacity: 0.9,
  },
  jointRing: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#ffffff",
  },
  normalRing: {
    backgroundColor: "#14b8a6",
  },
  wristRing: {
    backgroundColor: "#2563eb",
  },
  tipRing: {
    backgroundColor: "#22c55e",
  },
  jointCore: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ffffff",
  },
  // Cybernetic Reticle Overlays Styles
  reticleContainer: {
    position: "absolute",
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    alignItems: "center",
    justifyContent: "center",
  },
  reticleRing: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eab308",
  },
  reticleCore: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ffffff",
  },
  reticleTick: {
    position: "absolute",
    backgroundColor: "#eab308",
  },
  reticleTickLeft: {
    width: 7,
    height: 1.2,
    left: 0,
  },
  reticleTickRight: {
    width: 7,
    height: 1.2,
    right: 0,
  },
  reticleTickTop: {
    width: 1.2,
    height: 7,
    top: 0,
  },
  reticleTickBottom: {
    width: 1.2,
    height: 7,
    bottom: 0,
  },
  coordText: {
    position: "absolute",
    left: 32,
    top: 8,
    color: "#eab308",
    fontSize: 9,
    fontFamily: "monospace",
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
});

export default LandmarkOverlay;
