export interface Prize {
  id: string
  name: string
  description: string
  probabilityWeight: number
  color: string
  // Name of an icon from lucide-react (e.g., 'Gift', 'Gem', 'Coins')
  icon?: string
}

export interface SpinResult {
  prize: Prize
  rotation: number
}
