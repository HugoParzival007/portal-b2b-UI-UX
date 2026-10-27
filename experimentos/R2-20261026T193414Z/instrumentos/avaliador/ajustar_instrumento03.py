from pathlib import Path
p=Path(__file__).with_name('navegador.cjs');t=p.read_text(encoding='utf-8')
b=p.parent/'versoes/navegador_tentativa03.cjs';assert not b.exists();b.write_text(t,encoding='utf-8')
a="for(const label of ['Produtos','Empresas']){await page.getByRole('button',{name:new RegExp(label+' — fora do recorte')}).click();await has('Fora do recorte','#dialog');await closeClean();}"
c="for(const label of ['Produtos','Empresas']){const unavailable=page.locator('.navlinks button').filter({hasText:label});await assert(await unavailable.getAttribute('aria-disabled')==='true','Destino indisponível '+label,await unavailable.getAttribute('aria-disabled'));await has('Fora do recorte demonstrativo','.navlinks');}"
assert a in t;t=t.replace(a,c);p.write_text(t,encoding='utf-8')
print('Adaptação: verificar indisponibilidade e explicação de Produtos/Empresas sem tentar acionar aria-disabled.')
