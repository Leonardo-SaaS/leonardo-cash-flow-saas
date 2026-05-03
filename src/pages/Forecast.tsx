import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ForecastDashboard from '@/components/forecast/ForecastDashboard'
import ForecastForm from '@/components/forecast/ForecastForm'
import ForecastList from '@/components/forecast/ForecastList'

export default function Forecast() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Financial Forecast</h1>
        <p className="text-slate-500">Plan and visualize the cash flow for upcoming months.</p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-6">
          <TabsTrigger value="dashboard">Overview</TabsTrigger>
          <TabsTrigger value="manage">Manage Forecasts</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-0 outline-none">
          <ForecastDashboard />
        </TabsContent>

        <TabsContent value="manage" className="mt-0 outline-none">
          <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
            <div>
              <ForecastForm />
            </div>
            <div>
              <ForecastList />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
