export interface Prize {
  id: string
  name: string
  description: string
  probabilityWeight: number
  color: string
}

export interface SpinResult {
  prize: Prize
  rotation: number
}
