"""Exports the deck to PDF and puts the hyperlinks back.

    .venv\\Scripts\\python kaggle/docs/deck/add_pdf_links.py

PowerPoint's PDF export on this machine drops hyperlinks, so the links are read from the
.pptx, located on the page by their text, and written back as PDF link annotations.
"""
import os
from pathlib import Path

import pdfplumber
import pypdf
from pypdf.annotations import Link
from pptx import Presentation

HERE = Path(__file__).parent
PPTX = HERE / "Nigerian-Meals-Image-Recognition-Defense.pptx"
PDF = HERE / "Nigerian-Meals-Image-Recognition-Defense.pdf"


def export_pdf():
    import win32com.client
    app = win32com.client.Dispatch("PowerPoint.Application")
    pres = app.Presentations.Open(str(PPTX), WithWindow=False)
    pres.SaveAs(str(PDF), 32)
    pres.Close()
    app.Quit()


def links_in_pptx():
    """(slide number, link text, address) for every hyperlink in the deck."""
    found = []
    for page, slide in enumerate(Presentation(PPTX).slides, start=1):
        for shape in slide.shapes:
            frames = [shape.text_frame] if shape.has_text_frame else []
            if shape.has_table:
                frames += [c.text_frame for r in shape.table.rows for c in r.cells]
            for frame in frames:
                for para in frame.paragraphs:
                    for run in para.runs:
                        if run.hyperlink and run.hyperlink.address:
                            found.append((page, run.text.strip(), run.hyperlink.address))
    return found


def boxes_for(page, text, used):
    """Rectangles covering `text` on a pdfplumber page, one per line it wraps onto."""
    wanted = text.split()
    words = page.extract_words()
    for start in range(len(words)):
        if words[start]["text"] != wanted[0] or (page.page_number, start) in used:
            continue
        run, i = [], start
        for w in wanted:
            if i < len(words) and words[i]["text"] == w:
                run.append(words[i]); i += 1
            else:
                break
        if len(run) < max(2, len(wanted) // 2):          # needs a solid match, not one word
            continue
        used.add((page.page_number, start))
        lines = {}
        for w in run:
            lines.setdefault(round(w["top"]), []).append(w)
        return [(min(l["x0"] for l in ws), min(w["top"] for w in ws),
                 max(l["x1"] for l in ws), max(w["bottom"] for w in ws)) for ws in lines.values()]
    return []


def main():
    export_pdf()
    wanted = links_in_pptx()
    reader = pypdf.PdfReader(str(PDF))
    writer = pypdf.PdfWriter()
    writer.append(reader)
    added, missed = 0, []
    used = set()
    with pdfplumber.open(str(PDF)) as pdf:
        for page_no, text, url in wanted:
            boxes = boxes_for(pdf.pages[page_no - 1], text, used)
            if not boxes:
                missed.append((page_no, text))
                continue
            height = pdf.pages[page_no - 1].height
            for x0, top, x1, bottom in boxes:                 # pdfplumber measures from the top
                writer.add_annotation(page_number=page_no - 1, annotation=Link(
                    rect=(x0 - 1, height - bottom - 1, x1 + 1, height - top + 1), url=url))
                added += 1
    writer.write(str(PDF))
    print(f"{added} links written into the PDF ({len(wanted)} in the deck)")
    for page_no, text in missed:
        print(f"  not located on page {page_no}: {text[:60]}")


if __name__ == "__main__":
    main()
