'use client';

import { AFFILIATES_OPEN } from '@/lib/affiliate-program';
import { inviteTokenFrom } from '@/lib/waitlist-invite';
import { INVITE_PLANS, readInvite, trialInviteText, type TrialOffer } from '@/lib/signup-invites';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { productUrl } from '@/lib/product-url';
import { registrationApiUrl, registrationErrorMessage } from '@/lib/registration-api';
import { signupCompletion, signupEntryUrl, type SignupCompletion, type SignupResult } from '@/lib/signup-result';
import { randomSignupData } from '@/lib/test-signup-data';
import { promotionSummary, type SignupPromotion } from '@/lib/signup-promotion';
import { cnpjProblem, normalizeCpfCnpj, passwordProblem } from '@/lib/cpf-cnpj';
import { addressProblem, cepDigits, formatCep, normalizeAddress, UFS, type Address, type AddressField } from '@/lib/address';
import { companyAddress, companyNotice, companyPayload, lookup, lookupPath, titleCase, type CepResult, type CompanyNotice, type CompanyResult } from '@/lib/signup-lookup';
import { TrialNotice } from '@/components/public/TrialNotice';
import TermsAcceptance from '@/components/public/TermsAcceptance';

type FieldErrors={cpfCnpj?:string;password?:string;acceptTerms?:string}&Partial<Record<`address.${AddressField}`,string>>;
const EMPTY_ADDRESS:Address={cep:'',street:'',number:'',complement:'',district:'',city:'',state:''};
const ADDRESS_LABELS:[AddressField,string,string?][]=[['street','Rua'],['number','Número','Ou S/N'],['complement','Complemento (opcional)'],['district','Bairro'],['city','Cidade']];

const plans=[
  {id:'basic',name:'Básico',price:'R$ 59',description:'Cardápio digital e pedidos das mesas.',comingSoon:false},
  {id:'essential',name:'Essencial',price:'R$ 89',description:'Cardápio, atendimento e relatórios.',comingSoon:false},
  {id:'pro',name:'Pro',price:'R$ 129',description:'Atendimento, delivery próprio e gestão do restaurante.',comingSoon:false},
] as const;
export type SignupPlan=(typeof plans)[number]['id'];
type PaymentMethod='PIX'|'CREDIT_CARD';

export default function RegistrationForm({testFill=false}:{testFill?:boolean}){
  const search=useSearchParams();
  const requestedPlan=search.get('plan');
  // 03/12: os três planos se contratam, então o link escolhe qualquer um; o padrão segue o Essencial.
  const initialPlan:SignupPlan=requestedPlan==='basic'||requestedPlan==='pro'?requestedPlan:'essential';
  const requestedRef=search.get('ref')?.trim().toUpperCase()||'';
  // Programa fechado (LANC-T6): nenhum código é lido, mostrado nem enviado.
  const initialRef=AFFILIATES_OPEN&&/^[A-Z0-9]{12}$/.test(requestedRef)?requestedRef:'';
  const apiUrl=registrationApiUrl();
  const [planId,setPlanId]=useState<SignupPlan>(initialPlan);
  const [paymentMethod,setPaymentMethod]=useState<PaymentMethod>('PIX');
  const [ref,setRef]=useState(initialRef);
  // Convite pessoal da lista de espera: preenche o que a pessoa já deu e trava o código do afiliado.
  const invite=inviteTokenFrom(search.get('convite'));
  // Convite com teste grátis (CONV-T1): plano e dias vêm do servidor; não há o que escolher.
  const [trial,setTrial]=useState<TrialOffer|null>(null);
  const [invited,setInvited]=useState<'none'|'loading'|'ok'|'invalid'|'failed'>(invite?'loading':'none');
  // Sem o convite conferido, nada é enviado: a conta nasceria com cobrança, sem o teste prometido.
  const checking=invited==='loading'||invited==='failed';
  const [locked,setLocked]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [fieldErrors,setFieldErrors]=useState<FieldErrors>({});
  const [complete,setComplete]=useState<SignupCompletion|null>(null);
  const formRef=useRef<HTMLFormElement>(null);
  const [promotion,setPromotion]=useState<SignupPromotion|null>(null);
  // Promoção do código (link ou digitado), consultada quando o código está completo.
  useEffect(()=>{
    const code=ref.trim().toUpperCase();setPromotion(null);
    if(!/^[A-Z0-9]{12}$/.test(code))return;
    const controller=new AbortController();
    fetch(`/api/auth/register/promotion?code=${encodeURIComponent(code)}`,{signal:controller.signal,cache:'no-store'})
      .then(response=>response.ok?response.json():null)
      .then((data:{promotion?:SignupPromotion|null}|null)=>{if(!controller.signal.aborted)setPromotion(data?.promotion??null);})
      .catch(()=>{});
    return ()=>controller.abort();
  },[ref]);
  const summary=promotionSummary(promotion,planId);
  useEffect(()=>{
    if(!invite)return;
    const controller=new AbortController();
    fetch(`/api/public/invite/${invite}`,{signal:controller.signal,cache:'no-store'})
      .then(readInvite)
      .then((data:{name?:string;restaurantName?:string;whatsapp?:string;email?:string;ref?:string;trial?:TrialOffer}|null)=>{
        if(controller.signal.aborted)return;
        if(!data){setInvited('invalid');return;}
        if(data.trial){if(!INVITE_PLANS[data.trial.planId]){setInvited('invalid');return;}setTrial(data.trial);setPlanId(data.trial.planId as SignupPlan);setRef('');setInvited('ok');return;}
        const form=formRef.current,fill=(name:string,value?:string)=>{const field=form?.elements.namedItem(name);if(field instanceof HTMLInputElement&&value&&!field.value.trim())field.value=value;};
        fill('restaurantName',data.restaurantName);fill('ownerName',data.name);fill('email',data.email);
        fill('phone',(data.whatsapp||'').replace(/^(\d\d)(\d+)(\d{4})$/,'($1) $2-$3'));
        if(AFFILIATES_OPEN&&data.ref){setRef(data.ref);setLocked(true);}setInvited('ok');
      })
      .catch(()=>{if(!controller.signal.aborted)setInvited('failed');});
    return ()=>controller.abort();
  },[invite]);
  const [generated,setGenerated]=useState<{email:string;password:string}|null>(null);
  // CNPJ e endereço (spec 2026-12-01-cep-cnpj): a busca só ajuda; falhou, a pessoa digita.
  const [address,setAddress]=useState<Address>(EMPTY_ADDRESS);
  const [company,setCompany]=useState<CompanyResult|null>(null);
  const [companyInfo,setCompanyInfo]=useState<CompanyNotice|null>(null);
  const [cepInfo,setCepInfo]=useState('');
  const [searching,setSearching]=useState<''|'cep'|'cnpj'>('');
  const lastLookup=useRef({cep:'',cnpj:''});
  const editAddress=(field:AddressField,value:string)=>{setAddress(current=>({...current,[field]:value}));setFieldErrors(current=>({...current,[`address.${field}`]:undefined}));};
  async function searchCnpj(value:string){
    const path=lookupPath('cnpj',value);if(!path||lastLookup.current.cnpj===path)return;
    lastLookup.current.cnpj=path;setSearching('cnpj');setCompanyInfo(null);
    const result=await lookup<CompanyResult>(path);setSearching('');
    setCompanyInfo(companyNotice(result));
    if(!result.ok){setCompany(null);return;}
    setCompany(result.data);
    const form=formRef.current,name=form?.elements.namedItem('restaurantName');
    if(name instanceof HTMLInputElement&&!name.value.trim())name.value=titleCase(result.data.tradeName||result.data.legalName);
    // Endereço da Receita só entra se a pessoa ainda não começou a digitar o dela.
    setAddress(current=>cepDigits(current.cep)||current.street?current:companyAddress(result.data.address));
  }
  async function searchCep(value:string){
    const path=lookupPath('cep',value);if(!path||lastLookup.current.cep===path)return;
    lastLookup.current.cep=path;setSearching('cep');setCepInfo('');
    const result=await lookup<CepResult>(path);setSearching('');
    if(!result.ok){setCepInfo(result.message);return;}
    const found=result.data;
    setAddress(current=>({...current,street:found.street||current.street,district:found.district||current.district,city:found.city||current.city,state:found.state||current.state}));
    setFieldErrors(current=>({...current,'address.street':undefined,'address.district':undefined,'address.city':undefined,'address.state':undefined}));
    if(!found.street)setCepInfo('Este CEP é da cidade inteira. Digite a rua e o bairro.');
    const next=formRef.current?.elements.namedItem(found.street?'address.number':'address.street');if(next instanceof HTMLInputElement)next.focus();
  }

  // Só na homologação e no desenvolvimento: preenche o formulário com dados fictícios.
  function fillTestData(){
    const form=formRef.current;if(!form)return;
    const data=randomSignupData();
    const {address:testAddress,...fields}=data;
    for(const [name,value] of Object.entries(fields)){const field=form.elements.namedItem(name);if(field instanceof HTMLInputElement)field.value=value;}
    setAddress(testAddress);setCompany(null);setCompanyInfo(null);
    const terms=form.elements.namedItem('acceptTerms');if(terms instanceof HTMLInputElement)terms.checked=true;
    setGenerated({email:data.email,password:data.password});
  }

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setError('');
    const form=new FormData(event.currentTarget);
    // Mesma regra do servidor (F3-T6): confere antes de enviar e mostra o erro embaixo do campo.
    const problems:FieldErrors={};
    const documentProblem=cnpjProblem(String(form.get('cpfCnpj')||'')),secretProblem=passwordProblem(String(form.get('password')||''));
    if(documentProblem)problems.cpfCnpj=documentProblem;
    const placeProblem=addressProblem(address);
    if(placeProblem)problems[`address.${placeProblem.field}`]=placeProblem.error;
    if(secretProblem)problems.password=secretProblem;
    setFieldErrors(problems);
    const first=(['cpfCnpj',...(placeProblem?[`address.${placeProblem.field}`]:[]),'password'] as (keyof FieldErrors)[]).find(name=>problems[name]);
    if(first){const field=event.currentTarget.elements.namedItem(first);if(field instanceof HTMLInputElement||field instanceof HTMLSelectElement)field.focus();return;}
    setLoading(true);
    const payload={
      restaurantName:String(form.get('restaurantName')||''),
      ownerName:String(form.get('ownerName')||''),
      email:String(form.get('email')||''),
      phone:String(form.get('phone')||''),
      cpfCnpj:normalizeCpfCnpj(String(form.get('cpfCnpj')||'')),
      address:normalizeAddress(address),
      ...(companyPayload(company,String(form.get('cpfCnpj')||''))?{company:companyPayload(company,String(form.get('cpfCnpj')||''))}:{}),
      password:String(form.get('password')||''),
      acceptTerms:form.get('acceptTerms')==='on',
      planId,paymentMethod,...(invited==='ok'?{invite}:{}),...(!trial&&!locked&&ref.trim()?{ref:ref.trim().toUpperCase()}:{})
    };
    try{
      const response=await fetch(apiUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin'});
      const result=await response.json() as SignupResult;
      if((result.field==='cpfCnpj'||result.field==='password'||String(result.field||'').startsWith('address.'))&&typeof result.error==='string'){setFieldErrors({[result.field as keyof FieldErrors]:result.error});return;}
      if(result.field==='acceptTerms'&&typeof result.error==='string'){setFieldErrors({acceptTerms:result.error});return;}
      if(!response.ok||result.success!==true)throw new Error(registrationErrorMessage(result.error));
      // Vai direto ao sistema já logado; no modo de teste mostra antes o e-mail e a senha gerados.
      const entry=signupEntryUrl(result);
      if(entry&&!testFill){window.location.assign(entry);return;}
      setComplete({...signupCompletion(result),entry});
    }catch(cause){setError(cause instanceof Error?cause.message:'Falha de conexão. Tente novamente.');}
    finally{setLoading(false);}
  }

  return <main className="min-h-screen bg-cream px-5 py-10 text-ink sm:py-16">
    <section className="mx-auto max-w-3xl rounded-3xl border border-outline bg-white p-6 shadow-card sm:p-10">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-peach text-action"><Sparkles className="h-6 w-6"/></div>
      <p className="text-sm font-bold uppercase tracking-wider text-action">cardap.io</p>
      {complete?<div className="space-y-5" role="status">
        <CheckCircle2 className="h-10 w-10 text-action" aria-hidden="true"/>
        <h1 className="text-3xl font-black">{complete.title}</h1>
        <p className="leading-relaxed text-muted">{complete.text}</p>
        {testFill&&generated&&<p className="rounded-xl border border-dashed border-action p-3 text-sm">Conta de teste. E-mail: <strong>{generated.email}</strong> · Senha gerada: <strong>{generated.password}</strong></p>}
        <a href={complete.entry||productUrl('/login')} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-action px-6 py-3 font-bold text-white">{complete.action} <ArrowRight className="h-4 w-4"/></a>
      </div>:<>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Crie sua conta</h1>
        <p className="mt-3 leading-relaxed text-muted">{trial?'Preencha os dados do restaurante e comece a usar hoje.':'Escolha seu plano e a forma de pagamento. Você entrará no sistema para acompanhar a cobrança após criar a conta.'}</p>
        {error&&<p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {testFill&&<div className="mt-5 rounded-xl border border-dashed border-action p-3 text-sm">
          <button type="button" onClick={fillTestData} className="min-h-11 rounded-full border border-action px-4 font-bold text-action">Preencher dados de teste</button>
          <span className="ml-2 text-muted">Só na homologação. Dados fictícios.</span>
          {generated&&<p className="mt-2">E-mail: <strong>{generated.email}</strong> · Senha gerada: <strong>{generated.password}</strong></p>}
        </div>}
        <form ref={formRef} onSubmit={submit} className="mt-8 space-y-6">
          {trial&&<div role="status" className="rounded-2xl border border-action bg-peach p-4 text-sm"><p className="text-lg font-black">{trialInviteText(trial).title}</p><p className="mt-1">{trialInviteText(trial).line}</p></div>}
          {invited==='ok'&&!trial&&<p role="status" className="rounded-2xl border border-action bg-peach p-4 text-sm font-bold">Seu convite já preencheu os dados da lista de espera. Confira e complete o restante.</p>}
          {invited==='loading'&&<p role="status" className="text-sm font-bold">Conferindo seu convite…</p>}
          {invited==='failed'&&<p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">Não consegui conferir seu convite. Atualize a página para tentar de novo.</p>}
          {invited==='invalid'&&<p role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">Este convite não vale mais. Você pode se cadastrar normalmente ou pedir um novo convite.</p>}
          {!trial&&!checking&&<fieldset><legend className="mb-3 font-bold">Escolha seu plano</legend><div className="grid gap-3 sm:grid-cols-3">{plans.map(plan=><label key={plan.id} className={`rounded-2xl border p-4 ${plan.comingSoon?'cursor-not-allowed border-dashed border-outline opacity-60':planId===plan.id?'cursor-pointer border-action bg-peach ring-2 ring-action':'cursor-pointer border-outline'}`}>
            <input type="radio" name="plan" value={plan.id} checked={planId===plan.id} disabled={plan.comingSoon} onChange={()=>setPlanId(plan.id)} className="sr-only"/>
            <span className="block font-bold">{plan.name}{plan.comingSoon&&<span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-muted">Em breve</span>}</span><span className="mt-1 block text-xl font-black">{plan.price}<small className="text-xs font-medium">/mês</small></span><span className="mt-2 block text-xs text-muted">{plan.description}</span>
          </label>)}</div></fieldset>}
          <label className="block text-sm font-bold">{trial?'Como prefere pagar depois do teste':'Forma de pagamento'}<select value={paymentMethod} onChange={event=>setPaymentMethod(event.target.value as PaymentMethod)} className="mt-1 min-h-12 w-full rounded-xl border border-outline bg-white p-3"><option value="PIX">Pix</option><option value="CREDIT_CARD">Cartão de crédito</option></select></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold">Nome do restaurante<input name="restaurantName" required maxLength={120} className="mt-1 min-h-12 w-full rounded-xl border border-outline p-3"/></label>
            <label className="block text-sm font-bold">Seu nome<input name="ownerName" required maxLength={120} className="mt-1 min-h-12 w-full rounded-xl border border-outline p-3"/></label>
            <label className="block text-sm font-bold">E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-1 min-h-12 w-full rounded-xl border border-outline p-3"/></label>
            <label className="block text-sm font-bold">WhatsApp<input name="phone" type="tel" autoComplete="tel" required className="mt-1 min-h-12 w-full rounded-xl border border-outline p-3" placeholder="(11) 99999-9999"/></label>
            <label className="block text-sm font-bold">CNPJ do restaurante<input name="cpfCnpj" inputMode="text" autoComplete="off" autoCapitalize="characters" required maxLength={18} aria-invalid={!!fieldErrors.cpfCnpj} aria-describedby={fieldErrors.cpfCnpj?'cpfCnpj-error':'cpfCnpj-info'} onInput={event=>{setFieldErrors(current=>({...current,cpfCnpj:undefined}));void searchCnpj(event.currentTarget.value);}} onBlur={event=>void searchCnpj(event.currentTarget.value)} className={`mt-1 min-h-12 w-full rounded-xl border p-3 ${fieldErrors.cpfCnpj?'border-red-500':'border-outline'}`} placeholder="00.000.000/0000-00"/>{fieldErrors.cpfCnpj&&<span id="cpfCnpj-error" role="alert" className="mt-1 block text-xs font-bold text-red-700">{fieldErrors.cpfCnpj}</span>}
              <span id="cpfCnpj-info" aria-live="polite" className="mt-1 block text-xs font-normal">{searching==='cnpj'?<span className="text-muted">Buscando na Receita Federal...</span>:companyInfo?<span className={companyInfo.tone==='ok'?'font-bold text-emerald-700':'rounded-lg bg-amber-50 px-2 py-1 font-bold text-amber-800'}>{companyInfo.text}</span>:<span className="text-muted">Preenchemos o nome e o endereço com os dados da Receita. Também usado pelo Asaas para emitir a mensalidade.</span>}</span></label>
          </div>
          <fieldset className="space-y-4"><legend className="mb-1 font-bold">Endereço do restaurante</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm font-bold">CEP<input name="address.cep" inputMode="numeric" autoComplete="postal-code" required maxLength={9} value={formatCep(address.cep)} aria-invalid={!!fieldErrors['address.cep']} aria-describedby="address-cep-info" onChange={event=>{editAddress('cep',cepDigits(event.target.value));void searchCep(event.target.value);}} className={`mt-1 min-h-12 w-full rounded-xl border p-3 ${fieldErrors['address.cep']?'border-red-500':'border-outline'}`} placeholder="44001-000"/>
                <span id="address-cep-info" aria-live="polite" className="mt-1 block text-xs font-normal">{fieldErrors['address.cep']?<span role="alert" className="font-bold text-red-700">{fieldErrors['address.cep']}</span>:searching==='cep'?<span className="text-muted">Buscando o endereço...</span>:cepInfo?<span className="font-bold text-amber-800">{cepInfo}</span>:<span className="text-muted">Preenche rua, bairro e cidade.</span>}</span></label>
              {ADDRESS_LABELS.map(([field,label,placeholder])=><label key={field} className={`block text-sm font-bold ${field==='street'?'sm:col-span-2':''}`}>{label}<input name={`address.${field}`} required={field!=='complement'} maxLength={field==='number'?20:field==='street'?120:80} value={address[field]} aria-invalid={!!fieldErrors[`address.${field}`]} onChange={event=>editAddress(field,event.target.value)} className={`mt-1 min-h-12 w-full rounded-xl border p-3 ${fieldErrors[`address.${field}`]?'border-red-500':'border-outline'}`} placeholder={placeholder}/>{fieldErrors[`address.${field}`]&&<span role="alert" className="mt-1 block text-xs font-bold text-red-700">{fieldErrors[`address.${field}`]}</span>}</label>)}
              <label className="block text-sm font-bold">Estado (UF)<select name="address.state" required value={address.state} aria-invalid={!!fieldErrors['address.state']} onChange={event=>editAddress('state',event.target.value)} className={`mt-1 min-h-12 w-full rounded-xl border bg-white p-3 ${fieldErrors['address.state']?'border-red-500':'border-outline'}`}><option value="">Escolha</option>{UFS.map(uf=><option key={uf} value={uf}>{uf}</option>)}</select>{fieldErrors['address.state']&&<span role="alert" className="mt-1 block text-xs font-bold text-red-700">{fieldErrors['address.state']}</span>}</label>
            </div>
          </fieldset>
          <label className="block text-sm font-bold">Senha de acesso<input name="password" type="password" autoComplete="new-password" required minLength={12} aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password?'password-error':undefined} onInput={()=>setFieldErrors(current=>({...current,password:undefined}))} className={`mt-1 min-h-12 w-full rounded-xl border p-3 ${fieldErrors.password?'border-red-500':'border-outline'}`}/>{fieldErrors.password&&<span id="password-error" role="alert" className="mt-1 block text-xs font-bold text-red-700">{fieldErrors.password}</span>}<span className="mt-1 block text-xs font-normal text-muted">Use ao menos 12 caracteres.</span></label>
          {AFFILIATES_OPEN&&!trial&&<label className="block text-sm font-bold">Cupom ou código de afiliado (opcional)<input value={ref} readOnly={locked} onChange={event=>setRef(event.target.value.toUpperCase())} maxLength={12} autoComplete="off" className="mt-1 min-h-12 w-full rounded-xl border border-outline p-3"/><span className="mt-1 block text-xs font-normal text-muted">Se tiver promoção, ela entra ao criar a conta.</span></label>}
          {summary&&<div role="status" className="rounded-2xl border border-action bg-peach p-4 text-sm"><p className="font-bold text-action">{summary.title}</p>{summary.lines.map(line=><p key={line} className="mt-1">{line}</p>)}</div>}
          <TrialNotice days={trial?.days??promotion?.trialDays}/>
          <TermsAcceptance name="acceptTerms" error={fieldErrors.acceptTerms}/>
          <button type="submit" disabled={loading||checking} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-action px-6 py-3 font-bold text-white disabled:opacity-60">{loading?'Criando conta...':'Criar conta e continuar'}<ArrowRight className="h-4 w-4"/></button>
        </form>
      </>}
    </section>
  </main>;
}
