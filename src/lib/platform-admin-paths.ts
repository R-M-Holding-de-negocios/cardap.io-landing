export function platformAdminPathAllowed(method:string,path:string[]){
 if(path.length===0||path.some(part=>!part||part==='.'||part==='..'||part.includes('/')||part.includes('\\')))return false;
 const key=path.join('/');
 if(method==='GET')return ['session','overview','attention','asaas-events','health','metrics','restaurants','affiliates','payouts','support','audit','errors','customers','invoices','tax-tables','signup-invites'].includes(key)
  || path.length===2&&['restaurants','affiliates','support','payouts'].includes(path[0])
  || path.length===2&&path[0]==='exports'&&['subscriptions','affiliates'].includes(path[1])
  || path.length===3&&path[0]==='affiliates'&&['pix-key','commissions','payouts'].includes(path[2])
  || path.length===3&&path[0]==='support'&&path[1]==='evidence'&&/^[\da-f-]{36}$/i.test(path[2])
  || path.length===3&&path[0]==='payouts'&&path[2]==='rpa'
  || path.length===3&&path[0]==='restaurants'&&['billing','billing-events','plan-changes','users','erasure'].includes(path[2]);
 if(method==='POST')return ['login','logout','setup','setup/confirm','tax-tables','signup-invites'].includes(key)
  || path.length===3&&path[0]==='signup-invites'&&path[2]==='cancel'
  || path.length===3&&path[0]==='tax-tables'&&path[2]==='confirm'
  || path.length===3&&path[0]==='restaurants'&&['suspend','resume','billing-retry','billing-check','billing-release','management-enable','management-disable','online-enable','online-disable','erasure-hold','erasure-release','affiliate'].includes(path[2])
  || path.length===3&&path[0]==='affiliates'&&['approve','reject','suspend','resume','end','payouts','payout-preview','reset','promotion','tax-profile','pix-key-confirm'].includes(path[2])
  || path.length===3&&path[0]==='customers'&&['suspend','reactivate','suspension-email'].includes(path[2])
  || path.length===3&&path[0]==='payouts'&&['paid','cancel','transfer','transfer-check','invoice'].includes(path[2])
  || path.length===3&&path[0]==='support'&&['assign','note','close','reopen','invite'].includes(path[2])
  || path.length===3&&path[0]==='invoices'&&['issued','canceled','xml','fiscal'].includes(path[2])
  || path.length===3&&path[0]==='referrals'&&['approve','reject'].includes(path[2])
  || path.length===5&&path[0]==='restaurants'&&path[2]==='users'&&path[4]==='access-reset';
 return false;
}
