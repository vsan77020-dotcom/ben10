from rembg import remove
from PIL import Image

input_path = 'images/omnitrix.png'
output_path = 'images/omnitrix_nobg.png'

print("Removing background for omnitrix.png...")
input_img = Image.open(input_path)
output_img = remove(input_img)
output_img.save(output_path)
print("Done!")
