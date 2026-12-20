import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { checking, keys, layout, layoutOptions, run, setShared, shared, spaces, theme, window } from "herdr";
import { InlineAgents } from "./agents.js";
import { SpaceList } from "./spaces.js";

const SIDEBAR = { id: "sidebar" };
const MARGIN = { id: "sheet-left-margin" };
const DEFAULT_SIDEBAR_WIDTH = 268;
const expanded = (width) => typeof width === "number" && width >= 160;
const railWidth = () => (window()?.platform === "macos" ? 76 : 44);
const sidebarMode = () => (layoutOptions().sidebar_button === "hide" ? "hide" : "rail");
const sidebarWidthKey = (name = shared("layout")) => JSON.stringify(["sidebar.width", name]);

function findNode(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function toggleSidebar() {
  const root = layout();
  const sidebar = findNode(root, SIDEBAR.id);
  if (!sidebar) return;
  const width = sidebar.size?.px ?? DEFAULT_SIDEBAR_WIDTH;
  if (sidebar.hidden || !expanded(width)) {
    const remembered = shared(sidebarWidthKey());
    run("layout.resize", { ...SIDEBAR, px: expanded(width) ? width : expanded(remembered) ? remembered : DEFAULT_SIDEBAR_WIDTH });
    if (sidebar.hidden) {
      run("layout.show", SIDEBAR);
      run("layout.hide", MARGIN);
    }
    return;
  }
  setShared(sidebarWidthKey(), width);
  if (sidebarMode() === "hide") {
    run("layout.hide", SIDEBAR);
    run("layout.show", MARGIN);
  } else {
    run("layout.resize", { ...SIDEBAR, px: railWidth() });
  }
}

function formatShortcut(raw, mac) {
  if (!raw) return "";
  const parts = raw.split("-");
  const key = parts.pop();
  const mods = parts.map((m) => {
    if (m === "cmd" || m === "super") return mac ? "⌘" : "Super";
    if (m === "alt") return mac ? "⌥" : "Alt";
    if (m === "ctrl") return mac ? "⌃" : "Ctrl";
    if (m === "shift") return mac ? "⇧" : "Shift";
    return m;
  });
  const label = key.length === 1 ? key.toUpperCase() : key;
  return mac ? [...mods, label].join("") : [...mods, label].join(" ");
}

export default class SpacesAgents extends View {
  init(_props, cx) {
    const persist = !checking();
    this.spaces = new SpaceList(cx, persist);
    this.agents = new InlineAgents(cx, persist);
    this.scroll = ScrollHandle.new();
  }

  button(t, id, glyph, label, action) {
    return h_flex().id(id).size(26).flex_none().items_center().justify_center().rounded(7)
      .text_color(t.dim).hover((s) => s.bg(t.hover).text_color(t.foreground)).cursor_pointer().tooltip(label)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action)
      .child(svg(`mods/workspace-chrome/${glyph}.svg`).size(15));
  }

  search(t, mac, width) {
    const hint = formatShortcut(keys().find((k) => k.section === "global" && k.action === "app.palette")?.keys, mac);
    return h_flex().id("sheet-search").h(28).flex_1().min_w(0).items_center().px(9).gap(8).rounded(7)
      .bg(t.hover).text_color(t.dim).hover((s) => s.bg(t.selected).text_color(t.foreground)).cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => run("app.palette"))
      .child(image("frame/welcome/herdr.png").size(16).rounded(4).flex_none())
      .child(div().flex_1().min_w(0).truncate().text_size(12.5).child("Search or run"))
      .when(Boolean(hint) && width >= 210, (el) => el.child(div().flex_none().text_size(11).child(hint)));
  }

  spacesTitle(t, spaceCount, counts) {
    const badge = (iconEl, n, color) => h_flex().gap(4).items_center().text_color(color)
      .child(iconEl)
      .child(div().text_size(11.5).child(String(n)));

    return h_flex().gap(8).items_center()
      .child(h_flex().gap(5).items_center()
        .child("Spaces")
        .when(spaceCount > 0, (el) => el.child(div().text_color(t.dim).opacity(0.8).child(String(spaceCount)))))
      .when(counts.blocked > 0, (el) => el.child(badge(div().size(7).rounded_full().bg(t.blocked), counts.blocked, t.blocked)))
      .when(counts.working > 0, (el) => el.child(badge(svg("mods/workspace-chrome/spinner.svg").size(11).text_color(t.working).spin(900), counts.working, t.working)))
      .when(counts.done > 0, (el) => el.child(badge(div().size(7).rounded_full().bg(t.done), counts.done, t.done)))
      .when(counts.idle > 0, (el) => el.child(badge(div().size(7).rounded_full().border(1.5).border_color(t.idle ?? t.dim), counts.idle, t.dim)));
  }

  revealSpace() {
    if (this.spaces.activeAt >= 0) this.scroll.scroll_to_item(this.spaces.activeAt);
  }

  cancelSpaceDrag(cx) {
    if (this.spaces.pressed === null) return;
    this.spaces.pressed = this.spaces.over = null;
    cx.notify();
  }

  render() {
    const t = theme();
    const root = layout();
    const node = findNode(root, SIDEBAR.id);
    const width = node?.size?.px ?? DEFAULT_SIDEBAR_WIDTH;
    const narrow = !expanded(width);
    const mac = window()?.platform === "macos";
    const searchRow = mac && !narrow && !window()?.fullscreen;

    const allSpaces = spaces();
    const agentState = this.agents.prepare();
    const listRows = this.spaces.rows(t, narrow, allSpaces, this.agents, agentState);

    const active = allSpaces.find((s) => s.active)?.id;
    if (active !== this.revealed || this.spaces.activeAt !== this.revealedAt || this.narrow !== narrow) {
      this.revealed = active;
      this.revealedAt = this.spaces.activeAt;
      this.narrow = narrow;
      this.revealSpace();
    }

    return v_flex().size_full().min_h(0).text_size(13)
      .on_window_mouse_move((e, cx) => {
        if (e.pressed_button !== "left") this.cancelSpaceDrag(cx);
      })
      .when(searchRow, (el) => el.child(h_flex().flex_none().px(8).child(this.search(t, mac, width))))
      .child(
        h_flex().h(30).flex_none().px(narrow ? 0 : 8).mt(1).mx(narrow ? 0 : 8)
          .items_center().justify_between()
          .when(narrow, (el) => el.justify_center())
          .text_size(11.5).font_medium().text_color(t.dim)
          .when(!narrow, (el) => el.child(this.spacesTitle(t, allSpaces.length, agentState.counts)))
          .child(this.button(t, "sheet-new-space", "plus", "New space", () => run("space.new")))
      )
      .child(
        v_flex().id("sheet-spaces-agents").flex_1().min_h(0).px(narrow ? 0 : 8).gap(1)
          .overflow_y_scrollbar().mode("hover").track_scroll(this.scroll)
          .on_size_change((_size, cx) => {
            if (this.spaces.activeAt < 0) return;
            this.revealSpace();
            cx.notify();
          })
          .on_mouse_up("left", (_e, cx) => this.cancelSpaceDrag(cx))
          .children(listRows)
      )
      .when(narrow, (el) => el.child(h_flex().h(28).flex_none().items_center().justify_center()
        .child(div().id("sheet-spaces-expand").text_color(t.dim).hover((s) => s.text_color(t.foreground)).cursor_pointer()
          .tooltip("Expand sidebar").on_click(toggleSidebar).child("»"))));
  }
}
