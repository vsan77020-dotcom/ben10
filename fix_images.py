import os
from PIL import Image

def process_image(image_path, output_path, tolerance=15):
    try:
        if not os.path.exists(image_path):
            print(f"Skipping {image_path}, not found.")
            return

        img = Image.open(image_path).convert("RGBA")
        pixels = img.load()
        width, height = img.size
        
        # Sample the 4 corners to find common background color
        # Usually it's solid black or white
        bg_color = pixels[0, 0]
        
        def color_diff(c1, c2):
            return max(abs(c1[0] - c2[0]), abs(c1[1] - c2[1]), abs(c1[2] - c2[2]))
            
        stack = [(0, 0), (width-1, 0), (0, height-1), (width-1, height-1)]
        visited = set(stack)
        
        while stack:
            x, y = stack.pop()
            
            # Check neighbors before making transparent so we only process connected components
            pixels[x, y] = (0, 0, 0, 0)
            
            for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in visited:
                    if color_diff(pixels[nx, ny], bg_color) <= tolerance:
                        stack.append((nx, ny))
                        visited.add((nx, ny))
                        
        img.save(output_path, "PNG")
        print(f"Processed {image_path} -> {output_path}")
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

if __name__ == "__main__":
    aliens = [
        "heatblast.png",
        "xlr8.png",
        "ghostfreak.png",
        "Fourarms.png",
        "diamondhead.png"
    ]
    
    for alien in aliens:
        src = os.path.join("images", alien)
        dest = os.path.join("images", alien.replace(".png", "_nobg.png"))
        process_image(src, dest)
