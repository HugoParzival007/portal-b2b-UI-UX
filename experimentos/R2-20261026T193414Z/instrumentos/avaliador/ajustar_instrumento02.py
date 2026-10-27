from pathlib import Path
p=Path(__file__).with_name('navegador.cjs');t=p.read_text(encoding='utf-8')
backup=p.parent/'versoes/navegador_tentativa02.cjs';assert not backup.exists();backup.write_text(t,encoding='utf-8')
t=t.replace("await page.clock.install();await page.locator('#PROP-1').check();await page.clock.runFor(137*60000);","await page.locator('#PROP-1').check();await tools();for(let i=0;i<137;i++)await act('advance-minute');")
t=t.replace("await page.clock.runFor(60000);await assert(await page.locator('#counter-form button[type=\"submit\"]').isDisabled()","await page.locator('[data-action=\"advance-minute\"]').evaluate(e=>e.click());await assert(await page.locator('#counter-form button[type=\"submit\"]').isDisabled()")
t=t.replace("await page.clock.runFor(60000);await has('00h 00min 00s','#neg-countdown');await page.clock.uninstall();","await page.locator('[data-action=\"advance-minute\"]').evaluate(e=>e.click());await has('00h 00min 00s','#neg-countdown');")
t=t.replace("await page.locator('#quote-form').evaluate(f=>{f.requestSubmit();f.requestSubmit();});await has('Enviando em demonstração','#quote-form');","await page.locator('#quote-form button[type=\"submit\"]').dblclick({delay:20});await has('Enviando em demonstração','#quote-form');")
p.write_text(t,encoding='utf-8')
print('Instrumento 02 preservado; relógio por controles explícitos e duplo clique real de cotação.')
