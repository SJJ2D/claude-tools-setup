"""Test-only neutral light so EEVEE checks aren't black before look.py exists."""
import bpy
def build():
    w=bpy.data.worlds.new('test');bpy.context.scene.world=w;w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(0.25,0.25,0.25,1)
    l=bpy.data.lights.new('test_area','AREA');l.energy=120;l.size=1.5
    o=bpy.data.objects.new('test_area',l);o.location=(0,-0.3,1.4);bpy.context.scene.collection.objects.link(o)
