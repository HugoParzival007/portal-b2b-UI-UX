import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILES, ROUTE_ROLE, LANDING, canAccess, pagesFor } from '../../src/domain/perfis.mjs';

test('três perfis, cada um com tela inicial própria e permitida', () => {
  assert.deepEqual(PROFILES, ['Comprador', 'Fornecedor', 'Transportadora']);
  for (const p of PROFILES) assert.ok(canAccess(p, LANDING[p]), `${p} acessa sua tela inicial`);
});

test('cada tela das sete pertence a exatamente um perfil válido', () => {
  assert.equal(Object.keys(ROUTE_ROLE).length, 7);
  for (const [page, role] of Object.entries(ROUTE_ROLE)) {
    assert.ok(PROFILES.includes(role), page);
    assert.deepEqual(PROFILES.filter(p => canAccess(p, page)), [role]);
  }
});

test('perfil não acessa tela de outro perfil nem tela inexistente', () => {
  assert.equal(canAccess('Fornecedor', 'dashboard'), false);
  assert.equal(canAccess('Transportadora', 'supplies'), false);
  assert.equal(canAccess('Comprador', 'freight'), false);
  assert.equal(canAccess('Comprador', 'entry'), false);
  assert.equal(canAccess('Admin', 'dashboard'), false);
});

test('pagesFor cobre todas as telas sem sobreposição', () => {
  const all = PROFILES.flatMap(pagesFor).sort();
  assert.deepEqual(all, Object.keys(ROUTE_ROLE).sort());
});
