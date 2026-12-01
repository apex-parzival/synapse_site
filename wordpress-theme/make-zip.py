"""Package synapse-medical/ as synapse-medical.zip for Appearance > Themes > Upload Theme."""
import os
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "synapse-medical")
OUT = os.path.join(HERE, "synapse-medical.zip")

with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(SRC):
        for f in files:
            full = os.path.join(root, f)
            z.write(full, os.path.join("synapse-medical", os.path.relpath(full, SRC)).replace(os.sep, "/"))
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
