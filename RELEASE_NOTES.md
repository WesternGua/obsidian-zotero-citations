# Zotero Citations v0.3.2

## Footnotes in Obsidian 1.16.2

- In Reading view, click a footnote reference to follow Obsidian’s native link. Double-click the number beside the footnote definition to return to the exact reference you followed, even in long notes with repeated references.
- Fixed undersized superscripts and missing or misnumbered markers at the start of a line or next to another footnote.
- Editing long notes with many footnotes is faster. Moving the cursor or scrolling now reuses the previous footnote scan while the text is unchanged.

## Citation insertion and editing

- In footnote, endnote and in-text modes, inserting a new citation after a selection keeps the selected text intact. One undo removes both a new endnote marker and its definition.
- Fixed cases where code examples affected footnote numbering or nested brackets in Markdown links and IEEE citations cut previews short.
- A damaged locator no longer prevents other footnotes in the same note from displaying.

## Protecting handwritten commentary

- Refresh leaves an endnote unchanged when its label has multiple definitions or handwritten text precedes the generated citation. Cleanup preserves definitions referenced by other footnotes.
- Live Word export stops if the plugin cannot safely separate a managed endnote citation from handwritten text.

## Verification

- Tested citation insertion, undo, copy and paste, and navigation between repeated references in Obsidian 1.16.2 on macOS.
- Zotero refreshed all 33 live citation fields across three test documents in Microsoft Word. The saved files retained the original item identifiers, locators and handwritten commentary.

---

**Full Changelog**: [CHANGELOG.md](https://github.com/WesternGua/obsidian-zotero-citations/blob/0.3.2/CHANGELOG.md)
