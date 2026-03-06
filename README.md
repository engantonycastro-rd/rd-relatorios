# RD Soluções – Gerador de Relatório Fotográfico

Sistema web para geração de relatórios fotográficos de obras no padrão RD Soluções Ltda.

## Funcionalidades

- Upload de fotos via drag & drop ou clique
- Edição de legenda individual por foto
- Reordenação por drag & drop ou botões ↑↓
- Prévia do relatório antes de gerar
- Geração de PDF no layout oficial da empresa (A4, 2 colunas)
- Cabeçalho completo com logo, dados da empresa e informações da obra
- Numeração automática de páginas

## Tecnologias

- React 18 + Vite
- jsPDF (geração de PDF)
- react-dropzone (upload de imagens)

## Desenvolvimento local

```bash
npm install
npm run dev
```

Acesse http://localhost:5173

## Deploy na Vercel

1. Faça push do projeto para um repositório no GitHub
2. Acesse https://vercel.com e faça login
3. Clique em **Add New → Project**
4. Importe o repositório do GitHub
5. As configurações são detectadas automaticamente pelo `vercel.json`
6. Clique em **Deploy**

A URL pública será gerada automaticamente pela Vercel.

## Estrutura do projeto

```
rd-relatorios/
├── public/
│   └── favicon.svg
├── src/
│   ├── utils/
│   │   └── generatePDF.js   ← lógica de geração do PDF
│   ├── App.jsx              ← componente principal
│   ├── App.css              ← estilos
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```

## Empresa

**RD Soluções Ltda**  
CNPJ: 43.357.757/0001-40  
Rua Bela Vista, 874, Jardins, São Gonçalo do Amarante/RN  
(84) 99641-8124
