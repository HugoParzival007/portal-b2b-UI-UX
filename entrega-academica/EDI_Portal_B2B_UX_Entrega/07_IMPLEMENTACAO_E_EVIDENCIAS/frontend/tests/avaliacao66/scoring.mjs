/** Métrica exploratória. Não altera os gates ou a calculadora formal da R1. */
export function nota(a,b){
 const allowed=['PASSOU','FALHOU','NAO_COMPROVADO'];
 if(!allowed.includes(a)||!allowed.includes(b))throw Error('Estado A/B inválido');
 if(a==='NAO_COMPROVADO'||b==='NAO_COMPROVADO')return 0;
 if(a!=='PASSOU')return 0;
 return b==='PASSOU'?1:0.5;
}
export function resumir(inventario,resultados,iniciou){
 const ids=inventario.map(x=>x.id);
 if(ids.length!==66||new Set(ids).size!==66)throw Error('Denominador exige 66 IDs únicos');
 if(resultados.length!==66||new Set(resultados.map(x=>x.id)).size!==66||resultados.some(x=>!ids.includes(x.id)))throw Error('Avaliação precisa corresponder integralmente ao inventário');
 const rows=resultados.map(x=>({...x,nota:iniciou?nota(x.A.status,x.B.status):null}));
 const pontos=iniciou?rows.reduce((s,x)=>s+x.nota,0):null;
 return {N:66,pontos,C_automatico:iniciou?100*pontos/66:null,limiar_numerico_85:iniciou?pontos*100>=85*66:null,
  criterios_com_nota_1:rows.filter(x=>x.nota===1).length,criterios_com_nota_05:rows.filter(x=>x.nota===0.5).length,
  criterios_nao_comprovados:rows.filter(x=>x.A.status==='NAO_COMPROVADO'||x.B.status==='NAO_COMPROVADO').map(x=>x.id),
  divergencias_observadas:rows.filter(x=>x.A.status==='FALHOU'||x.B.status==='FALHOU'||x.A.tecnico_status==='FALHOU'||x.B.tecnico_status==='FALHOU').map(x=>x.id),
  criticos_com_zero:rows.filter(x=>x.criticidade==='CRITICO'&&x.nota===0).map(x=>x.id),
  conformidade_formal:null,hipotese_confirmatoria:'INCONCLUSIVA',homologado:false,
  motivo:'Medição exploratória automática. Baseline aprovada, QA humano independente e revisão dos subaceites manuais não foram presumidos.',resultados:rows};
}
export function csv(rows){const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';return '\ufeff'+[['id','nota','resultado_a','resultado_b','evidencia','avaliador','observacao'],...rows.map(x=>[x.id,x.nota,x.A.status,x.B.status,[...x.A.evidencias,...x.B.evidencias].join(';'),'AUTOMACAO_EXPLORATORIA',[x.A.motivo,x.B.motivo].filter(Boolean).join(' | ')])].map(r=>r.map(cell).join(',')).join('\r\n');}
