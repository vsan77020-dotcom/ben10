import cv2
import sys

def crop_video(input_path, output_path, crop_x, crop_y, crop_w, crop_h):
    cap = cv2.VideoCapture(input_path)
    
    if not cap.isOpened():
        print(f"Error opening video file {input_path}")
        return False
        
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    
    # Define the codec and create VideoWriter object
    fourcc = cv2.VideoWriter_fourcc(*'mp4v') # type: ignore
    out = cv2.VideoWriter(output_path, fourcc, fps, (crop_w, crop_h))
    
    print(f"Original size: {width}x{height}")
    print(f"Cropping to: {crop_w}x{crop_h} at offset ({crop_x}, {crop_y})")
    
    frame_count = 0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    
    while cap.isOpened():
        ret, frame = cap.read()
        if ret:
            # Crop the frame
            cropped_frame = frame[crop_y:crop_y+crop_h, crop_x:crop_x+crop_w]
            
            # Write the cropped frame
            out.write(cropped_frame)
            
            frame_count += 1
            if frame_count % 10 == 0:
                print(f"Processed {frame_count}/{total_frames} frames", end='\r')
        else:
            break
            
    print(f"\nFinished processing {frame_count} frames.")
    cap.release()
    out.release()
    return True

if __name__ == "__main__":
    # Pixverse logo usually appears in corner - let's crop the bottom 10%
    input_file = "video/omni7.mp4"
    output_file = "video/omni7_cropped.mp4"
    
    # First get dimensions
    cap = cv2.VideoCapture(input_file)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cap.release()
    
    # We will crop off the bottom 15% where logos usually sit, and scale back to original aspect ratio via CSS
    crop_h = int(h * 0.85)
    
    crop_video(input_file, output_file, 0, 0, w, crop_h)
