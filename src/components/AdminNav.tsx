'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [['/admin', 'Dashboard', 'ri-dashboard-line'], ['/admin/products', 'Products', 'ri-box-3-line'], ['/admin/orders', 'Orders', 'ri-file-list-3-line'], ['/admin/customers', 'Customers', 'ri-group-line']]

export default function AdminNav() {
  const path = usePathname()
  return <>{tabs.map(([href, label, icon]) => <Link key={href} href={href} className={`pill ${path === href ? 'on' : ''}`}><i className={`${icon} mr-1`} />{label}</Link>)}</>
}
