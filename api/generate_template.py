"""
Jalankan: python -m api.generate_template
Menghasilkan 2 file di root proyek:
  - template_import_manga.xlsx         (4 kolom lengkap)
  - template_import_manga_simple.xlsx  (2 kolom: title, chapter)
"""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment


def _style_header(ws):
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="1E40AF")
        cell.alignment = Alignment(horizontal="center")


def build_full():
    wb = Workbook()
    ws = wb.active
    ws.title = "Manga"
    ws.append(["title", "last_chapter", "total_chapters", "status"])
    _style_header(ws)
    for row in [
        ["One Piece", 1100, None, "ongoing"],
        ["Naruto", 700, 700, "completed"],
        ["Blue Lock", 280, None, "ongoing"],
    ]:
        ws.append(row)
    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 16
    ws.column_dimensions["C"].width = 16
    ws.column_dimensions["D"].width = 14
    wb.save("template_import_manga.xlsx")
    print("Dibuat: template_import_manga.xlsx (4 kolom)")


def build_simple():
    wb = Workbook()
    ws = wb.active
    ws.title = "Manga"
    ws.append(["title", "chapter"])
    _style_header(ws)
    for row in [
        ["One Piece", 1100],
        ["Naruto", 700],
        ["Blue Lock", 280],
    ]:
        ws.append(row)
    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 16
    wb.save("template_import_manga_simple.xlsx")
    print("Dibuat: template_import_manga_simple.xlsx (2 kolom)")


if __name__ == "__main__":
    build_full()
    build_simple()