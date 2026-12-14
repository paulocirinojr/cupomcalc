CUPOMCALC — primeira versão

Arquivos:
- index.html: estrutura do app
- styles.css: visual
- app.js: cálculos, comparação e histórico
- manifest.webmanifest: configuração PWA
- sw.js: cache/offline
- icon.svg: ícone

COMO TESTAR NO COMPUTADOR:
Abra index.html no navegador. O cálculo funciona, mas instalação PWA e modo offline exigem hospedagem HTTPS ou servidor local.

COMO PUBLICAR GRATUITAMENTE:
1. Crie uma conta no GitHub.
2. Crie um repositório público chamado cupomcalc.
3. Envie todos estes arquivos para a raiz do repositório.
4. Vá em Settings > Pages.
5. Em Build and deployment, selecione Deploy from a branch.
6. Escolha a branch main e a pasta /(root), depois Save.
7. Aguarde a publicação. O endereço será parecido com https://SEU-USUARIO.github.io/cupomcalc/

NO IPHONE:
1. Abra o endereço publicado no Safari.
2. Toque em Compartilhar.
3. Escolha "Adicionar à Tela de Início".
4. Confirme em Adicionar.

OBSERVAÇÕES:
- O histórico fica salvo localmente no aparelho/navegador, não sincroniza entre dispositivos.
- Para atualizar o app após alterações, aumente o número do cache em sw.js (const CACHE='cupomcalc-v3' -> 'cupomcalc-v4' etc.) antes de publicar. Nesta versão o nome do cache é cupomcalc-v3.
- O Google Fonts é opcional; sem internet o sistema usa fontes locais.

HISTÓRICO DE VERSÕES:
- v3: ícone para a tela de início do iPhone/iPad (apple-touch-icon.png, 180x180).
- v2: cupom percentual e fixo mostram economia, total e desconto efetivo; compra mínima valida nos dois modos;
  cupom fixo não tem mais campo de desconto máximo; histórico guarda tipo, valor do cupom, compra, economia, total
  e percentual efetivo (registros antigos continuam funcionando); cache do Service Worker atualizado para cupomcalc-v2.
- v1: primeira versão.
