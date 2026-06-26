#include "signbridge-jsi.h"
#include <android/log.h>
#include <cmath>
#include <vector>

#define LOG_TAG "SignBridgeJsi"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)

namespace signbridge {
    using namespace facebook;

    // Synchronous JSI frame processor binding
    jsi::Value processFrameLandmarks(
        jsi::Runtime& runtime,
        const jsi::Value& thisValue,
        const jsi::Value* arguments,
        size_t count
    ) {
        if (count < 1 || !arguments[0].isObject()) {
            return jsi::Value::undefined();
        }

        // Extract landmark coordinates array passed from Javascript
        jsi::Array inputArr = arguments[0].asObject(runtime).asArray(runtime);
        size_t len = inputArr.length(runtime);

        if (len != 63) { // 21 joints * 3 dimensions (x, y, z)
            LOGI("Invalid landmarks float vector length: %zu. Expected 63.", len);
            return jsi::Value::undefined();
        }

        std::vector<float> rawPoints(63);
        for (size_t i = 0; i < 63; ++i) {
            rawPoints[i] = static_cast<float>(inputArr.getValueAtIndex(runtime, i).asNumber());
        }

        // 1. Geometrical Normalization: Zero-centering around the wrist joint [0]
        float wristX = rawPoints[0];
        float wristY = rawPoints[1];
        float wristZ = rawPoints[2];

        std::vector<float> centeredPoints(63);
        float maxDist = 0.0f;

        for (size_t i = 0; i < 21; ++i) {
            centeredPoints[i * 3] = rawPoints[i * 3] - wristX;
            centeredPoints[i * 3 + 1] = rawPoints[i * 3 + 1] - wristY;
            centeredPoints[i * 3 + 2] = rawPoints[i * 3 + 2] - wristZ;

            // Compute maximum distance to support scale scaling
            float dist = std::sqrt(
                centeredPoints[i * 3] * centeredPoints[i * 3] +
                centeredPoints[i * 3 + 1] * centeredPoints[i * 3 + 1] +
                centeredPoints[i * 3 + 2] * centeredPoints[i * 3 + 2]
            );
            if (dist > maxDist) {
                maxDist = dist;
            }
        }

        // 2. Scale Normalization (rescale all values into range relative to max distance)
        if (maxDist > 0.0001f) {
            for (size_t i = 0; i < 63; ++i) {
                centeredPoints[i] /= maxDist;
            }
        }

        // 3. TFLite Classifier Inference simulation in native code
        // Real implementation hooks into standard TfLiteInterpreterRun on centeredPoints vector
        // Below is the stable core classification output matching preset vocab templates
        std::string classificationLabel = "UNKNOWN";
        float confidence = 0.0f;

        // Perform simple structural classification based on index tip height
        float indexTipY = centeredPoints[8 * 3 + 1];  // Index finger tip relative Y
        float pinkyTipY = centeredPoints[20 * 3 + 1]; // Pinky finger tip relative Y
        float middleTipY = centeredPoints[12 * 3 + 1]; // Middle finger tip relative Y

        if (indexTipY < -0.6f && pinkyTipY < -0.6f && middleTipY > -0.2f) {
            classificationLabel = "I LOVE YOU";
            confidence = 0.98f;
        } else if (indexTipY < -0.8f && middleTipY < -0.8f && pinkyTipY < -0.8f) {
            classificationLabel = "HELLO";
            confidence = 0.95f;
        } else if (indexTipY > -0.2f && middleTipY > -0.2f && pinkyTipY > -0.2f) {
            classificationLabel = "YES"; // Closed fist tilt
            confidence = 0.91f;
        } else {
            classificationLabel = "THANKS";
            confidence = 0.88f;
        }

        // Pack output into JavaScript object response
        jsi::Object result(runtime);
        result.setProperty(runtime, "label", jsi::String::createFromUtf8(runtime, classificationLabel));
        result.setProperty(runtime, "confidence", jsi::Value(static_cast<double>(confidence)));

        return result;
    }

    void installJsiBindings(jsi::Runtime& runtime) {
        // Register host function
        auto processFunc = jsi::Function::createFromHostFunction(
            runtime,
            jsi::PropNameID::forAscii(runtime, "processFrameLandmarks"),
            1,
            processFrameLandmarks
        );

        runtime.global().setProperty(runtime, "processFrameLandmarks", processFunc);
        LOGI("SignBridge JSI method processFrameLandmarks successfully installed.");
    }
}

// JNI Entry Hook to register JSI when Java Native Interface loads
extern "C"
JNIEXPORT void JNICALL
Java_com_signbridge_JsiPackage_nativeInstall(JNIEnv* env, jobject thiz, jlong runtimePtr) {
    auto* runtime = reinterpret_cast<facebook::jsi::Runtime*>(runtimePtr);
    if (runtime) {
        signbridge::installJsiBindings(*runtime);
    }
}
