# Verificação real dos instrumentos de medição

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão documental:** 21/10/2026.

## Alcance

Foram executados 14 testes automatizados dos scripts Python, com entradas sintéticas em diretórios temporários. Todos passaram. Isso verifica os controles exercitados, não comprova ausência de todos os defeitos e não mede a conformidade do Portal B2B. Nenhum frontend foi implementado ou avaliado.

**Ambiente desta verificação:** Python 3.12.14, Linux; biblioteca padrão. Este ambiente não é a configuração já aprovada do futuro experimento.

## Comando

```bash
python -m unittest discover -s 04_AGENTES_E_SCRIPTS -p testar_calculadora.py -v
```

## Saída efetivamente obtida

```text
test_avaliador_autor_bloqueia (testar_calculadora.Instrumentos.test_avaliador_autor_bloqueia) ... ok
test_baseline_nao_sobrescreve (testar_calculadora.Instrumentos.test_baseline_nao_sobrescreve) ... ok
test_config_pendente_bloqueia (testar_calculadora.Instrumentos.test_config_pendente_bloqueia) ... ok
test_contexto_alterado_bloqueia (testar_calculadora.Instrumentos.test_contexto_alterado_bloqueia) ... ok
test_critico_zero_separado_do_limiar (testar_calculadora.Instrumentos.test_critico_zero_separado_do_limiar) ... ok
test_evidencia_inexistente_bloqueia (testar_calculadora.Instrumentos.test_evidencia_inexistente_bloqueia) ... ok
test_falta_imagem_bloqueia (testar_calculadora.Instrumentos.test_falta_imagem_bloqueia) ... ok
test_fluxo_estrutural_valido_nao_homologa (testar_calculadora.Instrumentos.test_fluxo_estrutural_valido_nao_homologa) ... ok
test_hash_evidencia_incorreto (testar_calculadora.Instrumentos.test_hash_evidencia_incorreto) ... ok
test_id_duplicado_e_nota_ausente (testar_calculadora.Instrumentos.test_id_duplicado_e_nota_ausente) ... ok
test_inventario_alterado_bloqueia (testar_calculadora.Instrumentos.test_inventario_alterado_bloqueia) ... ok
test_meia_nota_exige_b_falhou_e_prova (testar_calculadora.Instrumentos.test_meia_nota_exige_b_falhou_e_prova) ... ok
test_path_escape_bloqueia (testar_calculadora.Instrumentos.test_path_escape_bloqueia) ... ok
test_sem_revisao_humana_bloqueia (testar_calculadora.Instrumentos.test_sem_revisao_humana_bloqueia) ... ok

----------------------------------------------------------------------
Ran 14 tests in 0.535s

OK
```

## Versões verificadas

SHA256 identifica o conteúdo dos instrumentos testados. Os hashes abaixo não são uma baseline aprovada da geração de software.

**calcular_conformidade.py**

`1bc28310db51a216f2c99a56297a45e9dff68d44a58157680654bbcb5b8c6a18`

**congelar_baseline.py**

`9db4b6b691b43ec4c55ba6f1d634e4ee8625e86fabe925344e25bd8b915bef61`

**gerar_dossie_docx.py**

`a02b3c477dffcb82247c7b3a0df2f174fbeb471d0851a419fa196b6411a41c58`

**gerar_inventario_e_modelo.py**

`a02b3c477dffcb82247c7b3a0df2f174fbeb471d0851a419fa196b6411a41c58`

**integridade.py**

`6646b21af7e76803117a8ad4d32d774f3835bf616ae6b47026f6e71de4f84597`

**testar_calculadora.py**

`25c28bc346d4c6ebb5f3e391ee63fdafa000827af90841c7cd8512eeb5851d48`

