'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { Maximize2, X } from 'lucide-react';

// Capturas reais do painel (1932 × 1154), com os números do restaurante de demonstração.
const TABS = [
  { id: 'pedidos', label: 'Pedidos online', plan: 'Plano Pro', text: 'Acompanhe os pedidos novos, aceitos, em preparo e prontos para sair.', src: '/landing/pedidos-navegador.webp', alt: 'Painel com os pedidos online em quatro colunas: novos, aceitos, em preparo e saíram ou prontos.' },
  { id: 'relatorios', label: 'Relatórios', plan: 'Planos Essencial e Pro', text: 'Consulte vendas, ticket médio, custo dos pratos e tempo de atendimento.', src: '/landing/relatorios-navegador.webp', alt: 'Relatórios do mês com vendas, pedidos, ticket médio, custo dos pratos e tempo até atender.' },
  { id: 'mesas', label: 'Mesas e QR Codes', plan: 'Todos os planos', text: 'Organize as mesas por ambiente e gerencie o acesso por QR Code ou NFC.', src: '/landing/mesas-navegador.webp', alt: 'Lista de mesas por ambiente, com botões para o display de QR Code e a gravação NFC.' },
];
const WIDTH = 1932, HEIGHT = 1154;

/** Uma janela do painel com três abas. A captura abre ampliada num diálogo. */
export default function ManagementTabs() {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const select = (index: number) => { setActive(index); tabRefs.current[index]?.focus(); };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = TABS.length - 1;
    if (event.key === 'ArrowRight') select(active === last ? 0 : active + 1);
    else if (event.key === 'ArrowLeft') select(active === 0 ? last : active - 1);
    else if (event.key === 'Home') select(0);
    else if (event.key === 'End') select(last);
    else return;
    event.preventDefault();
  };
  const open = () => { setZoomed(true); dialogRef.current?.showModal(); };
  const close = () => dialogRef.current?.close();
  const tab = TABS[active];

  return (
    <div className="lp-tabs">
      <div className="lp-tablist" role="tablist" aria-label="Telas da gestão" onKeyDown={onKeyDown}>
        {TABS.map((item, index) => (
          <button key={item.id} ref={node => { tabRefs.current[index] = node; }} type="button" role="tab" id={`lp-tab-${item.id}`} aria-selected={index === active} aria-controls={`lp-panel-${item.id}`} tabIndex={index === active ? 0 : -1} onClick={() => setActive(index)}>{item.label}</button>
        ))}
      </div>
      {TABS.map((item, index) => (
        <div key={item.id} role="tabpanel" id={`lp-panel-${item.id}`} aria-labelledby={`lp-tab-${item.id}`} hidden={index !== active} className="lp-tabpanel">
          <p className="lp-tab-text"><span>{item.text}</span> <span className="lp-plan">{item.plan}</span></p>
          <button type="button" className="lp-shot" onClick={open} aria-label={`Ampliar a tela ${item.label}`}>
            <Image src={item.src} alt={item.alt} width={WIDTH} height={HEIGHT} sizes="(min-width: 1280px) 1200px, 100vw" loading="lazy" />
            <span className="lp-shot-hint" aria-hidden="true"><Maximize2 />Ampliar</span>
          </button>
        </div>
      ))}
      <dialog ref={dialogRef} className="lp-dialog" aria-label={`Tela ${tab.label} ampliada`} onClose={() => setZoomed(false)} onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="lp-dialog-bar">
          <p>{tab.label}</p>
          <button type="button" onClick={close} className="lp-dialog-close"><X aria-hidden="true" />Fechar</button>
        </div>
        <div className="lp-dialog-scroll">
          {zoomed && <Image src={tab.src} alt={tab.alt} width={WIDTH} height={HEIGHT} sizes="100vw" />}
        </div>
      </dialog>
    </div>
  );
}
