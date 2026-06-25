import tkinter as tk
from tkinter import ttk, colorchooser
import json
import os
import ctypes

# 配置文件路径（自动保存设置）
CONFIG_PATH = "crosshair_config.json"

# 加载保存的设置
config = {
    "color": "red",
    "size": 12,
    "width": 2,
    "style": "custom",
    "gap": 3
}
if os.path.exists(CONFIG_PATH):
    try:
        with open(CONFIG_PATH, "r") as f:
            loaded = json.load(f)
            config.update(loaded)
    except:
        pass

# 全局变量
crosshair_color = config["color"]
crosshair_size = config["size"]
crosshair_width = config["width"]
crosshair_style = config["style"]
crosshair_gap = config["gap"]

crosshair_win = None
canvas = None
cx, cy = 0, 0

# Windows API 常量
GWL_EXSTYLE = -20
WS_EX_TRANSPARENT = 0x00000020
WS_EX_LAYERED = 0x00080000
LWA_ALPHA = 0x00000002

# 调用 Windows API 设置扩展样式
def set_window_transparent(hwnd):
    try:
        # 获取当前扩展样式
        ex_style = ctypes.windll.user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
        # 添加透明和穿透样式
        new_style = ex_style | WS_EX_LAYERED | WS_EX_TRANSPARENT
        ctypes.windll.user32.SetWindowLongW(hwnd, GWL_EXSTYLE, new_style)
    except Exception as e:
        pass

# 保存配置到文件
def save_config():
    with open(CONFIG_PATH, "w") as f:
        json.dump(config, f, indent=2)

# 绘制准心
def draw_crosshair():
    global canvas, cx, cy, crosshair_color, crosshair_size, crosshair_width, crosshair_gap
    if not canvas:
        return
    canvas.delete("all")
    w = crosshair_width
    s = crosshair_size
    c = crosshair_color
    g = crosshair_gap

    if crosshair_style == "cross":
        canvas.create_line(cx - s, cy, cx + s, cy, fill=c, width=w, capstyle=tk.ROUND)
        canvas.create_line(cx, cy - s, cx, cy + s, fill=c, width=w, capstyle=tk.ROUND)

    elif crosshair_style == "circle":
        canvas.create_oval(cx - s, cy - s, cx + s, cy + s, outline=c, width=w)

    elif crosshair_style == "dot":
        canvas.create_oval(cx - s, cy - s, cx + s, cy + s, fill=c, outline=c)

    elif crosshair_style == "custom":
        canvas.create_oval(cx - 1, cy - 1, cx + 1, cy + 1, fill=c, outline=c)
        canvas.create_line(cx - g - s, cy, cx - g, cy, fill=c, width=w, capstyle=tk.ROUND)
        canvas.create_line(cx + g, cy, cx + s + g, cy, fill=c, width=w, capstyle=tk.ROUND)
        canvas.create_line(cx, cy - g - s, cx, cy - g, fill=c, width=w, capstyle=tk.ROUND)
        canvas.create_line(cx, cy + g, cx, cy + s + g, fill=c, width=w, capstyle=tk.ROUND)

# 实时更新所有设置
def update(*args):
    global crosshair_size, crosshair_width, crosshair_style, crosshair_gap
    crosshair_size = size_var.get()
    crosshair_width = width_var.get()
    crosshair_style = style_var.get()
    crosshair_gap = gap_var.get()
    config["size"] = crosshair_size
    config["width"] = crosshair_width
    config["style"] = crosshair_style
    config["gap"] = crosshair_gap
    save_config()
    draw_crosshair()

# 选择颜色
def pick_color():
    global crosshair_color
    rgb, hex_color = colorchooser.askcolor()
    if hex_color:
        crosshair_color = hex_color
        config["color"] = crosshair_color
        color_btn.config(bg=crosshair_color)
        save_config()
        draw_crosshair()

# 启动准心（固定在屏幕中心+鼠标穿透）
def start_crosshair():
    global crosshair_win, canvas, cx, cy
    if crosshair_win and crosshair_win.winfo_exists():
        return

    crosshair_win = tk.Toplevel()

    crosshair_win.attributes("-fullscreen", True)
    crosshair_win.overrideredirect(True)
    crosshair_win.attributes("-topmost", True)
    crosshair_win.attributes("-transparentcolor", "black")
    crosshair_win.config(bg="black")

    w = crosshair_win.winfo_screenwidth()
    h = crosshair_win.winfo_screenheight()
    cx, cy = w // 2, h // 2

    canvas = tk.Canvas(crosshair_win, bg="black", highlightthickness=0)
    canvas.pack(fill=tk.BOTH, expand=True)
    draw_crosshair()

    # 使用Windows API设置鼠标点击穿透
    crosshair_win.update()
    hwnd = ctypes.windll.user32.GetParent(crosshair_win.winfo_id())
    set_window_transparent(hwnd)

    crosshair_win.bind("<Escape>", lambda e: crosshair_win.destroy())

# 关闭全部
def on_close():
    if crosshair_win and crosshair_win.winfo_exists():
        crosshair_win.destroy()
    root.destroy()

# 设置界面
root = tk.Tk()
root.title("准心设置工具")
root.geometry("340x430")
root.resizable(False, False)
root.protocol("WM_DELETE_WINDOW", on_close)

size_var = tk.IntVar(value=config["size"])
width_var = tk.IntVar(value=config["width"])
style_var = tk.StringVar(value=config["style"])
gap_var = tk.IntVar(value=config["gap"])

tk.Label(root, text="准心大小", font=("微软雅黑", 10)).pack(pady=2)
tk.Scale(root, from_=2, to=40, variable=size_var, command=update, orient="horizontal").pack(fill="x", padx=25)

tk.Label(root, text="线条粗细", font=("微软雅黑", 10)).pack(pady=2)
tk.Scale(root, from_=1, to=8, variable=width_var, command=update, orient="horizontal").pack(fill="x", padx=25)

tk.Label(root, text="中心间距（红点与线条的距离）", font=("微软雅黑", 10)).pack(pady=2)
tk.Scale(root, from_=0, to=10, variable=gap_var, command=update, orient="horizontal").pack(fill="x", padx=25)

tk.Label(root, text="准心样式", font=("微软雅黑", 10)).pack(pady=2)
style_cb = ttk.Combobox(root, textvariable=style_var, values=["cross", "circle", "dot", "custom"], state="readonly")
style_cb.pack(pady=2)
style_cb.bind("<<ComboboxSelected>>", update)

color_btn = tk.Button(root, text="选择颜色", bg=config["color"], command=pick_color, width=18, font=("微软雅黑", 10))
color_btn.pack(pady=8)

tk.Button(root, text="✅ 开启准心", command=start_crosshair, font=("微软雅黑", 11, "bold"), bg="#4CAF50", fg="white").pack(pady=6)
tk.Label(root, text="按 ESC 关闭准心 | 设置自动保存", fg="gray").pack(pady=4)

root.mainloop()
