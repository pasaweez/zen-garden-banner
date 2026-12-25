import { createFileRoute, Link } from '@tanstack/react-router';
import { Trans, Plural, useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import * as G from '../../../../../../garden.js';
type S={u?:string;o?:string};
export const Route=createFileRoute('/{-$locale}/')({validateSearch:(s:Record<string,unknown>):S=>({u:typeof s.u==='string'?s.u:undefined,o:typeof s.o==='string'?s.o:undefined}),component:Page});
const U={label:'demo',age:4,active:120,repos:[{name:'a',stars:5,commits:200,born:700,push:3,lang:'TypeScript'},{name:'b',stars:1,commits:40,born:300,push:50,lang:'Go'}]};
function Page(){const {t}=useLingui();const {u}=Route.useSearch();const [out,setOut]=useState('');
 return <main className="p-4"><nav>{([['EN',undefined],['ไทย','th'],['日本語','ja']] as const).map(([n,l])=><Link key={n} to="/{-$locale}/" params={{locale:l}} search={true}>{n} </Link>)}</nav>
 <h1><Trans>Your GitHub, as a zen garden</Trans></h1><p id="count"><Plural value={12} one="# stone" other="# stones"/></p>
 <Input aria-label={t`GitHub username`} defaultValue={u??''}/>
 <Button id="go" onClick={async()=>{const o={...G.DEF};let last=performance.now(),max=0;const s=last;const b=await (G as any).gif(U,o,'light',()=>{const n=performance.now();max=Math.max(max,n-last);last=n;return new Promise(r=>setTimeout(r))},120);const h=await crypto.subtle.digest('SHA-256',b instanceof Blob?await b.arrayBuffer():b);setOut(`${b.length??b.size} ${[...new Uint8Array(h)].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('')} total=${Math.round(performance.now()-s)} max=${Math.round(max)}`)}}><Trans>Save GIF</Trans></Button><output id="out">{out}</output>
 <Tabs defaultValue="sand"><TabsList><TabsTrigger value="sand"><Trans>Sand</Trans></TabsTrigger><TabsTrigger value="stone"><Trans>Stones</Trans></TabsTrigger></TabsList><TabsContent value="sand">
 <Select defaultValue="auto"><SelectTrigger aria-label={t`Rake pattern`}><SelectValue/></SelectTrigger><SelectContent><SelectItem value="auto"><Trans>From profile</Trans></SelectItem></SelectContent></Select><Slider defaultValue={[3]} max={9}/><Switch/></TabsContent></Tabs>
 <ToggleGroup type="single"><ToggleGroupItem value="l"><Trans>Light</Trans></ToggleGroupItem></ToggleGroup></main>;}
