/* Included in the single Mosdoku bundle. ZIP data never leaves the browser. */
const MOSDOKU_ARCHIVES = (() => {
  const encoder=new TextEncoder(),decoder=new TextDecoder();
  const maxFile=25*1024*1024,maxTotal=160*1024*1024;
  const crcTable=Array.from({length:256},(_,i)=>{
    for(let bit=0;bit<8;bit++)i=(i>>>1)^((i&1)?0xedb88320:0);
    return i>>>0;
  });
  function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=(crc>>>8)^crcTable[(crc^b)&255];return (crc^0xffffffff)>>>0;}
  function safeName(name){return name && !name.startsWith('/') && !name.includes('\\') && !name.split('/').some(p=>p==='..'||p==='.') && !name.includes('\0');}
  async function read(file){
    if(file.size>100*1024*1024)throw Error('archive-size');
    const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
    let end=-1;
    for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){
      if(view.getUint32(i,true)===0x06054b50 && i+22+view.getUint16(i+20,true)===bytes.length){end=i;break;}
    }
    if(end<0||view.getUint16(end+4,true)||view.getUint16(end+6,true))throw Error('archive-format');
    const count=view.getUint16(end+10,true),centralSize=view.getUint32(end+12,true);
    let at=view.getUint32(end+16,true),total=0;
    if(count>1000||at+centralSize>end)throw Error('archive-format');
    const records=[];
    for(let n=0;n<count;n++){
      if(at+46>end||view.getUint32(at,true)!==0x02014b50)throw Error('archive-format');
      const flags=view.getUint16(at+8,true),method=view.getUint16(at+10,true),crc=view.getUint32(at+16,true);
      const compressed=view.getUint32(at+20,true),size=view.getUint32(at+24,true),nameLength=view.getUint16(at+28,true),extra=view.getUint16(at+30,true),comment=view.getUint16(at+32,true),local=view.getUint32(at+42,true);
      if(at+46+nameLength+extra+comment>end)throw Error('archive-format');
      const name=decoder.decode(bytes.subarray(at+46,at+46+nameLength));at+=46+nameLength+extra+comment;
      if(!safeName(name))throw Error('archive-path');
      if(name.endsWith('/')||name.startsWith('__MACOSX/')||/(^|\/)\./.test(name))continue;
      if(!/\.(jpe?g|png|webp|avif|bin)$/i.test(name)&&name!=='mosdoku.json')continue;
      if(flags&1||![0,8].includes(method)||size>maxFile||local+30>bytes.length||view.getUint32(local,true)!==0x04034b50)throw Error('archive-format');
      total+=size;if(total>maxTotal)throw Error('archive-size');
      const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true);
      if(start+compressed>bytes.length)throw Error('archive-format');
      records.push({name,method,crc,size,compressed,data:bytes.subarray(start,start+compressed)});
    }
    const files=new Map();
    for(const record of records){
      if(files.has(record.name))throw Error('duplicate-file');
      let result=record.data;
      if(record.method===8){
        const reader=new Blob([record.data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
        const chunks=[];let size=0;
        try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>record.size||size>maxFile){await reader.cancel();throw Error('archive-size');}chunks.push(part.value);}}
        finally{reader.releaseLock();}
        result=new Uint8Array(size);let offset=0;for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}
      }
      if(result.length!==record.size||crc32(result)!==record.crc)throw Error('archive-damaged');
      files.set(record.name,result);
    }
    return files;
  }
  function write(entries){
    const local=[],central=[];let offset=0,centralSize=0;
    if(entries.length>1000)throw Error('archive-size');
    for(const entry of entries){
      if(!safeName(entry.name))throw Error('archive-path');
      const name=encoder.encode(entry.name),data=entry.data,crc=crc32(data);
      const header=new Uint8Array(30+name.length),h=new DataView(header.buffer);
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);header.set(name,30);
      local.push(header,data);
      const directory=new Uint8Array(46+name.length),c=new DataView(directory.buffer);
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);directory.set(name,46);
      central.push(directory);centralSize+=directory.length;offset+=header.length+data.length;
      if(offset>100*1024*1024)throw Error('archive-size');
    }
    const ending=new Uint8Array(22),e=new DataView(ending.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
    return new Blob([...local,...central,ending],{type:'application/zip'});
  }
  return {read,write};
})();
