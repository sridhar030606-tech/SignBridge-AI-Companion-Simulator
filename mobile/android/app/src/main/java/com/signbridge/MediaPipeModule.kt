package com.signbridge

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableNativeArray

class MediaPipeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "MediaPipeModule"
    }

    /**
     * Extracts landmarks from raw frame bytes (MediaPipe Hands wrapper).
     * Returns a flat float array containing 63 coordinate values (21 joints * 3 axes).
     */
    @ReactMethod
    fun extractLandmarks(frameData: ByteArray, callback: com.facebook.react.bridge.Callback) {
        val simulatedLandmarks = WritableNativeArray()
        
        // Simulates MediaPipe regression landmarks output
        for (i in 0 until 63) {
            simulatedLandmarks.pushDouble(Math.random() * 0.8 + 0.1)
        }
        
        callback.invoke(null, simulatedLandmarks)
    }
}
