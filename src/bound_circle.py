from google.colab import files
uploaded = files.upload()

from PIL import Image
import cv2
import numpy as np
import matplotlib.pyplot as plt

# 讀取圖片
image_path = "leverless_layout.png"  # 或你圖片的完整路徑
image = Image.open(image_path).convert("RGB")
image_np = np.array(image)

# 轉為灰階並進行二值化
gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
# 將閾值類型改為cv2.THRESH_BINARY，讓圓圈變為白色，背景變為黑色
_, thresh = cv2.threshold(gray, 200, 255, cv2.THRESH_BINARY)

# 尋找輪廓
contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

# 存儲方框資料
bounding_boxes = []
boxed_image = image_np.copy()

# 過濾掉面積過小的輪廓，以避免雜訊
min_contour_area = 100  # 可以根據實際情況調整此值
for contour in contours:
    if cv2.contourArea(contour) > min_contour_area:
        x, y, w, h = cv2.boundingRect(contour)
        bounding_boxes.append((x, y, w, h))
        cv2.rectangle(boxed_image, (x, y), (x + w, y + h), (255, 0, 0), 2)  # 用藍色方框畫出

# 依照 y 再 x 排序（方便閱讀）
bounding_boxes = sorted(bounding_boxes, key=lambda b: (b[1], b[0]))

# 顯示畫好方框的圖像
plt.figure(figsize=(10, 6))
plt.imshow(boxed_image)
plt.axis('off')
plt.title("Bounding Boxes on Circles")
plt.show()

# 輸出所有方框位置與大小
for i, (x, y, w, h) in enumerate(bounding_boxes):
    print(f"Circle {i+1}: x={x}, y={y}, width={w}, height={h}")
