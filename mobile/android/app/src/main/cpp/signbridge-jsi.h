#pragma once

#include <jsi/jsi.h>
#include <jni.h>

namespace signbridge {
    using namespace facebook;

    // Registers synchronous JSI functions to the global JS runtime object
    void installJsiBindings(jsi::Runtime& runtime);

    // Core C++ processing method interfacing MediaPipe and TensorFlow
    jsi::Value processFrameLandmarks(
        jsi::Runtime& runtime,
        const jsi::Value& thisValue,
        const jsi::Value* arguments,
        size_t count
    );
}
