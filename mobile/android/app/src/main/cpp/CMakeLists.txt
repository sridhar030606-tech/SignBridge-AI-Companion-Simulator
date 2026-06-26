cmake_minimum_required(VERSION 3.10.2)
project(SignBridgeJsiCore)

set(CMAKE_CXX_STANDARD 17)

# Locate React Native source and JSI includes
set(REACT_NATIVE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../../../../node_modules/react-native")

include_directories(
    "${REACT_NATIVE_DIR}/ReactAndroid/src/main/jni/react/turbomodule"
    "${REACT_NATIVE_DIR}/ReactAndroid/src/main/jni"
    "${CMAKE_CURRENT_SOURCE_DIR}"
)

# Declare target shared library
add_library(signbridge-jsi SHARED
    signbridge-jsi.cpp
)

# Link essential Android log & media libraries
target_link_libraries(signbridge-jsi
    log
    android
    jnigraphics
)
