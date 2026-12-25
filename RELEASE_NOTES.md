# Zotero Citations v0.3.3

## Better BibTeX citation keys in Word exports

- Fixed a Word export error where Pandoc cut off a citation key at a curly apostrophe or repeated punctuation. Zotero could then report that the shortened key was missing.
- You can export existing notes without renaming citation keys in Zotero or editing the Markdown. The plugin marks the boundaries of each affected key in the temporary export copy.

## Page lists and legal citations

- Article numbers such as `12(2)(b)` and paragraph ranges such as `45(a)–(c)` now stay together in the Zotero locator field.
- Page lists with Chinese separators, such as `24、36–38`, keep all page numbers in the locator field. Previously, later pages could appear in the citation suffix.

## Verification

- Regression tests cover apostrophes, repeated punctuation, mixed Chinese and Latin text, grouped citations and complex locators.
- Exported three documents from Obsidian on macOS and checked all 298 cited items across 190 live Zotero fields in the DOCX files. Item identifiers, order, locator types and values matched the source notes.

---

**Full Changelog**: [CHANGELOG.md](https://github.com/WesternGua/obsidian-zotero-citations/blob/0.3.3/CHANGELOG.md)
