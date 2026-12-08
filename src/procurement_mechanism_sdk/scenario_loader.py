"""Load canonical YAML and JSON scenarios for the Python reference engine."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import yaml

from procurement_lab.engine.schemas import Scenario

_package = Path(__file__).resolve().parent
DEFAULT_SCENARIOS_DIR = _package / "scenarios"
if not DEFAULT_SCENARIOS_DIR.is_dir():
    DEFAULT_SCENARIOS_DIR = _package.parents[1] / "scenarios"


def load_scenario(path: Path | str) -> Scenario:
    """Read one YAML or JSON scenario and validate it against the shared schema."""
    p = Path(path)
    data = yaml.safe_load(p.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"{p}: top-level scenario must be a mapping")
    try:
        return Scenario.model_validate(data)
    except Exception as exc:
        raise ValueError(f"{p}: {exc}") from exc


def load_all_scenarios(
    scenarios_dir: Path | str = DEFAULT_SCENARIOS_DIR,
) -> dict[str, Scenario]:
    """Load every scenario, indexed by its unique ID."""
    out: dict[str, Scenario] = {}
    for p in iter_scenario_paths(scenarios_dir):
        s = load_scenario(p)
        if s.id in out:
            raise ValueError(f"duplicate scenario id `{s.id}` in {p} (already loaded earlier)")
        out[s.id] = s
    return out


def iter_scenario_paths(
    scenarios_dir: Path | str = DEFAULT_SCENARIOS_DIR,
) -> Iterator[Path]:
    """Yield the YAML and JSON fixtures in stable filename order."""
    directory = Path(scenarios_dir)
    return iter(sorted([*directory.glob("*.yaml"), *directory.glob("*.json")]))
