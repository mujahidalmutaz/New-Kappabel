import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Notification } from '@/types'

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  deleteNotification: (id: string) => void
  clearAll: () => void
}

const initialNotifications: Notification[] = [
  {
    id: 'notif-001',
    title: 'Request Disetujui',
    message: 'Training request "Advanced React Development Workshop" telah disetujui oleh Hendra Wijaya',
    type: 'success',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    link: '/requests/req-007',
    requestId: 'req-007',
  },
  {
    id: 'notif-002',
    title: 'Menunggu Approval',
    message: 'Training request "Leadership Excellence Program" memerlukan approval Anda',
    type: 'warning',
    read: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    link: '/requests/req-002',
    requestId: 'req-002',
  },
  {
    id: 'notif-003',
    title: 'Training Akan Dimulai',
    message: 'Training "Workplace Safety Certification" akan dimulai dalam 2 hari',
    type: 'info',
    read: false,
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    link: '/calendar',
  },
  {
    id: 'notif-004',
    title: 'Request Ditolak',
    message: 'Training request "Financial Modeling & Analysis" ditolak. Silakan cek alasan penolakan.',
    type: 'error',
    read: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    link: '/requests/req-008',
    requestId: 'req-008',
  },
  {
    id: 'notif-005',
    title: 'Training Selesai',
    message: 'Training "Agile & Scrum Methodology" telah berhasil diselesaikan',
    type: 'success',
    read: true,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
]

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      notifications: initialNotifications,
      unreadCount: initialNotifications.filter((n) => !n.read).length,

      addNotification: (notification) =>
        set((state) => {
          const newNotif: Notification = {
            ...notification,
            id: `notif-${Date.now()}`,
            createdAt: new Date().toISOString(),
          }
          const notifications = [newNotif, ...state.notifications]
          return {
            notifications,
            unreadCount: notifications.filter((n) => !n.read).length,
          }
        }),

      markAsRead: (id) =>
        set((state) => {
          const notifications = state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          )
          return { notifications, unreadCount: notifications.filter((n) => !n.read).length }
        }),

      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        })),

      deleteNotification: (id) =>
        set((state) => {
          const notifications = state.notifications.filter((n) => n.id !== id)
          return { notifications, unreadCount: notifications.filter((n) => !n.read).length }
        }),

      clearAll: () => set({ notifications: [], unreadCount: 0 }),
    }),
    {
      name: 'kappabel-notifications',
    }
  )
)
