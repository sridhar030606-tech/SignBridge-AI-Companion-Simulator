"""
SignBridge — Sign Language MNIST CNN Training Script
=====================================================
Trains a small CNN on the Sign Language MNIST dataset (24 ASL letters, A-Y excluding J & Z).
Outputs a Keras model and converts it to TensorFlow.js format for browser inference.

Dataset: https://www.kaggle.com/datasets/datamunge/sign-language-mnist

Usage:
  1. Download sign_mnist_train.csv and sign_mnist_test.csv from Kaggle
  2. Place them in this directory (src/ml/)
  3. Run: python train_model.py
"""

import os
# Force protobuf to use the python implementation to avoid the C++ descriptor registry conflict
os.environ['PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION'] = 'python'

import sys
import types
import numpy as np

# 1. Monkeypatch NumPy to fix np.object reference (for TensorFlow.js)
np.object = object

# 2. Mock tracking module (for tensorflow_hub loaded by tensorflowjs)
tracking_mock = types.ModuleType('tracking')
tracking_mock.data_structures = types.ModuleType('data_structures')
sys.modules['tensorflow.python.training.tracking'] = tracking_mock
sys.modules['tensorflow.python.training.tracking.data_structures'] = tracking_mock.data_structures

# 3. Hijack compat.v1.estimator before tensorflow starts loading modules lazily
import tensorflow as tf
from tensorflow.python.util import module_wrapper

class MockEstimator:
    class Exporter:
        pass

mock_est = MockEstimator()
mock_est.Exporter = MockEstimator.Exporter

# Target '_getattr' on the wrapper class
original_getattr = module_wrapper.TFModuleWrapper._getattr

def custom_getattr(self, name):
    if name == 'estimator':
        return mock_est
    return original_getattr(self, name)

module_wrapper.TFModuleWrapper._getattr = custom_getattr

# Inject to sys.modules too
sys.modules['tensorflow.compat.v1.estimator'] = mock_est


# ─── Configuration ──────────────────────────────────────────────────────────────
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TRAIN_CSV = os.path.join(SCRIPT_DIR, "sign_mnist_train.csv")
TEST_CSV = os.path.join(SCRIPT_DIR, "sign_mnist_test.csv")
MODEL_DIR = os.path.join(SCRIPT_DIR, "..", "..", "public", "model")
KERAS_MODEL_PATH = os.path.join(SCRIPT_DIR, "sign_language_model.h5")
EPOCHS = 15

BATCH_SIZE = 128
IMG_SIZE = 28
NUM_CLASSES = 25  # Support label indices 0-24 (A-Y)


# Label → Letter mapping (MNIST labels 0-24 → A-Y, skipping J and Z)
LABEL_TO_LETTER = {}
letter_idx = 0
for i in range(26):
    if i == 9 or i == 25:  # Skip J and Z
        continue
    LABEL_TO_LETTER[letter_idx] = chr(65 + i)  # 65 = 'A'
    letter_idx += 1


def check_dataset():
    """Check if CSV files exist, provide download instructions if not."""
    if not os.path.exists(TRAIN_CSV) or not os.path.exists(TEST_CSV):
        print("=" * 60)
        print("ERROR: Dataset CSV files not found!")
        print("=" * 60)
        print()
        print("Please download the Sign Language MNIST dataset from:")
        print("  https://www.kaggle.com/datasets/datamunge/sign-language-mnist")
        print()
        print("Then place the following files in this directory:")
        print(f"  {TRAIN_CSV}")
        print(f"  {TEST_CSV}")
        print()
        print("Steps:")
        print("  1. Go to the Kaggle link above")
        print("  2. Click 'Download' (you may need to sign in)")
        print("  3. Extract the ZIP file")
        print("  4. Copy sign_mnist_train.csv and sign_mnist_test.csv here")
        print("=" * 60)
        return False
    return True


def load_data():
    """Load and preprocess the Sign Language MNIST CSV data."""
    print("\n📂 Loading dataset...")

    train_data = np.loadtxt(TRAIN_CSV, delimiter=",", skiprows=1)
    test_data = np.loadtxt(TEST_CSV, delimiter=",", skiprows=1)

    y_train = train_data[:, 0].astype(int)
    X_train = train_data[:, 1:].reshape(-1, IMG_SIZE, IMG_SIZE, 1).astype("float32") / 255.0

    y_test = test_data[:, 0].astype(int)
    X_test = test_data[:, 1:].reshape(-1, IMG_SIZE, IMG_SIZE, 1).astype("float32") / 255.0

    print(f"  Training samples: {X_train.shape[0]}")
    print(f"  Test samples:     {X_test.shape[0]}")
    print(f"  Image shape:      {X_train.shape[1:]}")
    print(f"  Unique labels:    {np.unique(y_train)}")

    return X_train, y_train, X_test, y_test


def build_model():
    """Build a compact CNN for 28x28 grayscale sign language classification."""
    import tf_keras as keras
    from tf_keras import layers

    model = keras.Sequential([
        # Input
        layers.Input(shape=(IMG_SIZE, IMG_SIZE, 1)),

        # Block 1
        layers.Conv2D(32, (3, 3), padding="same"),
        layers.BatchNormalization(),
        layers.Activation("relu"),
        layers.MaxPooling2D((2, 2)),

        # Block 2
        layers.Conv2D(64, (3, 3), padding="same"),
        layers.BatchNormalization(),
        layers.Activation("relu"),
        layers.MaxPooling2D((2, 2)),

        # Block 3
        layers.Conv2D(128, (3, 3), padding="same"),
        layers.BatchNormalization(),
        layers.Activation("relu"),
        layers.MaxPooling2D((2, 2)),

        # Classifier head
        layers.Flatten(),
        layers.Dense(256, activation="relu"),
        layers.Dropout(0.4),
        layers.Dense(NUM_CLASSES, activation="softmax"),
    ])


    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    print("\n🏗️  Model architecture:")
    model.summary()

    return model


def train(model, X_train, y_train, X_test, y_test):
    """Train the model with data augmentation."""
    from tf_keras.preprocessing.image import ImageDataGenerator
    from tf_keras.callbacks import EarlyStopping, ReduceLROnPlateau


    datagen = ImageDataGenerator(
        rotation_range=12,
        width_shift_range=0.1,
        height_shift_range=0.1,
        zoom_range=0.1,
        shear_range=0.1,
    )
    datagen.fit(X_train)

    callbacks = [
        EarlyStopping(patience=5, restore_best_weights=True, monitor="val_accuracy"),
        ReduceLROnPlateau(factor=0.5, patience=3, monitor="val_loss"),
    ]

    print("\n🚀 Training CNN...")
    history = model.fit(
        datagen.flow(X_train, y_train, batch_size=BATCH_SIZE),
        epochs=EPOCHS,
        validation_data=(X_test, y_test),
        callbacks=callbacks,
        verbose=1,
    )

    return history


def evaluate(model, X_test, y_test):
    """Evaluate model and print results."""
    print("\n📊 Evaluating on test set...")
    loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"  Test Loss:     {loss:.4f}")
    print(f"  Test Accuracy: {accuracy:.4f}  ({accuracy*100:.1f}%)")

    if accuracy < 0.90:
        print("  ⚠️  Accuracy below 90% — consider more training epochs")
    else:
        print("  ✅ Accuracy meets target (≥ 90%)")

    return accuracy


def save_model(model):
    """Save as Keras format."""
    print(f"\n💾 Saving Keras model to: {KERAS_MODEL_PATH}")
    model.save(KERAS_MODEL_PATH)
    print("  ✅ Keras model saved")


def convert_to_tfjs(model):
    """Convert to TensorFlow.js Layers format."""
    import tensorflowjs as tfjs

    os.makedirs(MODEL_DIR, exist_ok=True)
    print(f"\n🔄 Converting to TensorFlow.js format → {MODEL_DIR}")
    tfjs.converters.save_keras_model(model, MODEL_DIR)
    print("  ✅ TF.js model saved")

    # List output files
    files = os.listdir(MODEL_DIR)
    print(f"  Output files: {files}")



def main():
    print("=" * 60)
    print("  SignBridge — Sign Language MNIST CNN Training")
    print("=" * 60)

    if not check_dataset():
        sys.exit(1)

    # Check TensorFlow
    import tensorflow as tf
    print(f"\n🔧 TensorFlow version: {tf.__version__}")
    gpus = tf.config.list_physical_devices("GPU")
    if gpus:
        print(f"   GPU available: {gpus}")
    else:
        print("   Running on CPU (this is fine for this small model)")


    X_train, y_train, X_test, y_test = load_data()
    model = build_model()
    train(model, X_train, y_train, X_test, y_test)
    accuracy = evaluate(model, X_test, y_test)
    save_model(model)
    convert_to_tfjs(model)

    print("\n" + "=" * 60)
    print(f"  ✅ DONE — Model trained with {accuracy*100:.1f}% accuracy")
    print(f"  📁 TF.js model at: {MODEL_DIR}")
    print(f"  🔤 Supported letters: {', '.join(LABEL_TO_LETTER.values())}")
    print("=" * 60)


if __name__ == "__main__":
    main()
