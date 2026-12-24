import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Range, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Barcode, barcodeSvg, QrCode, qrSvg } from '@/plugins/codes/Codes';
import type { BarcodeFormat } from '@/plugins/codes/barcode';
import type { QrLevel } from '@/plugins/codes/qr';
import { downloadFile } from '@/plugins/datatable/exporters';
import { svgToPng } from '@/utilities/svg';

type Kind = 'link' | 'text' | 'wifi' | 'contact' | 'upi';
const KINDS: { value: Kind; label: string }[] = [
  { value: 'link', label: 'Link' },
  { value: 'text', label: 'Text' },
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'contact', label: 'Contact' },
  { value: 'upi', label: 'UPI payment' },
];
/** Wi-Fi codes use these characters as separators, so they need a backslash. */
const wifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
const card = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

function SaveButtons({ svg, name }: { svg: () => string; name: string }) {
  const toast = useToast();
  const save = async (kind: 'svg' | 'png') => {
    try {
      const code = svg();
      if (kind === 'svg') return downloadFile(`${name}.svg`, code, 'image/svg+xml');
      const [, w, h] = code.match(/width="([\d.]+)" height="([\d.]+)"/)!;
      downloadFile(`${name}.png`, await svgToPng(code, Number(w), Number(h)), 'image/png');
    } catch (e) {
      toast.error('The code could not be saved', e instanceof Error ? e.message : 'Check the value and try again.');
    }
  };
  return (
    <div className="flex gap-2">
      <Button icon="download" onClick={() => void save('png')}>PNG</Button>
      <Button variant="outline" icon="download" onClick={() => void save('svg')}>SVG</Button>
    </div>
  );
}

function QrMaker() {
  const [kind, setKind] = useState<Kind>('link');
  const [v, setV] = useState({ link: 'https://yourdomain.com', text: 'Thank you for your order.', ssid: 'Office guest', pass: 'welcome-2026', name: 'Gopi Ram', phone: '+91 9876XXXXXX', email: 'gopi@yourdomain.com', upi: 'yourbusiness@bank', payee: 'Your Business Name', amount: '499' });
  const [level, setLevel] = useState<QrLevel>('M');
  const [size, setSize] = useState(512);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const value = {
    link: v.link,
    text: v.text,
    wifi: `WIFI:T:${v.pass ? 'WPA' : 'nopass'};S:${wifi(v.ssid)};P:${wifi(v.pass)};;`,
    contact: `BEGIN:VCARD\nVERSION:3.0\nFN:${card(v.name)}\nTEL:${card(v.phone)}\nEMAIL:${card(v.email)}\nEND:VCARD`,
    upi: `upi://pay?pa=${encodeURIComponent(v.upi)}&pn=${encodeURIComponent(v.payee)}${Number(v.amount) > 0 ? `&am=${Number(v.amount).toFixed(2)}` : ''}&cu=INR`,
  }[kind];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card title="Content">
        <div className="grid gap-4">
          <Field label="Kind">
            <Select value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </Select>
          </Field>
          {kind === 'link' && <Field label="Address"><Input type="url" value={v.link} onChange={set('link')} /></Field>}
          {kind === 'text' && <Field label="Text"><Textarea rows={4} value={v.text} onChange={set('text')} /></Field>}
          {kind === 'wifi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Network name"><Input value={v.ssid} onChange={set('ssid')} /></Field>
              <Field label="Password" hint="Leave empty for an open network."><Input value={v.pass} onChange={set('pass')} autoComplete="off" /></Field>
            </div>
          )}
          {kind === 'contact' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><Input value={v.name} onChange={set('name')} /></Field>
              <Field label="Phone"><Input value={v.phone} onChange={set('phone')} /></Field>
              <Field label="Email" className="sm:col-span-2"><Input value={v.email} onChange={set('email')} /></Field>
            </div>
          )}
          {kind === 'upi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="UPI ID"><Input value={v.upi} onChange={set('upi')} /></Field>
              <Field label="Payee name"><Input value={v.payee} onChange={set('payee')} /></Field>
              <Field label="Amount in rupees" hint="Leave empty to let the payer enter it."><Input type="number" min={0} value={v.amount} onChange={set('amount')} /></Field>
            </div>
          )}
          <div>
            <p className="mb-1.5 text-sm font-medium text-fg">Damage it can survive</p>
            <SegmentedControl label="Error correction" value={level} onChange={setLevel} options={[{ value: 'L', label: '7%' }, { value: 'M', label: '15%' }, { value: 'Q', label: '25%' }, { value: 'H', label: '30%' }]} />
          </div>
          <Field label="Picture size">
            <Range value={size} onChange={setSize} min={256} max={2048} step={256} format={(n) => `${n} px`} />
          </Field>
        </div>
      </Card>
      <Card title="Preview">
        <div className="grid justify-items-center gap-4">
          {value.trim() ? <QrCode value={value} level={level} className="size-56 rounded-card border border-border" /> : <p className="py-16 text-sm text-fg-muted">Enter some content to see the code.</p>}
          <SaveButtons svg={() => qrSvg({ value, level }, size)} name={`qr-${kind}`} />
        </div>
      </Card>
    </div>
  );
}

const FORMATS: { value: BarcodeFormat; label: string; hint: string; sample: string }[] = [
  { value: 'code128', label: 'Code 128', hint: 'Letters, digits and symbols. Good for SKUs, orders and assets.', sample: 'SKU-10241' },
  { value: 'ean13', label: 'EAN-13', hint: '12 digits; the check digit is added. Used on retail products.', sample: '890123456789' },
  { value: 'upca', label: 'UPC-A', hint: '11 digits; the check digit is added. Used on retail products in North America.', sample: '03600029145' },
];

function BarcodeMaker() {
  const [format, setFormat] = useState<BarcodeFormat>('code128');
  const [value, setValue] = useState(FORMATS[0]!.sample);
  const [height, setHeight] = useState(50);
  const [showText, setShowText] = useState(true);
  const [copies, setCopies] = useState(12);
  const f = FORMATS.find((x) => x.value === format)!;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <Card title="Content">
        <div className="grid gap-4">
          <Field label="Format" hint={f.hint}>
            <Select value={format} onChange={(e) => { const next = FORMATS.find((x) => x.value === e.target.value)!; setFormat(next.value); setValue(next.sample); }}>
              {FORMATS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </Select>
          </Field>
          <Field label="Value"><Input value={value} onChange={(e) => setValue(e.target.value)} className="font-mono" /></Field>
          <Field label="Bar height"><Range value={height} onChange={setHeight} min={20} max={100} step={5} /></Field>
          <Switch checked={showText} onChange={setShowText} label="Print the value under the bars" />
        </div>
      </Card>
      <div className="grid content-start gap-6">
        <Card title="Preview">
          <div className="grid justify-items-center gap-4">
            <Barcode value={value} format={format} height={height} showText={showText} className="rounded border border-border" />
            <SaveButtons svg={() => barcodeSvg({ value, format, height, showText })} name={`barcode-${value}`} />
          </div>
        </Card>
        <Card title="Label sheet" actions={<Button size="sm" variant="outline" icon="printer" onClick={() => window.print()}>Print</Button>}>
          <Field label="Labels" className="mb-4"><Input type="number" min={1} max={60} value={copies} onChange={(e) => setCopies(Math.min(60, Math.max(1, Number(e.target.value) || 1)))} /></Field>
          <div className="print-area grid max-h-72 grid-cols-3 gap-2 overflow-y-auto print:max-h-none print:overflow-visible">
            {Array.from({ length: copies }, (_, i) => <Barcode key={i} value={value} format={format} height={height} showText={showText} className="border border-border" />)}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function CodesPage() {
  return (
    <>
      <PageHeader title="QR and barcode maker" description="Make codes for links, Wi-Fi, contacts, payments and products. They are made in your browser and are never sent anywhere." />
      <Tabs tabs={[{ id: 'qr', label: 'QR code', icon: 'qr-code', content: <QrMaker /> }, { id: 'barcode', label: 'Barcode', icon: 'barcode', content: <BarcodeMaker /> }]} />
    </>
  );
}
