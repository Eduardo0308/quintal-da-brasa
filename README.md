# Quintal da Brasa (v5, repaginada) · o que trocar antes de usar de verdade

Versão anterior guardada em `../quintal-da-brasa-v4-backup/`. Pesquisa e direção visual em `../quintal-da-brasa-v5/pesquisa-e-direcao.md`.

| O quê | Onde |
|---|---|
| Nome da marca ("Eduardo Coelho Fernando") e link do portfólio (hoje aponta para a prévia privada do portfólio; troque pelo endereço público quando publicar) | `index.html`, faixa `.conceito` e rodapé |
| WhatsApp, endereço, telefone, site | `js/script.js`, objeto `BAR` (e os links `wa.me` no `index.html`) |
| Horários e agenda | `js/script.js`, `HORARIOS` e `AGENDA` (só ali) |
| Formulário (Formspree) | `index.html`, troque `SEU_ID` no `action` do formulário |
| Endereço do mapa | `index.html`, `data-src` do `#mapa` e link "Abrir no Google Maps" |
| Domínio (prévia do link e Google) | `index.html`, `canonical` e `og:*` |
| Avaliações | `index.html`, seção "Quem vem, volta" (são fictícias; num cliente real use avaliações verdadeiras, com autorização) |
| Fotos | pasta `img/`, mesmos nomes de arquivo |

## Formspree em 3 passos
1. Crie uma conta grátis em formspree.io e clique em "New form".
2. Copie o código que aparece (ex.: `xyzabcd`).
3. No `index.html`, troque `SEU_ID` por esse código. Pronto: as reservas chegam no seu e-mail.

## Créditos das fotos
Todas as fotos foram geradas por IA (Gemini) em 03/12/2026, a partir dos prompts em `prompts-imagens.md`.
São imagens originais, sem pessoas reais nem marcas. `hero.jpg` (horizontal) está guardada para o novo topo em tela cheia.


## Direção visual (v5): "cinema + lambe-lambe"
- Cinema: fundo carvão, foto de abertura presa no fundo enquanto o texto passa por cima, letreiro Big Shoulders em caixa-alta, destaque cor de brasa.
- Lambe-lambe: cardápio num cartaz de papel com abas, happy hour como cartaz vermelho colado com fita, agenda como muro de cartazes coloridos, faixa vermelha rolando.
- Fontes: Big Shoulders Display (títulos), Shrikhand (marca e detalhes pintados), Karla (texto).

## Animações
- Abertura: a foto "acende", o título sobe linha por linha, depois texto e botões.
- Ao rolar: a foto de abertura aproxima e escurece; o manifesto acende palavra por palavra; cartazes "colam" no muro; fotos abrem como cortina; polaroides do varal entram balançando; faixa vermelha rola sem parar (pausa com o mouse).
- Segurança: tudo visível se o JavaScript falhar; cada parte anima uma vez; rolagem rápida e links do menu revelam o que ficou para trás; quem pede menos movimento vê o site parado.
- Agenda e faixa rolando saem dos dados em `js/script.js` (AGENDA). Mude só lá.
