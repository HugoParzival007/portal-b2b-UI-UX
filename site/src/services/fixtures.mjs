// Único ponto de acesso a dados. Hoje lê fixtures locais fictícias; trocar por HTTP só quando existir contrato da turma (P-02).
export async function loadFixtures() {
  const response = await fetch('/fixtures.json');
  if (!response.ok) throw Error('Fixtures indisponíveis');
  return response.json();
}
