package com.signbridge

import com.mrousavy.camera.frameprocessor.Frame
import com.mrousavy.camera.frameprocessor.FrameProcessorPlugin

class FrameProcessorPlugin(options: Map<String, Any>?) : FrameProcessorPlugin(options) {

    override fun callback(frame: Frame, params: Map<String, Any>?): Any? {
        // Direct routing hook of the camera frame buffer on-device.
        val result = HashMap<String, Any>()
        result["status"] = "routed"
        return result
    }
}
