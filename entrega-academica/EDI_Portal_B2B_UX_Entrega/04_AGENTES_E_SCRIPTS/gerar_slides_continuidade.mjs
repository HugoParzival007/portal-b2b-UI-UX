/** Suplemento novo; slides recebidos permanecem históricos. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [runtimeModules,runtimePython,skillDir]=process.argv.slice(2);
if(!runtimeModules||!runtimePython||!skillDir)throw Error('Informe módulos do runtime, Python e diretório da skill presentations.');
process.env.RUNTIME_NODE_MODULES=runtimeModules;
const require=createRequire(path.join(runtimeModules,'loader.cjs'));
const {Presentation,PresentationFile}=await import(pathToFileURL(require.resolve('@oai/artifact-tool')).href);
const {finalizePresentation}=await import(pathToFileURL(path.join(skillDir,'container_tools/artifact_tool_utils.mjs')).href);
const data=JSON.parse(await fs.readFile(path.join(root,'07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/CONSOLIDACAO_VERIFICADA.json'),'utf8'));
const workspaceDir=path.join(root,'07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/apresentacao');
const build=path.join(workspaceDir,'fontes-ponderada');const output=path.join(workspaceDir,'entrega');await fs.mkdir(build,{recursive:true});await fs.mkdir(output,{recursive:true});
const presentation=Presentation.create({slideSize:{width:1280,height:720}});
function box(slide,text,x,y,w,h,size=30,bold=false,color='#111827'){
 const shape=slide.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});
 shape.text=text;shape.text.style={typeface:'Arial',fontSize:size,bold,color};return shape;
}
function slide(title,index){
 const s=presentation.slides.add();s.background.fill='#FAFBFC';box(s,title,64,48,1152,96,46,true);
 box(s,'Portal B2B UX · Continuidade técnica · 26/10/2026',64,662,1050,26,18,false,'#475569');
 box(s,String(index),1170,662,40,26,18);return s;
}
let s=slide('Simulação ponderada da proposta 2/1',1);
box(s,'87,34%',64,170,650,160,118,true,'#355900');
box(s,'69 pontos ponderados / soma dos pesos 79',64,350,1120,58,36,true);
box(s,'CRITICO=2 e NORMAL=1: proposta não aprovada\nPesos iguais documentados: 58/66 = 87,88%\nReanálise posterior ao conhecimento dos resultados',64,440,1120,168,30);
s=slide('Reparo do menu por teclado',2);
box(s,'Falha reproduzida',64,170,540,55,32,true);
box(s,'Menu fechado recebia Tab fora da tela.\nMenu aberto deixava foco alcançar o fundo.',64,242,540,170,31);
box(s,'Correção verificada',670,170,540,55,32,true);
box(s,'Menu recolhido fora do foco.\nFundo isolado e Tab contido.\nEscape retorna ao gatilho.',670,242,540,190,31);
box(s,'A revisão encontrou regressão de Escape na confirmação de formulário.\nVersão 1.2.5 corrige e cobre o caso; tentativas anteriores preservadas.',64,495,1150,118,28,false,'#475569');
s=slide('Provas técnicas coletadas',3);
box(s,'26 testes do modelo e 5 da pontuação passaram\n16 testes da calculadora ponderada passaram\n10 verificações complementares passaram\n21 combinações de tela e resolução\nZoom nativo de 200% nas sete rotas\n609 arquivos de provas com SHA256 conferido',64,175,1150,340,31);
box(s,'16 nós de contraste inconclusivo no axe. A árvore acessível não comprova anúncio efetivo por leitor de tela.',64,548,1150,88,26,false,'#475569');
s=slide('Pendências e material para entrega',4);
box(s,'Oito critérios com zero',64,165,550,52,32,true);
box(s,'UX-GLB-08, 09, 10 e 11\nUX-DASH-01 e 03\nUX-NEG-03 e UX-RAS-06\nGLB-09/10 críticos bloqueiam prontidão.',64,235,550,245,29);
box(s,'Entrega demonstrável',680,165,530,52,32,true);
box(s,'HTML independente com dados fictícios\nCódigo e launcher Python sem pause\nRelatório, CSV dos 66 e provas completas\nPDF e slides recebidos com suplemento',680,235,530,245,29);
box(s,'Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade\nQA humano, aceite docente e fonte original do EAD permanecem pendentes.',64,540,1150,96,25,false,'#475569');
s=slide('Configuração e validade da reanálise',5);
box(s,'C = 100 × soma(peso × nota) / soma(pesos)',64,165,1150,65,38,true);
box(s,'66 IDs preservados: 13 CRITICO e 53 NORMAL\nPesos iguais já definidos no protocolo anterior\nProposta 2/1 separada e pendente de confirmação\nNotas originais preservadas; sem nova coleta de navegador\nLimiar comparado com frações exatas antes do arredondamento',64,270,1150,270,30);
box(s,'GLB-09/10 com zero bloqueiam prontidão. Percentual numérico não substitui ratificação dos pesos, QA humano ou homologação.',64,560,1150,85,26,false,'#475569');
for(const [i,s]of presentation.slides.items.entries()){
 const blob=await presentation.export({slide:s,format:'png',scale:1});
 await fs.writeFile(path.join(build,'slide-'+(i+1)+'.png'),new Uint8Array(await blob.arrayBuffer()));
}
const candidate=path.join(build,'candidato.pptx');await(await PresentationFile.exportPptx(presentation)).save(candidate);
const finalPath=path.join(output,'Portal_B2B_Reanalise_Ponderada_1_0_0.pptx');
const receipt=await finalizePresentation({workspaceDir,candidatePath:candidate,finalPath,pythonExecutable:runtimePython,
 integrityValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_package_integrity.py'),
 layoutValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_layout_geometry.py'),
 layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
 explicitTotalSlideCount:5,requiredNativeTableOwnerSlides:[],requiredNativeChartOwnerSlides:[],
 fontPolicy:{basis:'design',families:['Arial']},verifyArtifactToolImport:true,receiptPath:path.join(build,'VALIDACAO_SLIDES.json')});
console.log(JSON.stringify({finalPath,receipt}));
