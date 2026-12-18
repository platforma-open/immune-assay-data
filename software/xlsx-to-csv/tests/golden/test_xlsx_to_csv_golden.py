"""Golden tests for xlsx-to-csv: the streaming converter must write byte-identical CSV
to the version that held every row in memory (expected.json, generated with it).

Run manually: python -m pytest software/xlsx-to-csv/tests/golden
Regenerate (only from a known-good converter): python test_xlsx_to_csv_golden.py --regen <main.py>
"""

import datetime
import importlib.util
import json
import sys
from pathlib import Path

import pytest
from openpyxl import Workbook

HERE = Path(__file__).parent
EXPECTED = HERE / "expected.json"
MAIN = HERE.parent.parent / "src" / "main.py"


def _sheet(wb, rows, title=None):
    ws = wb.active if title is None else wb.create_sheet(title)
    for r in rows:
        ws.append(r)
    return ws


def build_cases():
    """name -> function(path) writing one workbook."""
    cases = {}

    def case(fn):
        cases[fn.__name__] = fn
        return fn

    @case
    def header_first_row(p):
        wb = Workbook(); _sheet(wb, [["id", "seq", "value"], ["a", "CASS", 1], ["b", "CARR", 2.5]]); wb.save(p)

    @case
    def title_rows_before_header(p):
        wb = Workbook(); _sheet(wb, [["Assay export"], [None], ["id", "seq"], ["a", "CASS"]]); wb.save(p)

    @case
    def single_column_no_header(p):
        wb = Workbook(); _sheet(wb, [["CASS"], ["CARR"], ["CAWS"]]); wb.save(p)

    @case
    def empty_sheet(p):
        Workbook().save(p)

    @case
    def blank_cells_and_types(p):
        wb = Workbook()
        _sheet(wb, [["id", "seq", "n", "when", "flag"],
                    ["a", None, 0, datetime.datetime(2024, 1, 2, 3, 4, 5), True],
                    [None, "  ", -1.25, None, False],
                    ["c", "CASS,with comma", 3, None, None]])
        wb.save(p)

    @case
    def wide_sparse_stray_cell(p):
        wb = Workbook(); ws = _sheet(wb, [["id", "seq"], ["a", "CASS"], ["b", "CARR"]])
        ws.cell(row=2, column=300, value="x")  # stray far-right cell widens every row
        wb.save(p)

    @case
    def first_sheet_only(p):
        wb = Workbook(); _sheet(wb, [["id", "seq"], ["a", "CASS"]]); _sheet(wb, [["other", "sheet"]], "second"); wb.save(p)

    return cases


def _load(main_path):
    spec = importlib.util.spec_from_file_location("xlsx_to_csv_main", main_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _convert(mod, name, tmp):
    xlsx, out = tmp / f"{name}.xlsx", tmp / f"{name}.csv"
    build_cases()[name](xlsx)
    mod.xlsx_to_csv(str(xlsx), str(out))
    return out.read_text()


@pytest.mark.parametrize("name", sorted(build_cases()))
def test_matches_golden(name, tmp_path):
    expected = json.loads(EXPECTED.read_text())
    assert _convert(_load(MAIN), name, tmp_path) == expected[name]


if __name__ == "__main__" and sys.argv[1:2] == ["--regen"]:
    import tempfile
    mod = _load(sys.argv[2])
    with tempfile.TemporaryDirectory() as d:
        out = {n: _convert(mod, n, Path(d)) for n in sorted(build_cases())}
    EXPECTED.write_text(json.dumps(out, indent=2) + "\n")
    print(f"wrote {len(out)} cases")
