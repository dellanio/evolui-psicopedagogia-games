import path from 'node:path';
import { tmpdir } from 'node:os';

export const out = process.env.SMOKE_OUT || path.join(tmpdir(), 'evolui-smoke');

// Browser paths always use '/', while the build directory uses the host separator.
export function assetFile(base, pathname, paths = path) {
  const file = paths.resolve(base, '.' + (pathname === '/' ? '/index.html' : pathname));
  const relative = paths.relative(base, file);
  if (!relative || relative === '..' || relative.startsWith('..' + paths.sep) || paths.isAbsolute(relative))
    return null;
  return file;
}
