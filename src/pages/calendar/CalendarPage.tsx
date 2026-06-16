import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, MapPin, Users, Clock, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { trainingEvents } from '@/data/training-events'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/lib/utils'
import { TrainingEvent } from '@/types'

const DEPT_COLORS: Record<string, string> = {
  Engineering: 'bg-blue-100 text-blue-800 border-blue-200',
  HR: 'bg-purple-100 text-purple-800 border-purple-200',
  Finance: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Marketing: 'bg-orange-100 text-orange-800 border-orange-200',
  Operations: 'bg-gray-100 text-gray-800 border-gray-200',
}

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function CalendarPage() {
  const today = new Date()
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedEvent, setSelectedEvent] = useState<TrainingEvent | null>(null)
  const [filterDept, setFilterDept] = useState('all')

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const filteredEvents = useMemo(
    () => trainingEvents.filter((e) => filterDept === 'all' || e.department === filterDept),
    [filterDept]
  )

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return filteredEvents.filter((e) => e.startDate <= dateStr && e.endDate >= dateStr)
  }

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const upcomingEvents = filteredEvents
    .filter((e) => e.startDate >= today.toISOString().split('T')[0])
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 8)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <PageHeader title="Training Calendar" description="Jadwal dan agenda training seluruh departemen">
        <Select value={filterDept} onValueChange={setFilterDept}>
          <SelectTrigger className="w-40 h-9">
            <SelectValue placeholder="Semua Dept" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Dept</SelectItem>
            <SelectItem value="Engineering">Engineering</SelectItem>
            <SelectItem value="HR">HR</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
            <SelectItem value="Marketing">Marketing</SelectItem>
            <SelectItem value="Operations">Operations</SelectItem>
          </SelectContent>
        </Select>
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{MONTH_NAMES[month]} {year}</CardTitle>
                <div className="flex gap-1">
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={prevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))}>
                    Hari ini
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={nextMonth}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 mb-2">
                {DAY_NAMES.map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }, (_, i) => (
                  <div key={`empty-${i}`} className="min-h-[80px]" />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  const dayEvents = getEventsForDay(day)
                  const isToday = dateStr === today.toISOString().split('T')[0]
                  return (
                    <div
                      key={day}
                      className={cn(
                        'min-h-[80px] p-1.5 rounded-lg border border-transparent transition-colors',
                        isToday ? 'bg-gray-50 border-gray-300' : 'hover:bg-gray-50'
                      )}
                    >
                      <div className={cn(
                        'text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full',
                        isToday ? 'bg-gray-900 text-white' : 'text-gray-700'
                      )}>
                        {day}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 2).map((evt) => (
                          <button
                            key={evt.id}
                            onClick={() => setSelectedEvent(evt)}
                            className={cn(
                              'w-full text-left text-[10px] px-1.5 py-0.5 rounded border truncate font-medium transition-opacity hover:opacity-80',
                              DEPT_COLORS[evt.department]
                            )}
                          >
                            {evt.title}
                          </button>
                        ))}
                        {dayEvents.length > 2 && (
                          <p className="text-[10px] text-gray-400 pl-1">+{dayEvents.length - 2} lagi</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
                {Object.entries(DEPT_COLORS).map(([dept, cls]) => (
                  <div key={dept} className="flex items-center gap-1.5">
                    <div className={cn('w-3 h-3 rounded-sm border', cls.replace('text-', 'bg-').split(' ')[0])} />
                    <span className="text-xs text-gray-500">{dept}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Events */}
        <div className="space-y-4">
          {selectedEvent && (
            <Card className="border-gray-900">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-sm">Detail Event</CardTitle>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedEvent(null)}>
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{selectedEvent.title}</p>
                  <Badge className={cn('mt-1 text-xs', DEPT_COLORS[selectedEvent.department])} variant="outline">
                    {selectedEvent.department}
                  </Badge>
                </div>
                <p className="text-xs text-gray-600">{selectedEvent.description}</p>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                    <span>{formatDate(selectedEvent.startDate)} – {formatDate(selectedEvent.endDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    <span>{selectedEvent.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-gray-400" />
                    <span>{selectedEvent.enrolledParticipants}/{selectedEvent.maxParticipants} peserta</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    <span>Instruktur: {selectedEvent.instructor}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Jadwal Mendatang</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">Tidak ada jadwal mendatang</p>
              ) : (
                upcomingEvents.map((evt) => (
                  <button
                    key={evt.id}
                    onClick={() => setSelectedEvent(evt)}
                    className="w-full flex gap-3 text-left hover:bg-gray-50 rounded-lg p-2 -mx-2 transition-colors"
                  >
                    <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-gray-100 flex flex-col items-center justify-center">
                      <span className="text-xs font-bold text-gray-700 leading-none">{formatDate(evt.startDate, 'dd')}</span>
                      <span className="text-[9px] text-gray-500 leading-none mt-0.5">{formatDate(evt.startDate, 'MMM')}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 truncate">{evt.title}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{evt.location}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={cn('text-[9px] px-1.5 py-0', DEPT_COLORS[evt.department])} variant="outline">
                          {evt.department}
                        </Badge>
                        <span className="text-[10px] text-gray-400">{evt.enrolledParticipants}/{evt.maxParticipants}</span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
