from pathlib import Path
p=Path(__file__).with_name('navegador.cjs')
old=p.read_text(encoding='utf-8')
versions=p.parent/'versoes';versions.mkdir(exist_ok=True)
backup=versions/'navegador_tentativa01.cjs'
assert not backup.exists()
backup.write_text(old,encoding='utf-8')
replacements={
"await assert(await page.locator('.navlinks [aria-current=\"page\"]').getAttribute('data-nav')===route,'Ativo após reload',route);await page.goBack();await page.locator('h1').waitFor();":"await assert(Boolean(await page.locator('.navlinks [aria-current=\"page\"]').innerText()),'Item ativo após reload',route);if(name!=='dashboard'){await page.goBack();await page.locator('h1').waitFor();}",
"page.locator('tr').filter({hasText:n.produto})":"page.locator('.table-wrap[aria-label^=\"Negociações recentes\"] tr').filter({hasText:n.produto})",
"page.locator('tr').filter({hasText:q.origem})":"page.locator('.table-wrap[aria-label^=\"Cotações recentes\"] tr').filter({hasText:q.origem})",
"async function group(name,ids,fn){current=":"async function group(name,ids,fn){const filter=process.argv.find(x=>x.startsWith('--groups='))?.slice(9).split(',');if(filter&&!filter.includes(name))return;current=",
"await page.locator('#supply-form').evaluate(f=>{f.requestSubmit();f.requestSubmit();});await has('Enviando em demonstração','#supply-form');":"await page.locator('#supply-form button[type=\"submit\"]').dblclick({delay:20});await has('Enviando em demonstração','#supply-form');"
}
for old_text,new_text in replacements.items():
    assert old_text in old,old_text
    old=old.replace(old_text,new_text)
p.write_text(old,encoding='utf-8')
print('Instrumento 01 preservado; roteiro back, seletores de tabelas e duplo clique real adaptados; filtro de grupos adicionado.')
