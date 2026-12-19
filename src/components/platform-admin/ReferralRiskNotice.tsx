export default function ReferralRiskNotice({flags}:{flags:string[]}){
 if(!flags.length)return null;
 return <p role="alert" className="mt-1 text-sm font-bold text-red-700">{flags.includes('same_phone')&&'Telefone do proprietário coincide com o do afiliado. '}{flags.includes('same_email')&&'E-mail do proprietário coincide com o do afiliado. '}{flags.includes('same_document')&&'O CNPJ do restaurante é da mesma empresa do afiliado. '}{flags.includes('same_company_twice')&&'Há outra indicação da mesma empresa (matriz ou filial): as duas não contam como dois restaurantes. '}Confira a propriedade antes de aprovar a indicação.</p>;
}
