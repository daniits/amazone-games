// Grid cells are: null (empty asphalt), { type: 'wall' }, or { type: 'p', id, color, hidden }.
// The exit is above row 0. A passenger can leave when it is in row 0, or when it touches an
// empty cell that is connected (through empty cells) to row 0.

const DIRS = [
  [-1, 0], // up first: produces natural-looking "walk to the exit" paths
  [0, -1],
  [0, 1],
  [1, 0],
];

function inBounds(rows, cols, r, c) {
  return r >= 0 && r < rows && c >= 0 && c < cols;
}

/**
 * Returns a 2D boolean array: true where a passenger currently has a clear path to the exit.
 */
export function computeAccessible(grid) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const open = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const queue = [];
  for (let c = 0; c < cols; c += 1) {
    if (grid[0][c] === null) {
      open[0][c] = true;
      queue.push([0, c]);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head];
    head += 1;
    for (let d = 0; d < DIRS.length; d += 1) {
      const nr = r + DIRS[d][0];
      const nc = c + DIRS[d][1];
      if (inBounds(rows, cols, nr, nc) && !open[nr][nc] && grid[nr][nc] === null) {
        open[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }

  const accessible = Array.from({ length: rows }, () => new Array(cols).fill(false));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cell = grid[r][c];
      if (!cell || cell.type !== 'p') continue;
      if (r === 0) {
        accessible[r][c] = true;
        continue;
      }
      for (let d = 0; d < DIRS.length; d += 1) {
        const nr = r + DIRS[d][0];
        const nc = c + DIRS[d][1];
        if (inBounds(rows, cols, nr, nc) && open[nr][nc]) {
          accessible[r][c] = true;
          break;
        }
      }
    }
  }
  return accessible;
}

/**
 * Shortest walk from (r, c) to row 0 through empty cells.
 * Returns [{ r, c }, ...] starting at the passenger's own cell and ending in row 0, or null if blocked.
 */
export function findExitPath(grid, r, c) {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  if (!inBounds(rows, cols, r, c)) return null;
  if (r === 0) return [{ r, c }];

  const parent = Array.from({ length: rows }, () => new Array(cols).fill(null));
  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));
  visited[r][c] = true;
  const queue = [[r, c]];
  let head = 0;
  while (head < queue.length) {
    const [cr, cc] = queue[head];
    head += 1;
    if (cr === 0) {
      const path = [];
      let node = [cr, cc];
      while (node) {
        path.push({ r: node[0], c: node[1] });
        node = parent[node[0]][node[1]];
      }
      return path.reverse();
    }
    for (let d = 0; d < DIRS.length; d += 1) {
      const nr = cr + DIRS[d][0];
      const nc = cc + DIRS[d][1];
      if (inBounds(rows, cols, nr, nc) && !visited[nr][nc] && grid[nr][nc] === null) {
        visited[nr][nc] = true;
        parent[nr][nc] = [cr, cc];
        queue.push([nr, nc]);
      }
    }
  }
  return null;
}
