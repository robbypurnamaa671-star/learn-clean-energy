// A stack of handlers for the Android back button: open sheets/dialogs close first.
type Handler = () => void;
const stack: Handler[] = [];

export function pushBackHandler(h: Handler) {
  stack.push(h);
  return () => {
    const i = stack.lastIndexOf(h);
    if (i >= 0) stack.splice(i, 1);
  };
}

/** Returns true if a handler consumed the back press. */
export function runTopBackHandler(): boolean {
  const h = stack[stack.length - 1];
  if (!h) return false;
  h();
  return true;
}
