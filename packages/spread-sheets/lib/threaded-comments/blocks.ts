import { ContentType, type IContentBlock, type ILinkBlock } from './types.ts';
import { resolveCachedUser } from './users.ts';

/**
 * Converte il contenuto di una risposta in testo da visualizzare, rispettando l’ordine dei blocchi.
 * @param {IContentBlock[]} blocks - Blocchi di testo, menzioni e link di una risposta a un commento in thread.
 * @returns {string} - Testo concatenato; per le menzioni usa il nome in cache o l’ID utente, per i link l’etichetta o l’URL.
 * @example
 * const text = blocksToText([]); // ''
 */
export function blocksToText(blocks: IContentBlock[]): string {
  return (blocks ?? [])
    .map((block) => {
      if (block.type === ContentType.mention)
        return `@${mentionDisplayName(block.userId)}`;
      if (block.type === ContentType.link)
        return block.text ?? block.href ?? '';
      return block.value ?? '';
    })
    .join('');
}

/** Wrap plain text as a single text content block list. */
export function textToBlocks(text: string): IContentBlock[] {
  return [{ type: ContentType.text, value: text }];
}

function mentionDisplayName(userId: string): string {
  const user = resolveCachedUser(userId);
  return user?.name ?? userId;
}

/** Loose view of a serialized block: every field is optional until validated. */
interface ContentBlockSource {
  type?: number;
  value?: unknown;
  userId?: unknown;
  href?: unknown;
  text?: unknown;
}

/**
 * Clona un blocco di contenuto usando solo i campi associati al suo discriminante.
 * I campi mancanti del payload legacy restano assenti invece di essere popolati con valori inventati.
 * @param {IContentBlock} block - Blocco da clonare.
 * @returns {IContentBlock} - Copia dei campi pertinenti al tipo di blocco.
 */
export function cloneContentBlock(block: IContentBlock): IContentBlock {
  if (!block || typeof block !== 'object') return block;
  const src: ContentBlockSource = block;
  const kind = Number(src.type);
  switch (kind) {
    case ContentType.text:
      return src.value !== undefined
        ? { type: ContentType.text, value: String(src.value) }
        : ({ type: ContentType.text } as IContentBlock); // partial block, trial-faithful (probe `tc:conv`)
    case ContentType.mention:
      return src.userId !== undefined
        ? { type: ContentType.mention, userId: String(src.userId) }
        : ({ type: ContentType.mention } as IContentBlock); // Partial legacy block omits the required userId.
    case ContentType.link: {
      const out: Partial<ILinkBlock> & { type: ContentType.link } = {
        type: ContentType.link,
      };
      if (src.href !== undefined) out.href = String(src.href);
      if (src.text !== undefined) out.text = String(src.text);
      return out as IContentBlock; // Legacy links can lack href or text; preserve that shape.
    }
    default:
      return { type: kind as ContentType } as IContentBlock; // Preserve numeric unknown kinds and absent payloads from legacy data.
  }
}
