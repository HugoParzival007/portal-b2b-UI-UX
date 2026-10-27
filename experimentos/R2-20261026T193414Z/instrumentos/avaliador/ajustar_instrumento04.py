from pathlib import Path
p=Path(__file__).with_name('navegador.cjs');t=p.read_text(encoding='utf-8');b=p.parent/'versoes/navegador_tentativa04.cjs';assert not b.exists();b.write_text(t,encoding='utf-8')
a="await page.keyboard.press('Tab');await assert(await page.getByRole('button',{name:'Buscar cargas',exact:true}).evaluate(e=>e===document.activeElement),'Tab data para Buscar',true);"
c="for(let tabs=0;tabs<6&&!await page.getByRole('button',{name:'Buscar cargas',exact:true}).evaluate(e=>e===document.activeElement);tabs++)await page.keyboard.press('Tab');await assert(await page.getByRole('button',{name:'Buscar cargas',exact:true}).evaluate(e=>e===document.activeElement),'Tab percorre segmentos nativos da data e alcança Buscar',await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.textContent})));"
assert a in t;t=t.replace(a,c);p.write_text(t,encoding='utf-8');print('Roteiro respeita segmentos do input date nativo; tentativa anterior preservada.')
