import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix

NUM_CLASSES = 5
SEQUENCE_LENGTH = 30
FEATURE_DIM = 63
CLASS_LABELS = ["I LOVE YOU", "HELLO", "YES", "THANKS", "UNKNOWN"]

def run_evaluation(tflite_model_path):
    print(f"Loading TFLite model from path: {tflite_model_path}")
    
    # Initialize interpreter
    interpreter = tf.lite.Interpreter(model_path=tflite_model_path)
    interpreter.allocate_tensors()

    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()

    # Generate mock test coordinates data
    num_test_samples = 150
    X_test = np.random.randn(num_test_samples, SEQUENCE_LENGTH, FEATURE_DIM).astype(np.float32)
    y_test = np.random.randint(0, NUM_CLASSES, size=num_test_samples)

    y_pred = []

    print("Running batch evaluations through TFLite Interpreter...")
    for i in range(num_test_samples):
        # Format input shape
        input_data = np.expand_dims(X_test[i], axis=0)
        interpreter.set_tensor(input_details[0]['index'], input_data)
        
        # Invoke inference
        interpreter.invoke()
        
        # Get output logits probabilities
        output_data = interpreter.get_tensor(output_details[0]['index'])
        y_pred.append(np.argmax(output_data[0]))

    # Print reports
    print("\n" + "="*50)
    print("CLASSIFICATION EVALUATION METRICS REPORT")
    print("="*50)
    print(classification_report(y_test, y_pred, target_names=CLASS_LABELS))
    
    print("\nCONFUSION MATRIX:")
    print(confusion_matrix(y_test, y_pred))

if __name__ == "__main__":
    import os
    model_path = "../android/app/src/main/assets/sign_classifier_quant.tflite"
    if os.path.exists(model_path):
        run_evaluation(model_path)
    else:
        print(f"Model file not found at: {model_path}. Please run convert_tflite.py first.")
