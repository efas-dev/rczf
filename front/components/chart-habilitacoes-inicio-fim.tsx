"use client"

import * as React from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Input } from "@/components/ui/input"

interface DadoHabilitacaoInicioFim {
  periodo: string;
  habilitacoes_abertas: number;
  habilitacoes_fechadas: number;
  balanco: number;
  inicio_periodo: string;
  fim_periodo: string;
}

interface ApiResponseHabilitacaoInicioFim {
  periodicidade: string;
  filtro_anos: number | null;
  total_registros: number;
  dados: DadoHabilitacaoInicioFim[];
}

const chartConfig = {
  abertas: {
    label: "Abertas",
    color: "hsl(var(--chart-1))",
  },
  fechadas: {
    label: "Fechadas", 
    color: "hsl(var(--chart-2))",
  },
  balanco: {
    label: "Balanço",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

export function ChartHabilitacaoInicioFim() {
  const [periodo, setPeriodo] = React.useState<"anual" | "trimestral" | "mensal">("anual")
  const [anos, setAnos] = React.useState("")
  const [chartData, setChartData] = React.useState<DadoHabilitacaoInicioFim[]>([])
  const [loading, setLoading] = React.useState(false)
  
  // Estados para os switches
  const [mostrarAbertas, setMostrarAbertas] = React.useState(true)
  const [mostrarFechadas, setMostrarFechadas] = React.useState(true)
  const [mostrarBalanco, setMostrarBalanco] = React.useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
      
      // Fazemos 3 chamadas em paralelo para obter abertas, fechadas e balanço
      const baseUrl = `${apiUrl}/estatisticas/habilitacoes_inicio_fim?periodicidade=${periodo}`
      const filtroUrl = anos && parseInt(anos) > 0 ? `&filtro_anos=${anos}` : ''
      
      const urls = {
        abertas: `${baseUrl}&tipo_estatistica=abertas${filtroUrl}`,
        fechadas: `${baseUrl}&tipo_estatistica=fechadas${filtroUrl}`,
        balanco: `${baseUrl}&tipo_estatistica=balanco${filtroUrl}`
      }
      
      console.log('Fazendo chamadas para:', urls)
      
      // Fazemos as 3 chamadas em paralelo
      const [responseAbertas, responseFechadas, responseBalanco] = await Promise.all([
        fetch(urls.abertas),
        fetch(urls.fechadas),
        fetch(urls.balanco)
      ])
      
      console.log('Status das respostas:', {
        abertas: responseAbertas.status,
        fechadas: responseFechadas.status,
        balanco: responseBalanco.status
      })
      
      if (!responseAbertas.ok || !responseFechadas.ok || !responseBalanco.ok) {
        const errors = await Promise.all([
          responseAbertas.ok ? null : responseAbertas.text(),
          responseFechadas.ok ? null : responseFechadas.text(),
          responseBalanco.ok ? null : responseBalanco.text()
        ])
        console.error('Detalhes dos erros:', errors)
        throw new Error('Erro em uma ou mais chamadas da API')
      }
      
      const [dataAbertas, dataFechadas, dataBalanco] = await Promise.all([
        responseAbertas.json(),
        responseFechadas.json(),
        responseBalanco.json()
      ])
      
      console.log('Dados recebidos da API:', { dataAbertas, dataFechadas, dataBalanco })
      
      // Combinamos os dados das 3 chamadas em um único array
      const dadosCombinados = dataBalanco.dados.map(itemBalanco => {
        const itemAbertas = dataAbertas.dados.find(a => a.periodo === itemBalanco.periodo) || {}
        const itemFechadas = dataFechadas.dados.find(f => f.periodo === itemBalanco.periodo) || {}
        
        return {
          periodo: itemBalanco.periodo,
          habilitacoes_abertas: itemAbertas.habilitacoes_abertas || 0,
          habilitacoes_fechadas: itemFechadas.habilitacoes_fechadas || 0,
          balanco: itemBalanco.balanco || 0,
          inicio_periodo: itemBalanco.inicio_periodo,
          fim_periodo: itemBalanco.fim_periodo
        }
      })
      
      setChartData(dadosCombinados)
    } catch (error) {
      console.error('Erro ao buscar dados de habilitações início/fim:', error)
      setChartData([])
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [periodo, anos])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold">Habilitações - Início e Fim</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Visualização das habilitações abertas, fechadas e balanço ao longo do tempo
          </CardDescription>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="abertas"
                checked={mostrarAbertas}
                onCheckedChange={setMostrarAbertas}
              />
              <Label htmlFor="abertas" className="text-sm font-medium">
                Abertas
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="fechadas"
                checked={mostrarFechadas}
                onCheckedChange={setMostrarFechadas}
              />
              <Label htmlFor="fechadas" className="text-sm font-medium">
                Fechadas
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="balanco"
                checked={mostrarBalanco}
                onCheckedChange={setMostrarBalanco}
              />
              <Label htmlFor="balanco" className="text-sm font-medium">
                Balanço
              </Label>
            </div>
          </div>
          <Input
            type="number"
            value={anos}
            onChange={(e) => setAnos(e.target.value)}
            className="w-[95px] h-10 px-3 py-1.5 text-center"
            min="1"
            max="10"
            placeholder="Recorte"
          />
          <div className="flex items-center gap-1 rounded-lg border p-1">
            <button
              onClick={() => setPeriodo("anual")}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                periodo === "anual"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Anual
            </button>
            <button
              onClick={() => setPeriodo("trimestral")}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                periodo === "trimestral"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Trimestral
            </button>
            <button
              onClick={() => setPeriodo("mensal")}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                periodo === "mensal"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              Mensal
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        
        {loading ? (
          <div className="h-[300px] w-full flex items-center justify-center">
            <div className="text-muted-foreground">Carregando dados...</div>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[300px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ left: 12, right: 12, top: 12, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="periodo"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  className="text-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  className="text-muted-foreground"
                />
                <ChartTooltip
                  content={<ChartTooltipContent hideLabel />}
                  cursor={{ stroke: "hsl(var(--muted-foreground))", strokeWidth: 1 }}
                />
                {mostrarAbertas && (
                  <Line
                    type="monotone"
                    dataKey="habilitacoes_abertas"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    dot={{
                      fill: "hsl(var(--chart-1))",
                      strokeWidth: 2,
                      r: 3,
                      className: "fill-chart-1",
                    }}
                    activeDot={{
                      r: 5,
                      stroke: "hsl(var(--chart-1))",
                      strokeWidth: 2,
                      className: "fill-background stroke-chart-1",
                    }}
                  />
                )}
                {mostrarFechadas && (
                  <Line
                    type="monotone"
                    dataKey="habilitacoes_fechadas"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    dot={{
                      fill: "hsl(var(--chart-2))",
                      strokeWidth: 2,
                      r: 3,
                      className: "fill-chart-2",
                    }}
                    activeDot={{
                      r: 5,
                      stroke: "hsl(var(--chart-2))",
                      strokeWidth: 2,
                      className: "fill-background stroke-chart-2",
                    }}
                  />
                )}
                {mostrarBalanco && (
                  <Line
                    type="monotone"
                    dataKey="balanco"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={2}
                    dot={{
                      fill: "hsl(var(--chart-3))",
                      strokeWidth: 2,
                      r: 3,
                      className: "fill-chart-3",
                    }}
                    activeDot={{
                      r: 5,
                      stroke: "hsl(var(--chart-3))",
                      strokeWidth: 2,
                      className: "fill-background stroke-chart-3",
                    }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}