# 3D：Blender 镜头

什么时候用 3D 见 `docs/ROUTINE.md` 第 4 步。**要画的是一样实物（车、机器、器官、零件、建筑、器具）时，用 Blender 建模**，不用 `G3` 拼几何体；
`G3`（`docs/more/3d.md`）只留给不需要“建模”的三维图：曲面、三维柱状图、星球和轨道示意。

Blender 镜头不在浏览器里实时画：每期一个 `episodes/<id>/blender.py` 建好模型、按旁白的时间给每一帧摆姿态，
`tools/blender.py` 让 Blender 把它渲成透明背景的 PNG 帧（`build/blender/<镜头>/`），主场景再用 `render3d()` 把帧画进来，
用 `anchor()` 取 Blender 导出的锚点位置贴 2D 标签。风格的底色、字幕、标签、图表都还是引擎画的，所以 3D 和别的场景是同一种样子。

## 流程

```bash
node tools/timeline.mjs episodes/<id>                         # 先有时间线：镜头按每句话的时间来摆
python3 tools/blender.py episodes/<id> --draft --stills 12,20  # 只出这几个时刻的半尺寸帧，先看模型和镜头（几十秒）
python3 tools/blender.py episodes/<id>                         # 全部渲完（一个镜头一次动画渲染，每帧约 0.5–0.8 秒；没改过的镜头自动跳过）
node tools/timeline.mjs episodes/<id> && node tools/render.mjs episodes/<id> --check
```

- `--draft` 是半尺寸、低采样，只用来看动作；`--stills` 只渲那几帧。`timeline.mjs` 看到草稿、只渲了几帧的镜头，
  或者 `blender.py`、`tools/blender_lib.py`、配音时间变了而镜头没重渲，会给 WARNING。`tools/build.sh` 出片前会自己跑一遍 `tools/blender.py`（只重渲变了的）。
- 看 Blender 的帧本身：`build/blender/<镜头>/f####.png`（透明背景，看的时候垫一层这期风格的底色）。要在 Blender 里打开：加 `--blend`，存成 `build/blender/scene.blend`。
- Blender 在 `~/video_3d/tools/blender-4.5.3-linux-x64/blender`，或者用 `BLENDER` 指定；`tools/doctor.sh` 会报有没有。

## blender.py 的写法

```python
import math, vm                          # vm = tools/blender_lib.py
from vm import clamp, lerp, ease, io, out
gold = vm.mat('ring gear', '#E3A85A', metal=0.9, rough=0.28)
gear = vm.bevel_gear('ring', 37, cone=math.atan(37 / 11), r=0.27, width=0.06, m=gold)
vm.studio(key=900, target=(0, 0, 0.4))
def pose(T):                             # 每帧调用：一切都由 T 算出来，不累加
    gear.rotation_euler.z = T.u * 2.6
    vm.orbit(lerp(-35, 25, io(T.B(3, 0.9))), 30, 1.6, (0, 0, 0.3), lens=40)
vm.shot('axle', pose, 'axle', anchors={'ring': lambda T: gear.matrix_world @ Vector((0, 0.3, 0))})
vm.still('cover', pose_cover, (1200, 1000))
vm.run()
```

- **坐标**：Blender 是 Z 朝上。约定车头 / 物体正面朝 +Y、右边是 +X；单位是米，按真实尺寸建（要放大的零件写明放大了多少）。
- **镜头** `vm.shot(名字, pose, 场景, anchors)`：场景写主场景的 `name`，开场和结尾的生活画面写 `'moment'` / `'close'`（`title` / `statement` 场景）。
  每一帧都渲（从场景开始前 0.5 秒到结束后 0.6 秒）。`vm.still(名字, pose, (宽, 高))` 是一张图（封面主体）。
- **时间** `T` 和 `hero.js` 的 `S` 一样：`T.t`、`T.u`、`T.dur`、`T.beat(i)`、`T.B(i, dur, delay)`、`T.F(i, f, dur)`、`T.W(i, '词', dur)`、`T.p(time, dur)`。
  同一个量 2D 也要用时（转速条、差速角），两边写同一个公式。
- **形体**：`vm.box`（带倒角）、`vm.cyl`（可做锥台）、`vm.sphere`、`vm.torus`、`vm.tube`（曲线管，`bevel_factor_end` 可逐帧“画出来”）、`vm.lathe`（旋转体：轮胎、杯子、壳）、
  `vm.bevel_gear`（锥齿轮，锥顶在原点：两只轴互相垂直、齿数 t1、t2 的锥齿轮，节锥半角取 atan(t1/t2) 和 atan(t2/t1) 才咬得上）、`vm.spur_ring`。
  复杂的外形用截面放样（`from_pydata` 一圈圈截面连起来，再加细分），开口、轮拱用布尔；**建完不再变形的东西用 `vm.apply_modifiers` 烘焙掉**，不然每帧都要重算。
- **剖开**：要“切开看里面”时，给壳体加 `SOLIDIFY`（做成空心的）再加一个布尔，切割体用 `vm.helper()` 标成辅助物体、按时间移动它；不要用半透明代替剖切。
  辅助物体不能用 `hide_render` 藏：动画渲染只在开头建一次场景，藏起来的切割体不在里面，它的移动就带不动布尔（`--stills` 单帧看是对的，整段渲出来却没切开）。`vm.helper()` 让它留在渲染里、只是对相机和阴影都不可见。
- **材质**：`vm.mat(名字, 颜色, metal, rough, emission, alpha, coat)`；颜色写 `#RRGGBB` 时和 2D 的 `COL` 用同一个值（内侧蓝就是 `COL.blue` 那个蓝）。
  淡出用 `vm.set_alpha(材质, a)`；整组显示 / 隐藏用 `vm.show(物体, 是否)`。
- **灯和背景**：`vm.studio()` 是一盏主光、一盏补光、冷暖两道轮廓光和一层很弱的环境光；背景是透明的，风格的底色从后面透出来。
  渲染器是 Eevee：**没有阴影接收面（shadow catcher）**，`vm.shadow_catcher` 在 Eevee 里会渲成一块白板，不要用；需要地面就建一个真的地面（比如路面），放在开场画面里。
  默认 32 采样、不开光线追踪（开了每帧慢一倍以上，大片反光的地面更慢）；玻璃、抛光金属的反射确实要紧的那期在 `blender.py` 里写 `vm.raytrace(True)`。会随时间变的布尔（剖开的切割体）用 `FAST` 求解，不变的用 `vm.apply_modifiers` 烘焙掉。
- **每个 pose 把自己要的东西都设一遍**：所有镜头在同一个场景里一个接一个渲，上一个镜头最后一帧藏起来的零件、改过的透明度，到下一个镜头还是那样（差速器那期的封面就因此丢了前轮）。写一个 `world(mode)` 之类的函数，在每个 pose 开头把显示 / 隐藏、透明度、位置都设回这个镜头要的样子。
- **锚点** `anchors={名字: 物体或 lambda T: 世界坐标}`：每帧记下它在画面上的位置。`hero.js` 里 `anchor('axle', 'ring', S)` 返回 `{x, y, behind}`。

## hero.js 里怎么用

```js
HERO.axle = S => {
  render3d('axle', S);                                      // 画在 blender 镜头的 rect 里（默认是内容区 x 0..W, y 240..1340）
  const r = anchor('axle', 'ring', S);
  popAt(r.x, r.y - 40, E.out(S.W(3, '大齿轮', 0.4)), () => chip('大齿轮', r.x, r.y - 40, COL.accent, 1, 36));
};
HERO.cover = S => { posterBg('#FFC21A', '#E5482B', { x: S.box.x + S.box.w / 2, y: S.box.y + S.box.h / 2 }); render3d('cover', null, S.box); };
```

- `render3d(镜头, S, rect, o)`：rect 不写就是渲染时的 rect（`vm.shot(..., rect=)`，默认内容区）；`o` 和 `img` 一样（`fit` 默认 `contain`），`o.at` 指定取哪个时刻的帧。
- 标签、读数、箭头、表情照旧用 2D 画，贴在锚点旁边；不要在 Blender 里做文字。

## 预检时看什么

- 先用 `--draft --stills` 把每一句的关键帧出一遍，看：零件的比例和连接关系对不对（齿轮真的咬上、轴穿过孔、车轮在轮拱里）、镜头有没有把要看的东西挡住、左右是不是和 2D 标签一致（从后面看时车的左边在画面左边）。
- 机械结构放大看一张全尺寸的特写，确认齿形和啮合；**像不像真东西是硬性要求**（`docs/AUTHORING.md`“画面优先”）。
- 出片后照样量闪烁（`docs/more/3d.md` 的规则 4 和往期记录）：Blender 的帧是确定的，一般不会闪；闪了多半是有帧没渲完。
- 范例：`episodes/2026-11-07-car-differential/blender.py`（车身放样、轮拱布尔、共锥顶的差速器、桥壳剖开、俯拍掉头）。
