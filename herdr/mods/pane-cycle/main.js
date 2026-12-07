import { View, div } from "gpui-kit";
import { panes, focused, run, nextCommand } from "herdr";

// pane.go only moves geometrically, so two keys cannot reach every pane
// once a column is split: left/right never enters a stack. This mod cycles
// through the panes of the focused tab in list order instead, wrapping at
// both ends.
//
// Bind pane-cycle.next and pane-cycle.prev to keys of your own in keys.json.
export default class PaneCycle extends View {
  init(_props, cx) {
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "next") this.step(1);
        else if (c === "prev") this.step(-1);
        cx.notify();
      }
    });
  }

  // panes() lists every tab's panes, so narrow it to the focused tab.
  list() {
    const tab = focused()?.tab;
    return panes().filter((p) => p.tab === tab);
  }

  // No pane is focused while a layout terminal block has the keyboard,
  // so fall back to the first one.
  index(list) {
    const i = list.findIndex((p) => p.focused);
    return i < 0 ? 0 : i;
  }

  step(delta) {
    const list = this.list();
    if (list.length < 2) return;
    const next = list[(this.index(list) + delta + list.length) % list.length];
    run("pane.focus", { pane: next.pane });
  }

  render(_cx) {
    return div().size_full();
  }
}
