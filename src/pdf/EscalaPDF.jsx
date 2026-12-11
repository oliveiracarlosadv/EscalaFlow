// Documento PDF da escala: página única, paisagem, A4 ou A3.
import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { ALTURA_CABECALHO, ALTURA_RODAPE, ESPACO, MARGEM } from '../lib/diagramacao.js';
import { ORDEM_TIPOS, tiposDoEsquema } from '../lib/codes.js';
import { MESES, formatBr } from '../lib/dates.js';
import { FONTE_OBS } from '../lib/diagramacao.js';

// Sem hifenização automática: palavras inteiras, leitura imediata.
Font.registerHyphenationCallback((palavra) => [palavra]);

const BORDA = '#9AA5B1';
const TEXTO = '#1F2933';
const SUAVE = '#52606D';
const CABECALHO_TABELA = '#E4E7EB';
const FIM_DE_SEMANA = '#F1F3F5';

const s = StyleSheet.create({
  page: { padding: MARGEM, fontFamily: 'Helvetica', color: TEXTO, backgroundColor: '#FFFFFF' },
  cab: { height: ALTURA_CABECALHO, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.2, borderBottomColor: TEXTO, paddingBottom: 4 },
  logoBox: { width: 96, height: 52, justifyContent: 'center', marginRight: 10 },
  logo: { objectFit: 'contain', maxWidth: 96, maxHeight: 52 },
  empresa: { flex: 1 },
  fantasia: { fontSize: 14, fontFamily: 'Helvetica-Bold' },
  linhaInfo: { fontSize: 9, color: SUAVE, marginTop: 1.5 },
  tituloBox: { alignItems: 'flex-end' },
  titulo: { fontSize: 15, fontFamily: 'Helvetica-Bold', letterSpacing: 0.6 },
  ref: { fontSize: 11, fontFamily: 'Helvetica-Bold', marginTop: 2 },
  tabela: { backgroundColor: '#FFFFFF', marginTop: ESPACO, borderTopWidth: 0.75, borderLeftWidth: 0.75, borderColor: BORDA },
  linha: { flexDirection: 'row' },
  cel: { borderRightWidth: 0.75, borderBottomWidth: 0.75, borderColor: BORDA, justifyContent: 'center', paddingHorizontal: 3 },
  rod: { height: ALTURA_RODAPE, marginTop: ESPACO, borderTopWidth: 1.2, borderTopColor: TEXTO, paddingTop: 4 },
  legenda: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  legItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  swatch: { width: 14, height: 9, borderWidth: 0.6, borderColor: BORDA, marginRight: 3 },
  assin: { flexDirection: 'row', marginTop: 'auto', alignItems: 'flex-end' },
  assinCampo: { flex: 1, marginRight: 22, borderTopWidth: 0.75, borderTopColor: TEXTO, paddingTop: 2 },
  meta: { width: 190, fontSize: 8, color: SUAVE, textAlign: 'right' },
});

export default function EscalaPDF({ empresa, setorNome, escala, resultado, emissao, notas }) {
  const { layout } = resultado;
  const { pagina, colunas, linhas, fontes, nivel, feriados } = layout;
  const referencia = `${MESES[escala.mes - 1]} de ${escala.ano}`;
  const ciencia = colunas.some((c) => c.chave === 'ciencia');
  const TIPOS = tiposDoEsquema(escala.esquema);
  const marcas = notas || { porDia: {}, porCelula: {} };
  const Marca = ({ n, embaixo }) => (n ? <Text style={{ position: 'absolute', ...(embaixo ? { bottom: 0.5 } : { top: 0.5 }), right: 1, fontSize: 5, fontFamily: 'Helvetica-Bold', color: '#B42318' }}>{n}</Text> : null);

  const fundoDia = (col) => (col.dia && (col.dia.semana === 0 || col.dia.semana === 6 || feriados[col.dia.iso]) ? FIM_DE_SEMANA : '#FFFFFF');

  return (
    <Document title={`Escala ${escala.numero} - ${referencia}`} author={escala.responsavel || empresa.nomeFantasia} creator="EscalaFlow" producer="EscalaFlow">
      <Page size={[pagina.largura, pagina.altura]} style={s.page} wrap={false}>
        {/* CABEÇALHO */}
        <View style={s.cab}>
          {empresa.logo ? (
            <View style={s.logoBox}><Image src={empresa.logo} style={s.logo} /></View>
          ) : null}
          <View style={s.empresa}>
            <Text style={s.fantasia}>{empresa.nomeFantasia || 'Empresa'}</Text>
            {empresa.razaoSocial ? <Text style={s.linhaInfo}>{empresa.razaoSocial}</Text> : null}
            {empresa.cnpj ? <Text style={s.linhaInfo}>CNPJ: {empresa.cnpj}</Text> : null}
            <Text style={s.linhaInfo}>Setor / equipe: {setorNome}</Text>
          </View>
          <View style={s.tituloBox}>
            <Text style={s.titulo}>ESCALA DE TRABALHO</Text>
            <Text style={s.ref}>{referencia.toUpperCase()}</Text>
            <Text style={s.linhaInfo}>Emissão: {formatBr(emissao)}</Text>
            <Text style={s.linhaInfo}>Nº {escala.numero}</Text>
          </View>
        </View>

        {/* TABELA */}
        <View style={s.tabela}>
          <View style={[s.linha, { height: layout.altCabecalhoTabela, backgroundColor: CABECALHO_TABELA }]}>
            {colunas.map((c) => (
              <View key={c.chave} style={[s.cel, { width: c.largura, alignItems: c.dia ? 'center' : 'flex-start', paddingHorizontal: c.dia ? 1 : 3, backgroundColor: c.dia ? (fundoDia(c) === '#FFFFFF' ? CABECALHO_TABELA : '#D5DAE0') : CABECALHO_TABELA }]}>
                <Text style={{ fontSize: c.dia ? (fontes.cabecalhoDia || fontes.cabecalho) : fontes.cabecalho, fontFamily: 'Helvetica-Bold', textAlign: c.dia ? 'center' : 'left', width: c.dia ? '100%' : undefined }}>{c.titulo}</Text>
                {c.subtitulo ? <Text style={{ fontSize: c.dia ? (fontes.cabecalhoDia || fontes.cabecalho) : fontes.cabecalho, fontFamily: 'Helvetica-Bold', textAlign: 'center', width: '100%' }}>{c.subtitulo}</Text> : null}
                {c.dia ? <Marca n={marcas.porDia[c.dia.iso]} embaixo /> : null}
              </View>
            ))}
          </View>

          {linhas.map((l) => (
            <View key={l.id} style={[s.linha, { height: l.altura }]}>
              {colunas.map((c, i) => {
                if (c.chave === 'nome') {
                  return (
                    <View key={c.chave} style={[s.cel, { width: c.largura }]}>
                      {l.nomeLinhas.map((t, k) => <Text key={k} style={{ fontSize: fontes.nome, fontFamily: 'Helvetica-Bold' }}>{t}</Text>)}
                    </View>
                  );
                }
                if (c.chave === 'funcao') {
                  return (
                    <View key={c.chave} style={[s.cel, { width: c.largura }]}>
                      {l.funcaoLinhas.map((t, k) => <Text key={k} style={{ fontSize: fontes.funcao }}>{t}</Text>)}
                      {l.setor ? <Text style={{ fontSize: fontes.funcao - 1, color: SUAVE }}>{l.setor}</Text> : null}
                    </View>
                  );
                }
                if (c.chave === 'horario') {
                  return (
                    <View key={c.chave} style={[s.cel, { width: c.largura, alignItems: 'center' }]}>
                      <Text style={{ fontSize: fontes.celula }}>{l.horario.replace(' às ', ' ')}</Text>
                    </View>
                  );
                }
                if (c.chave === 'ciencia') return <View key={c.chave} style={[s.cel, { width: c.largura }]} />;

                const cel = l.celulas[i - (nivel === 2 ? 3 : 2)];
                const tipo = cel?.tipo ? TIPOS[cel.tipo] : null;
                const fundo = tipo && cel.tipo !== 'TRABALHO' ? tipo.cor : fundoDia(c);
                return (
                  <View key={c.chave} style={[s.cel, { width: c.largura, alignItems: 'center', paddingHorizontal: 1, backgroundColor: fundo }]}>
                    {cel?.linhas.map((t, k) => (
                      <Text key={k} style={{ fontSize: fontes.celula, color: tipo ? tipo.texto : TEXTO, fontFamily: tipo && cel.tipo !== 'TRABALHO' ? 'Helvetica-Bold' : 'Helvetica' }}>{t}</Text>
                    ))}
                    <Marca n={marcas.porCelula[`${l.id}|${c.chave}`]} />
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* OBSERVAÇÕES (anotações do calendário) */}
        {layout.observacoes?.linhas.length ? (
          <View style={{ marginTop: ESPACO, height: layout.observacoes.altura - ESPACO }}>
            <Text style={{ fontSize: FONTE_OBS, fontFamily: 'Helvetica-Bold' }}>OBSERVAÇÕES</Text>
            {layout.observacoes.linhas.map((t, i) => <Text key={i} style={{ fontSize: FONTE_OBS, lineHeight: 1.25 }}>{t}</Text>)}
          </View>
        ) : null}

        {/* RODAPÉ */}
        <View style={s.rod}>
          <View style={s.legenda}>
            <Text style={{ fontSize: 8, fontFamily: 'Helvetica-Bold', marginRight: 8 }}>LEGENDA:</Text>
            {ORDEM_TIPOS.map((k) => {
              const t = TIPOS[k];
              const codigo = nivel === 2 ? `${t.curto} = ${t.rotulo}` : t.rotulo;
              return (
                <View key={k} style={s.legItem}>
                  <View style={[s.swatch, { backgroundColor: t.cor }]} />
                  <Text style={{ fontSize: 8 }}>
                    <Text style={{ fontFamily: 'Helvetica-Bold' }}>{codigo}</Text>
                    {k === 'TRABALHO' ? (nivel === 2 ? ' (horário da coluna HORÁRIO)' : ' (entrada-saída)') : ` (${t.descricao.toLowerCase()})`}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={s.assin}>
            <View style={s.assinCampo}>
              <Text style={{ fontSize: 8, fontFamily: 'Helvetica-Bold' }}>{escala.responsavel || ' '}</Text>
              <Text style={{ fontSize: 7.5, color: SUAVE }}>Responsável pela elaboração (assinatura)</Text>
            </View>
            {ciencia ? (
              <View style={[s.assinCampo, { borderTopWidth: 0 }]}>
                <Text style={{ fontSize: 7.5, color: SUAVE }}>Os trabalhadores declaram ciência desta escala mediante assinatura na coluna CIÊNCIA.</Text>
              </View>
            ) : null}
            <View style={s.meta}>
              <Text>Data de emissão: {formatBr(emissao)}</Text>
              <Text>Escala nº {escala.numero} · Papel {pagina.nome} paisagem</Text>
              <Text>Gerado pelo EscalaFlow</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
