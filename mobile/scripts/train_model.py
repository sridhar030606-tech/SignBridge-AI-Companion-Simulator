import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, LSTM, Dropout
from tensorflow.keras.utils import to_categorical

# Configurable constants
NUM_CLASSES = 5  # ["I LOVE YOU", "HELLO", "YES", "THANKS", "UNKNOWN"]
SEQUENCE_LENGTH = 30  # Sequence of 30 frames
FEATURE_DIM = 63  # 21 joints * 3 coordinates (x,y,z)

def build_model(input_shape, num_classes):
    """
    Constructs the LSTM network specified in architecture instructions.
    """
    model = Sequential([
        LSTM(128, return_sequences=False, input_shape=input_shape),
        Dropout(0.3),
        Dense(64, activation='relu'),
        Dropout(0.2),
        Dense(num_classes, activation='softmax')
    ])
    return model

def generate_mock_dataset(num_samples=1000):
    """
    Generates simulated coordinates data for testing training processes.
    """
    X = np.random.randn(num_samples, SEQUENCE_LENGTH, FEATURE_DIM).astype(np.float32)
    y = np.random.randint(0, NUM_CLASSES, size=num_samples)
    y_cat = to_categorical(y, num_classes=NUM_CLASSES)
    return X, y_cat

if __name__ == "__main__":
    print("Initializing offline sign classifier model training pipeline...")
    
    # 1. Load data
    X_train, y_train = generate_mock_dataset(1200)
    X_val, y_val = generate_mock_dataset(300)

    # 2. Build model
    model = build_model((SEQUENCE_LENGTH, FEATURE_DIM), NUM_CLASSES)
    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    model.summary()

    # 3. Fit model
    print("Starting Keras training loops...")
    model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=5,
        batch_size=32
    )

    # 4. Export model weights
    model.save("sign_classifier_lstm.h5")
    print("Model saved to disk: sign_classifier_lstm.h5")
