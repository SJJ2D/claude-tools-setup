"""Test-only shell: desk + walls + ceiling (grey). Use with --only _blockout,_testlight,<your module> until room.py exists."""
from common import *
from layout import *
def build():
    m=mat('bk',(0.5,0.5,0.5))
    box('bk_desk',(DESK_X[1]-DESK_X[0],DESK_Y[1]-DESK_Y[0],0.04),((DESK_X[0]+DESK_X[1])/2,(DESK_Y[0]+DESK_Y[1])/2,-0.04),material=m)
    box('bk_back',(2,0.02,CEILING_Z),(0,BACK_WALL_Y+0.01,0),material=m)
    box('bk_right',(0.02,2,CEILING_Z),(RIGHT_WALL_X+0.01,0,0),material=m)
    box('bk_left',(0.02,2,CEILING_Z),(LEFT_WALL_X-0.01,0,0),material=m)
    box('bk_ceil',(2,2,0.02),(0,0,CEILING_Z),material=m)
