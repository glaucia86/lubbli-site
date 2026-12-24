# /// script
# requires-python = ">=3.11"
# dependencies = ["usd-core==26.11"]
# ///
"""Regenerate the optional Apple Quick Look model with uv run scripts/export-usdz.py."""

from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from pxr import Usd, UsdUtils, UsdValidation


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
    issues = UsdValidation.ValidationContext(validators).Validate(Usd.Stage.Open(str(package)))
    if issues:
        raise RuntimeError("\n".join(issue.GetMessage() for issue in issues))
    return package.read_bytes()


with TemporaryDirectory() as workspace:
    output = Path(__file__).resolve().parents[1] / "public/assets/lubbli.usdz"
    output.write_bytes(export(Path(workspace)))
