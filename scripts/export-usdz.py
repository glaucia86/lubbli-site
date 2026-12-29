# /// script
# requires-python = ">=3.11"
# dependencies = ["usd-core==26.11"]
# ///
"""Regenerate the Apple Quick Look models.

uv run scripts/export-usdz.py        the pair that jumps and dances
uv run scripts/export-usdz.py story  the first nest, from the egg to the basket
"""

from pathlib import Path
from subprocess import run
from sys import argv
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from pxr import Usd, UsdGeom, UsdUtils, UsdValidation

scripts = Path(__file__).resolve().parent


def named(stage, *names):
    found = {prim.GetName(): prim for prim in stage.Traverse()}
    missing = [name for name in names if name not in found]
    if missing:
        raise RuntimeError("Missing in Quick Look: " + ", ".join(missing))
    return [found[name] for name in names]


# Test the actual flattened AR package. A valid USD file can still have
# dropped animation, a model frozen in the air or an incomplete dance.
def check_pair(stage):
    _, baby = named(stage, "Lubbli", "Triceratops")
    move = baby.GetAttribute("xformOp:translate")
    turn = baby.GetAttribute("xformOp:orient")
    jump = [move.Get(time)[1] for time in move.GetTimeSamples()]
    yaw = [turn.Get(time).GetImaginary()[1] for time in turn.GetTimeSamples()]
    if not jump or max(jump) < 0.8 or abs(jump[0]) + abs(jump[-1]) > 0.001:
        raise RuntimeError("Missing jump or landing in Quick Look")
    if not yaw or max(yaw) - min(yaw) < 0.1:
        raise RuntimeError("Missing dance in Quick Look")


def check_story(stage):
    _, baby, leaf, flower, water, drink, basket = named(
        stage, "Lubbli", "Triceratops", "bed", "door", "water", "waterDrink", "basket"
    )
    start, end = stage.GetStartTimeCode(), stage.GetEndTimeCode()
    seconds = (end - start) / stage.GetTimeCodesPerSecond()
    if not 20 < seconds < 26:
        raise RuntimeError(f"The story lasts {seconds:.1f} s")

    def size(prim, time):
        matrix = UsdGeom.Xformable(prim).ComputeLocalToWorldTransform(time)
        return matrix.GetRow3(1).GetLength()

    # Nothing is there before its moment, and what the child built stays until the end.
    for prim in (baby, leaf, flower, water, basket):
        if size(prim, start) > 0.001 or size(prim, end) < 0.01:
            raise RuntimeError(prim.GetName() + " appears at the wrong moment")
    place = [UsdGeom.Xformable(baby).ComputeLocalToWorldTransform(t).ExtractTranslation() for t in (start, end)]
    if (place[1] - place[0]).GetLength() < 0.04:
        raise RuntimeError("The baby never leaves the egg")
    if size(drink, end) > 0.4 * size(water, end):
        raise RuntimeError("The baby never drinks the water")
    box = UsdGeom.BBoxCache(end, [UsdGeom.Tokens.default_]).ComputeWorldBound(stage.GetPseudoRoot())
    low, high = box.ComputeAlignedRange().GetMin(), box.ComputeAlignedRange().GetMax()
    if abs(low[1]) > 0.01 or not 0.35 < high[0] - low[0] < 0.6:
        raise RuntimeError(f"The island doesn't sit on the table: {low} {high}")


def export(directory, command, check):
    source = directory / "source.usdz"
    model = directory / "Lubbli.usdc"
    package = directory / "lubbli.usdz"
    run(["node", scripts / command, source], check=True)
    # Loose files let the packager pick up the eggshell texture without the whole source.
    ZipFile(source).extractall(directory / "source")
    # Flatten the shared geometry layers to one binary layer for AR Quick Look.
    stage = Usd.Stage.Open(str(directory / "source/model.usda"))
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
    check(final)
    data = package.read_bytes()
    if len(data) > 3 * 1024 * 1024:
        raise RuntimeError(f"Too heavy for a phone: {len(data) / 1024 / 1024:.1f} MB")
    return data


story = argv[1:] == ["story"]
name, command, check = (
    ("lubbli-story.usdz", "story-assets.mjs", check_story)
    if story
    else ("lubbli.usdz", "export-usdz.mjs", check_pair)
)
with TemporaryDirectory() as workspace:
    data = export(Path(workspace), command, check)
(scripts.parent / "public/assets" / name).write_bytes(data)
print(f"{name}: {len(data) / 1024 / 1024:.1f} MB")
