package com.signbridge;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.Collections;
import java.util.List;

public class JsiPackage implements ReactPackage {

    static {
        // Loads compilation library signbridge-jsi.cpp from CMake targets
        System.loadLibrary("signbridge-jsi");
    }

    private static native void nativeInstall(long jsiRuntimePointer);

    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        // Retrieve the JSI runtime pointer directly from React Native context and initialize
        long jsContextPointer = reactContext.getJavaScriptContextHolder().get();
        if (jsContextPointer != 0) {
            nativeInstall(jsContextPointer);
        }
        return Collections.emptyList();
    }

    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }
}
