package com.signbridge;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.mrousavy.camera.frameprocessor.Frame;
import com.mrousavy.camera.frameprocessor.FrameProcessorPlugin;
import java.util.HashMap;
import java.util.Map;

public class FrameProcessorPlugin extends com.mrousavy.camera.frameprocessor.FrameProcessorPlugin {

    public FrameProcessorPlugin(@Nullable Map<String, Object> options) {
        super(options);
    }

    @Nullable
    @Override
    public Object callback(@NonNull Frame frame, @Nullable Map<String, Object> params) {
        // Retrieve raw image buffer and coordinates arrays
        // In real execution, JNI retrieves the YUV/RGB byte buffer of raw frame,
        // forwards it directly to MediaPipe C++ Landmark regression subgraph,
        // and feeds the resulting 63 floats vector into the C++ TFLite engine.
        
        Map<String, Object> resultMap = new HashMap<>();
        resultMap.put("status", "success");
        resultMap.put("frameCount", frame.toString());
        return resultMap;
    }
}
