import { Outlet } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import { motion } from 'framer-motion'

export function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Leaf className="h-6 w-6" />
          </div>
          <div>
            <p className="font-bold text-lg">AgriPulse AI</p>
            <p className="text-sm opacity-80">Precision Agriculture Platform</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Smart Farming with
            <br />
            Satellite Intelligence
          </h2>
          <p className="text-lg opacity-90 max-w-md">
            Monitor crop health, detect moisture stress, and get AI-powered irrigation
            recommendations using Sentinel satellite data.
          </p>

          <div className="grid grid-cols-3 gap-4 mt-10">
            {[
              { value: '8', label: 'Crop Types' },
              { value: '6', label: 'Spectral Indices' },
              { value: '5', label: 'AI Models' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 p-4">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="text-sm opacity-60">© 2026 AgriPulse AI. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Leaf className="h-6 w-6 text-primary-foreground" />
            </div>
            <p className="font-bold text-lg">AgriPulse AI</p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
