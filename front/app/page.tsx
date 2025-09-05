"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Home, BarChart3, FileText, Settings } from "lucide-react"

// Dados exemplificativos de ajuizamentos
const mockData = {
  anual: [
    { periodo: "2020", ajuizamentos: 1250 },
    { periodo: "2021", ajuizamentos: 1380 },
    { periodo: "2022", ajuizamentos: 1520 },
    { periodo: "2023", ajuizamentos: 1680 },
    { periodo: "2024", ajuizamentos: 1450 },
  ],
  trimestral: [
    { periodo: "Q1 2024", ajuizamentos: 320 },
    { periodo: "Q2 2024", ajuizamentos: 380 },
    { periodo: "Q3 2024", ajuizamentos: 420 },
    { periodo: "Q4 2024", ajuizamentos: 330 },
  ],
  mensal: [
    { periodo: "Jan", ajuizamentos: 120 },
    { periodo: "Fev", ajuizamentos: 95 },
    { periodo: "Mar", ajuizamentos: 105 },
    { periodo: "Abr", ajuizamentos: 130 },
    { periodo: "Mai", ajuizamentos: 125 },
    { periodo: "Jun", ajuizamentos: 125 },
    { periodo: "Jul", ajuizamentos: 140 },
    { periodo: "Ago", ajuizamentos: 135 },
    { periodo: "Set", ajuizamentos: 145 },
    { periodo: "Out", ajuizamentos: 110 },
    { periodo: "Nov", ajuizamentos: 100 },
    { periodo: "Dez", ajuizamentos: 120 },
  ],
}

function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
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
  const [anos, setAnos] = useState("5")

  const chartData = mockData[periodo]

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">
          <div className="flex items-center gap-2 p-4 border-b">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Dashboard de Ajuizamentos</h1>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-end gap-4">
              <div className="grid gap-2">
                <Label htmlFor="periodo" className="text-sm font-medium">
                  Período
                </Label>
                <Select value={periodo} onValueChange={(value: "anual" | "trimestral" | "mensal") => setPeriodo(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="anual">Anual</SelectItem>
                    <SelectItem value="trimestral">Trimestral</SelectItem>
                    <SelectItem value="mensal">Mensal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="anos" className="text-sm font-medium">
                  Número de Anos
                </Label>
                <Input
                  id="anos"
                  type="number"
                  value={anos}
                  onChange={(e) => setAnos(e.target.value)}
                  className="w-[120px]"
                  min="1"
                  max="10"
                  placeholder="5"
                />
              </div>
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Ajuizamentos por Data</CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  Visualização dos ajuizamentos ao longo do tempo
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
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
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
