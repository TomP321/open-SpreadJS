/**
 * Annex X.3: the order in which the n x n data region receives bits
 * (codeword i contributes its 8 bits MSB-first at order[i*8 .. i*8+7]).
 */
export function dmPlacementOrder(n: number): [number, number][] {
  const order: [number, number][] = [];
  const seen = (row: number, col: number): void => {
    order.push([row, col]);
  };
  const module = (row: number, col: number): void => {
    let r = row;
    let c = col;
    if (r < 0) {
      r += n;
      c += 4 - ((n + 4) % 8);
    }
    if (c < 0) {
      c += n;
      r += 4 - ((n + 4) % 8);
    }
    seen(r, c);
  };
  const utah = (row: number, col: number): void => {
    module(row - 2, col - 2);
    module(row - 2, col - 1);
    module(row - 1, col - 2);
    module(row - 1, col - 1);
    module(row - 1, col);
    module(row, col - 2);
    module(row, col - 1);
    module(row, col);
  };
  const corner1 = (): void => {
    module(n - 1, 0);
    module(n - 1, 1);
    module(n - 1, 2);
    module(0, n - 2);
    module(0, n - 1);
    module(1, n - 1);
    module(2, n - 1);
    module(3, n - 1);
  };
  const corner2 = (): void => {
    module(n - 3, 0);
    module(n - 2, 0);
    module(n - 1, 0);
    module(0, n - 4);
    module(0, n - 3);
    module(0, n - 2);
    module(0, n - 1);
    module(1, n - 1);
  };
  const corner3 = (): void => {
    module(n - 3, 0);
    module(n - 2, 0);
    module(n - 1, 0);
    module(0, n - 2);
    module(0, n - 1);
    module(1, n - 1);
    module(2, n - 1);
    module(3, n - 1);
  };
  const corner4 = (): void => {
    module(n - 1, 0);
    module(n - 1, n - 1);
    module(0, n - 3);
    module(0, n - 2);
    module(0, n - 1);
    module(1, n - 3);
    module(1, n - 2);
    module(1, n - 1);
  };
  let row = 4;
  let col = 0;
  do {
    if (row === n && col === 0) corner1();
    if (row === n - 2 && col === 0 && n % 4 !== 0) corner2();
    if (row === n - 2 && col === 0 && n % 8 === 4) corner3();
    if (row === n + 4 && col === 2 && n % 8 === 0) corner4();
    do {
      if (row < n && col >= 0 && !has(row, col)) utah(row, col);
      row -= 2;
      col += 2;
    } while (row >= 0 && col < n);
    row++;
    col += 3;
    do {
      if (row >= 0 && col < n && !has(row, col)) utah(row, col);
      row += 2;
      col -= 2;
    } while (row < n && col >= 0);
    row += 3;
    col++;
  } while (row < n || col < n);
  function has(r: number, c: number): boolean {
    for (let i = order.length - 1; i >= 0; i--)
      if (order[i][0] === r && order[i][1] === c) return true;
    return false;
  }
  return order;
}
