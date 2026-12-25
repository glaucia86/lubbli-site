# /// script
# requires-python = ">=3.11"
# dependencies = ["usd-core==26.11"]
# ///
"""Regenerate the optional Apple Quick Look model with uv run scripts/export-usdz.py."""

from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from pxr import Usd, UsdUtils, UsdValidation


def check_animation(stage):
    characters = {prim.GetName(): prim for prim in stage.Traverse()}
    if "Lubbli" not in characters or "Triceratops" not in characters:
        raise RuntimeError("Quick Look needs both characters")
    baby = characters["Triceratops"]
    move = baby.GetAttribute("xformOp:translate")
    turn = baby.GetAttribute("xformOp:orient")
    # Test the actual flattened AR package. A valid USD file can still have
    # dropped animation, a model frozen in the air or an incomplete dance.
    jump = [move.Get(time)[1] for time in move.GetTimeSamples()]
    yaw = [turn.Get(time).GetImaginary()[1] for time in turn.GetTimeSamples()]
    if not jump or max(jump) < 0.8 or abs(jump[0]) + abs(jump[-1]) > 0.001:
        raise RuntimeError("Missing jump or landing in Quick Look")
    if not yaw or max(yaw) - min(yaw) < 0.1:
        raise RuntimeError("Missing dance in Quick Look")


def export(directory):
    source = directory / "source.usdz"
    model = directory / "Lubbli.usdc"
    package = directory / "lubbli.usdz"
    run(["node", Path(__file__).with_suffix(".mjs"), source], check=True)
    # Flatten the shared geometry layers to one binary layer for AR Quick Look.
    stage = Usd.Stage.Open(str(source))
    # Three.js also writes sceneName outside customData, where it isn't registered.
    scene = stage.GetRootLayer().GetPrimAtPath("/Root/Scenes/Scene")
    if scene:
        scene.ClearInfo("sceneName")
    stage.Flatten(addSourceFileComment=False).Export(str(model))
    if not UsdUtils.CreateNewARKitUsdzPackage(str(model), str(package)):
        raise RuntimeError("Unable to package Lubbli")
    validators = UsdValidation.ValidationRegistry().GetOrLoadAllValidators()
    final = Usd.Stage.Open(str(package))
    issues = UsdValidation.ValidationContext(validators).Validate(final)
    if issues:
        raise RuntimeError("\n".join(issue.GetMessage() for issue in issues))
    check_animation(final)
    return package.read_bytes()


with TemporaryDirectory() as workspace:
    output = Path(__file__).resolve().parents[1] / "public/assets/lubbli.usdz"
    output.write_bytes(export(Path(workspace)))
