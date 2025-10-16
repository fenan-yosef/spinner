declare module 'spin-wheel' {
    export class Wheel {
        constructor(container: Element, props?: any)
        onRest: ((e: any) => void) | null
        onSpin: ((e: any) => void) | null
        spinToItem(itemIndex: number, duration?: number, spinToCenter?: boolean, numberOfRevolutions?: number, direction?: number, easingFunction?: any): void
        spin(rotationSpeed?: number): void
        getCurrentIndex(): number
        remove(): void
    }
    export default Wheel
}
