'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, PhoneCall, Clock, CheckCircle2, AlertTriangle, PhoneOff,
  UserCheck, UserX, ArrowRight, Calendar, TrendingUp, Zap, Target, Activity, Wifi
} from 'lucide-react'

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: any; label: string; pieColor: string }> = {
  New: { color: 'text-slate-600', bg: 'bg-slate-100', icon: Users, label: 'New', pieColor: '#94a3b8' },
  Interested: { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: UserCheck, label: 'Interested', pieColor: '#10b981' },
  Signed: { color: 'text-teal-600', bg: 'bg-teal-50', icon: CheckCircle2, label: 'Signed', pieColor: '#14b8a6' },
  DNQ: { color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle, label: 'DNQ', pieColor: '#f59e0b' },
  'Not Interested': { color: 'text-red-600', bg: 'bg-red-50', icon: UserX, label: 'Not Int.', pieColor: '#ef4444' },
  Callback: { color: 'text-violet-600', bg: 'bg-violet-50', icon: Clock, label: 'Callback', pieColor: '#8b5cf6' },
  VM: { color: 'text-pink-600', bg: 'bg-pink-50', icon: PhoneOff, label: 'VM', pieColor: '#ec4899' },
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (value === 0) return
    let start = 0
    const duration = 600
    const step = Math.max(1, Math.floor(value / (duration / 16)))
    const timer = setInterval(() => {
      start += step
      if (start >= value) { setDisplay(value); clearInterval(timer) }
      else setDisplay(start)
    }, 16)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display}</span>
}
function StatCard({ icon: Icon, label, value, gradient, delay }: { icon: any; label: string; value: number; gradient: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`relative overflow-hidden rounded-2xl p-5 text-white ${gradient} shadow-lg`}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.1] rounded-full -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/[0.05] rounded-full translate-y-6 -translate-x-6" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.2] flex items-center justify-center backdrop-blur-sm">
            <Icon className="w-5 h-5" />
          </div>
          <TrendingUp className="w-4 h-4 text-white/[0.5]" />
        </div>
        <p className="text-3xl font-bold"><AnimatedNumber value={value} /></p>
        <p className="text-sm text-white/[0.8] mt-0.5">{label}</p>
      </div>
    </motion.div>
  )
}

export default function Dashboard() {
  const { data: session } = useSession()
  const user = session?.user as any
  const { setView, setSelectedLeadId, triggerRefresh, wsConnected, onlineAgents } = useAppStore()
  const [stats, setStats] = useState<any>(null)
  const [callbacks, setCallbacks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { let cancelled = false; (async () => { const [s, c] = await Promise.all([fetch('/api/stats'), fetch('/api/callbacks?active=true')]); if (cancelled) return; setStats(await s.json()); setCallbacks(await c.json()); setLoading(false) })(); return () => { cancelled = true } }, [triggerRefresh])

  const todayCb = callbacks.filter(cb => cb.callbackDate === new Date().toISOString().split('T')[0])
  const sb = stats?.statusBreakdown || {}

  const pieData = Object.entries(STATUS_CONFIG).map(([status, cfg]) => ({
    name: cfg.label, value: sb[status] || 0, color: cfg.pieColor
  })).filter(d => d.value > 0)

  const barData = Object.entries(STATUS_CONFIG).map(([status, cfg]) => ({
    name: cfg.label, count: sb[status] || 0, fill: cfg.pieColor
  }))

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Welcome back, <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">{user?.name || 'User'}</span>
          </h2>
          <p className="text-slate-500 mt-1">Here&apos;s what&apos;s happening with your leads today</p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          {wsConnected && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-emerald-200 bg-emerald-50 text-emerald-700 rounded-full">
              <div className="relative">
                <Wifi className="w-3 h-3" />
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              Live
              {onlineAgents > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-emerald-100 rounded-full text-[10px] font-bold">
                  {onlineAgents} online
                </span>
              )}
            </div>
          )}
          <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-teal-200 bg-teal-50 text-teal-700">
            <Zap className="w-3 h-3" /> {wsConnected ? 'Connected' : 'Syncing...'}
          </Badge>
        </div>
      </motion.div>

      {/* Callback Alert Banner */}
      <AnimatePresence>
        {todayCb.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 rounded-2xl p-1">
              <div className="bg-white rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                    <PhoneCall className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-amber-900">Today&apos;s Callbacks</h3>
                    <p className="text-xs text-amber-600">{todayCb.length} pending — action required</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {todayCb.map(cb => (
                    <div key={cb.id} className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-sm font-bold">
                          {cb.lead?.firstName?.[0]}{cb.lead?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">
                            Hey! Call this — callback from <span className="text-orange-600">{cb.lead?.firstName} {cb.lead?.lastName}</span>
                          </p>
                          <p className="text-sm text-slate-500 mt-0.5">
                            {cb.lead?.phone} &middot; {cb.lead?.caseType} &middot; {cb.callbackTime} {cb.ampm} ({cb.timezone.split('/').pop()?.replace('_', ' ')})
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md rounded-xl"
                        onClick={() => { setSelectedLeadId(cb.lead?.id); setView('leads') }}
                      >
                        Call Now <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards - Gradient */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Leads" value={stats?.totalLeads || 0} gradient="bg-gradient-to-br from-teal-500 to-teal-700" delay={0} />
        <StatCard icon={Clock} label="Pending Callbacks" value={stats?.pendingCallbacks || 0} gradient="bg-gradient-to-br from-violet-500 to-violet-700" delay={0.1} />
        <StatCard icon={CheckCircle2} label="Signed Deals" value={stats?.statusBreakdown?.Signed || 0} gradient="bg-gradient-to-br from-emerald-500 to-emerald-700" delay={0.2} />
        <StatCard icon={Calendar} label="Today&apos;s Leads" value={stats?.todayLeads || 0} gradient="bg-gradient-to-br from-amber-500 to-orange-600" delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-teal-600" />
            <h3 className="font-bold text-slate-800">Status Distribution</h3>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" strokeWidth={0}>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
          )}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
              const count = sb[status] || 0
              if (count === 0) return null
              return (
                <div key={status} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.pieColor }} />
                  <span className="text-slate-600">{cfg.label}</span>
                  <span className="font-bold text-slate-800 ml-auto">{count}</span>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-teal-600" />
            <h3 className="font-bold text-slate-800">Leads by Status</h3>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} barSize={28}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {barData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quick Status Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-teal-600" />
            <h3 className="font-bold text-slate-800">Quick Status</h3>
          </div>
          <div className="space-y-2.5">
            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
              const Icon = cfg.icon
              const count = sb[status] || 0
              const total = stats?.totalLeads || 1
              const pct = Math.round((count / total) * 100)
              return (
                <button
                  key={status}
                  onClick={() => setView('leads')}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-all group text-left"
                >
                  <div className={`w-9 h-9 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-4 h-4 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-slate-700">{cfg.label}</span>
                      <span className="text-sm font-bold text-slate-900">{count}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: cfg.pieColor }}
                      />
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Upcoming Callbacks */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-600" />
            <h3 className="font-bold text-slate-800">Upcoming Callbacks</h3>
          </div>
          <Badge variant="outline" className="text-xs border-violet-200 text-violet-700 bg-violet-50">
            {callbacks.length} pending
          </Badge>
        </div>
        {callbacks.length === 0 ? (
          <div className="text-center py-8">
            <PhoneCall className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No pending callbacks</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
            {callbacks.slice(0, 10).map((cb, i) => (
              <motion.div
                key={cb.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-violet-50 to-slate-50 hover:from-violet-100 hover:to-slate-100 transition-all cursor-pointer group"
                onClick={() => { setSelectedLeadId(cb.lead?.id); setView('leads') }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-violet-500/25">
                    {cb.lead?.firstName?.[0]}{cb.lead?.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-800 group-hover:text-violet-700 transition-colors">
                      {cb.lead?.firstName} {cb.lead?.lastName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {cb.callbackDate} at {cb.callbackTime} {cb.ampm} &middot; {cb.timezone.split('/').pop()?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <Badge className="bg-white/80 text-xs text-violet-700 border border-violet-100 shadow-sm">
                  {cb.lead?.caseType}
                </Badge>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}