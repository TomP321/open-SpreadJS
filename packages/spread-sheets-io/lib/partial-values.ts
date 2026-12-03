import { obj } from './common.ts';
import { readXlsx } from './xlsx.ts';
// Core's GC.Spread.Sheets.IO.getPartialValues delegates binary XLSX decoding to
// this package through the hidden hook the core exposes (TASK 44 item 3; trial
// behaviour probed in `.probe/api-sweep-probe.mjs` segment `io2`).
export const IO_PARSER_HOOK=Symbol.for('@opensheets/io-file-parser');
interface PartialRef{items?:{source?:unknown}[]}
export async function partialValuesParser(file:Blob|File,refs:PartialRef[]):Promise<Record<string,Record<string,Record<string,unknown>>>>{
  const bytes=new Uint8Array(await file.arrayBuffer());
  const {json}=readXlsx(bytes,{});
  const needed=new Set<string>();
  // Host partial-value references carry an optional sheet name in their source.
  for(const ref of refs)for(const item of ref.items??[])for(const source of Array.isArray(item.source)?item.source:[item.source]){const name=(source as{sheetName?:string}|undefined)?.sheetName;if(name)needed.add(name);}
  const out:Record<string,Record<string,Record<string,unknown>>>={};
  const sheets=obj(json.sheets);
  for(const key of Object.keys(sheets)){
    const sheet=obj(sheets[key]);
    const name=String(sheet.name??'');
    if(!needed.has(name))continue;
    const rows:Record<string,Record<string,unknown>>={};
    const table=obj(obj(sheet.data).dataTable);
    for(const r of Object.keys(table)){
      const rowObj=obj(table[r]);
      for(const c of Object.keys(rowObj)){
        const cell=obj(rowObj[c]);
        if(cell.value!==undefined)(rows[r]??= {})[c]=cell.value;
      }
    }
    out[name]=rows;
  }
  return out;
}
