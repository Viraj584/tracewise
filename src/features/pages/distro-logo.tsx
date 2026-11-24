import {
  siAlmalinux, siAlpinelinux, siArchlinux, siCachyos, siCentos, siDebian, siEndeavouros, siFedora, siFreebsd, siGentoo,
  siKalilinux, siLinuxmint, siManjaro, siNixos, siOpensuse, siParrotsecurity, siPopos, siRedhat, siRockylinux,
  siSlackware, siUbuntu, siVoidlinux, type SimpleIcon,
} from 'simple-icons'
import { cn } from '@/lib/utils'

/** Brand marks from Simple Icons (CC0). Keyed by distro id. */
export const DISTRO_ICON: Record<string, SimpleIcon> = {
  ubuntu: siUbuntu, debian: siDebian, 'linux-mint': siLinuxmint, 'pop-os': siPopos, fedora: siFedora,
  'enterprise-linux': siRedhat, 'centos-stream': siCentos, arch: siArchlinux, endeavouros: siEndeavouros,
  cachyos: siCachyos, manjaro: siManjaro, 'opensuse-tumbleweed': siOpensuse, 'opensuse-leap': siOpensuse,
  gentoo: siGentoo, nixos: siNixos, void: siVoidlinux, alpine: siAlpinelinux, slackware: siSlackware,
  kali: siKalilinux, parrot: siParrotsecurity, 'fedora-silverblue': siFedora, freebsd: siFreebsd,
}
/** Distros that cover several projects show the extra marks as small badges. */
const EXTRA: Record<string, SimpleIcon[]> = { 'enterprise-linux': [siRockylinux, siAlmalinux] }

const SIZES = { sm: 'size-7 rounded-[5px] p-1.5', md: 'size-11 rounded-[7px] p-2.5', lg: 'size-16 rounded-[10px] p-3.5' }

/** The distro's mark in white on a tile of its brand colour, like an app icon. */
export function DistroLogo({ id, size = 'md', className }: { id: string; size?: keyof typeof SIZES; className?: string }) {
  const icon = DISTRO_ICON[id]
  const extra = EXTRA[id] ?? []
  if (!icon) return <span aria-hidden className={cn('shrink-0 border border-line-strong bg-mask-sunken', SIZES[size], className)} />
  return (
    <span aria-hidden className={cn('relative shrink-0', className)}>
      <Tile icon={icon} cls={SIZES[size]} />
      {extra.length > 0 && size !== 'sm' && (
        <span className="absolute -bottom-1.5 -right-2 flex -space-x-1.5">
          {extra.map((e) => (
            <Tile key={e.slug} icon={e} cls="size-5 rounded-[4px] p-[3px] ring-2 ring-mask" />
          ))}
        </span>
      )}
    </span>
  )
}

function Tile({ icon, cls }: { icon: SimpleIcon; cls: string }) {
  // very dark brand colours get a hairline so the tile still reads on the dark board
  const dark = parseInt(icon.hex.slice(0, 2), 16) + parseInt(icon.hex.slice(2, 4), 16) + parseInt(icon.hex.slice(4, 6), 16) < 120
  return (
    <span className={cn('grid place-items-center shadow-[inset_0_1px_0_rgba(255,255,255,.18)]', dark && 'ring-1 ring-line-strong', cls)} style={{ background: `#${icon.hex}` }}>
      <svg viewBox="0 0 24 24" className="size-full" fill="#fff">
        <path d={icon.path} />
      </svg>
    </span>
  )
}
