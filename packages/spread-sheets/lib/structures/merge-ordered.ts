/** Merge two already-ordered (row, col) entry streams into one ordered stream. */
export function* mergeOrdered<T, U>(
  left: IterableIterator<[number, number, T]>,
  right: IterableIterator<[number, number, U]>,
  sign: 1 | -1,
): IterableIterator<[number, number, T | U]> {
  let a = left.next();
  let b = right.next();
  while (!a.done && !b.done) {
    const [ar, ac] = a.value;
    const [br, bc] = b.value;
    const takeLeft =
      ar * sign < br * sign || (ar === br && ac * sign <= bc * sign);
    if (takeLeft) {
      yield a.value;
      a = left.next();
    } else {
      yield b.value;
      b = right.next();
    }
  }
  while (!a.done) {
    yield a.value;
    a = left.next();
  }
  while (!b.done) {
    yield b.value;
    b = right.next();
  }
}
