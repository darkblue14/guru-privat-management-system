export const rupiah=(v)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(v||0));
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const monthNow=()=>today().slice(0,7);
export const unwrap=(r)=>r?.data?.data??r?.data??[];
export const errorMessage=(e)=>{
  const errors=e?.response?.data?.errors||e?.errors;
  if(Array.isArray(errors)&&errors.length)return errors.map(({field,message})=>field?`${field}: ${message}`:message).join(' ');
  return e?.response?.data?.message||e?.message||'Terjadi kendala. Silakan coba kembali.';
};
