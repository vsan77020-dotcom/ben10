from rembg import remove
from PIL import Image
import os

files = [
    'heatblast.png',
    'xlr8.png',
    'ghostfreak.png',
    'Fourarms.png',
    'diamondhead.png'
]

for f in files:
    input_path = f"images/{f}"
    output_path = f"images/{f.split('.')[0]}_nobg.png"
    if os.path.exists(input_path):
        print(f"Processing {input_path}...")
        img = Image.open(input_path)
        output_img = remove(img)
        output_img.save(output_path)
        print(f"Saved {output_path}")
    else:
        print(f"Missing {input_path}")
