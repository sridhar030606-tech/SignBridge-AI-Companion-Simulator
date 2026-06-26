import opendatasets as od
import os

print("Downloading Sign Language MNIST dataset from Kaggle...")
od.download("https://www.kaggle.com/datasets/datamunge/sign-language-mnist")

print("Files downloaded successfully. Moving CSV files to current directory...")
src_dir = "sign-language-mnist"
if os.path.exists(src_dir):
    import shutil
    for fname in os.listdir(src_dir):
        if fname.endswith(".csv"):
            shutil.move(os.path.join(src_dir, fname), fname)
            print(f"Moved {fname}")
    shutil.rmtree(src_dir)
    print("Cleaned up download directory.")
