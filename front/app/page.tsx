"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { ChevronRight, BarChart3, Home, FileText, Settings } from "lucide-react"
import { ChartHabilitacaoInicioFim } from "@/components/chart-habilitacoes-inicio-fim"

// Tipo para os dados da API
interface DadoAjuizamento {
  periodo: string;
  total_ajuizamentos: number;
  primeira_data: string;
  ultima_data: string;
}

interface ApiResponse {
  tipo_grupamento: string;
  filtro_anos: number | null;
  total_registros: number;
  dados: DadoAjuizamento[];
}

// Tipo para habilitações ativas
interface DadoHabilitacao {
  periodo: string;
  habilitacoes_ativas: number;
  inicio_periodo: string;
  fim_periodo: string;
  primeira_habilitacao: string;
  ultima_habilitacao: string;
}

interface ApiResponseHabilitacao {
  periodicidade: string;
  filtro_anos: number | null;
  total_registros: number;
  dados: DadoHabilitacao[];
}

function AppSidebar() {
  const [activeSection, setActiveSection] = useState<string>("estrategia")
  const [activePage, setActivePage] = useState<string>("charts")

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <Collapsible
                open={activeSection === "estrategia"}
                onOpenChange={(open) => setActiveSection(open ? "estrategia" : "")}
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton className="w-full justify-between">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4" />
                        <span>Estratégia</span>
                      </div>
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenu className="ml-4 mt-1">
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          isActive={activePage === "charts"}
                          onClick={() => setActivePage("charts")}
                          className="text-sm"
                        >
                          Charts
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Home className="h-4 w-4" />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <BarChart3 className="h-4 w-4" />
                  <span>Relatórios</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <FileText className="h-4 w-4" />
                  <span>Processos</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Settings className="h-4 w-4" />
                  <span>Configurações</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

export default function Page() {
  const [periodo, setPeriodo] = useState<"anual" | "trimestral" | "mensal">("anual")
  const [anos, setAnos] = useState("")
  const [chartData, setChartData] = useState<DadoAjuizamento[]>([])
  const [loading, setLoading] = useState(false)
  
  // Estados para habilitações ativas
  const [periodoHab, setPeriodoHab] = useState<"anual" | "trimestral" | "mensal">("anual")
  const [anosHab, setAnosHab] = useState("")
  const [chartDataHab, setChartDataHab] = useState<DadoHabilitacao[]>([])
  const [loadingHab, setLoadingHab] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
      const tipoGrupamento = periodo === "anual" ? "ano" : periodo === "trimestral" ? "trimestre" : "mes"
      
      let url = `${apiUrl}/estatisticas/processos/pais?tipo_grupamento=${tipoGrupamento}`
      if (anos && parseInt(anos) > 0) {
        url += `&filtro_anos=${anos}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`)
      }
      
      const data: ApiResponse = await response.json()
      
      // Transformar os dados para o formato esperado pelo gráfico
      const transformedData = data.dados.map(item => ({
        ...item,
        ajuizamentos: item.total_ajuizamentos
      }))
      
      setChartData(transformedData)
    } catch (error) {
      console.error('Erro ao buscar dados:', error)
      setChartData([])
    } finally {
      setLoading(false)
    }
  }

  const fetchDataHab = async () => {
    setLoadingHab(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
      
      let url = `${apiUrl}/estatisticas/habilitacoes_ativas?periodicidade=${periodoHab}`
      if (anosHab && parseInt(anosHab) > 0) {
        url += `&filtro_anos=${anosHab}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Erro na API: ${response.status}`)
      }
      
      const data: ApiResponseHabilitacao = await response.json()
      
      // Transformar os dados para o formato esperado pelo gráfico
      const transformedData = data.dados.map(item => ({
        ...item,
        habilitacoes: item.habilitacoes_ativas
      }))
      
      setChartDataHab(transformedData)
    } catch (error) {
      console.error('Erro ao buscar dados de habilitações:', error)
      setChartDataHab([])
    } finally {
      setLoadingHab(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [periodo, anos])

  useEffect(() => {
    fetchDataHab()
  }, [periodoHab, anosHab])

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">
          <div className="flex items-center gap-2 p-4 border-b">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Métricas</h1>
          </div>

          <div className="p-6 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base font-semibold">Ajuizamentos</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Visualização dos ajuizamentos ao longo do tempo
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3">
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
                    config={{
                      ajuizamentos: {
                        label: "Ajuizamentos",
                        color: "hsl(var(--chart-1))",
                      },
                    }}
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
                        <Line
                          type="monotone"
                          dataKey="ajuizamentos"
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
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-base font-semibold">Habilitações Ativas</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Visualização das habilitações ativas ao longo do tempo
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    value={anosHab}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAnosHab(e.target.value)}
                    className="w-[95px] h-10 px-3 py-1.5 text-center"
                    min="1"
                    max="10"
                    placeholder="Recorte"
                  />
                  <div className="flex items-center gap-1 rounded-lg border p-1">
                    <button
                      onClick={() => setPeriodoHab("anual")}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                        periodoHab === "anual"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      Anual
                    </button>
                    <button
                      onClick={() => setPeriodoHab("trimestral")}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                        periodoHab === "trimestral"
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      Trimestral
                    </button>
                    <button
                      onClick={() => setPeriodoHab("mensal")}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors h-8 flex items-center ${
                        periodoHab === "mensal"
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
                {loadingHab ? (
                  <div className="h-[300px] w-full flex items-center justify-center">
                    <div className="text-muted-foreground">Carregando dados...</div>
                  </div>
                ) : (
                  <ChartContainer
                    config={{
                      habilitacoes: {
                        label: "Habilitações Ativas",
                        color: "hsl(var(--chart-2))",
                      },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartDataHab} margin={{ left: 12, right: 12, top: 12, bottom: 12 }}>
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
                        <Line
                          type="monotone"
                          dataKey="habilitacoes"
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
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <ChartHabilitacaoInicioFim />
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
