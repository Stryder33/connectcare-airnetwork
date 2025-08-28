'use client';
import { useMemo, useState } from 'react';
import './globals.css';

// Simple badge, card components
function Badge({ children, variant = 'default' }: any) {
  const styles = variant === 'outline'
    ? 'border border-slate-300 text-slate-600 px-2 py-0.5 rounded-md text-xs'
    : 'bg-slate-800 text-white px-2 py-0.5 rounded-md text-xs';
  return <span className={styles}>{children}</span>;
}
function Card({ children }: any) { return <div className="bg-white border rounded-2xl shadow-sm">{children}</div>; }
function CardHeader({ children }: any) { return <div className="p-4 border-b">{children}</div>; }
function CardTitle({ children }: any) { return <div className="text-lg font-semibold">{children}</div>; }
function CardContent({ children }: any) { return <div className="p-4">{children}</div>; }

type Acuity = 'Critical' | 'Urgent' | 'Stable';
type Transport = 'Fixed-wing' | 'Rotor' | 'Ground';
type Crew = 'BLS' | 'ALS' | 'CCT' | 'NICU';

type Bid = {
  id: string;
  rfqId: string;
  operatorName: string;
  aircraft: string;
  etaPickupHours: number;
  priceUSD: number;
  allIn: boolean;
  validForHours: number;
  notes?: string;
  compliance: { naamtAccredited: boolean; insuranceCOIOnFile: boolean; };
  submittedAt: string;
};
type RFQ = {
  id: string;
  createdAt: string;
  requestedBy: string;
  contactEmail: string;
  originIcao: string;
  destinationIcao: string;
  patientAcuity: Acuity;
  transportType: Transport;
  crewLevel: Crew;
  stretcher: boolean;
  pax: number;
  notes?: string;
  status: 'Open' | 'Awarded';
  bids: Bid[];
  awardedBidId?: string;
};

const uid = () => Math.random().toString(36).slice(2, 9);
const nowISO = () => new Date().toISOString();

const seedRFQs: RFQ[] = [{
  id: uid(),
  createdAt: nowISO(),
  requestedBy: 'Apex Assistance',
  contactEmail: 'ops@apexassist.com',
  originIcao: 'KDEN',
  destinationIcao: 'KSLC',
  patientAcuity: 'Urgent',
  transportType: 'Fixed-wing',
  crewLevel: 'CCT',
  stretcher: true,
  pax: 1,
  notes: 'Bed-to-bed requested.\nOxygen + monitor.\nNo vent.',
  status: 'Open',
  bids: [],
}];

export default function Page() {
  const [tab, setTab] = useState<'requester'|'network'|'operator'>('requester');
  const [rfqs, setRfqs] = useState<RFQ[]>(seedRFQs);

  const openRFQs = useMemo(() => rfqs.filter(r => r.status === 'Open'), [rfqs]);
  const awardedRFQs = useMemo(() => rfqs.filter(r => r.status === 'Awarded'), [rfqs]);

  const createRFQ = (data: Omit<RFQ, 'id'|'status'|'bids'|'createdAt'>) => {
    const newRfq: RFQ = { id: uid(), createdAt: nowISO(), status: 'Open', bids: [], ...data };
    setRfqs(prev => [newRfq, ...prev]);
  };
  const submitBid = (rfqId: string, bid: Omit<Bid,'id'|'rfqId'|'submittedAt'>) => {
    setRfqs(prev => prev.map(r => r.id === rfqId ? {
      ...r, bids: [...r.bids, { id: uid(), rfqId, submittedAt: nowISO(), ...bid }]
    } : r));
  };
  const awardBid = (rfqId: string, bidId: string) => {
    setRfqs(prev => prev.map(r => r.id === rfqId ? { ...r, status: 'Awarded', awardedBidId: bidId } : r));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Care Connect Air Network</h1>
          <Badge>RFQ Bidding Prototype</Badge>
        </header>

        <div className="w-full">
          <div className="grid grid-cols-3 gap-2 mb-4">
            <button onClick={() => setTab('requester')} className={`px-3 py-2 rounded-md text-sm border ${tab==='requester'?'bg-slate-800 text-white':'bg-white'}`}>Requester</button>
            <button onClick={() => setTab('network')} className={`px-3 py-2 rounded-md text-sm border ${tab==='network'?'bg-slate-800 text-white':'bg-white'}`}>Network Ops</button>
            <button onClick={() => setTab('operator')} className={`px-3 py-2 rounded-md text-sm border ${tab==='operator'?'bg-slate-800 text-white':'bg-white'}`}>Operator</button>
          </div>

          {tab==='requester' && <RequesterForm onSubmit={createRFQ} />}
          {tab==='network' && <div>{openRFQs.map(r => <RFQCard key={r.id} rfq={r} showBids onAward={awardBid} />)}</div>}
          {tab==='operator' && <OperatorBidder rfqs={openRFQs} onSubmit={submitBid} />}
        </div>
      </div>
    </div>
  );
}

function RFQCard({ rfq, showBids, onAward }: any) {
  return (
    <Card>
      <CardHeader><CardTitle>{rfq.originIcao} → {rfq.destinationIcao}</CardTitle></CardHeader>
      <CardContent>
        <div className="text-sm">Acuity: {rfq.patientAcuity} • Crew: {rfq.crewLevel}</div>
        {rfq.notes && <pre className="bg-slate-100 p-2 mt-2 whitespace-pre-wrap">{rfq.notes}</pre>}
        {showBids && <div className="mt-2 space-y-2">
          {rfq.bids.map((b: Bid) => (
            <div key={b.id} className="border p-2 rounded-md flex justify-between">
              <div>{b.operatorName} • {b.aircraft} • ${b.priceUSD}</div>
              {rfq.status==='Open' && <button onClick={()=>onAward(rfq.id,b.id)} className="px-2 py-1 bg-slate-800 text-white rounded-md text-xs">Award</button>}
            </div>
          ))}
          {rfq.bids.length===0 && <div className="text-xs text-slate-500">No bids yet</div>}
        </div>}
      </CardContent>
    </Card>
  );
}

function RequesterForm({ onSubmit }: any) {
  const [form, setForm] = useState<any>({ requestedBy:'', contactEmail:'', originIcao:'', destinationIcao:'', patientAcuity:'Urgent', transportType:'Fixed-wing', crewLevel:'CCT', stretcher:true, pax:1, notes:'' });
  const update=(k:string,v:any)=>setForm((p:any)=>({...p,[k]:v}));
  return <form onSubmit={(e)=>{e.preventDefault();onSubmit(form);}} className="space-y-2">
    <input placeholder="Company" value={form.requestedBy} onChange={e=>update('requestedBy',e.target.value)} className="border p-2 w-full"/>
    <input placeholder="Email" value={form.contactEmail} onChange={e=>update('contactEmail',e.target.value)} className="border p-2 w-full"/>
    <input placeholder="Origin ICAO" value={form.originIcao} onChange={e=>update('originIcao',e.target.value.toUpperCase())} className="border p-2 w-full"/>
    <input placeholder="Destination ICAO" value={form.destinationIcao} onChange={e=>update('destinationIcao',e.target.value.toUpperCase())} className="border p-2 w-full"/>
    <textarea placeholder="Notes" value={form.notes} onChange={e=>update('notes',e.target.value)} className="border p-2 w-full"/>
    <button className="px-3 py-2 bg-slate-800 text-white rounded-md">Submit RFQ</button>
  </form>;
}

function OperatorBidder({ rfqs, onSubmit }: any) {
  const [rfqId, setRfqId] = useState(rfqs[0]?.id||'');
  const [form, setForm] = useState<any>({operatorName:'',aircraft:'',etaPickupHours:4,priceUSD:25000,allIn:true,validForHours:6,notes:'',compliance:{naamtAccredited:true,insuranceCOIOnFile:true}});
  const update=(k:string,v:any)=>setForm((p:any)=>({...p,[k]:v}));
  return <form onSubmit={(e)=>{e.preventDefault();onSubmit(rfqId,form);}} className="space-y-2">
    <select value={rfqId} onChange={e=>setRfqId(e.target.value)} className="border p-2 w-full">
      {rfqs.map((r:RFQ)=><option key={r.id} value={r.id}>{r.originIcao}→{r.destinationIcao}</option>)}
    </select>
    <input placeholder="Operator" value={form.operatorName} onChange={e=>update('operatorName',e.target.value)} className="border p-2 w-full"/>
    <input placeholder="Aircraft" value={form.aircraft} onChange={e=>update('aircraft',e.target.value)} className="border p-2 w-full"/>
    <input type="number" placeholder="Price" value={form.priceUSD} onChange={e=>update('priceUSD',Number(e.target.value))} className="border p-2 w-full"/>
    <textarea placeholder="Notes" value={form.notes} onChange={e=>update('notes',e.target.value)} className="border p-2 w-full"/>
    <button className="px-3 py-2 bg-slate-800 text-white rounded-md">Submit Bid</button>
  </form>;
}
