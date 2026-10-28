// src/lib/print.ts
// Print one element on its own (a place sheet, the week plan). The print stylesheet in global.css does the rest.
export function printElement(el: HTMLElement | null) {
  const html = document.documentElement;
  if (el) {
    el.setAttribute("data-print-root", "");
    html.setAttribute("data-printing", "");
  }
  const done = () => {
    el?.removeAttribute("data-print-root");
    html.removeAttribute("data-printing");
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
  // Some browsers never fire afterprint; tidy up anyway.
  window.setTimeout(done, 1000);
}
