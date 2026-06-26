import tensorflow as tf

def convert_keras_to_tflite(h5_model_path, tflite_output_path):
    """
    Converts and quantizes the trained Keras model into TFLite format.
    """
    print(f"Loading Keras model from: {h5_model_path}")
    model = tf.keras.models.load_model(h5_model_path)

    # Instantiate TFLite converter
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    
    # Enable Post-Training Dynamic Range Quantization to compress files to ~1.4MB
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    converter.target_spec.supported_types = [tf.float16] # Quantize weights to float16

    print("Converting model and running dynamic range quantization steps...")
    tflite_model = converter.convert()

    # Save to disk
    with open(tflite_output_path, "wb") as f:
        f.write(tflite_model)
    
    print(f"Offline model successfully quantized and saved: {tflite_output_path}")

if __name__ == "__main__":
    convert_keras_to_tflite("sign_classifier_lstm.h5", "../android/app/src/main/assets/sign_classifier_quant.tflite")
