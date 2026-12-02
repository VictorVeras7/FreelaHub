// Povoa o FreelaHub pela API (localhost:3000) e gera datas-retroativas.sql.
import { writeFileSync } from 'node:fs';

const API = process.env.API ?? 'http://localhost:3000';
const SENHA = 'Freela@2026';

async function chamar(metodo, caminho, corpo, token) {
  const r = await fetch(API + caminho, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`${metodo} ${caminho} -> ${r.status} ${texto}`);
  return texto ? JSON.parse(texto) : null;
}

const clientes = [
  ['Ana Souza', 'ana.souza'],
  ['Carlos Mendes', 'carlos.mendes'],
  ['Juliana Ribeiro', 'juliana.ribeiro'],
  ['Rafael Lima', 'rafael.lima'],
  ['Patrícia Gomes', 'patricia.gomes'],
  ['Fernando Alves', 'fernando.alves'],
];
const freelancers = [
  ['Lucas Martins', 'lucas.martins', 'desenvolvedor full stack com React e Node.js'],
  ['Beatriz Costa', 'beatriz.costa', 'designer de UI/UX'],
  ['Gabriel Rocha', 'gabriel.rocha', 'desenvolvedor mobile com Flutter e React Native'],
  ['Mariana Duarte', 'mariana.duarte', 'redatora com foco em SEO'],
  ['Thiago Nunes', 'thiago.nunes', 'analista de dados com Python e Power BI'],
  ['Camila Freitas', 'camila.freitas', 'social media e designer gráfica'],
  ['Pedro Henrique Silva', 'pedro.silva', 'desenvolvedor back-end com Java e PostgreSQL'],
  ['Larissa Moura', 'larissa.moura', 'ilustradora e designer de marca'],
  ['Bruno Carvalho', 'bruno.carvalho', 'desenvolvedor WordPress e WooCommerce'],
  ['Isabela Teixeira', 'isabela.teixeira', 'editora de vídeo e motion designer'],
];

// estado: CONCLUIDO | RETIDO | ACEITO | CANCELADO | ABERTO
// dias: há quantos dias o projeto foi publicado; props: índices dos freelancers; venc: índice em props da proposta aceita
const projetos = [
  { c: 0, dias: 41, estado: 'CONCLUIDO', props: [1, 7, 5], venc: 0, prazo: '2026-11-05', orc: 1800,
    titulo: 'Identidade visual para ateliê de costura',
    desc: 'Preciso de logotipo, paleta de cores e aplicação em etiquetas e cartão de visita para o Ateliê Ana Souza. Público feminino, estilo delicado e artesanal.',
    hab: ['Branding', 'Illustrator', 'Design gráfico'] },
  { c: 1, dias: 38, estado: 'CONCLUIDO', props: [8, 0, 6], venc: 0, prazo: '2026-11-10', orc: 2500,
    titulo: 'Site institucional para escritório de contabilidade',
    desc: 'Site com páginas de serviços, equipe, blog e formulário de contato que envie para o e-mail do escritório. Já temos domínio e hospedagem.',
    hab: ['WordPress', 'SEO', 'HTML/CSS'] },
  { c: 2, dias: 36, estado: 'CONCLUIDO', props: [5, 1], venc: 0, prazo: '2026-11-15', orc: 1200,
    titulo: 'Gestão de Instagram por um mês',
    desc: 'Planejamento de conteúdo, 12 posts e 20 stories para a Clínica Sorriso, com foco em prevenção e clareamento. Fornecemos as fotos da clínica.',
    hab: ['Social media', 'Canva', 'Copywriting'] },
  { c: 3, dias: 34, estado: 'CONCLUIDO', props: [4, 6, 0], venc: 0, prazo: '2026-11-20', orc: 3200,
    titulo: 'Dashboard de vendas no Power BI',
    desc: 'Integrar planilhas do ERP e montar um dashboard com faturamento, ticket médio e vendas por região, com atualização diária.',
    hab: ['Power BI', 'SQL', 'Excel'] },
  { c: 4, dias: 30, estado: 'CONCLUIDO', props: [3, 5], venc: 0, prazo: '2026-11-18', orc: 900,
    titulo: 'Textos para o site da confeitaria',
    desc: 'Textos das páginas Sobre, Cardápio e Encomendas da Doce Encanto, otimizados para buscas locais em Quixadá.',
    hab: ['Redação', 'SEO'] },
  { c: 5, dias: 27, estado: 'CONCLUIDO', props: [9, 5, 7], venc: 0, prazo: '2026-11-22', orc: 1500,
    titulo: 'Vídeo de apresentação de imóveis',
    desc: 'Edição de 5 vídeos curtos (até 60 s) a partir de gravações dos imóveis, com legendas e trilha, para Reels e TikTok.',
    hab: ['Edição de vídeo', 'Premiere', 'Motion'] },
  { c: 0, dias: 22, estado: 'RETIDO', props: [8, 0, 6, 2], venc: 1, prazo: '2026-12-15', orc: 4500,
    titulo: 'Loja virtual para o ateliê',
    desc: 'E-commerce com catálogo de peças sob medida, cálculo de frete, pagamento por Pix e cartão e painel para cadastrar produtos.',
    hab: ['React', 'Node.js', 'E-commerce'] },
  { c: 3, dias: 20, estado: 'RETIDO', props: [2, 0], venc: 0, prazo: '2026-12-20', orc: 7000,
    titulo: 'Aplicativo de agendamento para barbearias',
    desc: 'MVP em Flutter com cadastro de clientes, agenda por profissional, lembrete por notificação e área do dono da barbearia.',
    hab: ['Flutter', 'Firebase', 'Mobile'] },
  { c: 2, dias: 18, estado: 'RETIDO', props: [6, 0], venc: 0, prazo: '2026-12-18', orc: 3800,
    titulo: 'Integração da agenda da clínica com WhatsApp',
    desc: 'API que lê a agenda do sistema da clínica e envia confirmação de consulta pelo WhatsApp um dia antes.',
    hab: ['Java', 'APIs REST', 'Integrações'] },
  { c: 5, dias: 15, estado: 'RETIDO', props: [1, 7], venc: 0, prazo: '2026-12-10', orc: 2200,
    titulo: 'Redesign do portal de imóveis',
    desc: 'Novo layout no Figma para a busca de imóveis, página do imóvel e área do corretor, com protótipo navegável.',
    hab: ['Figma', 'UI/UX', 'Prototipação'] },
  { c: 1, dias: 12, estado: 'ACEITO', props: [4, 6], venc: 1, prazo: '2026-12-22', orc: 2800,
    titulo: 'Automação de conciliação bancária',
    desc: 'Script que importa extratos OFX e cruza com os lançamentos do sistema contábil, gerando relatório de divergências.',
    hab: ['Python', 'Automação', 'Excel'] },
  { c: 4, dias: 10, estado: 'ACEITO', props: [7, 5, 1], venc: 0, prazo: '2026-12-12', orc: 1100,
    titulo: 'Ilustrações para embalagens de Natal',
    desc: 'Quatro ilustrações natalinas para caixas de bombons e etiquetas, entregues em vetor e prontas para gráfica.',
    hab: ['Ilustração', 'Illustrator'] },
  { c: 3, dias: 25, estado: 'CANCELADO', props: [3], prazo: '2026-11-30', orc: 600,
    titulo: 'Artigos para blog de tecnologia',
    desc: 'Quatro artigos de 1.200 palavras sobre produtividade para pequenas empresas.',
    hab: ['Redação', 'SEO'] },
  { c: 5, dias: 9, estado: 'CANCELADO', props: [], prazo: '2026-12-05', orc: 800,
    titulo: 'Tour virtual 360° de apartamento decorado',
    desc: 'Captura e montagem de tour 360° de um apartamento decorado. Cancelado porque o imóvel foi vendido antes.',
    hab: ['Fotografia 360°'] },
  { c: 0, dias: 6, estado: 'ABERTO', props: [5, 9, 1], prazo: '2026-12-30', orc: 1500,
    titulo: 'Campanha de fim de ano no Instagram',
    desc: 'Criação de 8 posts e 4 Reels para a coleção de festas do ateliê, com calendário de publicação até 31/12.',
    hab: ['Social media', 'Reels', 'Canva'] },
  { c: 1, dias: 5, estado: 'ABERTO', props: [6, 0, 8], prazo: '2027-01-15', orc: 5500,
    titulo: 'Portal do cliente para envio de documentos',
    desc: 'Área logada onde os clientes do escritório enviam notas e comprovantes, com aviso para o contador responsável e histórico por mês.',
    hab: ['React', 'Node.js', 'PostgreSQL'] },
  { c: 2, dias: 4, estado: 'ABERTO', props: [3, 5], prazo: '2026-12-28', orc: 700,
    titulo: 'Roteiros para vídeos educativos sobre saúde bucal',
    desc: 'Seis roteiros curtos (até 90 s) em linguagem simples para pacientes, revisados com a dentista responsável.',
    hab: ['Roteiro', 'Redação'] },
  { c: 3, dias: 3, estado: 'ABERTO', props: [4, 6], prazo: '2027-01-20', orc: 4000,
    titulo: 'Modelo de previsão de demanda',
    desc: 'Modelo que preveja a demanda semanal por loja a partir do histórico de vendas de dois anos, com relatório explicando as variáveis.',
    hab: ['Python', 'Machine learning', 'Pandas'] },
  { c: 4, dias: 2, estado: 'ABERTO', props: [2, 0], prazo: '2027-01-30', orc: 6000,
    titulo: 'App de encomendas para a confeitaria',
    desc: 'Aplicativo para clientes montarem a encomenda de bolos e doces, escolherem data de retirada e pagarem pelo app.',
    hab: ['React Native', 'Mobile', 'Pagamentos'] },
  { c: 5, dias: 2, estado: 'ABERTO', props: [], prazo: '2027-01-10', orc: 2000,
    titulo: 'Landing page para lançamento de condomínio',
    desc: 'Página de captura de leads para o lançamento do Residencial Serra Azul, com galeria, planta e formulário integrado ao CRM.',
    hab: ['Landing page', 'React', 'SEO'] },
  { c: 2, dias: 1, estado: 'ABERTO', props: [], prazo: '2027-02-01', orc: 1300,
    titulo: 'Fotos profissionais da clínica',
    desc: 'Ensaio fotográfico do consultório e da equipe para site e redes sociais, com tratamento de 30 fotos.',
    hab: ['Fotografia', 'Lightroom'] },
];

const mensagens = [
  (f, p) => `Olá! Sou ${f[2]} e já fiz trabalhos parecidos com "${p.titulo}". Posso começar ainda esta semana e envio prévias a cada etapa.`,
  (f) => `Oi, tudo bem? Trabalho como ${f[2]} há alguns anos. Li a descrição com atenção e consigo entregar dentro do prazo, com duas rodadas de ajustes incluídas.`,
  (f) => `Boa tarde! Tenho portfólio com projetos semelhantes e posso mandar exemplos. Como ${f[2]}, proponho uma reunião rápida no início para alinharmos expectativas.`,
  (f) => `Olá! Me interessei pelo projeto. Atuo como ${f[2]} e costumo trabalhar com entregas parciais, para você acompanhar a evolução.`,
];
const fatores = [0.95, 1.05, 0.88, 1.12, 1.0];

const sql = [];
const desloca = (dias, horas = 0) => `now() - interval '${dias} days' + interval '${horas} hours'`;

const tokens = {};
const ids = {};
async function cadastrarELogar(nome, login, perfil) {
  const email = `${login}@exemplo.com.br`;
  try {
    await chamar('POST', '/usuarios', { nome, email, senha: SENHA, perfil });
  } catch (e) {
    if (!String(e.message).includes('409')) throw e;
  }
  const sessao = await chamar('POST', '/sessoes', { email, senha: SENHA });
  tokens[login] = sessao.token;
  ids[login] = sessao.usuario.id;
}

for (const [nome, login] of clientes) await cadastrarELogar(nome, login, 'CLIENTE');
for (const [nome, login] of freelancers) await cadastrarELogar(nome, login, 'FREELANCER');

const resumo = { CONCLUIDO: 0, RETIDO: 0, ACEITO: 0, CANCELADO: 0, ABERTO: 0, propostas: 0 };
for (const p of projetos) {
  const tc = tokens[clientes[p.c][1]];
  const projeto = await chamar('POST', '/projetos',
    { titulo: p.titulo, descricao: p.desc, orcamento: p.orc, prazoDesejado: p.prazo, habilidades: p.hab }, tc);
  sql.push(`UPDATE projetos SET criado_em = ${desloca(p.dias, 9)} WHERE id = '${projeto.id}';`);

  const propostas = [];
  for (const [i, fi] of p.props.entries()) {
    const f = freelancers[fi];
    const valor = Math.round((p.orc * fatores[(i + fi) % fatores.length]) / 10) * 10;
    const prazoDias = 5 + ((fi * 7 + i * 3) % 25);
    const prop = await chamar('POST', `/projetos/${projeto.id}/propostas`,
      { valor, prazoDias, mensagem: mensagens[(fi + i) % mensagens.length](f, p) }, tokens[f[1]]);
    propostas.push(prop);
    resumo.propostas++;
    const horas = 9 + 5 + i * 7; // algumas horas depois da publicação
    sql.push(`UPDATE propostas SET criada_em = ${desloca(p.dias, horas)} WHERE id = '${prop.id}';`);
  }

  if (p.estado === 'CANCELADO') {
    await chamar('POST', `/projetos/${projeto.id}/cancelamento`, {}, tc);
  } else if (p.estado !== 'ABERTO') {
    const aceita = propostas[p.venc];
    const contrato = await chamar('POST', `/propostas/${aceita.id}/aceite`, {}, tc);
    const diaAceite = Math.max(p.dias - 3, 0);
    sql.push(`UPDATE contratos SET criado_em = ${desloca(diaAceite, 15)} WHERE id = '${contrato.id}';`);
    if (p.estado === 'RETIDO' || p.estado === 'CONCLUIDO') {
      const pg = await chamar('POST', `/contratos/${contrato.id}/pagamento`, {}, tc);
      let diaPg = Math.max(diaAceite - 1, 0);
      if (p.estado === 'CONCLUIDO') {
        await chamar('POST', `/contratos/${contrato.id}/confirmacao-entrega`, {}, tc);
        diaPg = Math.max(diaAceite - Math.min(aceita.prazoDias, diaAceite - 1), 0);
      }
      sql.push(`UPDATE pagamentos SET atualizado_em = ${desloca(diaPg, 11)} WHERE id = '${pg.id}';`);
    }
  }
  resumo[p.estado]++;
}

writeFileSync(new URL('./datas-retroativas.sql', import.meta.url), ['BEGIN;', ...sql, 'COMMIT;'].join('\n') + '\n');
console.log(JSON.stringify(resumo));
