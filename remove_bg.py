from rembg import remove
from PIL import Image

input_path = 'images/omnitrix_watch.png'
output_path = 'images/omnitrix_watch_nobg.png'

print("Removing background...")
input_img = Image.open(input_path)
output_img = remove(input_img)
output_img.save(output_path)
print("Done!")
