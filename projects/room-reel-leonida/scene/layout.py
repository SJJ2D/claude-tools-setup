"""Key anchors every module builds around. Owned by the lead. Metres, Z up, desk top z=0, camera looks +Y."""
import math
# camera (clay shot, locked; also frame 151 of the final shot)
CAM_LOC = (0.08, -0.70, 0.29)
CAM_ROT = (math.radians(95), 0, math.radians(10))
CAM_LENS = 15.5
# clay shot = the 'viewport' camera: closer + lower, like the ref's clay (which is a viewport, not the render cam)
CLAY_CAM_LOC = (0.09, -0.54, 0.22)
CLAY_CAM_ROT = (math.radians(99), 0, math.radians(10))
# clay drift (ref: slow sideways slide ~3% of frame width by ~3 s, then settles): start pose offsets
CLAY_DRIFT_FROM = dict(dx=-0.035, dy=-0.015, yaw_deg=2.0)
CLAY_DRIFT_END_FRAME = 105
CAM_LENS_FINAL = 19.5     # punch-in on the cut, like the ref
# room shell
DESK_X = (-0.78, 0.72); DESK_Y = (-0.90, 0.60)   # desk top spans the whole nook floor
BACK_WALL_Y = 0.60          # back wall face (polaroids live here)
RIGHT_WALL_X = 0.72         # right wall face (corner on the right, like the ref)
LEFT_WALL_X = -0.78         # left wall face, holds the big rainy window
CEILING_Z = 2.10
WINDOW = dict(y=(-0.45, 0.57), z=(0.06, 1.95))   # opening in the left wall
# hero props
MONITOR = dict(center=(-0.06, 0.34, 0.37), panel=(0.71, 0.40), tilt_deg=-4)  # 32in 16:9, panel bottom ~0.17
CONSOLE = dict(base=(0.35, 0.27, 0.0), size=(0.105, 0.26, 0.39))           # upright white console, right of monitor
SHELF = dict(x=(-0.48, 0.30), y=(0.36, 0.60), z=1.02)                         # floating shelf on back wall; z = TOP surface of the board
LED_STRIP = dict(y=0.50, z=0.05)                                              # behind the monitor, under its stand
