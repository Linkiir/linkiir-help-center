/**
 * Replaces `@VERSION@` in the docs with the latest Linkiir release, so pages
 * that name a download (`LinkiirSetup-@VERSION@-x64.exe`) always match what
 * the download page and the install scripts hand out.
 *
 * Works in text, inline code and code blocks, so pages stay plain Markdown.
 *
 * The version comes from GitHub's releases/latest redirect, the same lookup
 * the install scripts use, so pre-releases are never shown. It is looked up
 * once per build, and only when a page uses the token. The site is rebuilt on
 * every push to main, so a new release appears on the next deploy.
 *
 * If the lookup fails, a CI build fails rather than publish a wrong version;
 * a local build warns and shows `<version>` instead.
 */

const TOKEN = '@VERSION@';
const LATEST_URL = 'https://github.com/Linkiir/linkiir-releases/releases/latest';

type Node = {type: string; value?: string; children?: Node[]};

let lookup: Promise<string> | undefined;

async function lookUpLatest(): Promise<string> {
  try {
    const res = await fetch(LATEST_URL, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(15_000),
    });
    const location = res.headers.get('location') ?? '';
    const match = /\/releases\/tag\/v(\d+\.\d+\.\d+)$/.exec(location);
    if (!match) {
      throw new Error(`unexpected response ${res.status} ${location || '(no redirect)'}`);
    }
    return match[1];
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    if (process.env.CI) {
      throw new Error(`Could not look up the latest Linkiir release: ${reason}`);
    }
    console.warn(`[linkiir-version] Could not look up the latest Linkiir release (${reason}); showing "<version>".`);
    return '<version>';
  }
}

function usesToken(node: Node): boolean {
  return (node.value?.includes(TOKEN) ?? false) || (node.children?.some(usesToken) ?? false);
}

function replaceToken(node: Node, version: string): void {
  if (typeof node.value === 'string' && node.value.includes(TOKEN)) {
    node.value = node.value.split(TOKEN).join(version);
  }
  node.children?.forEach((child) => replaceToken(child, version));
}

export default function remarkLinkiirVersion() {
  return async (tree: Node): Promise<void> => {
    if (!usesToken(tree)) return;
    lookup ??= lookUpLatest();
    replaceToken(tree, await lookup);
  };
}
