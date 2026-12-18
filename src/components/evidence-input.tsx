'use client';

import {useState} from 'react';

export function EvidenceInput({limit,required=false}:{limit:number;required?:boolean}) {
  const [error,setError]=useState('');
  return <>
    <input id="evidence" name="evidence" type="file" accept=".jpg,.jpeg,.png,.webp"
      className="block max-w-full" required={required}
      aria-invalid={error?true:undefined}
      aria-describedby={error?'evidence-hint evidence-error':'evidence-hint'}
      onChange={({currentTarget:input})=>{
        const size=input.files?.[0]?.size ?? 0;
        const message=size>limit*1024*1024?`Pilih gambar berukuran maksimal ${limit} MiB.`:'';
        input.setCustomValidity(message);
        setError(message);
      }}/>
    {error&&<p id="evidence-error" role="alert" className="text-sm font-medium text-red-800">{error}</p>}
  </>;
}
