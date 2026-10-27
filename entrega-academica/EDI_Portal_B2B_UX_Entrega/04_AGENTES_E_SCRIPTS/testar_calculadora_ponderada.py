"""Testes sintéticos do método ponderado; não são testes de aceitação humana."""
import copy
from fractions import Fraction
import unittest
from calcular_conformidade_ponderada import recalcular


class Ponderada(unittest.TestCase):
    def setUp(self):
        self.inv = [dict(id="ID-" + str(i), criticidade="CRITICO" if i < 13 else "NORMAL") for i in range(66)]
        self.rows = [dict(**x, nota=1, A=dict(status="PASSOU"), B=dict(status="PASSOU")) for x in self.inv]
        self.original = dict(N=66, execucao_iniciada=True, subaceites_executados=132,
                             insumos_inalterados=True, erro_global=None, resultados=self.rows)
        self.config = dict(schema="edi-pesos-1.0", versao="teste", situacao="PROPOSTA",
                           justificativa="Dado sintético", configurada_em="2026-10-26",
                           definido_apos=True, definida_apos_conhecer_resultados=True,
                           aprovado=False, criterios=[dict(**x, peso=1) for x in self.inv])

    def calc(self):
        return recalcular(self.inv, self.original, self.config)

    def fail(self, index):
        self.rows[index].update(nota=0, A=dict(status="FALHOU"))

    def test_pesos_iguais_reproduzem_media_simples(self):
        for i in range(8):
            self.fail(i)
        result = self.calc()
        self.assertEqual(result["C_ponderado"], result["C_simples"])
        self.assertEqual(result["C_ponderado_fracao"], "2900/33")

    def test_falha_de_peso_maior_reduz_mais_percentual(self):
        self.fail(0)
        normal = Fraction(self.calc()["C_ponderado_fracao"])
        self.config["criterios"][0]["peso"] = 2
        heavier = Fraction(self.calc()["C_ponderado_fracao"])
        self.assertLess(heavier, normal)

    def test_nao_comprovado_mantem_peso_no_denominador(self):
        self.rows[0].update(nota=0, B=dict(status="NAO_COMPROVADO"))
        self.config["criterios"][0]["peso"] = 2
        r = self.calc()
        self.assertEqual(r["soma_pesos"], "67")
        self.assertEqual(r["soma_pontos_ponderados"], "65")
        self.assertEqual(len(r["resultados"]), 66)

    def test_meia_nota_somente_com_falha_documentada_em_B(self):
        self.rows[0].update(nota=.5, B=dict(status="FALHOU", falha_observada=True))
        self.assertEqual(self.calc()["soma_pontos_ponderados"], "131/2")
        self.rows[0]["B"]["falha_observada"] = False
        with self.assertRaises(ValueError):
            self.calc()

    def test_cobertura_integral_nos_tres_insumos(self):
        for target in [self.inv, self.config["criterios"], self.rows]:
            with self.subTest(target=target[0]["id"]):
                removed = target.pop()
                with self.assertRaises(ValueError):
                    self.calc()
                target.append(removed)

    def test_duplicados_nos_tres_insumos(self):
        for target in [self.inv, self.config["criterios"], self.rows]:
            previous = target[-1]["id"]
            target[-1]["id"] = target[0]["id"]
            with self.assertRaises(ValueError):
                self.calc()
            target[-1]["id"] = previous

    def test_id_extra_com_tamanho_igual_e_rejeitado(self):
        self.config["criterios"][-1]["id"] = "ID-EXTRA"
        with self.assertRaises(ValueError):
            self.calc()

    def test_pesos_invalidos(self):
        for value in [0, -1, True, None, "NaN", "Infinity", float("inf"), "abc", "", [], {}]:
            with self.subTest(value=value):
                self.config["criterios"][0]["peso"] = value
                with self.assertRaises(ValueError):
                    self.calc()

    def test_peso_decimal_positivo(self):
        self.config["criterios"][0]["peso"] = "0.25"
        self.assertEqual(self.calc()["soma_pesos"], "261/4")

    def test_limiar_exato_antes_de_arredondar(self):
        self.fail(0)
        self.config["criterios"][0]["peso"] = "11.470589"
        r = self.calc()
        self.assertEqual(round(float(r["C_ponderado"]), 2), 85)
        self.assertFalse(r["limiar_numerico_85"])

    def test_bloqueio_antes_do_browser_mantem_percentual_nulo(self):
        self.original.update(execucao_iniciada=False, subaceites_executados=0)
        for row in self.rows:
            row["nota"] = None
        r = self.calc()
        self.assertIsNone(r["C_ponderado"])
        self.assertIsNone(r["limiar_numerico_85"])
        self.assertIsNone(r["soma_pontos_ponderados"])

    def test_interrupcao_ou_insumos_alterados_sem_percentual(self):
        for field, value in [("subaceites_executados", 131), ("insumos_inalterados", False), ("erro_global", "interrompido")]:
            original = copy.deepcopy(self.original)
            original[field] = value
            self.assertIsNone(recalcular(self.inv, original, self.config)["C_ponderado"])

    def test_notas_e_criticidades_originais_sao_preservadas(self):
        before = copy.deepcopy((self.inv, self.original, self.config))
        self.calc()
        self.assertEqual((self.inv, self.original, self.config), before)
        self.config["criterios"][0]["criticidade"] = "NORMAL"
        with self.assertRaises(ValueError):
            self.calc()

    def test_nota_divergente_e_rejeitada(self):
        self.rows[0]["nota"] = 0
        with self.assertRaises(ValueError):
            self.calc()

    def test_critico_zero_separado_do_limiar(self):
        self.fail(0)
        r = self.calc()
        self.assertTrue(r["limiar_numerico_85"])
        self.assertFalse(r["barreira_criticos_satisfeita"])
        self.assertEqual(r["criticos_com_zero"], ["ID-0"])

    def test_configuracao_sem_aprovacao_nao_homologa(self):
        r = self.calc()
        self.assertEqual(r["situacao"], "SIMULACAO_SEM_APROVACAO")
        self.assertFalse(r["homologado"])
        self.config.update(aprovado=True)
        with self.assertRaises(ValueError):
            self.calc()


if __name__ == "__main__":
    unittest.main()
