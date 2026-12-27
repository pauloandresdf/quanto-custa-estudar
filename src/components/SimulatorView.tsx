import { useMemo, useState } from 'react';
import { Bus, Car, Flame, Home, RotateCcw, Utensils } from 'lucide-react';
import type { IndexDataset } from '../types';
import { fmtBRL, fmtNumber, fmtPct } from '../utils/format';

interface SimulatorViewProps {
  data: IndexDataset;
}

type TransportMode = 'onibus' | 'veiculo';

export function SimulatorView({ data }: SimulatorViewProps) {
  const defaults = data.config.simulator_defaults;
  const v12m = data.latest.variacoes_pct['12m'];

  const [moradia, setMoradia] = useState<number>(defaults.moradia_brl);
  const [alimentacao, setAlimentacao] = useState<number>(defaults.alimentacao_brl);
  const [mode, setMode] = useState<TransportMode>(defaults.transporte_modo);
  const [passagensSemana, setPassagensSemana] = useState<number>(defaults.passagens_por_semana);
  const [tarifaOnibus, setTarifaOnibus] = useState<number>(defaults.tarifa_onibus_brl);
  const [meiaEstudante, setMeiaEstudante] = useState<boolean>(defaults.meia_estudante);
  const [kmSemana, setKmSemana] = useState<number>(defaults.km_por_semana);
  const [consumoKmL, setConsumoKmL] = useState<number>(defaults.consumo_km_por_litro);
  const [precoGasolina, setPrecoGasolina] = useState<number>(defaults.preco_gasolina_brl);

  // Shock scenario controls
  const [shockRentPct, setShockRentPct] = useState<number>(0);
  const [shockFoodPct, setShockFoodPct] = useState<number>(0);
  const [shockTransportPct, setShockTransportPct] = useState<number>(0);

  const resetDefaults = () => {
    setMoradia(defaults.moradia_brl);
    setAlimentacao(defaults.alimentacao_brl);
    setMode(defaults.transporte_modo);
    setPassagensSemana(defaults.passagens_por_semana);
    setTarifaOnibus(defaults.tarifa_onibus_brl);
    setMeiaEstudante(defaults.meia_estudante);
    setKmSemana(defaults.km_por_semana);
    setConsumoKmL(defaults.consumo_km_por_litro);
    setPrecoGasolina(defaults.preco_gasolina_brl);
    setShockRentPct(0);
    setShockFoodPct(0);
    setShockTransportPct(0);
  };

  const calc = useMemo(() => {
    const weeksPerMonth = 4.33;
    const effectiveFare = meiaEstudante ? tarifaOnibus * 0.5 : tarifaOnibus;
    const transporteBase =
      mode === 'onibus'
        ? passagensSemana * weeksPerMonth * effectiveFare
        : consumoKmL > 0
          ? (kmSemana * weeksPerMonth / consumoKmL) * precoGasolina
          : 0;

    const totalBase = moradia + alimentacao + transporteBase;

    const shares = {
      moradia: totalBase > 0 ? (moradia / totalBase) * 100 : 0,
      alimentacao: totalBase > 0 ? (alimentacao / totalBase) * 100 : 0,
      transporte: totalBase > 0 ? (transporteBase / totalBase) * 100 : 0,
    };

    // Estimate personal 12m inflation using real component 12m variations from the observatory
    const rMor = (v12m.moradia ?? 0) / 100;
    const rAli = (v12m.alimentacao ?? 0) / 100;
    const rTra = (v12m.transporte ?? 0) / 100;

    const moradia12mAgo = moradia / (1 + rMor);
    const alim12mAgo = alimentacao / (1 + rAli);
    const transp12mAgo = transporteBase / (1 + rTra);
    const total12mAgo = moradia12mAgo + alim12mAgo + transp12mAgo;
    const personalInflation12m =
      total12mAgo > 0 ? ((totalBase - total12mAgo) / total12mAgo) * 100 : 0;
    const deltaBRL12m = totalBase - total12mAgo;

    // Shock simulation
    const moradiaShock = moradia * (1 + shockRentPct / 100);
    const alimShock = alimentacao * (1 + shockFoodPct / 100);
    const transpShock = transporteBase * (1 + shockTransportPct / 100);
    const totalShock = moradiaShock + alimShock + transpShock;
    const shockDiffMonth = totalShock - totalBase;
    const shockDiffYear = shockDiffMonth * 12;

    return {
      transporteBase,
      totalBase,
      shares,
      total12mAgo,
      personalInflation12m,
      deltaBRL12m,
      totalShock,
      shockDiffMonth,
      shockDiffYear,
    };
  }, [
    moradia,
    alimentacao,
    mode,
    passagensSemana,
    tarifaOnibus,
    meiaEstudante,
    kmSemana,
    consumoKmL,
    precoGasolina,
    v12m,
    shockRentPct,
    shockFoodPct,
    shockTransportPct,
  ]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Simulador de Orçamento do Estudante no Recife
          </h1>
          <p className="text-sm text-slate-600">
            Traduza o índice para a sua realidade, compare seus pesos com a cesta do observatório e
            teste cenários de choque (+5% / +10%).
          </p>
        </div>
        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar padrão
        </button>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs column */}
        <div className="space-y-5 lg:col-span-7">
          {/* Moradia */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Home className="h-4 w-4 text-blue-600" />
                Moradia (Aluguel / República / Condomínio)
              </label>
              <span className="tabular-nums text-sm font-bold text-blue-700">
                {fmtBRL(moradia)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={2500}
              step={50}
              value={moradia}
              onChange={(e) => setMoradia(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { label: 'Com família (R$ 0)', val: 0 },
                { label: 'República (R$ 650)', val: 650 },
                { label: 'Quarto/Kitnet (R$ 950)', val: 950 },
                { label: 'Studio (R$ 1.350)', val: 1350 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setMoradia(p.val)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Alimentação */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Utensils className="h-4 w-4 text-teal-600" />
                Alimentação (Mercado + RU / Refeições fora)
              </label>
              <span className="tabular-nums text-sm font-bold text-teal-700">
                {fmtBRL(alimentacao)}
              </span>
            </div>
            <input
              type="range"
              min={150}
              max={1800}
              step={25}
              value={alimentacao}
              onChange={(e) => setAlimentacao(Number(e.target.value))}
              className="mt-3 w-full accent-teal-600"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { label: 'Econômico / RU (R$ 450)', val: 450 },
                { label: 'Médio (R$ 700)', val: 700 },
                { label: 'Fora com frequência (R$ 1.000)', val: 1000 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setAlimentacao(p.val)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Transporte */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900">Deslocamento Mensal</span>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setMode('onibus')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                    mode === 'onibus' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  <Bus className="h-3.5 w-3.5" /> Ônibus (RMR)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('veiculo')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                    mode === 'veiculo' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  <Car className="h-3.5 w-3.5" /> Carro / Moto
                </button>
              </div>
            </div>

            {mode === 'onibus' ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Passagens por semana ({passagensSemana})
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    step={2}
                    value={passagensSemana}
                    onChange={(e) => setPassagensSemana(Number(e.target.value))}
                    className="mt-2 w-full accent-amber-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Tarifa Bilhete Único (R$)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min={1}
                    max={15}
                    value={tarifaOnibus}
                    onChange={(e) => setTarifaOnibus(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={meiaEstudante}
                    onChange={(e) => setMeiaEstudante(e.target.checked)}
                    className="h-4 w-4 rounded accent-amber-600"
                  />
                  Usar meia-passagem VEM Estudante (50% de desconto na tarifa)
                </label>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">Km por semana</label>
                  <input
                    type="number"
                    min={10}
                    max={800}
                    step={10}
                    value={kmSemana}
                    onChange={(e) => setKmSemana(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Consumo (km/L)</label>
                  <input
                    type="number"
                    min={4}
                    max={50}
                    step={1}
                    value={consumoKmL}
                    onChange={(e) => setConsumoKmL(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Gasolina (R$/L)</label>
                  <input
                    type="number"
                    min={3}
                    max={12}
                    step={0.1}
                    value={precoGasolina}
                    onChange={(e) => setPrecoGasolina(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>
              </div>
            )}
            <div className="mt-3 text-right text-xs text-slate-600">
              Estimativa mensal de transporte:{' '}
              <strong className="tabular-nums text-amber-700">{fmtBRL(calc.transporteBase)}</strong>
            </div>
          </div>

          {/* Shock scenarios */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Flame className="h-4 w-4 text-amber-600" />
              Cenários de Choque ("E se subir...?")
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Simule reajustes de +5% ou +10% em cada componente para medir o impacto no seu bolso.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: 'Aluguel / Moradia',
                  val: shockRentPct,
                  setter: setShockRentPct,
                },
                {
                  label: 'Alimentação',
                  val: shockFoodPct,
                  setter: setShockFoodPct,
                },
                {
                  label: 'Transporte / Combustível',
                  val: shockTransportPct,
                  setter: setShockTransportPct,
                },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-amber-200 bg-white p-3">
                  <div className="text-xs font-semibold text-slate-800">{s.label}</div>
                  <div className="mt-2 flex gap-1.5">
                    {[0, 5, 10].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => s.setter(pct)}
                        className={`flex-1 rounded-md py-1 text-xs font-semibold transition ${
                          s.val === pct
                            ? 'bg-amber-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {pct === 0 ? '0%' : `+${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results column */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Seu Custo Mensal Estimado
            </div>
            <div className="tabular-nums mt-2 text-4xl font-extrabold text-white">
              {fmtBRL(calc.totalBase)}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Baseado na sua configuração atual (Moradia + Alimentação + Transporte)
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4 text-xs">
              {[
                {
                  label: 'Moradia',
                  brl: moradia,
                  userShare: calc.shares.moradia,
                  indexShare: data.config.weights.moradia * 100,
                  bar: 'bg-blue-500',
                },
                {
                  label: 'Alimentação',
                  brl: alimentacao,
                  userShare: calc.shares.alimentacao,
                  indexShare: data.config.weights.alimentacao * 100,
                  bar: 'bg-teal-400',
                },
                {
                  label: 'Transporte',
                  brl: calc.transporteBase,
                  userShare: calc.shares.transporte,
                  indexShare: data.config.weights.transporte * 100,
                  bar: 'bg-amber-400',
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-slate-200">
                    <span>{item.label}</span>
                    <span className="tabular-nums">
                      {fmtBRL(item.brl)} ({fmtNumber(item.userShare, 1)}% · índice:{' '}
                      {item.indexShare.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${item.bar}`}
                      style={{ width: `${Math.min(100, item.userShare)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal vs Index 12m Inflation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Sua Inflação Pessoal (Últimos 12 Meses)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Aplicando as variações reais de 12 meses do Recife ao seu perfil de gastos:
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] font-medium text-slate-500">Sua cesta (12m)</div>
                <div className="tabular-nums mt-1 text-xl font-bold text-slate-900">
                  {fmtPct(calc.personalInflation12m)}
                </div>
                <div className="tabular-nums text-[11px] text-amber-700">
                  +{fmtBRL(calc.deltaBRL12m)}/mês
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] font-medium text-slate-500">Índice Observatório</div>
                <div className="tabular-nums mt-1 text-xl font-bold text-teal-700">
                  {fmtPct(v12m.geral)}
                </div>
                <div className="text-[11px] text-slate-500">
                  IPCA RM Recife: {fmtPct(v12m.ipca_geral)}
                </div>
              </div>
            </div>
          </div>

          {/* Shock Output */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">Resultado do Cenário de Choque</h2>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-xs text-slate-600">Novo custo mensal</span>
              <span className="tabular-nums text-2xl font-extrabold text-slate-900">
                {fmtBRL(calc.totalShock)}
              </span>
            </div>
            <div className="mt-2 flex justify-between text-xs text-slate-600">
              <span>Impacto por mês</span>
              <span className="tabular-nums font-semibold text-amber-700">
                +{fmtBRL(calc.shockDiffMonth)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-xs text-slate-600">
              <span>Impacto em 12 meses</span>
              <span className="tabular-nums font-semibold text-amber-700">
                +{fmtBRL(calc.shockDiffYear)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
