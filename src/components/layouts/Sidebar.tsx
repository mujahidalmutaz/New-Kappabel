import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Calendar,
  BarChart3,
  Database,
  Settings,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/uiStore'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { motion, AnimatePresence } from 'framer-motion'

interface NavItem {
  label: string
  icon: React.ElementType
  to: string
  children?: { label: string; to: string; icon: React.ElementType }[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  {
    label: 'Training Support Request',
    icon: GraduationCap,
    to: '/requests',
    children: [
      { label: 'Daftar Request', icon: ClipboardList, to: '/requests' },
      { label: 'Buat Request', icon: PlusCircle, to: '/requests/new' },
    ],
  },
  { label: 'Training Calendar', icon: Calendar, to: '/calendar' },
  { label: 'Reports', icon: BarChart3, to: '/reports' },
  { label: 'Master Data', icon: Database, to: '/master-data' },
  { label: 'Settings', icon: Settings, to: '/settings' },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const location = useLocation()

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-white border-r border-gray-100 flex flex-col z-30 transition-all duration-300 shadow-sm',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center h-16 px-4 border-b border-gray-100', sidebarCollapsed ? 'justify-center' : 'gap-3')}>
          <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <span className="font-bold text-gray-900 text-base whitespace-nowrap">Kappabel</span>
                <span className="block text-xs text-gray-500 -mt-0.5 whitespace-nowrap">HRIS Platform</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
          <ul className="space-y-0.5 px-2">
            {navItems.map((item) => (
              <NavItemComponent
                key={item.to}
                item={item}
                collapsed={sidebarCollapsed}
                currentPath={location.pathname}
              />
            ))}
          </ul>
        </nav>

        {/* Collapse Toggle */}
        <div className="p-3 border-t border-gray-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn('w-full text-gray-500 hover:text-gray-700', sidebarCollapsed ? 'px-0 justify-center' : 'justify-between')}
          >
            {!sidebarCollapsed && <span className="text-xs">Collapse</span>}
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  )
}

function NavItemComponent({
  item,
  collapsed,
  currentPath,
}: {
  item: NavItem
  collapsed: boolean
  currentPath: string
}) {
  const isActive = currentPath === item.to || (item.children?.some((c) => currentPath.startsWith(c.to)) ?? false)
  const isParentActive = item.children && item.children.some((c) => currentPath.startsWith(c.to))

  if (item.children && !collapsed) {
    return (
      <li>
        <div
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-gray-600 cursor-default',
            isParentActive && 'text-gray-900'
          )}
        >
          <item.icon className="h-4 w-4 flex-shrink-0" />
          <span>{item.label}</span>
        </div>
        <ul className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-100 pl-3">
          {item.children.map((child) => (
            <li key={child.to}>
              <NavLink
                to={child.to}
                end={child.to === '/requests'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
                    isActive
                      ? 'bg-gray-900 text-white font-medium'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )
                }
              >
                <child.icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{child.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </li>
    )
  }

  if (collapsed) {
    return (
      <li>
        <Tooltip>
          <TooltipTrigger asChild>
            <NavLink
              to={item.children ? item.children[0].to : item.to}
              className={({ isActive: navActive }) =>
                cn(
                  'flex items-center justify-center h-10 w-10 rounded-md mx-auto transition-colors',
                  (navActive || isActive)
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )
              }
            >
              <item.icon className="h-4 w-4" />
            </NavLink>
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      </li>
    )
  }

  return (
    <li>
      <NavLink
        to={item.to}
        className={({ isActive: navActive }) =>
          cn(
            'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
            (navActive || isActive)
              ? 'bg-gray-900 text-white font-medium'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          )
        }
      >
        <item.icon className="h-4 w-4 flex-shrink-0" />
        <span>{item.label}</span>
      </NavLink>
    </li>
  )
}
