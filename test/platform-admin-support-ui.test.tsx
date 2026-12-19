// Veio de Anfc-Cardapios/frontend/test (tarefa F2-T3): estas telas existem só aqui.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import SupportTable from '@/components/platform-admin/SupportTable';
import AuditTable from '@/components/platform-admin/AuditTable';

it('labels public contact separately from restaurant support and offers a detail action',()=>{
 const html=renderToStaticMarkup(<SupportTable items={[{id:'TKT-1',name:'Visitante',email:'visitante@example.com',subject:'Dúvida',message:'Gostaria de contato',category:'GERAL',createdAt:'2026-11-19T00:00:00.000Z',status:'OPEN',source:'public',establishmentId:null,assignedTo:null}]} onSelect={()=>{}}/>);
 expect(html).toContain('Contato público');expect(html).toContain('Dúvida');expect(html).toContain('Abrir chamado');
});

// F3-T32: a auditoria mostra a ação em português e o e-mail de quem fez, não o identificador
// cru. O teste que veio do SaaS cobrava 'suspended' e 'admin-1', de antes dessa tarefa.
it('mostra quem fez, a ação em português e o motivo na auditoria',()=>{
 const html=renderToStaticMarkup(<AuditTable items={[{id:'event-1',actorId:'admin-1',actorEmail:'admin@example.com',action:'suspended',entityType:'restaurant',entityId:'rest-1',reason:'Verificação',createdAt:'2026-11-19T00:00:00.000Z'}]}/>);
 expect(html).toContain('admin@example.com');
 // LANC-T5: o nome interno só aparece dentro de "Ver detalhes".
 expect(html.split('<details')[0]).not.toContain('suspended');
 expect(html).toContain('Verificação');
 for(const coluna of ['Quando','Quem fez','Ação','Registro','Motivo'])expect(html).toContain(coluna);
});

// 17/12/2026: o João clicou em "Abrir chamado" e achou que nada acontecia; o chamado abria embaixo da lista.
it('ao abrir um chamado, a tela vai até ele',async()=>{
 const {readFileSync}=await import('node:fs');
 const page=readFileSync('src/app/admin/(panel)/support/page.tsx','utf8');
 expect(page).toMatch(/detailRef\.current\?\.scrollIntoView\(/);
 expect(page).toContain('<article ref={detailRef} tabIndex={-1}');
});
