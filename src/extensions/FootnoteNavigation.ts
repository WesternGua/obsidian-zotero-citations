import { EditorView, ViewPlugin } from "@codemirror/view";
import { footnoteKey, parseFootnoteDocument } from "../FootnoteClipboard";

export interface FootnoteJump {label:string;from:number;to:number;direction:"definition"|"reference"}
export function resolveFootnoteJump(text: string, position: number, origins = new Map<string,number>()): FootnoteJump | null {
  const doc = parseFootnoteDocument(text);
  const definition = doc.definitions.find(def => position >= def.labelFrom-2 && position <= def.labelTo+1);
  if (definition) {
    const key = footnoteKey(definition.label);
    const refs = doc.references.filter(ref => footnoteKey(ref.label)===key && !doc.definitions.some(def=>ref.from>=def.from&&ref.to<=def.to));
    const ref = refs.find(ref=>ref.from===origins.get(key)) || refs[0];
    return ref ? {label:key,from:position,to:ref.from,direction:"reference"} : null;
  }
  // At a shared boundary the next marker starts exactly where the previous ends.
  const ref = doc.references.find(ref => position >= ref.from && position < ref.to)
    ?? doc.references.find(ref => position === ref.to);
  if (!ref) return null;
  const def = doc.definitions.find(def=>footnoteKey(def.label)===footnoteKey(ref.label));
  return def ? {label:footnoteKey(ref.label),from:ref.from,to:def.labelFrom-2,direction:"definition"} : null;
}

const returnPositions = new WeakMap<EditorView,Map<string,number>>();
export function navigateFootnote(view: EditorView, position: number): boolean {
  let origins = returnPositions.get(view);
  if (!origins) { origins = new Map(); returnPositions.set(view,origins); }
  const jump = resolveFootnoteJump(view.state.doc.toString(),position,origins);
  if (!jump) return false;
  if (jump.direction === "definition") origins.set(jump.label,jump.from);
  view.dispatch({selection:{anchor:jump.to},effects:EditorView.scrollIntoView(jump.to,{y:"center"})});
  view.contentDOM.focus({preventScroll:true});
  return true;
}

export function createFootnoteNavigationExtension() {
  return [
    ViewPlugin.fromClass(class {
      constructor(public view: EditorView) {}
      update(update: any) {
        if (!update.docChanged) return;
        const origins = returnPositions.get(update.view);
        if (origins) for (const [label,pos] of origins) origins.set(label,update.changes.mapPos(pos, 1));
      }
      destroy() {returnPositions.delete(this.view);}
    }),
    EditorView.domEventHandlers({dblclick(event,view) {
      if ((event.target as HTMLElement)?.closest(".zotero-footnote-marker")) return false;
      const pos = view.posAtCoords({x:event.clientX,y:event.clientY});
      if (pos===null || !navigateFootnote(view,pos)) return false;
      event.preventDefault(); return true;
    }}),
  ];
}

export const READING_REF = "sup.footnote-ref > a.footnote-link[data-footref], a.footnote-ref, a[data-footnote-ref]";

// Obsidian detaches distant sections in long previews. Keep stable anchor IDs,
// never a detached element or a reference to another reading pane.
const lastOrigin = new WeakMap<HTMLElement, Map<string, string>>();
const readingOrigins = new WeakMap<HTMLElement, HTMLElement>();

function rememberOrigin(pane: HTMLElement, ref: HTMLAnchorElement) {
  const href = ref.getAttribute("href");
  const id = ref.closest("sup[id]")?.id || ref.id;
  if (!href?.startsWith("#") || !id) return;
  let origins = lastOrigin.get(pane);
  if (!origins) { origins = new Map(); lastOrigin.set(pane, origins); }
  if (origins.size >= 512 && !origins.has(href)) origins.delete(origins.keys().next().value!);
  origins.set(href, "#" + id);
}

export function readingFootnoteClick(event: MouseEvent): void {
  const ref = (event.target as HTMLElement).closest<HTMLAnchorElement>(READING_REF);
  const pane = ref?.closest<HTMLElement>(".markdown-reading-view");
  if (ref && pane) rememberOrigin(pane, ref);
}

export function readingFootnoteDoubleClick(event: MouseEvent): void {
  const clicked = event.target as HTMLElement;
  const pane = clicked.closest<HTMLElement>(".markdown-reading-view");
  if (!pane) return;
  const ref = clicked.closest<HTMLAnchorElement>(READING_REF);
  const number = clicked.closest<HTMLElement>(".zotero-footnote-definition-number");
  let destination: HTMLElement | undefined;
  if (ref) {
    const href = ref.getAttribute("href");
    if (!href?.startsWith("#")) return;
    let id: string;
    try { id = decodeURIComponent(href.slice(1)); } catch { return; }
    rememberOrigin(pane, ref);
    destination = Array.from(pane.querySelectorAll<HTMLElement>("li[id]")).find(el => el.id === id);
    if (!destination) return; // The original click already triggers native navigation.
    readingOrigins.set(destination, ref);
  } else if (number) {
    const target = number.closest<HTMLElement>("li[id]");
    if (!target) return;
    const href = "#" + target.id;
    const id = lastOrigin.get(pane)?.get(href);
    const original = readingOrigins.get(target);
    const candidates = Array.from(pane.querySelectorAll<HTMLAnchorElement>(READING_REF))
      .filter(anchor => anchor.getAttribute("href") === href);
    if (id) destination = candidates.find(anchor => "#" + (anchor.closest("sup[id]")?.id || anchor.id) === id);
    if (!destination && !id && original?.isConnected && pane.contains(original) && original.getAttribute("href") === href) destination = original;
    if (!destination) {
      const links = Array.from(target.querySelectorAll<HTMLAnchorElement>("a.footnote-backref[href^='#fnref']"));
      const back = links.find(anchor => anchor.getAttribute("href") === id) ?? (!candidates.length ? links[0] : null);
      if (back) {
        event.preventDefault(); event.stopPropagation();
        back.click(); // Use the native back-link to mount the virtualized source section.
        return;
      }
      destination = candidates[0];
    }
  }
  if (!destination) return;
  const element = destination;
  element.scrollIntoView({block:"center"});
  element.classList.add("zotero-footnote-jump-target");
  setTimeout(() => element.classList.remove("zotero-footnote-jump-target"), 1500);
  event.preventDefault(); event.stopPropagation();
}
